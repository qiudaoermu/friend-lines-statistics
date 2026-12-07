const fs = require('fs');
const path = require('path');

// 读取 scripts/ 下的“第X季.json”，生成：
//   scripts/data/第X季.js   —— 按需加载的季数据（window.__SCRIPTS__）
//   scripts/data/manifest.js —— 季清单（window.__SEASONS__）
// 台词.html 为静态页面，直接引用上面的数据文件。

const scriptsDir = path.join(__dirname, 'scripts');
const dataDir = path.join(scriptsDir, 'data');

const order = ['第一季', '第二季', '第三季', '第四季', '第五季', '第六季', '第七季', '第八季', '第九季', '第十季'];

function cnNum(n) {
  return ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][n] || String(n);
}

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const manifest = [];

for (const season of order) {
  const jsonPath = path.join(scriptsDir, season + '.json');
  if (!fs.existsSync(jsonPath)) {
    console.log('skip (missing):', season);
    continue;
  }
  const raw = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(raw);
  const sentences = data.sentences || [];
  const eps = [...new Set(sentences.map(s => s.ep))].sort((a, b) => a - b);

  // 只保留台词页需要的最小字段，减小体积
  const slim = sentences.map(s => ({ id: s.id, ep: s.ep, text: s.text }));

  const out =
    'window.__SCRIPTS__=window.__SCRIPTS__||{};' +
    'window.__SCRIPTS__[' + JSON.stringify(season) + ']=' +
    JSON.stringify(slim) +
    ';\n';
  fs.writeFileSync(path.join(dataDir, season + '.js'), out, 'utf8');

  manifest.push({
    name: season,
    short: 'S' + String(manifest.length + 1).padStart(2, '0'),
    file: season,
    episodes: eps.length,
    sentences: slim.length,
  });
  console.log(season, '-> scripts/data/' + season + '.js', slim.length, '句 /', eps.length, '集');
}

fs.writeFileSync(
  path.join(dataDir, 'manifest.js'),
  'window.__SEASONS__=' + JSON.stringify(manifest) + ';\n',
  'utf8'
);
console.log('manifest -> scripts/data/manifest.js');
