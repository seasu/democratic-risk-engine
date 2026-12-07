const assert = require('node:assert/strict');
const {
  evaluateResilience,
  evaluateConstitutionalCascade,
  SCENARIOS,
  CASCADE_SCENARIOS,
  BACKUP_META,
} = require('./resilience.js');

const byId = id => SCENARIOS.find(s => s.id === id);
const cascadeById = id => CASCADE_SCENARIOS.find(s => s.id === id);

// 1. All 7 built-in synthetic scenarios from RESEARCH.md produce expected deterministic states
assert.equal(evaluateResilience(byId('normal-rotation').params).status, 'operational');
assert.equal(evaluateResilience(byId('nomination-delay').params).status, 'constrained');
assert.equal(evaluateResilience(byId('repeated-rejection').params).status, 'constrained');
assert.equal(evaluateResilience(byId('overdue-no-vote').params).status, 'constrained');
assert.equal(evaluateResilience(byId('limited-backup-recovery').params).status, 'operational');
assert.equal(evaluateResilience(byId('executive-bypass-risk').params).status, 'oversight_risk');
assert.equal(evaluateResilience(byId('dual-organ-cascade').params).status, 'cascading_risk');

// 2. Party-swap symmetry invariant: swapping actor/party labels never alters output
for (const scenario of SCENARIOS) {
  const sideA = evaluateResilience({ ...scenario.params, actorLabels: { executive: '政黨甲', legislature: '政黨乙' } });
  const sideB = evaluateResilience({ ...scenario.params, actorLabels: { executive: '政黨乙', legislature: '政黨甲' } });
  const neutral = evaluateResilience(scenario.params);
  assert.deepEqual(sideA, sideB, `Party-swap symmetry violated in ${scenario.id}`);
  assert.deepEqual(sideA, neutral, `Actor labels leaked into engine output in ${scenario.id}`);
}

// 3. Unknown denominator MUST return unknown (never fabricate a threshold pass/fail)
const unknownDenom = evaluateResilience({
  ...byId('overdue-no-vote').params,
  denominatorBasis: 'unknown',
});
assert.equal(unknownDenom.status, 'unknown');
assert.equal(unknownDenom.thresholdCheck.status, 'unknown');

// 4. Unknown confirmation when seats expire MUST return unknown
const unknownConfirm = evaluateResilience({
  ...byId('normal-rotation').params,
  confirmationStatus: 'unknown',
});
assert.equal(unknownConfirm.status, 'unknown');
assert.equal(unknownConfirm.postTransitionSeats, null);

// 5. No expiring seats keeps operational even if confirmationStatus is unknown
const zeroExpiring = evaluateResilience({
  ...byId('normal-rotation').params,
  expiringSeats: 0,
  confirmationStatus: 'unknown',
});
assert.equal(zeroExpiring.status, 'operational');

// 6. Active-with-floor denominator basis models statutory minimum floor cleanly
const floorFail = evaluateResilience({
  statutorySeats: 11,
  activeSeats: 9,
  expiringSeats: 4,
  nominationStatus: 'on_time',
  confirmationStatus: 'no_vote_overdue',
  quorumRule: 'half',
  denominatorBasis: 'active_with_floor',
  backupMechanism: 'none',
  remedyOrganStatus: 'functional',
});
assert.equal(floorFail.status, 'constrained');
assert.equal(floorFail.thresholdCheck.required, 6);

// 7. Backup mechanisms comparison metadata is complete and distinguishes oversight risk
assert.equal(BACKUP_META.limited_holdover.oversightRisk, false);
assert.equal(BACKUP_META.prevetted_reserve.oversightRisk, false);
assert.equal(BACKUP_META.alternate_selector.oversightRisk, false);
assert.equal(BACKUP_META.unlimited_executive_interim.oversightRisk, true);
assert.equal(BACKUP_META.acting_chair.restoresVoting, false);

// 8. Combined executive bypass + constrained remedy flags both oversightRisk and remedyBlocked
const bypassNoRemedy = evaluateResilience({
  ...byId('executive-bypass-risk').params,
  remedyOrganStatus: 'constrained',
});
assert.equal(bypassNoRemedy.status, 'oversight_risk');
assert.equal(bypassNoRemedy.oversightRisk, true);
assert.equal(bypassNoRemedy.remedyBlocked, true);

// 9. Invalid inputs rejected cleanly
assert.equal(evaluateResilience({ statutorySeats: 9, activeSeats: 12, expiringSeats: 0 }).status, 'invalid');
assert.equal(evaluateResilience({ statutorySeats: 9, activeSeats: 6, expiringSeats: 7 }).status, 'invalid');
assert.equal(evaluateResilience({ statutorySeats: 0, activeSeats: 0, expiringSeats: 0 }).status, 'invalid');
assert.equal(evaluateResilience({ statutorySeats: 9, activeSeats: 6, expiringSeats: 2, quorumRule: 'bad' }).status, 'invalid');

// 10. Every valid evaluation returns 4 traceable dependency steps and limitations
for (const scenario of SCENARIOS) {
  const res = evaluateResilience(scenario.params);
  assert.equal(res.dependencyChain.length, 4);
  assert.ok(res.limitations.length >= 2);
}

// 11. Multi-organ Constitutional Cascade scenarios (Court x CEC x NCC x Budget x Backups)
assert.equal(evaluateConstitutionalCascade(cascadeById('baseline-healthy').params).status, 'operational');
assert.equal(evaluateConstitutionalCascade(cascadeById('single-cec-stalled').params).status, 'constrained');
assert.equal(evaluateConstitutionalCascade(cascadeById('cec-court-lock').params).status, 'cascading_risk');
assert.equal(evaluateConstitutionalCascade(cascadeById('tri-organ-cascade').params).status, 'systemic_crisis');
assert.equal(evaluateConstitutionalCascade(cascadeById('budget-cut-counterexample').params).status, 'operational');
assert.equal(evaluateConstitutionalCascade(cascadeById('backup-recovery').params).status, 'operational');
assert.equal(evaluateConstitutionalCascade(cascadeById('executive-bypass').params).status, 'oversight_risk');

// 12. Multi-organ cascade party-swap symmetry invariant
for (const sc of CASCADE_SCENARIOS) {
  const a = evaluateConstitutionalCascade({ ...sc.params, actorLabels: { executive: '政黨甲', legislature: '政黨乙' } });
  const b = evaluateConstitutionalCascade({ ...sc.params, actorLabels: { executive: '政黨乙', legislature: '政黨甲' } });
  assert.deepEqual(a, b, `Cascade party-swap symmetry violated in ${sc.id}`);
}

// 13. Multi-organ cascade detects severed judicial remedy & unknown organs honestly
const locked = evaluateConstitutionalCascade(cascadeById('cec-court-lock').params);
assert.ok(locked.cascades.some(c => c.id === 'remedy-severed'));

const unknownCourt = evaluateConstitutionalCascade({
  ...cascadeById('baseline-healthy').params,
  courtSeats: 'unknown',
});
assert.equal(unknownCourt.status, 'unknown');
assert.equal(unknownCourt.organs.court.state, 'unknown');

assert.equal(evaluateConstitutionalCascade({ courtSeats: 20 }).status, 'invalid');
assert.equal(evaluateConstitutionalCascade({ budgetInfo: 'bad' }).status, 'invalid');

console.log(`Resilience engine tests passed (${SCENARIOS.length} single-organ + ${CASCADE_SCENARIOS.length} multi-organ cascade + symmetry + unknown + invalid cases)`);

