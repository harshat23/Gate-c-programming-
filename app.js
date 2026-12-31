{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const main = $('#main'), KEY = 'gatec1', byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
const LEVEL = ['', 'Easy', 'Medium', 'Hard'], LET = 'ABCD';
const TYPE = { MCQ: 'MCQ, one correct option', MSQ: 'MSQ, one or more correct options', NAT: 'NAT, type a number' };

/* Saved state. ans: last checked answer, draft: not checked yet, star: saved questions, mocks: old results, mock: running test. */
const fresh = () => ({ ans: {}, draft: {}, star: {}, mocks: [], mock: null, f: {}, at: null });
let S = fresh();
try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY)) || self.claude?.hot?.data || {}) }; } catch (e) { S = { ...S, ...(self.claude?.hot?.data || {}) }; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* Storage is blocked. The site still works until the page is closed. */ } };
self.claude?.hot?.snapshot?.(() => S);
const say = t => { $('#live').textContent = ''; setTimeout(() => $('#live').textContent = t, 50); };

/* Marking */
const given = v => Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '';
const num = v => /^[+-]?(\d+\.?\d*|\.\d+)$/.test(String(v).trim()) ? Number(v) : NaN;
const right = (q, v) => q.type === 'NAT' ? Math.abs(num(v) - q.ans) < 0.005 : given(v) && [].concat(v).sort().join() === q.ans.join();
const score = (q, v) => !given(v) ? 0 : right(q, v) ? q.marks : q.type === 'MCQ' ? -q.marks / 3 : 0;
const status = id => !S.ans[id] ? 'new' : S.ans[id].ok ? 'y' : 'n';

