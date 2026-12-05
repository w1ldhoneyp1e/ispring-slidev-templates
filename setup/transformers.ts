import { defineMarkdownTransformer, defineTransformersSetup } from '@slidev/types'

type Block =
    | { kind: 'intro'; body: string }
    | { kind: 'col'; index: 1 | 2 | 3; body: string }
    | { kind: 'media-col'; index: 1 | 2 | 3; body: string }
    | { kind: 'full'; body: string }
    | { kind: 'media'; body: string }

const SLOT_RE = /^\s*::(col[123]|media[123]?|full|default)::\s*$/
const VALID_ALIGN = new Set(['start', 'center', 'end', 'stretch'])
const THEME_COLORS = new Set(['orange', 'graphite', 'dark', 'gray', 'white', 'muted'])

const ALERT_START_RE = /^\s*>\s*\[!([a-z][a-z0-9:.-]*(?:\s+[a-z0-9:.-]+)*)](?:\s+(.*))?\s*$/i
const CARD_MOD_RE = /^\{\s*(\.[a-z0-9-]+(?:\s+\.[a-z0-9-]+)*)\s*}(?:\s+(.*))?$/i

const ALERT_PRESETS: Record<string, { color?: string; border?: string }> = {
    note: {},
    tip: { color: 'graphite', border: 'orange' },
    important: { color: 'orange', border: 'graphite' },
    warning: { color: 'gray', border: 'graphite' },
    caution: { color: 'muted', border: 'orange' },
}

function normColor(value?: string): string | undefined {
    if (!value) return undefined
    const v = value.toLowerCase()
    if (!THEME_COLORS.has(v)) return undefined
    return v === 'dark' ? 'graphite' : v
}

function renderRow(
    cells: Map<number, string>,
    columns: 2 | 3,
    template: string,
    align: string,
): string {
    const colsHtml: string[] = []
    for (let i = 1; i <= columns; i++) {
        const content = cells.get(i)?.trim()
        colsHtml.push(
            content
                ? `<div class="brand-flex-column">\n\n${content}\n\n</div>`
                : `<div class="brand-flex-column"></div>`,
        )
    }
    return [
        `<div class="brand-cols-row" style="grid-template-columns:${template};align-items:${align}">`,
        ...colsHtml,
        `</div>`,
    ].join('\n')
}

function updateCodeOrCommentState(
    line: string,
    state: { fenceChar: string; fenceLen: number; inComment: boolean },
): boolean {
    if (!state.inComment) {
        const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
        if (fenceMatch) {
            const marker = fenceMatch[1]
            if (!state.fenceChar) {
                state.fenceChar = marker[0]
                state.fenceLen = marker.length
            } else if (
                marker[0] === state.fenceChar &&
                marker.length >= state.fenceLen &&
                line.trim().length === marker.length
            ) {
                state.fenceChar = ''
                state.fenceLen = 0
            }
            return true
        }
    }

    if (state.fenceChar) return true

    if (!state.inComment && line.includes('<!--')) {
        const lastOpen = line.lastIndexOf('<!--')
        const lastClose = line.lastIndexOf('-->')
        if (lastClose < lastOpen) state.inComment = true
        return true
    }
    if (state.inComment) {
        if (line.includes('-->')) state.inComment = false
        return true
    }

    return false
}

