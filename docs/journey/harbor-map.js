'use strict';

const harborSize = { width: 1100, height: 700 };
const harborBounds = { left: 104, right: 1000, top: 112, bottom: 596 };
const harborEntrance = { x: 501, y: 540 };

// Map coordinates are shared by the painting, camera, movement and events.
const archiveStations = [
  { name: '點名桌', guardian: '象靈', beast: 'elephant', item: '點名表', x: 244, y: 381, guidance: '沿碼頭往西，到檔案街找點名表。' },
  { name: '更正臺', guardian: '虎靈', beast: 'tiger', item: '簽認版', x: 510, y: 211, guidance: '往北走到石階廣場，找簽認補登單。' },
  { name: '收訊臺', guardian: '豹靈', beast: 'leopard', item: '查證章', x: 855, y: 446, guidance: '沿東邊步道走到海岬，查證新消息。' },
  { name: '潮口告示亭', guardian: '獅靈', beast: 'lion', item: '公告時間線', x: 622, y: 545, guidance: '新任務：到潮口告示亭追查一則過時的停航消息。' },
  { name: '防波堤巡查點', guardian: '豹靈', beast: 'leopard', item: '範圍核對表', x: 922, y: 344, guidance: '到防波堤巡查點確認哪些碼頭受影響。' },
  { name: '港報局', guardian: '虎靈', beast: 'tiger', item: '更正公報', x: 639, y: 226, guidance: '把證據帶到港報局，編成可供居民核對的更正公告。' }
];
const harborChapters = [
  { title: '失落的一席', end: 3, achievement: '證據追跡者' },
  { title: '錯時的公告', end: 6, achievement: '港灣校訂員' }
];
const archiveGuide = { name: '檔案員', x: 429, y: 482 };
const harborLandmarks = [
  {
    name: '舊燈塔', beast: 'lion', x: 859, y: 186,
    story: '天還亮著，燈塔先試點了三次。銅牌記著每次亮燈的時間，風可以吹走傳聞，卻吹不走這份紀錄。'
  },
  {
    name: '潮汐留言板', x: 718, y: 540,
    story: '木板上釘著兩張航班告示。較新的那張補了日期和簽名，較舊的那張也留了下來，好讓下一班船能核對。'
  }
];

const harborCoast = [[82, 73], [211, 49], [309, 83], [468, 52], [590, 73], [770, 46],
    [1012, 62], [1047, 122], [1038, 555], [987, 631], [858, 641], [755, 624],
    [619, 658], [511, 625], [339, 651], [194, 625], [86, 647], [59, 560], [60, 151]];
const westRoad = [[501, 582], [501, 507], [431, 480], [350, 420], [244, 382], [167, 319]];
const eastRoad = [[368, 419], [442, 326], [510, 212], [625, 226], [743, 201], [859, 186], [874, 310], [855, 446], [718, 540], [625, 564], [501, 582]];
const harborRoads = [westRoad, eastRoad, [[874, 310], [922, 344]]];
const harborBuildings = [[193, 315, '#38666a'], [277, 299, '#587c75'],
  [458, 137, '#8d5e4a'], [586, 147, '#89694c'], [900, 379, '#3b6367']];

