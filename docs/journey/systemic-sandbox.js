'use strict';

(() => {
  const engine = window.dreResilience;
  const root = document.getElementById('sandbox-app');
  if (!engine || !root) return;

  const SAVE_KEY = 'dre.civic-journey.systemic.v1';
  const byId = id => document.getElementById(id);

  const controls = {
    expiringSeats: byId('sb-exp'),
    confirmationStatus: byId('sb-conf'),
    backupMechanism: byId('sb-backup'),
    denominatorBasis: byId('sb-denom'),
    remedyOrganStatus: byId('sb-remedy'),
  };

  let visitedCascading = false;
  let visitedBypass = false;
  let visitedUnknown = false;
  const solved = new Set();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        for (const item of raw.split(',')) {
          if (/^[0-2]$/.test(item)) solved.add(Number(item));
        }
      }
    } catch {
      // Storage unavailable; keep session-only progress.
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, [...solved].sort().join(','));
    } catch {
      // Ignore storage failures cleanly.
    }
  }

  const glyph = { ok: '✓', warn: '◆', fail: '✕', risk: '!', unknown: '?' };

  function currentParams() {
    return {
      statutorySeats: 11,
      activeSeats: 10,
      expiringSeats: Number(controls.expiringSeats.value),
      nominationStatus: controls.backupMechanism.value === 'unlimited_executive_interim' ? 'delayed' : 'on_time',
      confirmationStatus: controls.confirmationStatus.value,
      quorumRule: 'half',
      denominatorBasis: controls.denominatorBasis.value,
      backupMechanism: controls.backupMechanism.value,
      remedyOrganStatus: controls.remedyOrganStatus.value,
    };
  }

  function renderSim() {
    const res = engine.evaluateResilience(currentParams());
    if (res.status === 'cascading_risk') visitedCascading = true;
    if (res.status === 'oversight_risk') visitedBypass = true;
    if (res.status === 'unknown') visitedUnknown = true;

    const panel = byId('sb-readout');
    panel.dataset.status = res.status;
    byId('sb-badge').textContent = res.badge;
    byId('sb-status').textContent = res.label;
    byId('sb-summary').textContent = res.summary;
    byId('sb-seats').textContent =
      res.postTransitionSeats === null
        ? '轉銜後可用席次：未知'
        : `可用席次：${res.postTransitionSeats} / ${res.statutorySeats} 席（假設門檻 ${res.thresholdCheck.required} 席）`;

    byId('sb-chain').replaceChildren(
      ...res.dependencyChain.map(step => {
        const li = document.createElement('li');
        li.dataset.state = step.state;
        const m = document.createElement('span');
        m.className = 'sb-mark';
        m.setAttribute('aria-hidden', 'true');
        m.textContent = glyph[step.state] || '?';
        const txt = document.createElement('span');
        txt.textContent = `${step.node}：${step.explanation}`;
        li.append(m, txt);
        return li;
      })
    );
    updateBadge();
  }

  const challenges = [
    {
      index: 0,
      prompt: '挑戰 1｜制度依賴：將到期席次調至 5 席、審議設為「逾期未表決」、救濟設為「同時受限」觀察結果後，哪一項解讀符合證據與模型？',
      preset: { expiringSeats: 5, confirmationStatus: 'no_vote_overdue', backupMechanism: 'none', denominatorBasis: 'statutory', remedyOrganStatus: 'constrained' },
      options: [
        { ok: false, text: '只要有人到期或政黨立場不同，制度就必然全面崩潰。' },
        { ok: true, text: '正常輪替不會失能；僅當核心機關跌破門檻且救濟機關同步受限時，才形成連鎖失能風險。' },
        { ok: false, text: '反覆否決一定等同違法，因此可直接視為犯罪證據。' },
      ],
      okMsg: '正確！你已辨識「提名／審議 → 席次門檻 → 外部救濟」的依賴鏈，也區分了正常輪替與連鎖風險。',
      retryMsg: '再對照上方四步依賴鏈：正常輪替不會失能，合法否決也不直接等同違法。',
    },
    {
      index: 1,
      prompt: '挑戰 2｜比較備援利弊：切到「無期限行政單方代理」對照「有限延任／預審備援」，為何無期限代理會亮起反向風險？',
      preset: { expiringSeats: 5, confirmationStatus: 'no_vote_overdue', backupMechanism: 'unlimited_executive_interim', denominatorBasis: 'statutory', remedyOrganStatus: 'functional' },
      options: [
        { ok: false, text: '因為它完全不能讓會議湊滿人數。' },
        { ok: true, text: '雖然表面維持了席次，但缺乏落日與立法同意程序，可能產生行政端規避國會監督的反向風險。' },
        { ok: false, text: '因為只有某一個特定政黨才能使用這項條款。' },
      ],
      okMsg: '正確！制度修復必須同時權衡「維持運作」與「防範權力濫用」，規則對任何政黨皆一致。',
      retryMsg: '觀察「備援與監督檢核」欄位：無期限單方代理雖然湊滿了席次，卻缺少期限與國會同意。',
    },
    {
      index: 2,
      prompt: '挑戰 3｜區分情境與證據：將「適用分母」改為「未知」後系統顯示「保留未知」。這代表什麼？',
      preset: { expiringSeats: 5, confirmationStatus: 'no_vote_overdue', backupMechanism: 'none', denominatorBasis: 'unknown', remedyOrganStatus: 'functional' },
      options: [
        { ok: true, text: '模擬只負責在明示假設下算結果；現實中若尚未核實適用分母與原始紀錄，就應誠實標示未知。' },
        { ok: false, text: '模擬結果可直接取代法院判決與官方法源。' },
        { ok: false, text: '只要系統顯示未知，就代表該機關已經違法停擺。' },
      ],
      okMsg: '正確！你已掌握「條件式模擬 ≠ 現實法律判定」，並懂得在缺證據時保留未知。',
      retryMsg: '回看模擬限制：未知代表關鍵法源或資料尚未核實，不能直接等同違法或正常。',
    },
  ];

  function applyPreset(preset) {
    for (const [k, v] of Object.entries(preset)) {
      if (controls[k]) controls[k].value = String(v);
    }
    renderSim();
  }

  function updateBadge() {
    const count = solved.size;
    byId('sb-progress').textContent = `已完成 ${count} / 3 項系統思考驗證`;
    byId('sb-achievement').hidden = count < 3;
    document.querySelectorAll('.sb-challenge').forEach((card, i) => {
      card.dataset.done = String(solved.has(i));
    });
  }

  loadProgress();

  const quizRoot = byId('sb-challenges');
  for (const ch of challenges) {
    const card = document.createElement('article');
    card.className = 'sb-challenge';
    card.dataset.done = String(solved.has(ch.index));

    const header = document.createElement('div');
    header.className = 'sb-ch-head';
    const p = document.createElement('p');
    p.textContent = ch.prompt;
    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.className = 'sb-try';
    demoBtn.textContent = '帶入此情境觀察';
    demoBtn.addEventListener('click', () => applyPreset(ch.preset));
    header.append(p, demoBtn);

    const opts = document.createElement('div');
    opts.className = 'sb-opts';
    const fb = document.createElement('p');
    fb.className = 'feedback';
    fb.setAttribute('role', 'status');
    if (solved.has(ch.index)) fb.textContent = ch.okMsg;

    for (const opt of ch.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sb-opt';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        if (opt.ok) {
          solved.add(ch.index);
          saveProgress();
          fb.textContent = ch.okMsg;
          updateBadge();
        } else {
          fb.textContent = ch.retryMsg;
        }
      });
      opts.append(btn);
    }
    card.append(header, opts, fb);
    quizRoot.append(card);
  }

  for (const el of Object.values(controls)) {
    el.addEventListener('input', renderSim);
  }

  const resetBtn = byId('sb-normal-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () =>
      applyPreset({
        expiringSeats: 4,
        confirmationStatus: 'confirmed',
        backupMechanism: 'none',
        denominatorBasis: 'statutory',
        remedyOrganStatus: 'functional',
      })
    );
  }

  renderSim();
})();
