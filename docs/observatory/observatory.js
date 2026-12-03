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
