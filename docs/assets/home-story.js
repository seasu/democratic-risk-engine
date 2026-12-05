(() => {
  const deck = document.querySelector('#story-deck');
  if (!deck) return;

  const slides = Array.from(deck.querySelectorAll('.slide'));
  const tabs = Array.from(deck.querySelectorAll('.step-tab'));
  const viewport = deck.querySelector('#slides-viewport');
  const prevBtn = deck.querySelector('#story-prev');
  const nextBtn = deck.querySelector('#story-next');
  const nextLabel = deck.querySelector('#story-next-label');
  const counter = deck.querySelector('#story-counter');
  const toggleBtn = deck.querySelector('#story-toggle');

  const DURATION_MS = 6500;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let playing = !reducedMotion;
  let hovered = false;
  let focused = false;
  let timerId = null;

  function restartProgressBar() {
    tabs.forEach((tab, idx) => {
      const fill = tab.querySelector('.step-fill');
      if (!fill) return;
      fill.style.animation = 'none';
      if (idx < current) {
        fill.style.width = '100%';
      } else if (idx > current) {
        fill.style.width = '0%';
      } else if (playing && !hovered && !focused) {
        fill.style.width = '0%';
        void fill.offsetWidth;
        fill.style.animation = `story-progress ${DURATION_MS}ms linear forwards`;
      } else {
        fill.style.width = '100%';
      }
    });
  }

  function clearTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleNext() {
    clearTimer();
    if (!playing || hovered || focused) return;
    timerId = setTimeout(() => {
      goTo((current + 1) % slides.length, false);
    }, DURATION_MS);
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(!playing));
    toggleBtn.textContent = playing ? '暫停輪播' : '繼續播放';
  }

  function goTo(index, userInitiated) {
    const target = ((index % slides.length) + slides.length) % slides.length;
    current = target;

    if (viewport && userInitiated) {
      viewport.setAttribute('aria-live', 'polite');
    } else if (viewport) {
      viewport.setAttribute('aria-live', 'off');
    }

    slides.forEach((slide, idx) => {
      const active = idx === current;
      slide.classList.toggle('is-active', active);
      slide.hidden = !active;
    });

    tabs.forEach((tab, idx) => {
      const active = idx === current;
      tab.classList.toggle('is-active', active);
      tab.classList.toggle('is-done', idx < current);
      tab.setAttribute('aria-selected', String(active));
    });

    if (counter) {
      counter.textContent = `${current + 1} / ${slides.length}`;
    }

    if (nextLabel) {
      nextLabel.textContent = current === slides.length - 1 ? '重播' : '下一頁';
    }

    restartProgressBar();
    scheduleNext();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => goTo(idx, true));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goTo(current - 1, true));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => goTo(current + 1, true));
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      playing = !playing;
      updateToggleUI();
      restartProgressBar();
      scheduleNext();
    });
  }

  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(current + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(current - 1, true);
    }
  });

  deck.addEventListener('mouseenter', () => {
    hovered = true;
    clearTimer();
    restartProgressBar();
  });

  deck.addEventListener('mouseleave', () => {
    hovered = false;
    restartProgressBar();
    scheduleNext();
  });

  deck.addEventListener('focusin', () => {
    focused = true;
    clearTimer();
    restartProgressBar();
  });

  deck.addEventListener('focusout', (e) => {
    if (!deck.contains(e.relatedTarget)) {
      focused = false;
      restartProgressBar();
      scheduleNext();
    }
  });

  // Mobile horizontal swipe support
  let touchStartX = null;
  let touchStartY = null;
  if (viewport) {
    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (touchStartX === null || touchStartY === null) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        goTo(dx < 0 ? current + 1 : current - 1, true);
      }
    }, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimer();
    } else {
      restartProgressBar();
      scheduleNext();
    }
  });

  updateToggleUI();
  goTo(0, false);
})();
