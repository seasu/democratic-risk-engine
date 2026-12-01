'use strict';

const byId = id => document.getElementById(id);
const storageKey = 'dre.civic-journey.chapter-one.v1';
const taskIds = ['trial', 'revision', 'transfer'];
const saveStatus = byId('save-status');
const dialog = byId('station-dialog');
const tasks = Array.from(dialog.querySelectorAll('.station-task'));
const reward = byId('reward');
const guide = byId('guide');
const correction = byId('correction');
let completed = 0;
let openTask = -1;
let latestReward = -1;
let checkedSeats = 0;
let replaying = false;
let closeTarget = null;

function parseProgress(value) {
  const limit = archiveStations.length;
  return /^[0-9]$/.test(value ?? '') && Number(value) <= limit ? Number(value) : 0;
}

function showStorageUnavailable() {
  saveStatus.textContent = '無法使用瀏覽器儲存。關閉或重新整理本頁後，進度會消失。';
}

try {
  completed = parseProgress(localStorage.getItem(storageKey));
} catch {
  showStorageUnavailable();
}

const archive = createArchive({ scene: byId('scene'), onInteract: openStation });

function renderProgress() {
  const total = archiveStations.length;
  byId('progress-text').textContent = completed + ' / ' + total + ' 件線索';
  const hasAchievement = completed === total || replaying;
  byId('locked').hidden = hasAchievement;
  byId('unlocked').hidden = !hasAchievement;
  byId('replay').hidden = completed !== total;
  byId('cultivation').dataset.level = String(completed);
  byId('cultivation-score').textContent = completed + ' / ' + total;
  for (const item of document.querySelectorAll('.item')) {
    const index = Number(item.dataset.item);
    const collected = index < completed;
    item.classList.toggle('collected', collected);
    item.textContent = (collected ? '✓ ' : '○ ') + archiveStations[index].item;
  }
  archive.setProgress(completed);
}

function openStation(index) {
  openTask = index;
  const talking = index === archiveStations.length;
  byId('station-title').textContent = talking ? archiveGuide.name : archiveStations[index].name;
  guide.hidden = !talking;
  tasks.forEach((task, i) => { task.hidden = i !== index; });
  reward.hidden = true;
  dialog.showModal();
  byId('station-title').focus();
}

dialog.addEventListener('close', () => {
  if (latestReward >= 0) {
    archive.celebrate(latestReward);
    latestReward = -1;
  }
  openTask = -1;
  (closeTarget ?? byId('scene')).focus({ preventScroll: true });
  closeTarget = null;
});

for (const link of dialog.querySelectorAll('[data-book]')) {
  link.addEventListener('click', () => {
    closeTarget = byId('book');
    dialog.close();
  });
}

function scoreAttendance(observed, denominator) {
  return threshold({ denominator, numerator: 1, divisor: 2, strict: true, observed });
}

const seats = Array.from(dialog.querySelectorAll('.seat'));
for (const seat of seats) {
  seat.dataset.number = seat.textContent;
  seat.addEventListener('click', () => {
    if (seat.getAttribute('aria-pressed') === 'true') return;
    seat.setAttribute('aria-pressed', 'true');
    seat.textContent = '✓';
    checkedSeats++;
    byId('roster-status').textContent = '已核對 ' + checkedSeats + ' 個出席記號。';
  });
}

byId('receive').addEventListener('click', event => {
  event.currentTarget.setAttribute('aria-expanded', 'true');
  event.currentTarget.textContent = '訊號已接收';
  byId('incoming').hidden = false;
  byId('transfer').hidden = false;
});

const original = scoreAttendance(seats.length, dialog.querySelector('.roster').childElementCount);
const corrected = scoreAttendance(5, 8);
const pending = scoreAttendance(6, null);
const checks = [
  answer => checkedSeats < seats.length
    ? { message: '先點開仍亮著的座位，把出席記號核對完。' }
    : answer === original.status
    ? { passed: true, message: '嚴格過半需要 ' + original.required + ' 人。4 人只等於一半。' }
    : { message: '再試一次。4 人正好是 8 人的一半。規則要求超過一半。' },
  answer => {
    if (!correction.checked) return { message: '請先比對簽認版，再登錄更正。' };
    return answer === 'correct'
      ? { passed: true, message: '簽認版補上第 5 名出席者，出席門檻已達。兩份原始紀錄都保留。' }
      : { message: '再試一次。簽認版可改變出席結果。其他決議條件需要各自的證據。' };
  },
  answer => answer === pending.status
    ? { passed: true, message: '回報已存檔。資料不足，判讀暫列未知。' }
    : { message: '再試一次。先找會議規則、適用分母和原始點名紀錄。' }
];

for (const [index, id] of taskIds.entries()) {
  const form = byId(id);
  const feedback = byId(id + '-feedback');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (openTask !== index || index > completed) return;
    const result = checks[index](new FormData(form).get(id));
    if (!result.passed) {
      feedback.textContent = result.message;
      return;
    }

    const collected = index === completed;
    if (collected) {
      latestReward = index;
      completed++;
      if (!replaying) {
        try {
          completed = Math.max(completed, parseProgress(localStorage.getItem(storageKey)));
          localStorage.setItem(storageKey, String(completed));
        } catch {
          showStorageUnavailable();
        }
      }
      renderProgress();
    }
    feedback.textContent = '';
    tasks[index].hidden = true;
    byId('reward-title').textContent = (collected ? '線索入袋｜' : '再次核對｜') + archiveStations[index].item;
    byId('reward-feedback').textContent = result.message;
    byId('reward-next').textContent = collected
      ? (archiveStations[completed]
          ? archiveStations[completed].name + '的燈亮了。回到地圖繼續探索。'
          : '成就解鎖｜證據追跡者。個人觀測台已開啟。')
      : '已收集的線索留在線索袋。';
    const reachedBreakthrough = collected && completed === archiveStations.length;
    reward.classList.toggle('breakthrough', reachedBreakthrough);
    byId('breakthrough').hidden = !reachedBreakthrough;
    reward.hidden = false;
    byId('reward-title').focus();
  });
}

function renderComparison() {
  byId('comparison').textContent = correction.checked
    ? '紀錄 A｜4 人，未達門檻。簽認版 B｜5 人，已達門檻。假設門檻維持 ' + corrected.required + ' 人。'
    : '紀錄 A｜4 人，未達 ' + original.required + ' 人的門檻。勾選簽認版可比較。';
  byId('comparison').classList.toggle('corrected', correction.checked);
}

correction.addEventListener('change', renderComparison);
renderComparison();
renderProgress();
byId('game').hidden = false;

byId('replay').addEventListener('click', () => {
  replaying = true;
  completed = 0;
  checkedSeats = 0;
  for (const id of taskIds) {
    byId(id).reset();
    byId(id + '-feedback').textContent = '';
  }
  for (const seat of seats) {
    seat.setAttribute('aria-pressed', 'false');
    seat.textContent = seat.dataset.number;
  }
  byId('roster-status').textContent = '已核對 0 個出席記號。';
  byId('receive').setAttribute('aria-expanded', 'false');
  byId('receive').textContent = '接收訊號';
  byId('incoming').hidden = true;
  byId('transfer').hidden = true;
  renderComparison();
  archive.returnToEntrance();
  renderProgress();
  byId('scene').focus();
});

window.addEventListener('storage', event => {
  const saved = parseProgress(event.newValue);
  if (replaying || event.key !== storageKey || saved <= completed) return;
  completed = saved;
  renderProgress();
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