/* Text helpers */
const KW = /(\/\*[\s\S]*?\*\/|\/\/.*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(int|char|float|double|void|unsigned|signed|short|long|struct|union|enum|static|const|register|return|if|else|for|while|do|switch|case|default|break|continue|sizeof|typedef)\b|(^#\w+)/gm;
const paint = c => { let out = '', i = 0; for (const m of c.matchAll(KW)) { out += esc(c.slice(i, m.index)); out += `<span class="${m[1] ? 'c' : m[2] ? 's' : 'k'}">${esc(m[0])}</span>`; i = m.index + m[0].length; } return out + esc(c.slice(i)); };
const para = t => t.split('\n\n').map(p => /^\s{4}/.test(p) ? `<pre class="fig">${esc(p)}</pre>` : `<p class="stem">${esc(p)}</p>`).join('');
const answerText = q => q.type === 'NAT' ? q.ans : q.ans.map(i => LET[i]).join(', ');

/* One question. key makes the ids unique. done shows the solution. */
function card(q, { v, done, key = 'q', head = 'h2', label = '' }) {
  const topic = TOPICS[q.topic][0], off = done ? 'disabled' : '';
  const input = q.type === 'NAT'
    ? `<div class="num"><label for="${key}-n">Your answer (a number)</label><input type="text" inputmode="decimal" autocomplete="off" id="${key}-n" value="${esc(v ?? '')}" ${off}></div>`
    : `<fieldset><legend>${q.type === 'MCQ' ? 'Choose one option' : 'Choose all correct options'}</legend>${q.opts.map((o, i) => {
        const on = [].concat(v ?? []).includes(i), good = done && q.ans.includes(i), bad = done && on && !good;
        return `<label class="o ${good ? 'good' : bad ? 'bad' : ''}"><input type="${q.type === 'MCQ' ? 'radio' : 'checkbox'}" name="${key}-o" value="${i}" ${on ? 'checked' : ''} ${off}><b>${LET[i]}</b><span>${esc(o)}</span>${good ? '<em>Correct</em>' : bad ? '<em>Your choice</em>' : ''}</label>`;
      }).join('')}</fieldset>`;
  const sol = !done ? '' : `<div class="sol"><p class="res ${!given(v) ? '' : right(q, v) ? 'y' : 'n'}">${!given(v) ? 'Not answered.' : right(q, v) ? 'Correct.' : 'Not correct.'} The answer is ${answerText(q)}.</p>
    <h3>Solution</h3><p>${esc(q.ex)}</p><h3>Common mistake</h3><p>${esc(q.trap)}</p>
    <p class="c">${q.check === 'run' ? 'This answer was checked by running C code with gcc.' : 'This answer comes from a rule, not from a program run. ' + esc(q.note)}</p></div>`;
  return `<article class="q"><${head}>${label || 'Question'}</${head}><div class="tags"><b>${topic}</b><span>${MODELS[q.model][0]}</span><span>${TYPE[q.type]}</span><span>${q.marks} mark${q.marks > 1 ? 's' : ''}</span><span>${LEVEL[q.level]}</span></div>
    ${para(q.stem)}${q.code ? `<pre tabindex="0" aria-label="Program">${q.code.startsWith('   ') ? esc(q.code) : paint(q.code)}</pre>` : ''}${input}${sol}</article>`;
}
const read = (q, key) => q.type === 'NAT' ? $(`#${key}-n`).value.trim() : $$(`input[name="${key}-o"]:checked`).map(e => +e.value);

/* Home */
let tr = 0, st = 0;
const bar = (a, b) => `<i class="bar" aria-hidden="true"><u style="width:${b ? a / b * 100 : 0}%"></u></i>`;
const doneIn = l => l.filter(q => status(q.id) === 'y').length;
function trace() {
  const t = TRACES[tr], [line, text, frames] = t.steps[st];
  $('#trace').innerHTML = `<div class="tabs" role="group" aria-label="Example">${TRACES.map((x, i) => `<button data-tr="${i}" aria-pressed="${i === tr}">${x.name}</button>`).join('')}</div>
   <div class="two"><ol aria-label="Code">${t.code.map((c, i) => `<li class="${i === line ? 'on' : ''}">${esc(c)}</li>`).join('')}</ol>
   <div>${frames.map(([n, cells]) => `<div class="frame"><b>${n}</b><div>${cells.map(([k, v, on]) => `<span class="cell ${on ? 'on' : ''}"><small>${k}</small>${v}</span>`).join('')}</div></div>`).join('')}</div></div>
   <p class="say">${esc(text)}</p><div class="row"><button data-st="-1" ${st ? '' : 'disabled'}>Back</button><button class="main" data-st="1">${st < t.steps.length - 1 ? 'Next step' : 'Start again'}</button><span>Step ${st + 1} of ${t.steps.length}</span></div>`;
}
function home() {
  main.innerHTML = `<section class="hero"><div class="wrap"><div><h1>Practise C for GATE, one trace at a time</h1>
    <p>${QUESTIONS.length} questions on the Programming and Data Structures syllabus. Every one has a full solution and shows the common mistake.</p>
    <div class="row"><a class="btn main" href="#practice">${Object.keys(S.ans).length ? 'Continue practice' : 'Start practice'}</a><a class="btn" href="#mock">Take a mock test</a></div></div>
    <div class="trace" id="trace"></div></div></section>
  <section class="wrap"><h2>Your syllabus</h2>${SECTIONS.slice(0, 1).map(([n, ts]) => `<h3>${n}</h3>` + topicGrid(ts)).join('')}<h3 style="margin-top:28px">Recursion and data structures</h3>${topicGrid(SECTIONS.slice(1).flatMap(s => s[1]))}</section>
  <section class="alt"><div class="wrap"><h2>Learn the question models</h2><p>GATE questions on C come in a few forms. Learn how to solve each form, and then practise it.</p><div class="sect">${Object.entries(MODELS).map(([k, m]) => `<a href="#model-${k}"><b>${m[0]}</b><span>${QUESTIONS.filter(q => q.model === k).length}</span></a>`).join('')}</div></div></section>`;
  trace();
}
const topicGrid = ts => `<div class="sect">${ts.map(t => { const l = QUESTIONS.filter(q => q.topic === t), d = doneIn(l); return `<a href="#topic-${t}"><b>${TOPICS[t][0]}</b><span>${d} of ${l.length}</span>${bar(d, l.length)}</a>`; }).join('')}</div>`;

/* Practice */
const F = [['topic', 'Topic', Object.entries(TOPICS).map(([k, v]) => [k, v[0]])], ['model', 'Question model', Object.entries(MODELS).map(([k, v]) => [k, v[0]])],
  ['type', 'Type', [['MCQ', 'MCQ'], ['MSQ', 'MSQ'], ['NAT', 'NAT (number)']]], ['level', 'Level', [['1', 'Easy'], ['2', 'Medium'], ['3', 'Hard']]],
  ['state', 'Status', [['new', 'Not solved yet'], ['n', 'Wrong answers'], ['y', 'Correct answers'], ['star', 'Saved questions']]]];
let list = [], again = false;
const text = q => (q.stem + q.code + (q.opts || []).join(' ') + TOPICS[q.topic][0]).toLowerCase();
function filter() {
  const f = S.f;
  list = QUESTIONS.filter(q => (!f.topic || q.topic === f.topic) && (!f.model || q.model === f.model) && (!f.type || q.type === f.type) && (!f.level || q.level == f.level)
    && (!f.state || (f.state === 'star' ? S.star[q.id] : status(q.id) === f.state)) && (!f.text || text(q).includes(f.text.toLowerCase())));
  if (!list.some(q => q.id === S.at)) S.at = list[0]?.id;
}
function practice() {
  main.innerHTML = `<div class="wrap"><h1>Practice</h1><div class="filters">${F.map(([k, n, o]) => `<label class="f">${n}<select id="f-${k}" data-f="${k}"><option value="">All</option>${o.map(([v, t]) => `<option value="${v}" ${S.f[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}
    <label class="f">Search<input type="search" id="f-text" data-f="text" value="${esc(S.f.text || '')}"></label></div><div id="work"></div></div>`;
  filter(); work();
}
function work() {
  save();
  const w = $('#work'), i = list.findIndex(q => q.id === S.at), q = list[i];
  if (!q) { w.innerHTML = '<h2>No question fits these filters</h2><p>Choose other filters, or show all questions again.</p><button data-a="clear">Clear filters</button>'; return; }
  const a = S.ans[q.id], done = a && !again, v = done ? a.v : S.draft[q.id];
  w.innerHTML = `<details id="all"><summary>Question ${i + 1} of ${list.length}. Show all numbers</summary><ol class="pal">${list.map((x, j) => `<li><button data-go="${x.id}" class="${status(x.id)}" ${j === i ? 'aria-current="true"' : ''} aria-label="Question ${j + 1}, ${{ new: 'not solved', y: 'correct', n: 'wrong' }[status(x.id)]}">${j + 1}</button></li>`).join('')}</ol></details>
   <div style="height:20px"></div>${card(q, { v, done, label: `Question ${i + 1}` })}
   <p class="err" id="err" role="alert"></p><div class="row">${done ? '<button data-a="again">Try again</button>' : '<button class="main" data-a="check">Check answer</button><button data-a="show">Show solution</button>'}
   <button data-a="star" aria-pressed="${!!S.star[q.id]}">${S.star[q.id] ? 'Saved. Remove' : 'Save question'}</button>
   <button data-a="prev" ${i ? '' : 'disabled'}>Previous</button><button data-a="next" class="${done ? 'main' : ''}" ${i < list.length - 1 ? '' : 'disabled'}>Next</button></div>`;
}
const go = id => { S.at = id; again = false; work(); $('.q').scrollIntoView({ block: 'start' }); const h = $('.q h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
const cur = () => byId[S.at];
const act = {
  clear() { S.f = {}; practice(); },
  check() { const q = cur(), v = read(q, 'q'), e = $('#err');
    if (!given(v)) return e.textContent = q.type === 'NAT' ? 'Type a number first.' : 'Choose an option first.';
    if (q.type === 'NAT' && isNaN(num(v))) return e.textContent = 'Type only a number, for example 12 or 9.5.';
    finish(q, v); },
  show() { finish(cur(), S.draft[cur().id] ?? null, true); },
  again() { again = true; delete S.draft[S.at]; work(); },
  star() { S.star[S.at] ? delete S.star[S.at] : S.star[S.at] = 1; work(); $('[data-a=star]').focus(); },
  prev() { go(list[list.findIndex(q => q.id === S.at) - 1].id); },
  next() { go(list[list.findIndex(q => q.id === S.at) + 1].id); }
};
function finish(q, v, shown) {
  /* Looking at the solution counts as not correct, so the question comes back under "Wrong answers". */
  S.ans[q.id] = { v: shown ? null : v, ok: !shown && right(q, v) }; delete S.draft[q.id]; again = false; work();
  const s = $('.sol'); s.tabIndex = -1; s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'nearest' }); say(shown ? 'The solution is open.' : S.ans[q.id].ok ? 'Correct.' : 'Not correct.');
}

/* Models and rules */
const solve = (k, v, n) => `<button data-set="${k}:${v}">Practise ${n} questions</button>`;
const models = () => main.innerHTML = `<div class="wrap"><h1>Question models</h1><p>Each model has its own method. Read the steps, then practise until you can do them without looking.</p>${Object.entries(MODELS).map(([k, [n, d, s, t]]) => `<section class="lst cols" id="m-${k}"><div><h2>${n}</h2><p>${d}</p>${solve('model', k, QUESTIONS.filter(q => q.model === k).length)}</div><div><h3>How to solve it</h3><ol>${s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h3>Common mistake</h3><p>${t}</p></div></section>`).join('')}</div>`;
const notes = () => main.innerHTML = `<div class="wrap"><h1>Key rules</h1><p>Short rules for revision. They follow the order of the syllabus.</p><div class="cols">${SECTIONS.flatMap(s => s[1]).map(k => `<section class="lst"><h2>${TOPICS[k][0]}</h2><ul>${TOPICS[k][1].map(x => `<li>${esc(x)}</li>`).join('')}</ul>${solve('topic', k, QUESTIONS.filter(q => q.topic === k).length)}</section>`).join('')}</div></div>`;

/* Mock test */
const SIZE = { 10: 20, 20: 40, 30: 60 };
let tick, asking = false, last = null;
const shuffle = a => { for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
function pick(n, sec) {
  /* Take questions from the topics in turns, so that no topic fills the test. */
  const ts = shuffle(sec === '' ? Object.keys(TOPICS) : [...SECTIONS[sec][1]]), pools = ts.map(t => shuffle(QUESTIONS.filter(q => q.topic === t))), out = [];
  while (out.length < n && pools.some(p => p.length)) for (const p of pools) if (p.length && out.length < n) out.push(p.pop().id);
  return out;
}
const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function mock() {
  clearInterval(tick);
  if (S.mock) return test();
  if (last) return result(last);
  main.innerHTML = `<div class="wrap"><h1>Mock test</h1><div class="cols"><div><p>The test uses the GATE marking rules. You get 2 minutes for each question on average.</p>
   <label class="f">Length<select id="m-n"><option value="10">10 questions, 20 minutes</option><option value="20">20 questions, 40 minutes</option><option value="30">30 questions, 60 minutes</option></select></label><br>
   <label class="f">Topics<select id="m-s"><option value="">Full syllabus</option>${SECTIONS.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('')}</select></label><br><button class="main" data-m="start">Start the test</button></div>
   <div><h3>Marking</h3><ul><li>A correct answer gives 1 or 2 marks.</li><li>A wrong MCQ loses one third of its marks: 1/3 or 2/3.</li><li>A wrong MSQ or NAT loses nothing.</li><li>An MSQ gives marks only if you choose all correct options and no wrong option.</li><li>The time continues if you close the page.</li></ul></div></div></div>`;
}
function test() {
  const m = S.mock, q = byId[m.ids[m.i]], left = () => Math.max(0, Math.round((m.end - Date.now()) / 1000));
  if (!left()) return submit();
  m.seen[q.id] = 1; save();
  const n = m.ids.filter(id => given(m.v[id])).length;
  main.innerHTML = `<div class="wrap"><h1 class="vh">Mock test</h1><div class="bar2"><span>${n} of ${m.ids.length} answered</span><span class="time" id="time" role="timer" aria-label="Time left">${clock(left())}</span><button data-m="ask">Submit test</button></div>
   ${asking ? `<div class="ask" role="alertdialog" aria-labelledby="ask-t"><p id="ask-t">Submit now? ${m.ids.length - n} questions have no answer. You cannot change answers after this.</p><div class="row"><button class="main" data-m="submit">Submit</button><button data-m="no">Go back to the test</button></div></div>` : ''}
   ${card(q, { v: m.v[q.id], key: 't', label: `Question ${m.i + 1} of ${m.ids.length}` })}<p class="err" id="err" role="alert"></p>
   <div class="row"><button data-m="prev" ${m.i ? '' : 'disabled'}>Previous</button><button class="main" data-m="next" ${m.i < m.ids.length - 1 ? '' : 'disabled'}>Save and next</button><button data-m="mark" aria-pressed="${!!m.mark[q.id]}">${m.mark[q.id] ? 'Remove mark' : 'Mark for review'}</button><button data-m="clr">Clear answer</button></div>
   <ol class="pal" aria-label="All questions">${m.ids.map((id, j) => `<li><button data-mg="${j}" class="${given(m.v[id]) ? 'd' : ''} ${m.mark[id] ? 'm' : ''}" ${j === m.i ? 'aria-current="true"' : ''} aria-label="Question ${j + 1}, ${given(m.v[id]) ? 'answered' : 'not answered'}${m.mark[id] ? ', marked for review' : ''}">${j + 1}</button></li>`).join('')}</ol><p style="margin-top:10px">Blue: answered. Dashed border: marked for review.</p></div>`;
  clearInterval(tick);
  tick = setInterval(() => { const s = left(), e = $('#time'); if (!e) return clearInterval(tick); e.textContent = clock(s); e.classList.toggle('low', s <= 120); if (s === 120) say('2 minutes left.'); if (!s) submit(); }, 1000);
}
const toQ = i => { S.mock.i = i; test(); $('.q').scrollIntoView({ block: 'nearest' }); const h = $('.q h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
const badNum = () => { const q = byId[S.mock.ids[S.mock.i]], v = S.mock.v[q.id]; if (q.type === 'NAT' && given(v) && isNaN(num(v))) { $('#err').textContent = 'Type only a number, for example 12 or 9.5.'; return true; } };
const mk = {
  start() { const n = +$('#m-n').value, ids = pick(n, $('#m-s').value), min = ids.length === n ? SIZE[n] : ids.length * 2; S.mock = { ids, v: {}, mark: {}, seen: {}, i: 0, min, end: Date.now() + min * 60000 }; asking = false; test(); scrollTo(0, 0); },
  prev() { badNum() || toQ(S.mock.i - 1); }, next() { badNum() || toQ(S.mock.i + 1); },
  mark() { const m = S.mock, id = m.ids[m.i]; m.mark[id] ? delete m.mark[id] : m.mark[id] = 1; test(); $('[data-m=mark]').focus(); },
  clr() { delete S.mock.v[S.mock.ids[S.mock.i]]; test(); },
  ask() { if (badNum()) return; asking = true; test(); $('[data-m=submit]').focus(); scrollTo(0, 0); }, no() { asking = false; test(); }, submit() { submit(); },
  fresh() { last = null; mock(); main.focus(); }
};
function submit() {
  clearInterval(tick); const m = S.mock; asking = false;
  const r = { at: Date.now(), ids: m.ids, v: m.v, min: m.min, used: Math.min(m.min, Math.max(1, Math.round(m.min - (m.end - Date.now()) / 60000))) };
  for (const id of m.ids) if (given(m.v[id])) S.ans[id] = { v: m.v[id], ok: right(byId[id], m.v[id]) };
  S.mocks = [r, ...S.mocks].slice(0, 20); S.mock = null; last = r; save();
  if (location.hash === '#mock') { result(r); scrollTo(0, 0); say('The test is finished.'); }
}
const sum = r => { const o = { got: 0, max: 0, y: 0, n: 0, e: 0 }; for (const id of r.ids) { const q = byId[id], v = r.v[id]; if (!q) continue; o.got += score(q, v); o.max += q.marks; !given(v) ? o.e++ : right(q, v) ? o.y++ : o.n++; } return o; };
const f2 = x => String(Math.round(x * 100) / 100);
const stats = a => `<dl class="big">${a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function result(r) {
  const s = sum(r);
  main.innerHTML = `<div class="wrap"><h1>Your score: ${f2(s.got)} of ${s.max}</h1>${stats([['Correct', s.y], ['Wrong', s.n], ['Not answered', s.e], ['Minutes used', r.used]])}
   <div class="row" style="margin-bottom:28px"><button class="main" data-m="fresh">Start a new test</button><a class="btn" href="#progress">My progress</a></div><h2>Check your answers</h2>
   ${r.ids.map((id, i) => { const q = byId[id], v = r.v[id]; return !q ? '' : `<details><summary>Question ${i + 1}, ${TOPICS[q.topic][0]}: ${!given(v) ? 'not answered' : right(q, v) ? 'correct' : 'wrong'} (${f2(score(q, v))} of ${q.marks})</summary>${card(q, { v, done: 1, key: 'r' + i, head: 'h3' })}</details>`; }).join('')}</div>`;
}

/* Progress */
let wipe = false;
function progress() {
  const n = Object.values(S.ans), ok = n.filter(a => a.ok).length, bad = QUESTIONS.filter(q => status(q.id) === 'n');
  main.innerHTML = `<div class="wrap"><h1>My progress</h1>${stats([['Correct', ok], ['Wrong or solution opened', n.length - ok], ['Not tried', QUESTIONS.length - n.length], ['Saved questions', Object.keys(S.star).length]])}
   <div class="row" style="margin-bottom:36px"><button class="main" data-set="state:n" ${bad.length ? '' : 'disabled'}>Practise my wrong answers</button><button data-set="state:star" ${Object.keys(S.star).length ? '' : 'disabled'}>Open saved questions</button></div>
   <h2>Topics</h2>${topicGrid(SECTIONS.flatMap(s => s[1]))}
   <h2 style="margin-top:36px">Mock tests</h2>${S.mocks.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Score</th><th>Correct</th><th>Details</th></tr></thead><tbody>${S.mocks.map((r, i) => { const s = sum(r); return `<tr><td>${new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</td><td>${f2(s.got)} of ${s.max}</td><td>${s.y} of ${r.ids.length}</td><td><button data-old="${i}">Open</button></td></tr>`; }).join('')}</tbody></table></div>` : '<p>No test yet. Take a <a href="#mock">mock test</a> to see your score here.</p>'}
   <div style="margin-top:36px">${wipe ? '<div class="ask" role="alertdialog" aria-labelledby="w-t"><p id="w-t">Delete all your answers, saved questions and test results? You cannot get them back.</p><div class="row"><button data-w="yes">Delete everything</button><button class="main" data-w="no">Keep my progress</button></div></div>' : '<button data-w="ask">Delete my progress</button>'}</div></div>`;
}

/* Pages */
const PAGES = { home, practice, models, notes, mock, progress };
function show(first) {
  clearInterval(tick); wipe = false; asking = false; again = false;
  let h = location.hash.slice(1) || 'home', m;
  if (h === 'main') return main.focus();
  if ((m = /^topic-(\w+)$/.exec(h)) && TOPICS[m[1]]) { S.f = { topic: m[1] }; h = 'practice'; }
  let target;
  if ((m = /^model-(\w+)$/.exec(h)) && MODELS[m[1]]) { target = 'm-' + m[1]; h = 'models'; }
  if (!Object.hasOwn(PAGES, h)) h = 'home';
  PAGES[h]();
  $$('nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (target) $('#' + target).scrollIntoView(); else if (first !== true) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
addEventListener('hashchange', show);
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tr) { tr = +d.tr; st = 0; trace(); $(`[data-tr="${tr}"]`).focus(); }
  if (d.st) { st = (st + +d.st) % TRACES[tr].steps.length; trace(); (st || d.st === '1' ? $('#trace [data-st="' + d.st + '"]') : $('#trace .main')).focus(); say(TRACES[tr].steps[st][1]); }
  if (d.a) act[d.a](); if (d.go) go(d.go);
  if (d.m) mk[d.m](); if (d.mg) badNum() || toQ(+d.mg);
  if (d.set) { const [k, v] = d.set.split(':'); S.f = { [k]: v }; S.at = null; location.hash = 'practice'; }
  if (d.old) { last = S.mocks[+d.old]; if (S.mock) { result(last); scrollTo(0, 0); } else location.hash = 'mock'; }
  if (d.w) { if (d.w === 'yes') { S = fresh(); last = null; save(); } wipe = d.w === 'ask'; progress(); $('[data-w]').focus(); }
});
main.addEventListener('input', e => {
  const t = e.target, k = t.dataset.f;
  if (k) { S.f[k] = t.value; S.at = null; again = false; filter(); work(); say(list.length + ' questions'); }
  else if (/^q-/.test(t.name || t.id)) { S.draft[S.at] = read(cur(), 'q'); $('#err').textContent = ''; save(); }
  else if (/^t-/.test(t.name || t.id)) { const m = S.mock, id = m.ids[m.i]; m.v[id] = read(byId[id], 't'); $('#err').textContent = ''; save(); }
});
main.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q-n') act.check(); });
show(true);
}
