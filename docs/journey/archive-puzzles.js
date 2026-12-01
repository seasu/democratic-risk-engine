'use strict';

function createArchivePuzzles(dialog, onSolved) {
  const get = id => dialog.querySelector('#' + id);
  const totalSeats = 8;
  const recordedSeats = new Set([1, 2, 4, 6]);
  const signedSeat = 7;

  function attendance(observed, denominator = totalSeats) {
    return threshold({ denominator, numerator: 1, divisor: 2, strict: true, observed });
  }

  const original = attendance(recordedSeats.size);
  const revised = attendance(recordedSeats.size + 1);
  const unresolved = attendance(null, null);

  function buildSeats(id, activeLabel, choose, showRecorded) {
    const roster = get(id);
    return Array.from({ length: totalSeats }, (_, index) => {
      const number = index + 1;
      const recorded = recordedSeats.has(number);
      const interactive = showRecorded ? !recorded : recorded;
      const tile = document.createElement(interactive ? 'button' : 'span');
      tile.className = interactive ? 'seat' : 'empty-seat';
      tile.textContent = String(number).padStart(2, '0');
      if (interactive) {
        tile.type = 'button';
        tile.setAttribute('aria-label', activeLabel + '第 ' + number + ' 席');
        tile.setAttribute('aria-pressed', 'false');
        tile.addEventListener('click', () => choose(number, tile));
      } else {
        tile.textContent = showRecorded ? '✓ ' + tile.textContent : tile.textContent;
        if (showRecorded) tile.classList.add('recorded-seat');
      }
      roster.append(tile);
      return tile;
    });
  }

  let audited = 0;
  let marker = 0;
  let slipSelected = false;
  let slipPlaced = false;
  let selectedSource = null;
  const filedSources = new Set();
  const originalStamp = get('stamp-original');
  const revisionStamp = get('stamp-revision');
  const finalStamp = get('file-case');
  const slip = get('signed-slip');
  const receiver = get('receive');
  const sources = Array.from(dialog.querySelectorAll('[data-source]'));
  const drawers = Array.from(dialog.querySelectorAll('[data-file]'));

  const originalTiles = buildSeats('original-seats', '核對', (number, tile) => {
    if (tile.getAttribute('aria-pressed') === 'true') return;
    tile.setAttribute('aria-pressed', 'true');
    tile.textContent = '✓ ' + String(number).padStart(2, '0');
    audited++;
    get('roster-status').textContent = '已核對 ' + audited + ' 個出席記號。';
    if (audited === recordedSeats.size) get('threshold-tool').hidden = false;
  }, false);

  const ruler = get('threshold-ruler');
  const rulerTiles = Array.from({ length: totalSeats }, (_, index) => {
    const number = index + 1;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.textContent = String(number);
    tile.setAttribute('aria-label', number + ' 人');
    tile.setAttribute('aria-pressed', 'false');
    tile.addEventListener('click', () => {
      marker = number;
      for (const button of rulerTiles) button.setAttribute('aria-pressed', String(button === tile));
      originalStamp.disabled = number !== original.required;
      get('ruler-feedback').textContent = number === original.required
        ? '最低需 ' + number + ' 人。紀錄 A 有四人，未達門檻。'
        : number < original.required
          ? '標記太低。半數是四人，嚴格過半還要再多。'
          : '可以再往左找。前面已有席位超過四人。';
    });
    ruler.append(tile);
    return tile;
  });

  originalStamp.addEventListener('click', () => {
    if (audited === recordedSeats.size && marker === original.required) {
      onSolved(0, '紀錄 A 有四人出席。門檻尺標在五人，因此這份紀錄的判讀為未達門檻。');
    }
  });

  function placeSlip(number, tile) {
    const feedback = get('comparison');
    if (slipPlaced) return;
    if (!slipSelected) {
      feedback.textContent = '先拿起簽認補登單。';
    } else if (number !== signedSeat) {
      feedback.textContent = '席號不相符。查一下補登單上的號碼。';
    } else {
      slipPlaced = true;
      slipSelected = false;
      slip.disabled = true;
      slip.setAttribute('aria-pressed', 'false');
      tile.setAttribute('aria-pressed', 'true');
      tile.textContent = '✓ ' + String(number).padStart(2, '0');
      get('revision-count').textContent = recordedSeats.size + 1 + ' 人';
      feedback.textContent = '簽認版補上第七席，出席由四人變成五人，達到原本的 ' + revised.required + ' 人門檻。';
      revisionStamp.disabled = false;
    }
  }

  const revisionTiles = buildSeats('revision-seats', '放到', placeSlip, true);
  slip.addEventListener('click', () => {
    slipSelected = !slipSelected;
    slip.setAttribute('aria-pressed', String(slipSelected));
    get('comparison').textContent = slipSelected ? '已拿起補登單。點選對應空席。' : '';
  });

  revisionStamp.addEventListener('click', () => {
    if (slipPlaced) onSolved(1, '紀錄 A 與簽認版 B 已並存。更正只影響出席門檻的判讀，個別表決仍需證據。');
  });

  receiver.addEventListener('click', () => {
    receiver.setAttribute('aria-expanded', 'true');
    receiver.textContent = '訊號已接收';
    get('incoming').hidden = false;
  });

  for (const source of sources) {
    source.addEventListener('click', () => {
      selectedSource = selectedSource === source ? null : source;
      for (const button of sources) button.setAttribute('aria-pressed', String(button === selectedSource));
      get('filing-feedback').textContent = selectedSource ? '已拿起資料卡。點選要放入的檔案夾。' : '';
    });
  }

  for (const drawer of drawers) {
    drawer.addEventListener('click', () => {
      const feedback = get('filing-feedback');
      if (!selectedSource) {
        feedback.textContent = '先拿起一張資料卡。';
        return;
      }
      const sourceType = selectedSource.dataset.source;
      if (drawer.dataset.file !== sourceType) {
        feedback.textContent = drawer.dataset.file === 'verified'
          ? '這張卡無法證明本案。可核對卡片上的出處。'
          : '卡片的出處和檔案夾不相符。再核對會議與來源。';
        return;
      }
      filedSources.add(sourceType);
      drawer.lastElementChild.textContent = '✓ 已放入';
      selectedSource.setAttribute('aria-pressed', 'false');
      selectedSource.disabled = true;
      selectedSource = null;
      const ready = filedSources.size === sources.length;
      finalStamp.disabled = !ready;
      feedback.textContent = ready
        ? '本案原始證據夾仍是空的。缺少本案規則、適用分母與原始出席紀錄。'
        : '資料卡已放入，還有一張要整理。';
    });
  }

  finalStamp.addEventListener('click', () => {
    if (filedSources.size === sources.length && unresolved.status === 'unknown') {
      onSolved(2, '已保留未知。轉傳的六人與前一場會議的規則，都不足以重算本案。');
    }
  });

  function resetTiles(tiles) {
    for (const [index, tile] of tiles.entries()) {
      if (tile.tagName !== 'BUTTON') continue;
      tile.textContent = String(index + 1).padStart(2, '0');
      tile.setAttribute('aria-pressed', 'false');
    }
  }

  function reset() {
    audited = 0;
    marker = 0;
    slipSelected = false;
    slipPlaced = false;
    selectedSource = null;
    filedSources.clear();
    resetTiles(originalTiles);
    resetTiles(revisionTiles);
    for (const button of [...rulerTiles, ...sources, slip]) {
      button.setAttribute('aria-pressed', 'false');
      button.disabled = false;
    }
    for (const drawer of drawers) drawer.lastElementChild.textContent = '空';
    for (const stamp of [originalStamp, revisionStamp, finalStamp]) stamp.disabled = true;
    for (const id of ['ruler-feedback', 'comparison', 'filing-feedback']) get(id).textContent = '';
    get('roster-status').textContent = '已核對 0 個出席記號。';
    get('original-count').textContent = recordedSeats.size + ' 人';
    get('revision-count').textContent = '待補登';
    get('threshold-tool').hidden = true;
    get('incoming').hidden = true;
    receiver.setAttribute('aria-expanded', 'false');
    receiver.textContent = '接收訊號';
  }

  reset();
  return { reset };
}
