const assert = require('node:assert/strict');
const test = require('node:test');
const Ajv = require('ajv/dist/2020');
const addFormats = require('ajv-formats');
const schema = require('../prototype/evidence.schema.json');
const snapshot = require('../docs/observatory/institutions.json');
const journeyRecords = require('../docs/journey/evidence.json');

const validate = addFormats(new Ajv()).compile(schema);
const STATUSES = new Set(['真實', '假設', '未知']);
const CHECKED = new Set(['source_checked', 'corroborated', 'disputed']);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

test('institution evidence matches the contract and does not collide with journey IDs', () => {
  const ids = new Set(snapshot.evidence.map(record => record.id));
  assert.equal(ids.size, snapshot.evidence.length);
  for (const record of journeyRecords) assert.ok(!ids.has(record.id), record.id);
  for (const record of snapshot.evidence) {
    assert.ok(validate(record), record.id + ' ' + JSON.stringify(validate.errors));
    for (const reference of [...(record.counterEvidenceIds ?? []), record.supersedes].filter(Boolean)) {
      assert.notEqual(reference, record.id);
      assert.ok(ids.has(reference), reference);
    }
  }
});

test('every snapshot row is labelled real, assumed or unknown and real rows rest on checked sources', () => {
  const byId = new Map(snapshot.evidence.map(record => [record.id, record]));
  assert.match(snapshot.snapshotDate, DATE);
  assert.ok(snapshot.organs.length >= 4);
  for (const organ of snapshot.organs) {
    assert.ok(organ.rows.length > 0, organ.id);
    for (const row of organ.rows) {
      const where = `${organ.id}: ${row.label}`;
      assert.ok(STATUSES.has(row.status), where);
      for (const id of row.evidenceIds) assert.ok(byId.has(id), `${where} → ${id}`);
      if (row.status === '真實') {
        assert.match(row.asOf ?? '', DATE, where);
        assert.ok(row.evidenceIds.length > 0, where);
        assert.ok(row.evidenceIds.every(id => CHECKED.has(byId.get(id).verification)), where);
      }
      if (row.status === '未知') assert.equal(row.asOf, null, where);
    }
  }
});

test('justice counts after the latest official report stay unknown instead of being filled in', () => {
  const court = snapshot.organs.find(organ => organ.id === 'court');
  const latest = court.rows.find(r => r.label.startsWith('在任大法官人數'));
  assert.equal(latest.status, '真實');
  const row = court.rows.find(r => r.label.startsWith('現任大法官人數'));
  assert.equal(row.status, '未知');
  const record = snapshot.evidence.find(r => r.id === 'court-current-count-unknown');
  assert.equal(record.source, null);
  assert.equal(record.verification, 'unknown');
});
