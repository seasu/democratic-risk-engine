function refreshShortcut() {
  const done = getLearningProgress();
  const earned = done >= 3;
  document.querySelector('#shortcut').hidden = !earned;
  document.querySelector('#learning-status').textContent = earned
    ? '已取得「證據追跡者」。你的決議門檻觀測捷徑已開啟。'
    : '完成《失落的一席》可在這裡收藏決議門檻觀測捷徑。';
  const progressLabel = document.querySelector('#obs-progress-label');
  if (progressLabel) {
    progressLabel.textContent = done
      ? `本機修煉進度：已完成 ${done} / 6 站`
      : '本機修煉進度：0 / 6 站（無須通關仍可直接使用上方工具）';
  }
  document.querySelectorAll('#obs-chips i').forEach((dot, idx) => {
    dot.classList.toggle('done', idx < done);
  });
}
refreshShortcut();
window.addEventListener('pageshow', refreshShortcut);
window.addEventListener('storage', refreshShortcut);

async function showEvidence() {
  const status = document.querySelector('#evidence-status');
  try {
    const response = await fetch('../journey/evidence.json');
    if (!response.ok) throw new Error('Evidence unavailable');
    const records = await response.json();
    const entries = records.map(record => {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = record.source.locator;
      const claim = document.createElement('p');
      claim.textContent = record.claim;
      const metadata = document.createElement('p');
      metadata.className = 'ev-meta';
      metadata.textContent = [record.source.publisher, record.source.version, record.source.retrievedOn + ' 查閱'].join(' · ');
      const limits = document.createElement('ul');
      for (const note of record.limitations) {
        const item = document.createElement('li');
        item.textContent = note;
        limits.append(item);
      }
      const original = document.createElement('a');
      original.href = record.source.url;
      original.textContent = '查閱官方原文';
      details.append(summary, claim, metadata, limits, original);
      return details;
    });
    document.querySelector('#evidence-list').replaceChildren(...entries);
    status.textContent = entries.length ? '共 ' + entries.length + ' 筆來源紀錄' : '目前沒有來源紀錄。';
  } catch {
    status.textContent = '暫時無法讀取來源紀錄，可直接查閱下方官方來源。';
  }
}
showEvidence();

