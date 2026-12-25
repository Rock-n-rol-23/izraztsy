window.tilesRate = E => {
'use strict';
const FOR = '5adbc87';
const { RATE, BUILD, P, LS, parse, t, say, LANG, trail, utcDay, clockText, scrHead, redrawScreen, drawCard, live } = E;
if (!RATE || (FOR && FOR !== BUILD)) return null;
Object.assign(P.TXT.ru, {rateRule: 'В таблицу дня идёт первая победа за день. Время в таблице идёт и на паузе.', rateTip: 'Время в таблице идёт и на паузе.', rateCheck: 'Проверяем результат…', rateOk: 'Результат проверен и сохранён.', rateLate: 'Из-за связи результат не попал в таблицу — остался личный рекорд. Сыграйте заказ ещё раз.', rateClock: 'Часы устройства перевели во время партии: результат не попал в таблицу. Сыграйте заказ ещё раз.', ratePlace: 'Место в таблице дня: {n} из {of}.', rateFirst: 'Место по первой победе дня: {n} из {of}.', rateOwn: 'Только личный рекорд.', rateOff: 'Нет связи: пока только личный рекорд.', rateFast: 'Быстрее {n}% игроков', boardT: 'Таблица дня', boardB: 'Таблица', boardWho: 'Игрок', boardNo: 'Игрок {n}', boardPlace: 'Место', boardN: 'Участников: {n}', boardMed: 'Медиана времени: {a}', boardLoad: 'Загружаем таблицу…', boardNone: 'Таблица пока недоступна.', boardYou: 'вы', hotBoard: 'Доска у двери', sharePlace: 'Моё место сегодня: {n} из {of}.', dataRate: 'Включена таблица дня. После победы на сервер уходят имя игрока из списков игры, случайный номер, время, очки, звёзды и журнал ходов расклада: по нему сервер проверяет результат. Другим игрокам в таблице видны только имя, время и очки. Настоящих имён и адресов почты там нет.', nameSayR: 'Имя составляется из двух слов и числа. Другие игроки видят его в таблице дня.'});
Object.assign(P.TXT.en, {rateRule: 'Your first win of the day goes to the daily board. Board time keeps running while paused.', rateTip: 'Board time keeps running while paused.', rateCheck: 'Checking the result…', rateOk: 'The result is checked and saved.', rateLate: 'The connection was down: this result missed the board and stays a personal record. Play the order again.', rateClock: 'The device clock changed during the game: this result missed the board. Play the order again.', ratePlace: 'Daily board place: {n} of {of}.', rateFirst: 'Place by your first win today: {n} of {of}.', rateOwn: 'Personal record only.', rateOff: 'No connection: personal record only for now.', rateFast: 'Faster than {n}% of players', boardT: 'Daily board', boardB: 'Board', boardWho: 'Player', boardNo: 'Player {n}', boardPlace: 'Place', boardN: 'Players: {n}', boardMed: 'Median time: {a}', boardLoad: 'Loading the board…', boardNone: 'The board is not available yet.', boardYou: 'you', hotBoard: 'Board by the door', sharePlace: 'My place today: {n} of {of}.', dataRate: 'The daily board is on. After a win the game sends your player name from the game’s word lists, a random number, time, score, stars and the log of moves in the deal: the server checks the result against it. Other players see only the name, time and score on the board. It holds no real names or email addresses.', nameSayR: 'The name is built from two words and a number. Other players see it on the daily board.'});
document.head.append(Object.assign(document.createElement('style'), { textContent: '.day-t td, .day-t th { padding-left: 8px; } .day-t td:first-child, .day-t th:first-child { padding-left: 0; width: 2.6em; } .rec.day-t td:nth-child(2) { white-space: normal; overflow-wrap: anywhere; } .day-t td:nth-child(n+3) { white-space: nowrap; font-variant-numeric: tabular-nums; } .day-t .mine td { font-weight: 700; } .day-t .apart td { border-top-width: 3px; } .day-t + .dim-t, .day-n { margin: 12px 0; }' }));
const blank = () => ({ q: [], at: {}, v: {}, day: null, open: '' }), tail = (o, n) => Object.fromEntries(Object.entries(o).slice(-n));
const read = () => { const o = parse(LS.get('tiles-rate')), b = blank(); if (!o || typeof o !== 'object' || Array.isArray(o)) return b; return { q: Array.isArray(o.q) ? o.q.filter(x => x && x.id && x.b) : [], at: o.at && typeof o.at === 'object' ? o.at : {}, v: o.v && typeof o.v === 'object' ? o.v : {}, day: o.day && o.day.d ? o.day : null, open: typeof o.open === 'string' ? o.open : '' }; };
const write = o => LS.set('tiles-rate', JSON.stringify({ ...o, q: o.q.slice(-8), at: tail(o.at, 3), v: tail(o.v, 6) }));
let going = false, fails = 0, hold = 0, timer = 0, off = false, brd = null, loading = '';
const call = async (what, body, more = '') => {
const stop = new AbortController(), wait = setTimeout(() => stop.abort(), 12000);
try { const r = await fetch(RATE + (RATE.includes('?') ? '&' : '?') + 'do=' + what + more, { signal: stop.signal, credentials: 'omit', ...(body ? { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'text/plain' } } : {}) }); return { status: r.status, after: +r.headers.get('retry-after') || 0, json: await r.json().catch(() => null) }; }
catch (e) { return { status: 0 }; } finally { clearTimeout(wait); }
};
let showT = 0;
const show = () => { clearTimeout(showT); const { scr, card, cardAt } = live(), wait = card === 'done' ? 1800 - (performance.now() - cardAt) : 0; if (wait > 0) { showT = setTimeout(show, wait); return; } if (card === 'done' || card === 'order') drawCard(false); if (scr === 'home' || scr === 'rank') redrawScreen(); };
const later = ms => { clearTimeout(timer); timer = setTimeout(flush, ms + 50); };
const placed = (st, d, j) => { if (d && j.place && j.total) { st.day = { d, p: j.place, t: j.total }; st.open = d; } };
async function flush() {
if (!RATE || going || Date.now() < hold) return;
const item = read().q[0];
if (!item) return;
going = true;
const r = await call('result', item.b), j = r.json;
going = false;
if (!(r.status === 200 && j && j.ok) && r.status !== 400) { off = !r.status; fails++; const ms = Math.max((r.after || 0) * 1000, Math.min(5000 * 3 ** (fails - 1), 6e5)); hold = Date.now() + ms; show(); return later(ms); }
fails = 0; off = false; hold = 0;
const st = read();
st.q = st.q.filter(x => x.id !== item.id);
st.v[item.id] = r.status === 400 ? { s: 'rejected' } : { s: j.status, ...(j.reason ? { r: j.reason } : {}), ...(j.place ? { p: j.place, t: j.total } : {}), ...(j.faster != null ? { f: j.faster } : {}) };
if (r.status === 200) placed(st, item.d, j);
brd = null;
write(st); show();
if (st.q.length) later(2500);
}
async function start(c) {
const u = LS.get('tiles-uid');
if (!RATE || !u || !c.lg || read().q.some(x => x.d)) return;
const at = Date.now(), r = await call('start', { u, d: c.date, deal: c.deck, form: 'base', pv: P.pvKey(), rules: P.RULES_V, build: BUILD || 'dev', restart: true }), j = r.json;
if (r.status !== 200 || !j || !j.ok || !j.attempt || Date.now() - at > 8000) return;
const st = read(); st.at[c.id] = { a: j.attempt, t: Date.now() }; write(st);
}
function push(id, body, d) {
const st = read();
if (st.v[id] || st.q.some(x => x.id === id)) return;
const at = d ? st.at[id] : null;
if (d && !at) st.v[id] = { s: 'personal', r: 'nostart' }; else st.q.push({ id, d, b: { ...body, ...(d ? (at.a ? { attempt: at.a, wall: Math.max(0, Date.now() - at.t) } : { attempt: at }) : {}) } });
write(st); fails = 0; hold = 0; flush();
}
function line(id) {
if (!RATE) return '';
const st = read(), v = st.v[id];
if (st.q.some(x => x.id === id)) return t(off ? 'rateOff' : 'rateCheck');
return !v ? '' : v.p ? t(v.s === 'accepted' ? 'ratePlace' : 'rateFirst', { n: v.p, of: v.t }) : t(v.s === 'accepted' ? 'rateOk' : v.r === 'delay' ? 'rateLate' : v.r === 'clock' ? 'rateClock' : 'rateOwn');
}
const faster = id => { const v = RATE ? read().v[id] : null; return v && v.f != null ? v.f : null; };
const isOpen = (d = utcDay()) => !!RATE && read().open === d;
const place = (d = utcDay()) => { const q = RATE ? read().day : null; return q && q.d === d ? q : null; };
function board(full) {
const d = utcDay(), u = LS.get('tiles-uid');
if (!RATE || !u) return null;
const have = brd && brd.d === d ? brd : null;
if ((!have || Date.now() - have.at > 6e4 || (full && have.med === undefined)) && loading !== d) {
loading = d;
(async () => {
const more = '&d=' + d + '&u=' + encodeURIComponent(u), r = await call('board', null, more), ok = r.status === 200 && r.json && r.json.ok, m = ok && r.json.open && full ? await call('norm', null, '&mode=daily' + more) : null;
loading = '';
if (!ok && have) return;
const st = read(), was = st.open === d;
brd = { d, at: Date.now(), data: ok ? r.json : false, ...(full ? { med: (m && m.json && m.json.median) || 0 } : {}) };
if (ok) { const me = r.json.open ? r.json.me || r.json.top.find(q => q.me) : null; if (r.json.open) st.open = d; else if (was) st.open = ''; if (me) st.day = { d, p: me.place, t: r.json.total }; write(st); }
const { scr } = live();
if (scr === 'rank' || (scr === 'home' && was !== (st.open === d))) redrawScreen();
})();
}
return have;
}
addEventListener('online', () => { hold = 0; flush(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) flush(); });
setTimeout(flush, 1500);
function rank() {
const b = board(true), q = b && b.data, sec = ms => clockText(Math.round(ms / 1000)), me = q && q.open && q.me && !q.top.some(r => r.me) ? { ...q.me, me: 2 } : null;
const row = r => `<tr${r.me ? ` class="mine${r.me > 1 ? ' apart' : ''}"` : ''}><td>${r.place}</td><td>${r.alias ? P.nameText(r.alias, LANG) : t('boardNo', { n: r.no })}${r.me ? ` <span class="dim-t">(${t('boardYou')})</span>` : ''}</td><td>${sec(r.time)}</td><td>${say('num', { n: r.score })}</td></tr>`;
return scrHead(t('boardT')) + `<div class="scr-in">${!b ? `<p class="dim-t" role="status">${t('boardLoad')}</p>` : !q || !q.open ? `<p class="dim-t" role="status">${t('boardNone')}</p>` : `<p class="day-n">${t('boardN', { n: q.total })}</p><table class="rec day-t"><thead><tr><th>${t('boardPlace')}</th><th>${t('boardWho')}</th><th>${t('timeT')}</th><th>${t('total')}</th></tr></thead><tbody>${q.top.map(row).join('')}${me ? row(me) : ''}</tbody></table>${b.med ? `<p class="dim-t">${t('boardMed', { a: sec(b.med) })}</p>` : ''}`}<button class="wide-b" data-scr="close">${t(trail.length ? 'back' : 'toGame')}</button></div>`;
}
function won(sc, c, g, m, n) {
const u = LS.get('tiles-uid'), day = m === 'day', hid = c.hr && c.hr.id;
if (!u || !c.lg || c.easy || c.cut || c.bn || m === 'train' || (day && !c.ov) || P.rulesOf(c) !== P.RULES_V) return;
let root = g; while (root.prev) root = root.prev;
push(c.id, { u, mode: day ? 'daily' : 'level', pv: P.pvKey(), rules: P.RULES_V, deal: c.multi ? c.multi.list.map(q => q.deck).join('+') : c.deck, form: c.multi ? c.multi.list[0].form : root.form,
time: Math.round(c.ms || 0), score: sc.total, stars: sc.stars, log: c.lg, alias: P.nameOf(live().prog, u), build: BUILD || 'dev', ...(hid === 'class' || hid === 'ret2' ? { help: hid } : {}), ...(day ? { d: c.date } : { n, map: P.verOf(c.deck), attempt: c.id }) }, day ? c.date : '');
}
for (const a of E.wait) won(...a);
Promise.resolve().then(() => { const { scr, card } = live(); if (['home', 'rank', 'data', 'name'].includes(scr)) redrawScreen(); if (card === 'done' || card === 'order') drawCard(false); });
return { on: true, start, won, line, faster, isOpen, place, board, rank, read, set: v => { brd = v; } };
};