import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate } from '../src/lib/dps.ts';
import { addCalculation, decodeHistory, encodeHistory, historyLimit } from '../src/lib/history.ts';
import { messages } from '../src/i18n/index.ts';

test('history preserves the latest valid record and ignores old HTML and invalid entries', () => {
  const data = messages.en.sample.replace('Attacks per Second: 1.35', '');
  const saved = JSON.stringify([
    null,
    { data: 'invalid' },
    { name: 'Legacy', data, results: '<p>Old result</p>' },
    { data: data.replaceAll('\n', '\r\n'), results: 'duplicate' },
    { data: messages.es.sample },
  ]);
  const history = decodeHistory(saved);
  assert.equal(history.length, 2);
  assert.equal(history[0].name, 'Legacy');
  assert.equal(history[0].assumedSpeed, true);
  assert.equal(history[0].total, 154.5);
  assert.deepEqual(decodeHistory(encodeHistory(history)), history);
  assert.ok(!encodeHistory(history).includes('Old result'));
});

test('duplicates do not change order or evict a weapon from a full history', () => {
  let history = [];
  for (let i = 0; i < historyLimit + 1; i++) {
    history = addCalculation(history, calculate(messages.en.sample.replace('85-142', `${85 + i}-142`))).history;
  }
  assert.equal(history.length, historyLimit);
  const data = history.at(-1).data.toUpperCase().replaceAll('\n', '\r\n\r\n');
  const duplicate = addCalculation(history, calculate(data));
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.history, history);
  assert.equal(duplicate.result.name, history.at(-1).name);
});
