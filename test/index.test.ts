import assert from 'node:assert/strict'
import test from 'node:test'
import {
  describeInstrumentation,
  instruments,
  languageName,
  languages,
  nameInstrumentation,
  names,
  parseInstrumentation,
} from '../src/index.ts'

test('describes an instrumentation', () => {
  const expected = {
    'cl 2vn va vc': 'clarinet, 2 violins, viola and cello',
    'pf orch': 'piano and orchestra',
    pf: 'piano',
    '2vn va vc (arr)': '2 violins, viola and cello',
    'pf4h orch': 'piano 4 hands and orchestra',
    '2pf8h': '2 pianos 8 hands',
    org4h: 'organ 4 hands',
    pflh: 'piano left hand',
    jzens: 'jazz ensemble',
    cnsrt: 'consort ensemble',
    'pf cho': 'piano and Chinese orchestra',
  }
  for (const [tag, words] of Object.entries(expected)) {
    assert.equal(describeInstrumentation(tag), words)
  }
})

test('reads voices after "open" as ranges', () => {
  const expected = {
    open: 'open part',
    '4open': '4 open parts',
    'open sop': 'open part (treble)',
    'open sop alt ten bass': '4 open parts (treble, alto, tenor and bass)',
    'open 2sop bass': '3 open parts (2 treble and bass)',
    'sop open 2sop alt bass':
      'soprano and 4 open parts (2 treble, alto and bass)',
    'open 2sop alt bass bc':
      '4 open parts (2 treble, alto and bass) and continuo',
  }
  for (const [tag, words] of Object.entries(expected)) {
    assert.equal(describeInstrumentation(tag), words)
  }
})

test('parses an instrumentation', () => {
  assert.deepEqual(parseInstrumentation('2vn va vc (arr)'), {
    parts: [
      { code: 'vn', count: 2 },
      { code: 'va', count: 1 },
      { code: 'vc', count: 1 },
    ],
    arranged: true,
  })
  assert.deepEqual(parseInstrumentation('bc open 2sop bass'), {
    parts: [
      { code: 'bc', count: 1 },
      {
        code: 'open',
        count: 3,
        ranges: [
          { code: 'sop', count: 2 },
          { code: 'bass', count: 1 },
        ],
      },
    ],
    arranged: false,
  })
  assert.deepEqual(parseInstrumentation('2pf8h')?.parts, [
    { code: 'pf', count: 2, hands: 8 },
  ])
})

test('names only the instrumentation itself', () => {
  assert.equal(nameInstrumentation('2vn va vc'), 'string quartet')
  assert.equal(nameInstrumentation('2vn va vc (arr)'), 'string quartet')
  assert.equal(nameInstrumentation('2vn 2va vc'), 'viola quintet')
  assert.equal(nameInstrumentation('vn orch'), undefined)
})

test('tells languages from instruments', () => {
  assert.equal(languageName('de'), 'German')
  assert.equal(languageName('ro'), 'Romanian')
  assert.equal(languageName('vn'), undefined)
  for (const code of Object.keys(languages)) {
    assert.equal(parseInstrumentation(code), undefined)
  }
})

test('gives undefined for anything it does not know', () => {
  for (const tag of ['', ' ', '(arr)', 'und', 'vn xyz', 'constructor', '4']) {
    assert.equal(parseInstrumentation(tag), undefined)
    assert.equal(describeInstrumentation(tag), undefined)
    assert.equal(nameInstrumentation(tag), undefined)
    assert.equal(languageName(tag), undefined)
  }
})

test('has words for every code, and one name for each instrumentation', () => {
  for (const [code, [one]] of Object.entries(instruments)) {
    assert.equal(describeInstrumentation(code), one)
  }
  for (const tag of Object.keys(names)) {
    assert.ok(parseInstrumentation(tag), tag)
  }
  assert.equal(new Set(Object.values(names)).size, Object.keys(names).length)
})
