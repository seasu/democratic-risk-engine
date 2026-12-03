'use strict';

(() => {
  const legacyKey = 'dre.civic-journey.chapter-one.v1';
  const saveKey = 'dre.civic-journey.harbor.v2';
  const names = ['點名桌', '更正臺', '收訊臺', '潮口告示亭', '防波堤巡查點', '港報局'];
  const items = ['點名表', '簽認版', '查證章', '公告時間線', '範圍核對表', '更正公報'];
  const isReader = location.pathname.endsWith('/lesson.html');
  if (!isReader && ['#book', '#observation', '#evidence'].includes(location.hash)) {
    location.replace(location.hash === '#observation' ? '../observatory/#personal' : 'lesson.html' + location.hash);
    return;
  }
  let count = 0;
  let persistent = true;
  let modal = null;
  let activeTask = -1;
  let solved = false;

  function progress() {
    try {
      const legacy = localStorage.getItem(legacyKey);
      const current = localStorage.getItem(saveKey);
      count = Math.max(count, /^[0-3]$/.test(legacy) ? Number(legacy) : 0,
        /^[0-6]$/.test(current) ? Number(current) : 0);
    } catch {
      persistent = false;
    }
    return count;
  }

  function complete(index) {
    if (!Number.isInteger(index) || index < 0 || index >= names.length || index > progress()) return false;
    if (modal && index !== activeTask) return false;
    if (index === count) {
      count++;
      try {
        localStorage.setItem(saveKey, String(count));
      } catch {
        persistent = false;
      }
    }
    if (modal) solved = true;
    return true;
  }

  function open(index, onClose) {
    if (modal || !Number.isInteger(index) || index < 0 || index >= names.length || index > progress()) return false;
    activeTask = index;
    solved = false;
    const container = document.createElement('dialog');
    container.setAttribute('aria-label', names[index] + '查證試煉');
    container.id = 'dre-lesson-modal';
    Object.assign(container.style, {
      position: 'fixed', inset: '0', margin: 'auto', width: 'min(35rem, 96vw)',
      height: 'min(40rem, 85dvh)', maxWidth: '96vw', maxHeight: '90dvh', padding: '0',
      border: '2px solid #ac9366', borderRadius: '12px', background: '#242b24', overflow: 'hidden'
    });
    const frame = document.createElement('iframe');
    frame.title = names[index] + '查證試煉';
    frame.id = 'dre-lesson-frame';
    frame.src = 'lesson.html?task=' + index;
    frame.style.cssText = 'width:100%;height:100%;border:0;display:block';
    container.append(frame);
    document.body.append(container);
    modal = container;
    container.addEventListener('close', () => {
      const completedVisit = solved;
      container.remove();
      modal = null;
      activeTask = -1;
      solved = false;
      onClose?.(completedVisit);
    }, { once: true });
    container.showModal();
    return true;
  }

  window.dreLesson = {
    names, items, open, progress, complete,
    close() { modal?.close(); },
    get persistent() { return persistent; }
  };
})();
