import data from './data.json' with { type: 'json' }

export type InstrumentationPart = {
  /** IMSLP's code for it, as in "vn", or "open" for parts that any instruments can play. */
  code: string
  count: number
  /** How many hands play it, as 4 for "pf4h". */
  hands?: number
  /** The ranges of open parts, in the codes IMSLP uses for voices, when the tag gives them. */
  ranges?: { code: string; count: number }[]
}

export type Instrumentation = {
  parts: InstrumentationPart[]
  /** Whether the tag is for an arrangement, marked "(arr)". */
  arranged: boolean
}

/** Every instrument, voice and ensemble code, with its words for one and for several. */
export const instruments = data.instruments as unknown as Readonly<
  Record<string, readonly [string, string]>
>

/** Every language code, with its name. */
export const languages: Readonly<Record<string, string>> = data.languages

/** The instrumentations that go by a name, as "2vn va vc" is "string quartet". */
export const names: Readonly<Record<string, string>> = data.names

// After "open", IMSLP's codes for voices are ranges for any instrument
const ranges: Readonly<Record<string, string>> = {
  sop: 'treble',
  mez: 'mezzo-soprano',
  alt: 'alto',
  ten: 'tenor',
  bar: 'baritone',
  bbar: 'bass baritone',
  bass: 'bass',
}

/** The parts in an instrumentation, or undefined if any of it isn't a known instrument. */
export function parseInstrumentation(tag: string): Instrumentation | undefined {
  const words = tag.trim().split(/\s+/)
  const arranged = words.at(-1) === '(arr)'
  const parts: InstrumentationPart[] = []
  for (const word of arranged ? words.slice(0, -1) : words) {
    const part = parsePart(word)
    if (!part) {
      return undefined
    }
    const last = parts.at(-1)
    if (last?.code === 'open' && Object.hasOwn(ranges, part.code)) {
      last.ranges = [...(last.ranges ?? []), part]
      last.count = last.ranges.reduce((total, { count }) => total + count, 0)
    } else {
      parts.push(part)
    }
  }
  return parts.length > 0 ? { parts, arranged } : undefined
}

/** An instrumentation in words, as in "clarinet, 2 violins, viola and cello" for "cl 2vn va vc". */
export function describeInstrumentation(tag: string): string | undefined {
  const instrumentation = parseInstrumentation(tag)
  return instrumentation && list(instrumentation.parts.map(describePart))
}

/** What musicians call an instrumentation, as in "string quartet", if it has a name of its own. */
export function nameInstrumentation(tag: string): string | undefined {
  const instrumentation = tag
    .trim()
    .split(/\s+/)
    .filter((word) => word !== '(arr)')
    .join(' ')
  return Object.hasOwn(names, instrumentation)
    ? names[instrumentation]
    : undefined
}

/** The language a code is for, as in "German" for "de". */
export function languageName(code: string): string | undefined {
  return Object.hasOwn(languages, code) ? languages[code] : undefined
}

// "2vn", or "kbd4h" for a keyboard with 4 hands
function parsePart(word: string): InstrumentationPart | undefined {
  const [, count, code, hands] = /^(\d*)(.+?)(?:(\d+)h)?$/.exec(word) ?? []
  if (!code || !Object.hasOwn(instruments, code)) {
    return undefined
  }
  return {
    code,
    count: Number(count || 1),
    ...(hands && { hands: Number(hands) }),
  }
}

function describePart({
  code,
  count,
  hands,
  ranges: open,
}: InstrumentationPart) {
  const [one, several] = instruments[code]
  const name = count === 1 ? one : `${count} ${several}`
  if (open) {
    const given = open.map((range) =>
      range.count === 1
        ? ranges[range.code]
        : `${range.count} ${ranges[range.code]}`,
    )
    return `${name} (${list(given)})`
  }
  return hands ? `${name} ${hands} hands` : name
}

const list = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
    : items[0]
