import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classify, initialState, step, type Status } from './confirmation.ts'

const run = (start: Status | null, readings: Status[], needed = 3) => {
  let s = initialState(start)
  const changes: Status[] = []
  for (const r of readings) {
    const out = step(s, r, needed)
    s = out.state
    if (out.changed) changes.push(s.confirmed!)
  }
  return { s, changes }
}

test('classifica pela distância em relação ao limiar', () => {
  assert.equal(classify(60, 120), 'OCUPADA')
  assert.equal(classify(200, 120), 'LIVRE')
  assert.equal(classify(120, 120), 'LIVRE') // exactly at threshold counts as free
})

test('confirma só após N leituras consecutivas', () => {
  assert.deepEqual(run('LIVRE', ['OCUPADA', 'OCUPADA']).changes, [])
  assert.deepEqual(run('LIVRE', ['OCUPADA', 'OCUPADA', 'OCUPADA']).changes, ['OCUPADA'])
})

test('ruído isolado reinicia a contagem', () => {
  assert.deepEqual(run('LIVRE', ['OCUPADA', 'OCUPADA', 'LIVRE', 'OCUPADA', 'OCUPADA']).changes, [])
})

test('sem estado inicial, confirma o primeiro estado estável', () => {
  assert.deepEqual(run(null, ['LIVRE', 'LIVRE', 'LIVRE']).changes, ['LIVRE'])
})

test('entrada e saída geram exatamente duas mudanças', () => {
  const r = run('LIVRE', ['OCUPADA', 'OCUPADA', 'OCUPADA', 'OCUPADA', 'LIVRE', 'LIVRE', 'LIVRE'])
  assert.deepEqual(r.changes, ['OCUPADA', 'LIVRE'])
})
