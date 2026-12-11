// Display-only fixture (same 4 entries as sf-week.js). No project data is requested.
const projects = {
  analysis: { name: '軌道解析' },
  observe: { name: '観測研究' },
  software: { name: '解析ソフトウェア' },
  paper: { name: '論文' },
};
const entries = [
  { day: 0, title: '基準ケースを再現', project: 'analysis', points: 3, note: '入力条件・使用した版・実行ログを保存。' },
  { day: 1, title: '観測データの単位を照合', project: 'observe', points: 2, note: '元資料と出力表の単位を照合。' },
  { day: 3, title: '評価手順を自動化', project: 'software', points: 5, note: '同じ入力で評価を再実行できることを確認。' },
  { day: 4, title: '比較結果を図表にまとめる', project: 'paper', points: 8, note: '比較条件と差が読める図表を原稿に追加。' },
];
const milestones = [
  { date: '11/20', kind: 'target', title: '比較条件の確定', project: 'analysis' },
  { date: '11/27', kind: 'target', title: '解析レポート初稿', project: 'software' },
  { date: '12/04', kind: 'deadline', title: '学内発表要旨の提出', project: 'paper' },
];
const days = ['月', '火', '水', '木', '金', '土', '日'];
const $ = s => document.querySelector(s);
const swatch = id => `<i class="sw" data-p="${id}"></i>`;

$('#score').textContent = entries.reduce((n, e) => n + e.points, 0);
$('#count').textContent = entries.length;

$('#project-list').innerHTML = Object.entries(projects).map(([id, p]) =>
  `<li><button type="button" aria-pressed="false">${swatch(id)}<span>${p.name}</span><span class="num">${entries.filter(e => e.project === id).length}</span></button></li>`).join('');

// One column per day: stacked blocks (1 block = 1 pt) in the project's color, cumulative total below.
let sum = 0;
$('#week-grid').innerHTML = days.map((d, i) => {
  const done = entries.filter(e => e.day === i);
  const pts = done.reduce((n, e) => n + e.points, 0);
  sum += pts;
  const blocks = done.map(e => `<span class="stack" data-p="${e.project}" style="--pt:${e.points}" title="${e.title} ${e.points} pt"></span>`).join('');
  return `<div class="day${i === 6 ? ' today' : ''}"><div class="bars">${blocks}</div>
    <div class="day-label">${d} <span class="num">${9 + i}</span></div>
    <div class="day-pts num">${pts ? '+' + pts : '–'}</div><div class="day-sum num">${sum}</div></div>`;
}).join('') + `<div class="day-legend"><span></span><span>日付</span><span>当日</span><span>累計</span></div>`;

$('#entries').innerHTML = entries.slice().reverse().map(e =>
  `<tr><td class="num">11/${9 + e.day}</td><td><details><summary>${e.title}</summary><p>${e.note}</p></details></td><td class="proj">${swatch(e.project)}${projects[e.project].name}</td><td class="r num">${e.points} pt</td></tr>`).join('');

$('#milestones').innerHTML = milestones.map(m =>
  `<tr><td class="num">${m.date}</td><td class="kind"><span class="mark ${m.kind}" data-p="${m.project}"></span>${m.kind === 'deadline' ? '正式締切' : '目標日'}</td><td>${m.title}<small>${projects[m.project].name}</small></td></tr>`).join('');

function render() {
  const theme = location.hash === '#dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  for (const a of document.querySelectorAll('.study-bar a')) {
    if (a.hash === '#' + theme) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('hashchange', render);
render();
