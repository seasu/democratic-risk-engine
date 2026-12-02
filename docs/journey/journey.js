'use strict';

const byId = id => document.getElementById(id);
const legacyStorageKey = 'dre.civic-journey.chapter-one.v1';
const storageKey = 'dre.civic-journey.harbor.v2';
const chapterOneEnd = harborChapters[0].end;
const totalQuests = archiveStations.length;
const saveStatus = byId('save-status');
const dialog = byId('station-dialog');
const tasks = Array.from(dialog.querySelectorAll('.station-task'));
const reward = byId('reward');
const guide = byId('guide');
let completed = 0;
let openTask = -1;
let latestReward = -1;
let playAscend = null;
let sound = null;
let replaying = false;
let progressBeforeReplay = 0;
let closeTarget = null;

function parseProgress(value) {
  return /^\d+$/.test(value ?? '') && Number(value) <= totalQuests ? Number(value) : 0;
}

function readSavedProgress() {
  const legacy = Math.min(chapterOneEnd, parseProgress(localStorage.getItem(legacyStorageKey)));
  return Math.max(legacy, parseProgress(localStorage.getItem(storageKey)));
}

function showStorageUnavailable() {
  saveStatus.textContent = '無法使用瀏覽器儲存。關閉或重新整理本頁後，進度會消失。';
}

try {
  completed = readSavedProgress();
} catch {
  showStorageUnavailable();
}

const archive = createArchive({ scene: byId('scene'), onInteract: openStation });

function renderJournal() {
  const list = byId('quest-list');
  const sets = harborChapters.map((chapter, index) => {
    const start = harborChapters[index - 1]?.end ?? 0;
    const held = Math.max(0, Math.min(chapter.end, completed) - start);
    const section = document.createElement('section');
    const title = document.createElement('h4');
    title.textContent = chapter.title + ' · ' + held + ' / ' + (chapter.end - start);
    const tasks = document.createElement('ol');
    for (let i = start; i < chapter.end; i++) {
      const item = document.createElement('li');
      const state = i < completed ? '已完成' : i === completed ? '進行中' : '待解鎖';
      item.textContent = archiveStations[i].name + ' · ' + state;
      if (i === completed) item.className = 'current-quest';
      tasks.append(item);
    }
    section.append(title, tasks);
    return section;
  });
  list.replaceChildren(...sets);
}

function renderProgress() {
  const earned = Math.max(completed, progressBeforeReplay);
  const chapter = harborChapters.find(item => completed < item.end) ?? harborChapters.at(-1);
  byId('chapter-title').textContent = chapter.title;
  document.title = chapter.title + '｜Civic Journey';
  byId('progress-text').textContent = completed + ' / ' + totalQuests + ' 件線索';
  const hasAchievement = earned >= chapterOneEnd;
  byId('locked').hidden = hasAchievement;
  byId('unlocked').hidden = !hasAchievement;
  byId('second-achievement').hidden = earned < totalQuests;
  byId('replay').hidden = replaying || completed < chapterOneEnd;
  byId('resume-journey').hidden = !replaying;
  byId('cultivation').dataset.level = String(Math.min(completed, 3));
  byId('cultivation-score').textContent = completed + ' / ' + totalQuests;
  for (const item of document.querySelectorAll('.item')) {
    const index = Number(item.dataset.item);
    const collected = index < earned;
    item.classList.toggle('collected', collected);
    item.textContent = (collected ? '✓ ' : '○ ') + archiveStations[index].item;
  }
  const notes = byId('field-notes');
  notes.hidden = earned === 0;
  byId('chapter-two-notes').hidden = earned <= chapterOneEnd;
  for (const note of byId('book').querySelectorAll('[data-note]')) {
    note.hidden = Number(note.dataset.note) >= earned;
  }
  renderJournal();
  archive.setProgress(completed);
}