function transformBrandCols(raw: string, fm?: Record<string, any>): string {
    if (fm?.layout !== 'brand-cols') return raw

    const lines = raw.split(/\r?\n/)
    const blocks: Block[] = []
    let current: { kind: Block['kind']; index?: 1 | 2 | 3; lines: string[] } = {
        kind: 'intro',
        lines: [],
    }
    let hasSlots = false
    const state = { fenceChar: '', fenceLen: 0, inComment: false }

    for (const line of lines) {
        if (!updateCodeOrCommentState(line, state)) {
            const slotMatch = line.match(SLOT_RE)
            if (slotMatch) {
                hasSlots = true
                blocks.push({ ...current, body: current.lines.join('\n') } as Block)
                const name = slotMatch[1]
                if (name.startsWith('col')) {
                    current = { kind: 'col', index: Number(name[3]) as 1 | 2 | 3, lines: [] }
                } else if (name === 'media') {
                    current = { kind: 'media', lines: [] }
                } else if (name.startsWith('media')) {
                    current = { kind: 'media-col', index: Number(name[5]) as 1 | 2 | 3, lines: [] }
                } else {
                    current = { kind: 'full', lines: [] }
                }
                continue
            }
        }
        current.lines.push(line)
    }

    if (!hasSlots) return raw
    blocks.push({ ...current, body: current.lines.join('\n') } as Block)

    const columns: 2 | 3 = Number(fm.columns) === 3 ? 3 : 2
    const align = VALID_ALIGN.has(fm.align) ? String(fm.align) : 'stretch'
    const rawTemplate = typeof fm.template === 'string' ? fm.template.replace(/[";]/g, '').trim() : ''
    const template = rawTemplate || `repeat(${columns}, minmax(0, 1fr))`

    const out: string[] = []
    let rowKind: 'col' | 'media-col' | null = null
    let rowCells = new Map<number, string>()

    const flushRow = () => {
        if (!rowKind || rowCells.size === 0) return
        out.push(renderRow(rowCells, columns, template, rowKind === 'media-col' ? 'stretch' : align))
        rowKind = null
        rowCells = new Map()
    }

    for (const block of blocks) {
        const trimmed = block.body.trim()
        if (block.kind === 'intro') {
            if (trimmed) out.push(`<div class="brand-cols-heading">\n\n${trimmed}\n\n</div>`)
            continue
        }

        if (block.kind === 'col' || block.kind === 'media-col') {
            if (rowKind && (rowKind !== block.kind || rowCells.has(block.index))) {
                flushRow()
            }
            rowKind = block.kind
            rowCells.set(block.index, block.body)
            continue
        }

        flushRow()
        if (!trimmed) continue

        if (block.kind === 'media') {
            out.push(`<div class="brand-media-stage">\n\n${trimmed}\n\n</div>`)
        } else {
            out.push(`<div class="brand-cols-full">\n\n${trimmed}\n\n</div>`)
        }
    }

    flushRow()
    return out.join('\n\n')
}

function collectQuoteBlock(lines: string[], startIndex: number): { bodyLines: string[]; endIndex: number } {
    const bodyLines: string[] = []
    let i = startIndex
    while (i + 1 < lines.length && /^\s*>/.test(lines[i + 1])) {
        i++
        bodyLines.push(lines[i].replace(/^\s*>\s?/, ''))
    }
    return { bodyLines, endIndex: i }
}

function parseCardBlock(firstLineContent: string, restLines: string[]): string | null {
    const modMatch = firstLineContent.trim().match(CARD_MOD_RE)
    if (!modMatch) return null

    const tokens = modMatch[1].trim().split(/\s+/)
    const inlineRest = (modMatch[2] || '').trim()

    let color: string | undefined
    let textColor: string | undefined
    let outlineColor: string | undefined
    let outlineBool = false
    const extraClasses: string[] = []

    for (const rawTok of tokens) {
        const t = rawTok.slice(1).toLowerCase()
        if (t === 'outline') {
            outlineBool = true
        } else if (t.startsWith('outline-') || t.startsWith('border-')) {
            const c = normColor(t.replace(/^(?:outline|border)-/, ''))
            if (c) outlineColor = c
            else extraClasses.push(rawTok.slice(1))
        } else if (t.startsWith('text-')) {
            const c = normColor(t.slice(5))
            if (c) textColor = c
            else extraClasses.push(rawTok.slice(1))
        } else if (THEME_COLORS.has(t)) {
            color = normColor(t)
        } else {
            extraClasses.push(rawTok.slice(1))
        }
    }

    const attrs: string[] = []
    if (color) attrs.push(`color="${color}"`)
    if (textColor) attrs.push(`text-color="${textColor}"`)
    if (outlineColor) attrs.push(`outline="${outlineColor}"`)
    else if (outlineBool) attrs.push('outline')
    if (extraClasses.length) attrs.push(`class="${extraClasses.join(' ')}"`)

    const body = [inlineRest, ...restLines].join('\n').trim()
    const attrStr = attrs.length ? ` ${attrs.join(' ')}` : ''
    return `<BrandCard${attrStr}>\n\n${body}\n\n</BrandCard>`
}

function parseBracketBlock(spec: string, restFirstLine: string, bodyLines: string[]): string | null {
    const tokens = spec.trim().split(/\s+/)
    const head = tokens[0].toLowerCase()
    const isPreset = head in ALERT_PRESETS
    const isColor = THEME_COLORS.has(head)
    const isQuote = head === 'quote'

    if (!isPreset && !isColor && !isQuote) return null

    let color = isPreset ? ALERT_PRESETS[head].color : isColor ? normColor(head) : undefined
    let border = isPreset ? ALERT_PRESETS[head].border : undefined
    let textColor: string | undefined

    for (const tok of tokens.slice(1)) {
        const lower = tok.toLowerCase()
        if (lower.startsWith('text:') || lower.startsWith('fg:')) {
            textColor = normColor(lower.split(':')[1])
        } else if (lower.startsWith('border:') || lower.startsWith('accent:')) {
            border = normColor(lower.split(':')[1])
        } else if (THEME_COLORS.has(lower) && !color) {
            color = normColor(lower)
        }
    }

    const body = bodyLines.join('\n').trim()
    const headerText = restFirstLine.trim()

    if (isQuote) {
        const classes = ['brand-quote']
        if (color) {
            classes.push('brand-quote-box', `brand-${color}`)
        }
        if (textColor) classes.push(`brand-text-${textColor}`)
        if (border) classes.push(`brand-accent-${border}`)

        const parts: string[] = []
        if (body) parts.push(body)
        if (headerText) {
            parts.push(`<footer class="brand-quote-author">\n\n— ${headerText}\n\n</footer>`)
        }
        return `<blockquote class="${classes.join(' ')}">\n\n${parts.join('\n\n')}\n\n</blockquote>`
    }

    const attrs: string[] = []
    if (color) attrs.push(`color="${color}"`)
    if (textColor) attrs.push(`text-color="${textColor}"`)
    if (border) attrs.push(`border-color="${border}"`)
    const attrStr = attrs.length ? ` ${attrs.join(' ')}` : ''

    const parts: string[] = []
    if (headerText && body) {
        parts.push(`<div class="brand-callout-title">\n\n${headerText}\n\n</div>`, body)
    } else if (headerText) {
        parts.push(headerText)
    } else if (body) {
        parts.push(body)
    }

    return `<BrandCallout${attrStr}>\n\n${parts.join('\n\n')}\n\n</BrandCallout>`
}

function transformBlockquotes(raw: string): string {
    const lines = raw.split(/\r?\n/)
    const out: string[] = []
    const state = { fenceChar: '', fenceLen: 0, inComment: false }

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        if (updateCodeOrCommentState(line, state)) {
            out.push(line)
            continue
        }

        const bracketMatch = line.match(ALERT_START_RE)
        if (bracketMatch) {
            const { bodyLines, endIndex } = collectQuoteBlock(lines, i)
            const rendered = parseBracketBlock(bracketMatch[1], bracketMatch[2] || '', bodyLines)
            if (rendered) {
                out.push(rendered)
                i = endIndex
                continue
            }
        }

        const quoteMatch = line.match(/^\s*>\s?(.*)$/)
        if (quoteMatch && CARD_MOD_RE.test(quoteMatch[1].trim())) {
            const { bodyLines, endIndex } = collectQuoteBlock(lines, i)
            const rendered = parseCardBlock(quoteMatch[1], bodyLines)
            if (rendered) {
                out.push(rendered)
                i = endIndex
                continue
            }
        }

        out.push(line)
    }

    return out.join('\n')
}

const transformSlide = defineMarkdownTransformer((ctx) => {
    const original = ctx.s.toString()
    let next = transformBrandCols(original, ctx.slide?.frontmatter)
    next = transformBlockquotes(next)

    if (next !== original && ctx.s.length() > 0) {
        ctx.s.overwrite(0, ctx.s.length(), next)
    }
})

export default defineTransformersSetup(() => ({
    pre: [transformSlide],
}))