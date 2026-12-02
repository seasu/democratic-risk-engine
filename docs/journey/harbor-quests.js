'use strict';

const followUpTrials = [
  {
    id: 'publication-timeline',
    cards: [
      ['repost', '4/14 · 轉傳截圖', '居民轉傳 4/12 的公告，標題寫著「全港停航」。'],
      ['original', '4/12 · 原公告', '港務站原稿暫定東、西碼頭都停航。'],
      ['revision', '4/13 · 修正公告', '港務站公布更正，4/15 僅東碼頭維修停航。']
    ],
    slots: [['original', '① 最早'], ['revision', '② 其次'], ['repost', '③ 最晚']],
    retry: '查一下每張卡的發布日期。轉傳日和原公告日是兩回事。',
    button: '收錄公告時間線',
    result: '轉傳最晚，引用的卻是 4/12 舊稿。4/13 的港務站修正才是本次公告的較新版本。'
  },
  {
    id: 'dock-check',
    cards: [
      ['west', '西碼頭巡查牌', '4/15 照常搭船。'],
      ['east', '東碼頭巡查牌', '4/15 維修停航。']
    ],
    slots: [['east', '東碼頭'], ['west', '西碼頭']],
    retry: '這張巡查牌和碼頭不相符。重新核對更正公告的地點。',
    button: '保存巡查結果',
    result: '東碼頭停航，西碼頭照常。把一個碼頭的狀況推到全港，超過了公告說明的範圍。'
  },
  {
    id: 'public-bulletin',
    cards: [
      ['source', '港務站修正版', '4/13 發布，適用日為 4/15。'],
      ['old', '居民轉傳原文', '全港停航。這是舊稿被轉傳的版本。'],
      ['correction', '最新航班提醒', '4/15 東碼頭維修停航，請從照常開放的西碼頭搭船。']
    ],
    slots: [['correction', '更正內容'], ['source', '核對來源'], ['old', '保留原投稿']],
    retry: '欄位和資料卡不相符。更正、來源與被更正的原文各有位置。',
    button: '公開更正公報',
    result: '更正、適用日期、可核對的原始來源與原投稿已放在一起。居民能追查這一版改了什麼。'
  }
];

function createHarborQuests(onSolved) {
  function button(text, cssClass) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = cssClass;
    element.textContent = text;
    return element;
  }

  const resets = followUpTrials.map((trial, index) => {
    const root = document.getElementById(trial.id);
    const deck = document.createElement('div');
    deck.className = 'source-cards';
    deck.setAttribute('role', 'group');
    deck.setAttribute('aria-label', '待放入的資料卡');
    const targets = document.createElement('div');
    targets.className = 'file-tray';
    targets.setAttribute('role', 'group');
    targets.setAttribute('aria-label', '可放置的位置');
    const feedback = document.createElement('p');
    feedback.className = 'feedback';
    feedback.setAttribute('role', 'status');
    const finish = button(trial.button, 'primary');
    finish.disabled = true;
    let selected = null;

    const cards = new Map(trial.cards.map(([id, title, description]) => {
      const card = button('', 'document-card');
      const label = document.createElement('strong');
      const text = document.createElement('span');
      label.textContent = title;
      text.textContent = description;
      card.append(label, text);
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => {
        selected?.setAttribute('aria-pressed', 'false');
        selected = card;
        card.setAttribute('aria-pressed', 'true');
        feedback.textContent = '已拿起「' + title + '」，選擇要放的位置。';
      });
      deck.append(card);
      return [id, card];
    }));

    const slots = trial.slots.map(([id, label]) => {
      const slot = button(label, 'quest-slot');
      const detail = document.createElement('span');
      detail.textContent = '空';
      slot.append(detail);
      slot.addEventListener('click', () => {
        if (!selected) {
          feedback.textContent = '先拿起一張資料卡。';
          return;
        }
        if (selected !== cards.get(id)) {
          feedback.textContent = trial.retry;
          return;
        }
        detail.textContent = '✓ ' + selected.querySelector('strong').textContent;
        selected.setAttribute('aria-pressed', 'false');
        selected.disabled = true;
        selected = null;
        slot.disabled = true;
        finish.disabled = !slots.every(item => item.button.disabled);
        feedback.textContent = finish.disabled ? '已放入，可以繼續整理。' : trial.result;
        if (!finish.disabled) finish.focus();
      });
      targets.append(slot);
      return { button: slot, detail };
    });

    finish.addEventListener('click', () => {
      if (slots.every(item => item.button.disabled)) {
        onSolved(harborChapters[0].end + index, trial.result);
      }
    });
    root.append(deck, targets, feedback, finish);

    return () => {
      selected = null;
      for (const card of cards.values()) {
        card.disabled = false;
        card.setAttribute('aria-pressed', 'false');
      }
      for (const slot of slots) {
        slot.button.disabled = false;
        slot.detail.textContent = '空';
      }
      feedback.textContent = '';
      finish.disabled = true;
    };
  });

  return { reset: () => resets.forEach(reset => reset()) };
}
