'use strict';

const byId = id => document.getElementById(id);
const dialog = byId('station-dialog');
const chapters = ['失落的一席', '錯時的公告'];
const embedded = window.frameElement?.id === 'dre-lesson-frame';
const lesson = embedded ? window.parent.dreLesson : window.dreLesson;
const tasks = Array.from(dialog.querySelectorAll('[data-task]'));
const buttons = [];
let current = -1;

function render() {
  const count = lesson.progress();
  buttons.forEach((button, index) => {
    button.disabled = index > count;
    button.lastElementChild.textContent = index < count ? '已收集 · 重玩' : index === count ? '開始試煉' : '待解鎖';
  });
  byId('field-notes').hidden = count === 0;
  byId('chapter-two-notes').hidden = count < 4;
  for (const note of document.querySelectorAll('[data-note]')) note.hidden = Number(note.dataset.note) >= count;
  byId('locked').hidden = count >= 3;
  byId('unlocked').hidden = count < 3;
  byId('second-achievement').hidden = count < 6;
  byId('session-warning').hidden = lesson.persistent;
  if (!lesson.persistent) byId('save-status').textContent = '無法使用瀏覽器儲存。關閉或重新整理本頁後，進度會消失。';
}

function finish(index, message) {
  if (current !== index || !dialog.open || tasks[index].hidden) return;
  const collected = index === lesson.progress();
  if (!lesson.complete(index)) return;
  tasks[index].hidden = true;
  byId('reward').hidden = false;
  byId('reward-feedback').textContent = message;
  byId('reward-title').textContent = (collected ? '線索入袋｜' : '再次核對｜') + lesson.items[index];
  const next = ['前往更正臺核對補登單。', '去收訊臺查查另一場會議的消息。',
    '成就解鎖｜證據追跡者。阿汐傳來新任務《錯時的公告》。', '到防波堤巡查點查明適用範圍。',
    '把巡查證據帶到港報局。', '成就解鎖｜港灣校訂員。居民可以回查你發布的更正公報。'];
  byId('reward-next').textContent = collected ? next[index] : '已收集的線索留在傳承之書。';
  byId('breakthrough').hidden = !collected || (index !== 2 && index !== 5);
  byId('reward-title').focus();
  render();
}

const puzzles = createArchivePuzzles(dialog, finish);
const followUp = createHarborQuests(finish);
function openTask(index) {
  if (!Number.isInteger(index) || !tasks[index] || index > lesson.progress()) return;
  current = index;
  puzzles.reset();
  followUp.reset();
  byId('station-title').textContent = lesson.names[index];
  tasks.forEach((task, i) => { task.hidden = index !== i; });
  byId('reward').hidden = true;
  dialog.showModal();
  byId('station-title').focus();
}

chapters.forEach((title, chapter) => {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = title;
  const list = document.createElement('ol');
  for (let index = chapter * 3; index < chapter * 3 + 3; index++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.lesson = index;
    button.append(lesson.names[index], document.createElement('span'));
    button.addEventListener('click', () => openTask(index));
    item.append(button);
    list.append(item);
    buttons.push(button);
  }
  section.append(heading, list);
  byId('quest-list').append(section);
});

dialog.addEventListener('close', () => {
  if (embedded) lesson.close();
  else buttons[current]?.focus();
  current = -1;
});
render();
window.addEventListener('storage', render);
const book = document.querySelector('[data-book]');
if (embedded) {
  document.documentElement.classList.add('embedded');
  book.href = 'lesson.html#book';
  book.target = '_blank';
  book.rel = 'noopener';
} else {
  book.addEventListener('click', () => dialog.close());
}
const taskParam = new URLSearchParams(location.search).get('task');
if (/^[0-5]$/.test(taskParam ?? '')) openTask(Number(taskParam));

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
    for (const link of document.querySelectorAll('[data-evidence]')) {
      const recordId = link.dataset.evidence;
      if (byId(recordId)) link.setAttribute('href', '#' + recordId);
    }
    status.textContent = cards.length > 0 ? '' : '目前沒有來源紀錄。';
  } catch {
    status.textContent = '暫時無法讀取來源紀錄，可使用下方官方來源連結。';
  }
}

loadEvidence();
