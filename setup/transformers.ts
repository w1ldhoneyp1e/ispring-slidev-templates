import { defineMarkdownTransformer, defineTransformersSetup } from '@slidev/types'

type Block =
    | { kind: 'intro'; body: string }
    | { kind: 'col'; index: 1 | 2 | 3; body: string }
    | { kind: 'media-col'; index: 1 | 2 | 3; body: string }
    | { kind: 'full'; body: string }
    | { kind: 'media'; body: string }

const SLOT_RE = /^\s*::(col[123]|media[123]?|full|default)::\s*$/
const VALID_ALIGN = new Set(['start', 'center', 'end', 'stretch'])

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

const transformBrandCols = defineMarkdownTransformer((ctx) => {
    const fm = ctx.slide?.frontmatter
    if (fm?.layout !== 'brand-cols') return

    const raw = ctx.s.toString()
    const lines = raw.split(/\r?\n/)

    const blocks: Block[] = []
    let current: { kind: Block['kind']; index?: 1 | 2 | 3; lines: string[] } = {
        kind: 'intro',
        lines: [],
    }
    let hasSlots = false

    let fenceChar = ''
    let fenceLen = 0
    let inComment = false

    for (const line of lines) {
        if (!inComment) {
            const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
            if (fenceMatch) {
                const marker = fenceMatch[1]
                if (!fenceChar) {
                    fenceChar = marker[0]
                    fenceLen = marker.length
                } else if (
                    marker[0] === fenceChar &&
                    marker.length >= fenceLen &&
                    line.trim().length === marker.length
                ) {
                    fenceChar = ''
                    fenceLen = 0
                }
                current.lines.push(line)
                continue
            }
        }

        if (!fenceChar) {
            if (!inComment && line.includes('<!--')) {
                const lastOpen = line.lastIndexOf('<!--')
                const lastClose = line.lastIndexOf('-->')
                if (lastClose < lastOpen) inComment = true
            } else if (inComment && line.includes('-->')) {
                inComment = false
            }

            if (!inComment) {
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
        }

        current.lines.push(line)
    }

    if (!hasSlots) return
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

    if (ctx.s.length() > 0) {
        ctx.s.overwrite(0, ctx.s.length(), out.join('\n\n'))
    }
})

export default defineTransformersSetup(() => ({
    pre: [transformBrandCols],
}))