function openStation(index) {
  openTask = index;
  const talking = index === archiveStations.length;
  const landmark = harborLandmarks[index - archiveStations.length - 1];
  byId('station-title').textContent = landmark?.name ?? (talking ? archiveGuide.name : archiveStations[index].name);
  byId('landmark').hidden = !landmark;
  const guardian = archiveStations[index]?.guardian;
  byId('guardian-name').hidden = !guardian;
  byId('guardian-name').textContent = guardian ? guardian + '的試煉' : '';
  if (landmark) byId('landmark-story').textContent = landmark.story;
  guide.hidden = !talking;
  if (talking) {
    byId('guide-dialogue').textContent = completed < chapterOneEnd
      ? '「我得在潮水漲上來前把今晚的紀錄歸檔。點名桌上留了張沒蓋章的表，幫我看看它寫了什麼？」'
      : completed < totalQuests
        ? '「有人拿著全港停航的截圖來問我。潮口告示亭留著兩版公告，去看看當時到底更正了什麼。」'
        : '「更正公報貼好了。居民現在知道西碼頭照常，也能查到這版消息的來源。」';
  }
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

function finishPuzzle(index, message) {
  if (openTask !== index || index > completed) return;
  const collected = index === completed;
  if (collected) {
    latestReward = index;
    completed++;
    if (!replaying) {
      try {
        completed = Math.max(completed, readSavedProgress());
        localStorage.setItem(storageKey, String(completed));
      } catch {
        showStorageUnavailable();
      }
    }
    renderProgress();
  }
  tasks[index].hidden = true;
  byId('reward-title').textContent = (collected ? '線索入袋｜' : '再次核對｜') + archiveStations[index].item;
  byId('reward-feedback').textContent = message;
  const achieved = collected ? harborChapters.find(chapter => chapter.end === index + 1) : null;
  const next = archiveStations[completed];
  let nextMessage = '已收集的線索留在線索袋。';
  if (achieved?.end === chapterOneEnd) {
    nextMessage = '成就解鎖｜證據追跡者。阿汐傳來新任務《錯時的公告》，到潮口告示亭繼續。';
  } else if (achieved) {
    nextMessage = '成就解鎖｜' + achieved.achievement + '。居民可以回查你發布的更正公報。';
  } else if (collected && next) {
    nextMessage = next.name + '的燈亮了。回到地圖繼續探索。';
  }
  byId('reward-next').textContent = nextMessage;
  const reachedBreakthrough = Boolean(achieved);
  reward.classList.toggle('breakthrough', reachedBreakthrough);
  byId('breakthrough').hidden = !reachedBreakthrough;
  byId('guardian-name').hidden = true;
  reward.hidden = false;
  byId('reward-title').focus();
  if (!collected) return;
  if (playAscend && byId('scene').dataset.view === '3d' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    playAscend(Math.min(index + 1, 4), {
      name: archiveStations[index].guardian + ' · ' + archiveStations[index].item,
      final: reachedBreakthrough
    }).then(() => {
      sound?.sfx.victory();
      if (dialog.open) byId('reward-title').focus();
    }).catch(() => {});
  } else sound?.sfx.victory();
}

const soundToggle = byId('sound-toggle');
soundToggle.disabled = true;
import('./ocean-flow/audio.js').then(module => {
  sound = module;
  soundToggle.disabled = false;
  soundToggle.addEventListener('click', () => {
    const enabled = soundToggle.getAttribute('aria-pressed') !== 'true';
    try {
      if (enabled) sound.initAudio();
      sound.setMuted(!enabled);
      soundToggle.setAttribute('aria-pressed', String(enabled));
      soundToggle.textContent = enabled ? '靜音' : '播放《洋流》配樂';
    } catch {
      soundToggle.textContent = '目前無法播放配樂';
    }
  });
}).catch(() => { soundToggle.hidden = true; });
import('./ocean-flow/ascend.js').then(module => { playAscend = module.ascend; }).catch(() => {});

const puzzles = createArchivePuzzles(dialog, finishPuzzle);
const followUp = createHarborQuests(finishPuzzle);
renderProgress();
byId('game').hidden = false;
document.body.classList.add('game-ready');

const gameMenu = byId('game-menu');
const trail = byId('trail');
const fullscreen = byId('fullscreen-toggle');
if (document.fullscreenEnabled && trail.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await trail.requestFullscreen();
      gameMenu.open = false;
      byId('scene').focus();
    } catch {
      fullscreen.textContent = '目前無法切換全螢幕';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? '離開全螢幕' : '進入全螢幕';
  });
}

for (const link of document.querySelectorAll('#game-menu nav a, [data-book]')) {
  link.addEventListener('click', event => {
    gameMenu.open = false;
    if (!document.fullscreenElement || !link.hash) return;
    event.preventDefault();
    document.exitFullscreen().then(() => {
      location.hash = link.hash;
    }).catch(() => {});
  });
}


function restartExploration() {
  gameMenu.open = false;
  puzzles.reset();
  followUp.reset();
  archive.returnToEntrance();
  renderProgress();
  byId('scene').focus();
}

byId('replay').addEventListener('click', () => {
  replaying = true;
  progressBeforeReplay = completed;
  completed = 0;
  restartExploration();
});

byId('resume-journey').addEventListener('click', () => {
  completed = progressBeforeReplay;
  progressBeforeReplay = 0;
  replaying = false;
  try {
    completed = Math.max(completed, readSavedProgress());
  } catch {
    showStorageUnavailable();
  }
  restartExploration();
});

window.addEventListener('storage', event => {
  if (replaying || (event.key !== storageKey && event.key !== legacyStorageKey)) return;
  const saved = event.key === legacyStorageKey
    ? Math.min(chapterOneEnd, parseProgress(event.newValue)) : parseProgress(event.newValue);
  if (saved <= completed) return;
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
