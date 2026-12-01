const assert = require('node:assert/strict');
const test = require('node:test');
const Ajv = require('ajv/dist/2020');
const addFormats = require('ajv-formats');
const schema = require('../prototype/evidence.schema.json');
const records = require('../docs/journey/evidence.json');

const validate = addFormats(new Ajv()).compile(schema);

test('published evidence matches the contract and uses unique, resolvable IDs', () => {
  const ids = new Set(records.map(record => record.id));
  assert.equal(ids.size, records.length);
  assert.ok(records.length > 0);
  for (const record of records) {
    assert.ok(validate(record), JSON.stringify(validate.errors));
    for (const reference of [...(record.counterEvidenceIds ?? []), record.supersedes].filter(Boolean)) {
      assert.notEqual(reference, record.id);
      assert.ok(ids.has(reference), reference);
    }
  }
});

test('evidence rejects checked records without sources, assumptions marked checked and bad dates', () => {
  const checked = records[0];
  assert.equal(validate({ ...checked, source: null }), false);
  assert.equal(validate({ ...checked, kind: 'assumption' }), false);
  assert.equal(validate({ ...checked, asOf: '2026-02-30' }), false);
  assert.equal(validate({ ...checked, kind: 'assumption', verification: 'unknown', source: null }), true);
});