function initStressLab() {
  const engine = window.dreResilience;
  const presetsRoot = document.querySelector('#sr-presets');
  if (!engine || !presetsRoot) return;

  const byId = id => document.getElementById(id);
  const fields = {
    statutorySeats: byId('sr-stat'),
    activeSeats: byId('sr-active'),
    expiringSeats: byId('sr-exp'),
    nominationStatus: byId('sr-nom'),
    confirmationStatus: byId('sr-conf'),
    denominatorBasis: byId('sr-denom'),
    quorumRule: byId('sr-ratio'),
    backupMechanism: byId('sr-backup'),
    remedyOrganStatus: byId('sr-remedy'),
  };

  let swapped = false;
  let activeScenarioId = engine.SCENARIOS[0].id;

  const presetButtons = engine.SCENARIOS.map(scenario => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scenario-btn';
    btn.dataset.scenario = scenario.id;
    btn.setAttribute('aria-pressed', 'false');
    const title = document.createElement('strong');
    title.textContent = scenario.title;
    const tag = document.createElement('span');
    tag.textContent = scenario.tag;
    btn.append(title, tag);
    btn.addEventListener('click', () => applyScenario(scenario));
    presetsRoot.append(btn);
    return btn;
  });

  const backupGrid = byId('sr-backup-grid');
  if (backupGrid) {
    const order = ['acting_chair', 'limited_holdover', 'prevetted_reserve', 'alternate_selector', 'unlimited_executive_interim'];
    for (const key of order) {
      const b = engine.BACKUP_META[key];
      if (!b) continue;
      const card = document.createElement('article');
      card.className = 'backup-item' + (b.oversightRisk ? ' risk' : '');
      const h = document.createElement('h4');
      h.textContent = b.name;
      const list = document.createElement('dl');
      for (const [dtText, ddText] of [
        ['民主正當性', b.legitimacy],
        ['獨立性', b.independence],
        ['期限與退場', b.sunset],
        ['濫用風險', b.abuseRisk],
      ]) {
        const dt = document.createElement('dt');
        dt.textContent = dtText;
        const dd = document.createElement('dd');
        dd.textContent = ddText;
        list.append(dt, dd);
      }
      card.append(h, list);
      backupGrid.append(card);
    }
  }

  function readParams() {
    const num = el => (el.value.trim() === '' ? NaN : el.valueAsNumber);
    return {
      statutorySeats: num(fields.statutorySeats),
      activeSeats: num(fields.activeSeats),
      expiringSeats: num(fields.expiringSeats),
      nominationStatus: fields.nominationStatus.value,
      confirmationStatus: fields.confirmationStatus.value,
      denominatorBasis: fields.denominatorBasis.value,
      quorumRule: fields.quorumRule.value,
      backupMechanism: fields.backupMechanism.value,
      remedyOrganStatus: fields.remedyOrganStatus.value,
      actorLabels: swapped
        ? { executive: '乙陣營', legislature: '甲陣營' }
        : { executive: '甲陣營', legislature: '乙陣營' },
    };
  }

  const stateGlyph = { ok: '✓', warn: '◆', fail: '✕', risk: '!', unknown: '?' };

  function renderStress() {
    const params = readParams();
    const res = engine.evaluateResilience(params);
    const out = byId('sr-output');
    out.dataset.status = res.status;
    byId('sr-badge').textContent = res.badge;
    byId('sr-result').textContent = res.label;
    byId('sr-summary').textContent = res.summary;
    byId('sr-seats').textContent =
      res.postTransitionSeats === null
        ? '轉銜後可用席次：未知'
        : `轉銜後可用席次：${res.postTransitionSeats} / ${res.statutorySeats} 席` +
          (res.thresholdCheck && res.thresholdCheck.required
            ? `（假設門檻 ${res.thresholdCheck.required} 席）`
            : '');

    const chainEl = byId('sr-chain');
    chainEl.replaceChildren(
      ...res.dependencyChain.map(item => {
        const li = document.createElement('li');
        li.className = 'dep-step';
        li.dataset.state = item.state;
        const mark = document.createElement('span');
        mark.className = 'dep-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = stateGlyph[item.state] || '?';
        const body = document.createElement('div');
        const head = document.createElement('strong');
        head.textContent = `0${item.step} ${item.node}`;
        const desc = document.createElement('p');
        desc.textContent = item.explanation;
        body.append(head, desc);
        li.append(mark, body);
        return li;
      })
    );
    byId('sr-limit').textContent = res.limitations[0] || '';
    const symNote = byId('symmetry-note');
    if (symNote) {
      symNote.textContent = swapped
        ? `已互換角色標籤：目前結果維持「${res.label}」，驗證規則對各方完全對稱。`
        : '對稱檢驗：點擊互換角色，同一規則結果完全一致。';
    }
    presetButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.scenario === activeScenarioId));
    });
  }

  function applyScenario(scenario) {
    activeScenarioId = scenario.id;
    for (const [key, value] of Object.entries(scenario.params)) {
      if (fields[key]) fields[key].value = String(value);
    }
    renderStress();
  }

  for (const el of Object.values(fields)) {
    el.addEventListener('input', () => {
      activeScenarioId = '';
      renderStress();
    });
  }

  const swapBtn = byId('swap-actors');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      swapped = !swapped;
      swapBtn.setAttribute('aria-pressed', String(swapped));
      byId('swap-label').textContent = swapped
        ? '角色視角：乙陣營（提名）／甲陣營（同意）'
        : '角色視角：甲陣營（提名）／乙陣營（同意）';
      renderStress();
    });
  }

  applyScenario(engine.SCENARIOS[0]);
}
initStressLab();
