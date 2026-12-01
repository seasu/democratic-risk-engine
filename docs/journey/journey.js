'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'dre.civic-journey.chapter-one.v1';
const taskIds = ['trial', 'revision', 'transfer'];
const stops = taskIds.map((_, index) => byId('stop-' + (index + 1)));
const saveStatus = byId('save-status');
const correction = byId('correction');
let completed = 0;

function showStorageUnavailable() {
  saveStatus.textContent = '無法使用瀏覽器儲存。進度可用到本頁關閉或重新整理。';
}

function parseProgress(value) {
  return /^[0-3]$/.test(value ?? '') ? Number(value) : 0;
}

try {
  completed = parseProgress(localStorage.getItem(storageKey));
} catch {
  showStorageUnavailable();
}

function renderProgress() {
  byId('progress').value = completed;
  byId('progress-text').textContent = completed + ' / 3 站完成';
  for (let index = 0; index < stops.length; index++) {
    const stage = byId('stage-' + (index + 1));
    stage.textContent = index < completed ? '已完成' : index === completed ? '可挑戰' : '待探索';
  }
  byId('locked').hidden = completed === stops.length;
  byId('unlocked').hidden = completed !== stops.length;
}

function scoreAttendance(observed, denominator) {
  return threshold({ denominator, numerator: 1, divisor: 2, strict: true, observed });
}

const original = scoreAttendance(4, 8);
const corrected = scoreAttendance(5, 8);
const pending = scoreAttendance(6, null);
const checks = [
  answer => answer === original.status
    ? { passed: true, message: '已完成。嚴格過半需要 ' + original.required + ' 人，4 人只等於一半。' }
    : { message: '再試一次。4 人正好是 8 人的一半，題目的規則要求超過一半。' },
  answer => {
    if (!correction.checked) return { message: '請先勾選簽認版，看看更正對結果有什麼影響。' };
    return answer === 'correct'
      ? { passed: true, message: '已完成。保留原紀錄及更正後紀錄，讓其他人能重現判斷。' }
      : { message: '再試一次。簽認版可改變出席門檻結果，其他決議條件需要各自的證據。' };
  },
  answer => answer === pending.status
    ? { passed: true, message: '已完成。缺少資料時保留未知。成就已取得，可前往個人觀測台。' }
    : { message: '再試一次。只知道出席人數時，先找會議規則、適用分母和原始點名紀錄。' }
];

for (const [index, id] of taskIds.entries()) {
  const form = byId(id);
  const feedback = byId(id + '-feedback');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (index > completed) {
      feedback.textContent = '請先完成前一站，再提交這一站。';
      return;
    }
    const result = checks[index](new FormData(form).get(id));
    feedback.textContent = result.message;
    if (!result.passed || index !== completed) return;
    completed++;
    try {
      completed = Math.max(completed, parseProgress(localStorage.getItem(storageKey)));
      localStorage.setItem(storageKey, String(completed));
    } catch {
      showStorageUnavailable();
    }
    renderProgress();
    if (stops[completed]) stops[completed].open = true;
  });
}
function renderComparison() {
  byId('comparison').textContent = correction.checked
    ? '紀錄 A｜4 人，未達門檻。簽認版 B｜5 人，已達門檻。假設門檻維持 ' + corrected.required + ' 人。'
    : '紀錄 A｜4 人，未達 ' + original.required + ' 人的門檻。勾選簽認版可比較。';
}
correction.checked = completed > 1;
correction.addEventListener('change', renderComparison);
renderComparison();
stops[0].open = completed === 0;
if (stops[completed]) stops[completed].open = true;
renderProgress();
window.addEventListener('storage', event => {
  const saved = parseProgress(event.newValue);
  if (event.key !== storageKey || saved <= completed) return;
  completed = saved;
  renderProgress();
  if (stops[completed]) stops[completed].open = true;
});

const share = byId('share');
share.disabled = false;
share.addEventListener('click', async () => {
  const status = byId('share-status');
  const fallback = byId('manual-share');
  const url = new URL('./', location.href).href;
  const source = 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0000153';
  const card = 'Civic Journey｜失落的一席\n練習辨認門檻、依證據修正判斷，以及保留未知。\n' +
    '虛構會議只供練習。真實法源另見《中央選舉委員會組織法》第 7 條（2026-12-01 查閱）：' + source;
  fallback.hidden = true;
  status.textContent = '';
  if (navigator.share) {
    try {
      await navigator.share({ title: '失落的一席｜Civic Journey', text: card, url });
      status.textContent = '已交由裝置的分享功能處理。';
      return;
    } catch (error) {
      if (error.name === 'AbortError') {
        status.textContent = '已取消分享。';
        return;
      }
    }
  }
  const text = card + '\n章節：' + url;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = '已複製學習卡。';
  } catch {
    const field = byId('share-text');
    field.value = text;
    fallback.hidden = false;
    status.textContent = '裝置無法直接分享或複製。';
    field.focus();
    field.select();
  }
});

async function loadEvidence() {
  const status = byId('evidence-status');
  status.textContent = '正在讀取來源紀錄…';
  try {
    const response = await fetch('evidence.json');
    if (!response.ok) throw new Error('Evidence load failed');
    const records = await response.json();
    const cards = records.map(record => {
      const card = document.createElement('article');
      card.className = 'panel';
      card.id = record.id;

      const title = document.createElement('h3');
      title.textContent = record.source.locator;
      const summary = document.createElement('p');
      summary.textContent = record.claim;
      const provenance = document.createElement('p');
      provenance.className = 'muted';
      provenance.textContent = '已核對官方原文 · ' + record.source.publisher + ' · ' +
        record.source.version + ' · ' + record.source.retrievedOn + ' 查閱';
      const limits = document.createElement('ul');
      for (const limitation of record.limitations) {
        const item = document.createElement('li');
        item.textContent = limitation;
        limits.append(item);
      }
      const link = document.createElement('a');
      link.href = record.source.url;
      link.textContent = '查閱官方原文 ↗';
      card.append(title, summary, provenance, limits, link);
      return card;
    });
    byId('evidence-records').replaceChildren(...cards);
    status.textContent = cards.length > 0 ? '' : '目前沒有來源紀錄。';
  } catch {
    status.textContent = '暫時無法讀取來源紀錄，可使用下方官方來源連結。';
  }
}

loadEvidence();
