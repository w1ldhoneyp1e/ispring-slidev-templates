export type SequenceMode = 'overview' | 'reveal' | 'focus' | 'manual'
export interface SequenceStep { from: number; to: number; title?: string; collapseInactive?: boolean }
export interface SequenceBlock { from: number; to: number; kind: string }
export interface SequencePlan { count: number; blocks: SequenceBlock[] }
export type SequenceFrame = { kind: 'overview'; title: string } | ({ kind: 'focus' | 'reveal'; title: string } & SequenceStep)

const blockStart = /^(alt|opt|loop|par|critical|break|rect)\b/i
const nonMessage = /^(participant|actor|create|destroy|activate|deactivate|note|autonumber|title|accTitle|accDescr|box|else|and|option|end|sequenceDiagram|links?|properties|details)\b/i

// Only counts Mermaid message statements, not notes, declarations or control blocks.
// Mermaid itself is the authority on syntax; the SVG adapter verifies the count.
export function inspectSequence(source: string): SequencePlan {
  const blocks: SequenceBlock[] = []
  const stack: { from: number; kind: string }[] = []
  let count = 0
  let header = false
  let description = false
  for (const raw of source.split(/\r?\n/)) {
    if (!header) {
      if (/^\s*sequenceDiagram\b/.test(raw)) header = true
      else continue
    }
    if (/^\s*%%/.test(raw)) continue
    if (description) {
      if (raw.includes('}')) description = false
      continue
    }
    if (/^\s*accDescr\s*\{/.test(raw)) {
      description = !raw.includes('}')
      continue
    }
    // Mermaid uses ; as an alternative statement terminator. Its #59; escape
    // and HTML entities are part of labels, not separators.
    for (const part of raw.split(/(?<!#\d{1,8})(?<!&[A-Za-z0-9#]{1,24});/)) {
      const line = part.trim()
      if (!line || line.startsWith('%%')) continue
      const start = line.match(blockStart)
      if (start) {
        stack.push({ from: count + 1, kind: start[1].toLowerCase() })
        continue
      }
      if (/^end\s*(?:%%.*)?$/i.test(line)) {
        const block = stack.pop()
        if (block && count >= block.from) blocks.push({ ...block, to: count })
        continue
      }
      if (nonMessage.test(line)) continue
      const colon = line.indexOf(':')
      if (colon < 0) continue
      const head = line.slice(0, colon)
      if (/(?:<?<?-{1,2}(?:>>?|[x)o]|\)>)|(?:<<)?--?\s*(?:\+|-)?\s*[^\s])/i.test(head)) count++
    }
  }
  return { count, blocks }
}

export function makeSteps(plan: SequencePlan, size = 5, explicit?: SequenceStep[]): SequenceStep[] {
  if (explicit?.length) {
    for (const step of explicit) {
      if (!Number.isInteger(step.from) || !Number.isInteger(step.to) || step.from < 1 || step.to < step.from || (plan.count > 0 && step.to > plan.count))
        throw new Error(`Некорректный диапазон сообщений: ${step.from}–${step.to}.`)
    }
    return explicit.map(step => ({ ...step }))
  }
  const max = Math.max(1, Math.min(100, Math.floor(size) || 5))
  const steps: SequenceStep[] = []
  for (let from = 1; from <= plan.count;) {
    let to = Math.min(plan.count, from + max - 1)
    // Prefer an intact logical block when it fits. Long blocks are allowed to
    // span several frames instead of making the whole diagram tiny.
    for (const block of plan.blocks) {
      if (block.from <= to && block.to > to && block.to - block.from + 1 <= max && block.from > from)
        to = Math.min(to, block.from - 1)
    }
    steps.push({ from, to })
    from = to + 1
  }
  return steps
}

export function makeFrames(mode: SequenceMode, steps: SequenceStep[], intro: boolean, outro: boolean): SequenceFrame[] {
  if (mode === 'overview' || mode === 'manual' || !steps.length)
    return [{ kind: 'overview', title: 'Общая схема' }]
  const frames: SequenceFrame[] = steps.map(step => ({
    ...step,
    kind: mode,
    title: step.title || `Сообщения ${step.from}–${step.to}`,
  }))
  if (intro) frames.unshift({ kind: 'overview', title: 'Общая схема' })
  if (outro) frames.push({ kind: 'overview', title: 'Итог · общая схема' })
  return frames
}