function paintHarbor(canvas, progress) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const { width, height } = harborSize;
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function shape(points, fill) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function road(points, lineWidth, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const sea = ctx.createLinearGradient(0, 0, 55, height);
  sea.addColorStop(0, '#124956');
  sea.addColorStop(1, '#12353a');
  rect(0, 0, width, height, sea);
  for (let row = 0; row < 18; row++) {
    for (let col = 0; col < 18; col++) {
      const x = (col * 69 + row * 39) % width;
      const y = row * 41 + (col % 4) * 6;
      rect(x, y, 13 + (col % 5) * 6, 2, col % 3 ? '#39818a72' : '#90b3a982');
      rect(x + 17, y + 7, 9, 1, '#57909d77');
    }
  }

  shape(harborCoast.map(([x, y]) => [x, y + 10]), '#719488');
  shape(harborCoast, '#bca879');
  shape([[98, 97], [218, 68], [337, 103], [477, 71], [605, 92], [783, 65],
    [996, 81], [1023, 131], [1018, 549], [970, 603], [868, 615], [755, 604],
    [625, 628], [521, 604], [337, 624], [196, 603], [102, 622], [77, 542], [78, 168]], '#49634a');
  for (let i = 0; i < 100; i++) {
    const x = 108 + (i * 173) % 880;
    const y = 112 + (i * 127) % 476;
    rect(x, y, 7 + i % 10, 2, i % 3 ? '#617758' : '#93a177');
  }

  for (const path of harborRoads) {
    road(path, 59, '#3b4e3e');
    road(path, 48, '#ac9871');
    road(path, 40, '#bca980');
    road(path, 2, '#d8c79b9c');
  }

  function plaza(x, y, rx, ry, tone) {
    oval(x + 3, y + 5, rx + 4, ry + 4, '#2d4439');
    oval(x, y, rx, ry, '#b7a47d');
    oval(x, y, rx - 5, ry - 5, tone);
    for (let i = -2; i <= 2; i++) rect(x - rx * .75, y + i * ry / 4, rx * 1.5, 2, '#d9c9a05c');
  }
  plaza(244, 375, 88, 52, '#8b8371');
  plaza(510, 209, 83, 62, '#a19581');
  plaza(855, 447, 79, 58, '#878271');
  plaza(501, 540, 83, 57, '#9d8b66');

  for (const [x, y, roof] of harborBuildings) {
    rect(x - 29, y - 4, 64, 44, '#2d4239');
    rect(x - 29, y - 10, 58, 38, '#dbb982');
    shape([[x - 37, y - 11], [x - 20, y - 34], [x + 18, y - 34], [x + 36, y - 11]], roof);
    road([[x - 36, y - 11], [x + 35, y - 11]], 4, '#2d514b');
    rect(x - 8, y + 7, 16, 22, '#615843');
    rect(x - 22, y + 2, 11, 11, '#ffdc8e');
    rect(x + 12, y + 2, 11, 11, '#ffdc8e');
  }

  for (const [x, y] of [[118, 180], [144, 136], [242, 139], [313, 182], [346, 142],
    [352, 246], [390, 191], [367, 542], [273, 546], [180, 513], [125, 455],
    [609, 350], [662, 303], [699, 344], [635, 422], [699, 437], [950, 510],
    [949, 259], [974, 212], [704, 133], [729, 111], [796, 565]]) {
    oval(x + 5, y + 6, 22, 12, '#2b4639a8');
    rect(x - 3, y - 5, 6, 16, '#544835');
    oval(x, y - 12, 18, 16, '#30624e');
    oval(x - 5, y - 17, 12, 10, '#518366');
  }

  for (const [x, y] of [[169, 621], [479, 603], [539, 612], [833, 620], [947, 593]]) {
    rect(x - 17, y, 34, 61, '#544b38');
    rect(x - 14, y, 28, 58, '#a18559');
    for (let i = 4; i < 59; i += 8) rect(x - 14, y + i, 28, 2, '#645943');
  }
  shape([[560, 645], [581, 630], [607, 646], [598, 680], [572, 680]], '#82584b');
  shape([[569, 646], [581, 639], [598, 649], [590, 670], [579, 668]], '#dca86b');

  oval(858, 180, 37, 27, '#758270');
  oval(858, 180, 26, 19, '#b3b1a1');
  rect(847, 129, 21, 42, '#dfd4b0');
  rect(847, 139, 21, 8, '#ac6250');
  rect(844, 123, 27, 14, '#ebcc85');
  rect(841, 120, 33, 5, '#676b65');
  shape([[858, 123], [991, 96], [1010, 154]], '#edda8042');

  rect(700, 511, 34, 21, '#67513a');
  rect(704, 514, 26, 14, '#e7cc93');

  for (const [i, { x, y }] of archiveStations.entries()) {
    oval(x, y - 5, 26, 13, '#343d33');
    rect(x - 20, y - 30, 40, 18, i === 2 ? '#35575a' : '#795c43');
    rect(x - 15, y - 27, 30, 10, i <= progress ? '#ebc97f' : '#789289');
    oval(x, y + 4, 11, 5, i < progress ? '#a7dfa8' : i === progress ? '#f4d08a' : '#827f69');
  }
  return true;
}
