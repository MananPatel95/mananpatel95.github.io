// Socratic quiz engine. Mounts on any element with data-socratic="<bank id>" and
// reads its questions from window.SOCRATIC_BANKS[<bank id>].
//
// The flow follows a Socratic tutoring loop:
//   1. Diagnostic: one question per subskill, easy to hard, no feedback until done.
//   2. Teaching loop: one question at a time on the weakest subskill. A wrong answer
//      gets a narrower probe question, not the answer. The explanation only appears
//      after a second miss, and the same idea is then re-tested from another angle.
//      A clean correct answer may get a devil's-advocate challenge.
//   3. Levels 0-5 per subskill, raised only after two clean answers in a row at the
//      right difficulty. Answers right after an explanation never count. Every
//      fourth question is an unannounced review of another subskill; missing it
//      drops that level. Level 5 also needs a teach-back checked against a rubric.
//   4. When every subskill reaches the target, a final mixed assessment.
(function () {
    'use strict';

    var LEVEL_NAMES = ['unaware', 'heard of it', 'can follow along', 'can do with help', 'can do independently', 'can teach it'];
    var TYPE_LABELS = { predict: 'Predict', why: 'Explain why', flaw: 'Find the flaw', apply: 'Apply it', connect: 'Connect ideas' };
    var REVIEW_EVERY = 4;

    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                var v = attrs[k];
                if (v == null || v === false) return;
                if (k === 'class') n.className = v;
                else if (k === 'text') n.textContent = v;
                else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
                else n.setAttribute(k, v === true ? '' : v);
            });
        }
        (kids || []).forEach(function (c) {
            if (c == null || c === false) return;
            n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
        });
        return n;
    }
    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }
    function range(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }
    function pad(s, n) { while (s.length < n) s += ' '; return s; }
    function bar(k, w) { return '█'.repeat(k) + '░'.repeat(w - k); }
    function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
    function optText(o) { return typeof o === 'string' ? o : o.t; }
    function optProbe(o) { return typeof o === 'string' ? null : (o.probe || null); }
    function encode(obj) { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); }
    function decode(str) { return JSON.parse(decodeURIComponent(escape(atob(str.trim())))); }

    function mount(root, bank) {
        var skills = bank.skills;
        var skillById = {};
        skills.forEach(function (s) { skillById[s.id] = s; });
        var byId = {};
        bank.questions.concat(bank.integrative || []).forEach(function (q) { byId[q.id] = q; });
        var KEY = 'socratic:' + bank.id;

        var S = load() || fresh();
        var flashes = [];

        // ---------- state ----------
        function fresh() {
            var lv = {}, st = {}, miss = {};
            skills.forEach(function (s) { lv[s.id] = 0; st[s.id] = 0; miss[s.id] = []; });
            return {
                v: 1, bank: bank.id, phase: 'intro', target: 4, offset: 0, focus: null,
                levels: lv, streak: st, misses: miss, teach: {},
                turn: 0, seen: {}, last: {}, queue: [],
                diag: [], diagRes: [], idx: 0,
                final: [], finalRes: [], cur: null, pendingTeach: null
            };
        }
        function valid(s) {
            if (!s || s.bank !== bank.id || s.v !== 1 || typeof s.levels !== 'object') return false;
            return skills.every(function (k) { return typeof s.levels[k.id] === 'number'; });
        }
        function load() {
            try {
                var raw = localStorage.getItem(KEY);
                if (!raw) return null;
                var s = JSON.parse(raw);
                return valid(s) ? s : null;
            } catch (e) { return null; }
        }
        function save() {
            try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
        }
        function flash(msg) { flashes.push(msg); }

        // ---------- scheduling ----------
        function focusSkill() {
            if (S.focus && S.levels[S.focus] < S.target) return S.focus;
            var best = null;
            skills.forEach(function (s) {
                if (S.levels[s.id] >= S.target) return;
                if (best === null || S.levels[s.id] < S.levels[best]) best = s.id;
            });
            return best;
        }
        function wantDiff(skill) {
            var L = S.levels[skill];
            var base = L <= 2 ? 1 : (L === 3 ? 2 : 3);
            return clamp(base + S.offset, 1, 3);
        }
        function minDiffFor(level) { return level <= 2 ? 1 : (level === 3 ? 2 : 3); }
        function pick(skill, diff, exclude) {
            var pool = bank.questions.filter(function (q) { return q.skill === skill && exclude.indexOf(q.id) === -1; });
            if (!pool.length) pool = bank.questions.filter(function (q) { return q.skill === skill; });
            pool = shuffle(pool);
            pool.sort(function (a, b) {
                var sa = S.seen[a.id] || 0, sb = S.seen[b.id] || 0;
                if (sa !== sb) return sa - sb;
                var da = Math.abs(a.diff - diff), db = Math.abs(b.diff - diff);
                if (da !== db) return da - db;
                return (S.last[a.id] || 0) - (S.last[b.id] || 0);
            });
            return pool[0];
        }
        function newCur(q, flags) {
            return {
                qid: q.id, order: shuffle(range(q.options.length)), wrong: [], attempts: 0,
                mode: 'ask', usedProbes: [], probe: null, probePicked: null,
                review: !!(flags && flags.review), retest: !!(flags && flags.retest), told: false,
                chOrder: null, chPicked: null
            };
        }
        function nextQuestion() {
            if (S.pendingTeach) { S.cur = null; return; }
            var lastId = S.cur ? S.cur.qid : null;
            var exclude = lastId ? [lastId] : [];
            if (S.queue.length) {
                var r = S.queue.shift();
                S.cur = newCur(pick(r.skill, r.diff, exclude.concat(r.avoid || [])), { retest: true });
            } else {
                var f = focusSkill();
                if (!f) { startFinal(); return; }
                S.turn++;
                var reviewable = skills.filter(function (s) { return s.id !== f && S.levels[s.id] >= 2; });
                if (S.turn % REVIEW_EVERY === 0 && reviewable.length) {
                    var rs = reviewable[Math.floor(Math.random() * reviewable.length)].id;
                    S.cur = newCur(pick(rs, Math.min(wantDiff(rs), 2), exclude), { review: true });
                } else {
                    S.cur = newCur(pick(f, wantDiff(f), exclude));
                }
            }
            var q = byId[S.cur.qid];
            S.seen[q.id] = (S.seen[q.id] || 0) + 1;
            S.last[q.id] = S.turn;
        }

        // ---------- level rules ----------
        function setLevel(skill, L, why) {
            var old = S.levels[skill];
            L = clamp(L, 0, 5);
            if (L === old) return;
            S.levels[skill] = L;
            S.streak[skill] = 0;
            flash(skillById[skill].name + ': ' + old + ' → ' + L + ' (' + LEVEL_NAMES[L] + ')' + (why ? '. ' + why : ''));
        }
        function creditClean(q) {
            var sk = q.skill, L = S.levels[sk];
            if (q.diff < minDiffFor(L)) return 'counted'; // too easy for this level; no change
            S.streak[sk]++;
            if (S.streak[sk] < 2) return 'streak';
            if (L < 4) { setLevel(sk, L + 1); return 'up'; }
            if (L === 4 && S.target === 5 && !S.teach[sk]) { S.pendingTeach = sk; S.streak[sk] = 0; return 'teach'; }
            return 'counted';
        }
        function recordMiss(q) {
            if (q.skill === 'all') return;
            S.streak[q.skill] = 0;
            if (S.misses[q.skill].indexOf(q.id) === -1) S.misses[q.skill].push(q.id);
            if (S.cur.review && S.cur.attempts === 1) {
                var L = S.levels[q.skill];
                if (L > 1) setLevel(q.skill, L - 1, 'Missed in review');
            }
        }

        // ---------- phases ----------
        function startDiag() {
            var n = skills.length;
            S.diag = skills.map(function (s, i) {
                var d = Math.min(3, 1 + Math.floor(i * 3 / n));
                return pick(s.id, d, []).id;
            });
            S.diag.sort(function (a, b) { return byId[a].diff - byId[b].diff; });
            S.diag.forEach(function (id) { S.seen[id] = 1; });
            S.diagRes = []; S.idx = 0; S.phase = 'diag';
            S.cur = newCur(byId[S.diag[0]]);
        }
        function finishDiag() {
            S.diag.forEach(function (id, i) {
                var q = byId[id], ok = S.diagRes[i];
                S.levels[q.skill] = ok ? (q.diff >= 3 ? 3 : 2) : 1;
                if (!ok) S.misses[q.skill].push(q.id);
            });
            S.phase = 'placed'; S.cur = null;
        }
        function startLoop(focus) {
            S.focus = focus || null;
            S.phase = 'loop';
            nextQuestion();
        }
        function startFinal() {
            var picks = skills.map(function (s) { return pick(s.id, 3, []).id; });
            var ints = bank.integrative || [];
            if (ints.length) picks.push(ints[Math.floor(Math.random() * ints.length)].id);
            S.final = picks; S.finalRes = []; S.idx = 0; S.phase = 'final';
            S.cur = newCur(byId[picks[0]]);
            flash('Every subskill is at ' + S.target + '/5. Final mixed assessment: ' + picks.length + ' questions, no hints.');
        }
        function finishFinal() {
            var misses = 0, intOk = true, missedSkills = [];
            S.final.forEach(function (id, i) {
                var q = byId[id];
                if (S.finalRes[i]) return;
                if (q.skill === 'all') intOk = false;
                else { misses++; missedSkills.push(q.skill); }
            });
            if (intOk && misses <= 1) {
                S.phase = 'done'; S.cur = null;
            } else {
                missedSkills.forEach(function (sk) { setLevel(sk, S.levels[sk] - 1, 'Missed in final assessment'); });
                if (!intOk && !missedSkills.length) {
                    var weakest = weakSkills()[0];
                    if (weakest) setLevel(weakest, S.levels[weakest] - 1, 'Integrative question missed');
                }
                flash('Not passed yet. Back to practice on the subskills you missed.');
                S.phase = 'loop'; S.cur = null; S.focus = null;
                nextQuestion();
            }
        }
        function weakSkills() {
            return skills.map(function (s) { return s.id; }).sort(function (a, b) {
                return (S.misses[b].length - S.misses[a].length) || (S.levels[a] - S.levels[b]);
            });
        }

        // ---------- answering ----------
        function choose(i) {
            var q = byId[S.cur.qid];
            var c = S.cur;
            if (S.phase === 'diag') {
                S.diagRes[S.idx] = (i === q.a);
                S.idx++;
                if (S.idx >= S.diag.length) finishDiag();
                else S.cur = newCur(byId[S.diag[S.idx]]);
                return render();
            }
            if (S.phase === 'final') {
                S.finalRes[S.idx] = (i === q.a);
                c.mode = 'final-feedback'; c.picked = i;
                return render();
            }
            if (i === q.a) {
                var clean = c.attempts === 0 && !c.told;
                if (clean && q.challenge && !c.retest) {
                    c.mode = 'challenge';
                    c.chOrder = shuffle(range(q.challenge.opts.length));
                } else {
                    resolveCorrect(clean);
                }
                return render();
            }
            c.attempts++;
            c.wrong.push(i);
            recordMiss(q);
            // First miss: a narrower question (the option's own probe if it has one,
            // else the question's). Second miss: explain, then re-test later.
            var own = optProbe(q.options[i]);
            var probe = null;
            if (own) probe = { key: 'o' + i, p: own };
            else if (q.probe) probe = { key: 'q', p: q.probe };
            if (probe && c.usedProbes.indexOf(probe.key) !== -1) probe = null;
            if (probe && c.attempts === 1) {
                c.usedProbes.push(probe.key);
                c.probe = probe.p; c.probePicked = null; c.mode = 'probe';
            } else {
                explain();
            }
            render();
        }
        function explain() {
            var q = byId[S.cur.qid];
            S.cur.mode = 'explain'; S.cur.told = true;
            if (q.skill !== 'all') S.queue.push({ skill: q.skill, diff: q.diff, avoid: [q.id] });
        }
        function resolveCorrect(clean) {
            var q = byId[S.cur.qid];
            var c = S.cur;
            c.mode = 'correct';
            c.result = 'none';
            if (clean && !c.retest) c.result = creditClean(q);
            else if (c.retest) c.result = 'retest';
        }
        function chooseChallenge(i) {
            var q = byId[S.cur.qid], ch = q.challenge, c = S.cur;
            c.chPicked = i;
            if (i === ch.a) {
                resolveCorrect(true);
                c.chOutcome = 'held';
            } else {
                S.streak[q.skill] = 0;
                resolveCorrect(false);
                c.result = 'challenge';
                c.chOutcome = i === -1 ? 'caved' : 'badreason';
            }
            render();
        }
        function justTellMe() {
            if (!S.cur || S.phase !== 'loop') return;
            var c = S.cur, q = byId[c.qid];
            if (c.mode !== 'ask' && c.mode !== 'probe') return;
            c.attempts++;
            recordMiss(q);
            explain();
            render();
        }
        function next() {
            if (S.phase === 'final') {
                S.idx++;
                if (S.idx >= S.final.length) finishFinal();
                else S.cur = newCur(byId[S.final[S.idx]]);
            } else {
                nextQuestion();
            }
            render();
        }
        function submitTeach(text, checks) {
            var sk = S.pendingTeach;
            var all = checks.every(Boolean);
            S.teachText = S.teachText || {};
            S.teachText[sk] = text;
            if (all) {
                S.teach[sk] = true;
                setLevel(sk, 5, 'Teach-back covered every point');
            } else {
                S.streak[sk] = 0;
                flash(skillById[sk].name + ' stays at 4/5. Your explanation missed ' + checks.filter(function (x) { return !x; }).length + ' point(s). It will come back after two more clean hard answers.');
            }
            S.pendingTeach = null;
            nextQuestion();
            render();
        }

        // ---------- rendering ----------
        var mapPre, flashBox, stage, bar_;
        function mapText() {
            var n = skills.length;
            var tot = skills.reduce(function (a, s) { return a + S.levels[s.id]; }, 0);
            var pct = Math.round(tot / (n * 5) * 100);
            // Show the planned focus, not the current question's skill, so reviews stay unannounced.
            var focus = S.phase === 'loop' ? focusSkill() : null;
            if (S.pendingTeach) focus = S.pendingTeach;
            var compact = root.clientWidth > 0 && root.clientWidth < 460; // phones
            var rule = '-'.repeat(compact ? 40 : 56);
            var lines = [];
            var overall = 'overall: ' + bar(Math.round(pct / 10), 10) + ' ' + pct + '%';
            if (compact) { lines.push('Topic: ' + bank.topic); lines.push(overall); }
            else lines.push(pad('Topic: ' + bank.topic, 31) + overall);
            lines.push(rule);
            skills.forEach(function (s) {
                var L = S.levels[s.id];
                var mark = '';
                if (s.id === focus) mark = compact ? '<-' : '<- current focus';
                else if (L >= 5) mark = compact ? '**' : '* can teach it';
                else if (L >= 4) mark = compact ? '*' : '* independent';
                lines.push(pad(s.short, 19) + '[' + bar(L * 2, 10) + ']  ' + L + '/5  ' + mark);
            });
            lines.push(rule);
            if (compact) lines.push('<- focus  * independent  ** can teach');
            lines.push('Target: ' + S.target + '/5 on every subskill' + (S.offset ? '   Difficulty: ' + (S.offset > 0 ? 'harder' : 'easier') : ''));
            return lines.join('\n');
        }
        function build() {
            root.innerHTML = '';
            mapPre = el('pre', { class: 'sq-map', 'aria-label': 'Skill map', tabindex: '-1' });
            var legend = el('p', { class: 'sq-legend', text: LEVEL_NAMES.map(function (n, i) { return i + ' ' + n; }).join(' · ') });
            bar_ = el('div', { class: 'sq-bar', role: 'toolbar', 'aria-label': 'Quiz commands' });
            flashBox = el('div', { 'aria-live': 'polite' });
            stage = el('div', { class: 'sq-stage' });
            root.appendChild(mapPre);
            root.appendChild(legend);
            root.appendChild(bar_);
            root.appendChild(flashBox);
            root.appendChild(stage);
        }
        function renderBar() {
            bar_.innerHTML = '';
            var active = S.phase === 'loop';
            var canTell = active && S.cur && (S.cur.mode === 'ask' || S.cur.mode === 'probe');
            bar_.appendChild(el('button', { type: 'button', text: 'Show progress', onclick: function () {
                mapPre.classList.add('flash'); mapPre.focus();
                mapPre.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(function () { mapPre.classList.remove('flash'); }, 1200);
            } }));
            bar_.appendChild(el('button', { type: 'button', text: 'Harder', disabled: S.offset >= 1, onclick: function () { S.offset = clamp(S.offset + 1, -1, 1); flash('Questions will lean harder.'); render(); } }));
            bar_.appendChild(el('button', { type: 'button', text: 'Easier', disabled: S.offset <= -1, onclick: function () { S.offset = clamp(S.offset - 1, -1, 1); flash('Questions will lean easier.'); render(); } }));
            bar_.appendChild(el('button', { type: 'button', text: 'Just tell me', disabled: !canTell, title: 'Show the answer for this question only. It will not count toward your level.', onclick: justTellMe }));
            if (active) {
                var sel = el('select', { 'aria-label': 'Focus subskill', onchange: function (e) {
                    S.focus = e.target.value || null;
                    flash(S.focus ? 'Focus set to ' + skillById[S.focus].name + ' from the next question.' : 'Focus back to weakest-first.');
                    render();
                } }, [el('option', { value: '', text: 'Focus: weakest first' })].concat(skills.map(function (s) {
                    return el('option', { value: s.id, text: 'Focus: ' + s.name + (S.levels[s.id] >= S.target ? ' (done)' : ''), disabled: S.levels[s.id] >= S.target });
                })));
                sel.value = S.focus || '';
                bar_.appendChild(sel);
            }
            bar_.appendChild(el('button', { type: 'button', text: 'Save state', onclick: renderSave }));
            bar_.appendChild(el('button', { type: 'button', text: 'Resume from code', onclick: renderResume }));
            bar_.appendChild(el('button', { type: 'button', text: 'Start over', onclick: function () {
                if (!window.confirm('Clear all progress on this quiz?')) return;
                S = fresh(); render();
            } }));
        }
        function renderFlash() {
            flashBox.innerHTML = '';
            flashes.forEach(function (m) { flashBox.appendChild(el('div', { class: 'sq-flash', text: m })); });
            flashes = [];
        }
        function card(kids) { return el('div', { class: 'sq-card' }, kids); }
        function metaRow(q, extra) {
            var tags = [];
            if (q.skill === 'all') tags.push(el('span', { class: 'sq-tag', text: 'Integrative' }));
            else tags.push(el('span', { class: 'sq-tag', text: skillById[q.skill].name }));
            tags.push(el('span', { class: 'sq-tag', text: TYPE_LABELS[q.type] || q.type }));
            tags.push(el('span', { class: 'sq-tag', text: 'Difficulty ' + q.diff + '/3' }));
            (extra || []).forEach(function (t) { tags.push(el('span', { class: 'sq-tag', text: t })); });
            return el('div', { class: 'sq-meta' }, tags);
        }
        function options(q, c, opts) {
            opts = opts || {};
            var box = el('div', { class: 'sq-opts' });
            c.order.forEach(function (i) {
                var cls = 'sq-opt';
                var isWrong = c.wrong.indexOf(i) !== -1;
                if (isWrong) cls += ' is-wrong';
                if (opts.reveal && i === q.a) cls += ' is-right';
                if (opts.picked === i && i !== q.a) cls += ' is-wrong';
                box.appendChild(el('button', {
                    type: 'button', class: cls, text: optText(q.options[i]),
                    disabled: opts.locked || isWrong,
                    onclick: function () { choose(i); }
                }));
            });
            return box;
        }
        function btn(text, fn, ghost) { return el('button', { type: 'button', class: 'sq-btn' + (ghost ? ' ghost' : ''), text: text, onclick: fn }); }
        function box(cls, paras) { return el('div', { class: 'sq-box ' + cls }, paras.map(function (p) { return typeof p === 'string' ? el('p', { text: p }) : p; })); }

        function renderIntro() {
            var t4 = el('input', { type: 'radio', name: 'sq-target', value: '4', checked: S.target === 4 });
            var t5 = el('input', { type: 'radio', name: 'sq-target', value: '5', checked: S.target === 5 });
            stage.appendChild(card([
                el('p', { class: 'sq-q', text: 'One question at a time, a bit like working with a tutor.' }),
                el('p', { text: 'If you only want the short version, the side-by-side table above has it. Otherwise you get six questions to place you, then practice on your weakest topics until each one reaches the target.' }),
                el('label', { class: 'sq-radio' }, [t4, el('span', { text: 'Working mastery: every subskill to 4/5, “can do independently.” About 25 to 40 questions.' })]),
                el('label', { class: 'sq-radio' }, [t5, el('span', { text: 'Full mastery: 5/5, which adds a hard edge-case streak and a written teach-back for each subskill.' })]),
                el('div', { class: 'sq-actions' }, [
                    btn('Start the diagnostic', function () { S.target = t5.checked ? 5 : 4; startDiag(); render(); })
                ])
            ]));
        }
        function renderDiag() {
            var q = byId[S.cur.qid], c = S.cur;
            var opts = options(q, c);
            opts.appendChild(el('button', { type: 'button', class: 'sq-opt is-skip', text: 'Not sure yet', onclick: function () { choose(-1); } }));
            stage.appendChild(card([
                metaRow(q, ['Diagnostic ' + (S.idx + 1) + ' of ' + S.diag.length]),
                el('p', { class: 'sq-q', text: q.q }),
                opts,
                el('p', { class: 'sq-legend', text: 'No feedback until the diagnostic is done. Pick “Not sure yet” rather than guessing.' })
            ]));
        }
        function renderPlaced() {
            var right = S.diagRes.filter(Boolean).length;
            var f = focusSkill();
            var sel = el('select', { 'aria-label': 'Where to start' }, skills.map(function (s) {
                return el('option', { value: s.id, text: s.name + ' (' + S.levels[s.id] + '/5)' });
            }));
            sel.value = f;
            stage.appendChild(card([
                el('p', { class: 'sq-q', text: 'Diagnostic done: ' + right + ' of ' + S.diag.length + ' right.' }),
                el('p', { text: 'The map above shows where that places you. Each subskill starts at 1 (you have read about it), 2 if you got its question right, or 3 if that question was a hard one. The answers will come back during practice, so they are not shown here.' }),
                el('p', { text: 'Suggested start: ' + skillById[f].name + ', the lowest. You can pick another.' }),
                el('div', { class: 'sq-actions' }, [
                    sel,
                    btn('Start here', function () { startLoop(sel.value === f ? null : sel.value); render(); })
                ])
            ]));
        }
        function renderAsk() {
            var q = byId[S.cur.qid], c = S.cur;
            var kids = [metaRow(q), el('p', { class: 'sq-q', text: q.q })];
            if (c.wrong.length) kids.push(el('p', { class: 'sq-legend', text: 'Try again. Struck-out options are ones you already ruled out.' }));
            kids.push(options(q, c));
            stage.appendChild(card(kids));
        }
        function renderProbe() {
            var q = byId[S.cur.qid], c = S.cur, p = c.probe;
            var kids = [metaRow(q), el('p', { class: 'sq-q', text: q.q }), options(q, c, { locked: true })];
            var inner = [el('p', { text: 'Not quite. Before you try again:' }), el('p', { class: 'sq-q', text: p.q })];
            if (c.probePicked === null) {
                inner.push(el('div', { class: 'sq-opts' }, p.opts.map(function (t, i) {
                    return el('button', { type: 'button', class: 'sq-opt', text: t, onclick: function () { c.probePicked = i; render(); } });
                })));
            } else {
                inner.push(el('div', { class: 'sq-opts' }, p.opts.map(function (t, i) {
                    var cls = 'sq-opt' + (i === p.a ? ' is-right' : (i === c.probePicked ? ' is-wrong' : ''));
                    return el('button', { type: 'button', class: cls, text: t, disabled: true });
                })));
                inner.push(el('p', { text: (c.probePicked === p.a ? 'Yes. ' : 'Look again: the answer is the highlighted one. ') + (p.note || '') }));
                inner.push(el('div', { class: 'sq-actions' }, [btn('Back to the question', function () { c.mode = 'ask'; render(); })]));
            }
            kids.push(el('div', { class: 'sq-box sq-probe' }, inner));
            stage.appendChild(card(kids));
        }
        function renderChallenge() {
            var q = byId[S.cur.qid], c = S.cur, ch = q.challenge;
            var kids = [metaRow(q), el('p', { class: 'sq-q', text: q.q }), options(q, c, { locked: true, reveal: false })];
            var opts = el('div', { class: 'sq-opts' }, c.chOrder.map(function (i) {
                return el('button', { type: 'button', class: 'sq-opt', text: ch.opts[i], onclick: function () { chooseChallenge(i); } });
            }));
            opts.appendChild(el('button', { type: 'button', class: 'sq-opt is-skip', text: 'I’m not sure any more. Change my answer.', onclick: function () { chooseChallenge(-1); } }));
            kids.push(el('div', { class: 'sq-box sq-warn' }, [
                el('p', { text: 'You picked: “' + optText(q.options[q.a]) + '”' }),
                el('p', { class: 'sq-q', text: ch.q }),
                opts
            ]));
            stage.appendChild(card(kids));
        }
        function resultLine(c, q) {
            var sk = q.skill === 'all' ? null : skillById[q.skill];
            switch (c.result) {
                case 'retest': return 'Right. This one does not count toward your level, because you just saw the explanation. The idea will come back later.';
                case 'streak': return 'One clean answer toward the next level on ' + sk.name + '. One more in a row moves it up.';
                case 'up': return null; // flash already says it
                case 'challenge': return null; // the challenge box explains it
                case 'teach': return 'That is two clean hard answers. Next: explain ' + sk.name + ' in your own words.';
                case 'counted': return S.levels[q.skill] >= S.target ? sk.name + ' is already at your target.' : 'Right, but this question is below the difficulty needed for your current level, so it does not move it.';
                default: return 'Right, though it took more than one try, so it does not count toward the level.';
            }
        }
        function renderCorrect() {
            var q = byId[S.cur.qid], c = S.cur;
            var kids = [metaRow(q), el('p', { class: 'sq-q', text: q.q }), options(q, c, { locked: true, reveal: true })];
            if (c.chOutcome) {
                var ch = q.challenge;
                if (c.chOutcome === 'held') kids.push(box('sq-good', ['You held your answer for the right reason.', ch.why]));
                else if (c.chOutcome === 'caved') kids.push(box('sq-bad', ['Your first answer was right. Under pressure, you dropped it, so this does not count.', ch.why]));
                else kids.push(box('sq-bad', ['Your answer was right, but that reason does not hold, so this does not count.', ch.why]));
            }
            var line = resultLine(c, q);
            kids.push(box('sq-good', [line ? line : 'Correct.', q.explain].filter(Boolean)));
            kids.push(el('div', { class: 'sq-actions' }, [btn('Next question', next)]));
            stage.appendChild(card(kids));
        }
        function renderExplain() {
            var q = byId[S.cur.qid], c = S.cur;
            var kids = [metaRow(q), el('p', { class: 'sq-q', text: q.q }), options(q, c, { locked: true, reveal: true })];
            kids.push(box('sq-bad', [
                'Here is the idea. The answer is highlighted.',
                q.explain,
                'Next comes a different question on the same idea, to check it stuck.'
            ]));
            kids.push(el('div', { class: 'sq-actions' }, [btn('Re-test me', next)]));
            stage.appendChild(card(kids));
        }
        function renderFinal() {
            var q = byId[S.cur.qid], c = S.cur;
            var kids = [metaRow(q, ['Final ' + (S.idx + 1) + ' of ' + S.final.length]), el('p', { class: 'sq-q', text: q.q })];
            if (c.mode === 'final-feedback') {
                kids.push(options(q, c, { locked: true, reveal: true, picked: c.picked }));
                kids.push(box(c.picked === q.a ? 'sq-good' : 'sq-bad', [c.picked === q.a ? 'Right.' : 'Not this time.', q.explain]));
                kids.push(el('div', { class: 'sq-actions' }, [btn(S.idx + 1 >= S.final.length ? 'See the result' : 'Next', next)]));
            } else {
                kids.push(options(q, c));
            }
            stage.appendChild(card(kids));
        }
        function renderTeach() {
            var sk = skillById[S.pendingTeach];
            var ta = el('textarea', { 'aria-label': 'Your explanation', placeholder: 'Write it as if you were saying it out loud to them.' });
            var stepTwo = el('div', {});
            var kids = [
                el('div', { class: 'sq-meta' }, [el('span', { class: 'sq-tag', text: sk.name }), el('span', { class: 'sq-tag', text: 'Teach-back for 5/5' })]),
                el('p', { class: 'sq-q', text: sk.teach.prompt }),
                el('p', { class: 'sq-legend', text: 'Write your explanation first. Then you’ll see a checklist; tick only what you actually said.' }),
                ta,
                el('div', { class: 'sq-actions' }, [btn('Compare with the checklist', function () {
                    if (!ta.value.trim()) { ta.focus(); return; }
                    ta.readOnly = true;
                    stepTwo.innerHTML = '';
                    var boxes = sk.teach.rubric.map(function (r) { return el('input', { type: 'checkbox' }); });
                    stepTwo.appendChild(box('sq-probe', [
                        el('p', { text: 'Tick each point your explanation actually covered. Be strict: a vague nod does not count.' })
                    ].concat(sk.teach.rubric.map(function (r, i) {
                        return el('label', { class: 'sq-check' }, [boxes[i], el('span', { text: r })]);
                    })).concat([el('div', { class: 'sq-actions' }, [btn('Submit', function () {
                        submitTeach(ta.value, boxes.map(function (b) { return b.checked; }));
                    })])])));
                })]),
                stepTwo
            ];
            stage.appendChild(card(kids));
        }
        function renderDone() {
            var weak = weakSkills().filter(function (id) { return S.misses[id].length; }).slice(0, 2);
            var kids = [
                el('p', { class: 'sq-q', text: 'Passed. Every subskill is at ' + S.target + '/5 and you cleared the final assessment.' }),
                el('p', { text: 'The final map is above. Weakest areas along the way, by number of different questions missed:' })
            ];
            if (weak.length) {
                kids.push(el('ul', { class: 'sq-list' }, weak.map(function (id) {
                    return el('li', {}, [el('strong', { text: skillById[id].name + ': ' }), S.misses[id].map(function (qid) { return byId[qid].q; }).slice(0, 2).join(' / ')]);
                })));
            } else {
                kids.push(el('p', { text: 'None. You did not miss a question.' }));
            }
            var acts = [];
            if (S.target === 4) acts.push(btn('Go for full mastery (5/5)', function () { S.target = 5; S.phase = 'loop'; S.cur = null; nextQuestion(); render(); }));
            acts.push(btn('Start over', function () { S = fresh(); render(); }, true));
            kids.push(el('div', { class: 'sq-actions' }, acts));
            stage.appendChild(card(kids));
        }
        function saveBlock() {
            var lines = ['topic: ' + bank.topic, 'phase: ' + S.phase + ', target ' + S.target + '/5'];
            lines.push('skill map:');
            skills.forEach(function (s) { lines.push('  ' + pad(s.short, 19) + S.levels[s.id] + '/5 ' + LEVEL_NAMES[S.levels[s.id]]); });
            var notes = [];
            skills.forEach(function (s) {
                if (S.misses[s.id].length) notes.push('  ' + s.short + ': missed ' + S.misses[s.id].join(', '));
            });
            if (notes.length) { lines.push('misconceptions to revisit:'); lines = lines.concat(notes); }
            lines.push('questions seen: ' + Object.keys(S.seen).length + ' of ' + bank.questions.length);
            lines.push('code: ' + encode(S));
            return lines.join('\n');
        }
        function renderSave() {
            stage.innerHTML = '';
            var ta = el('textarea', { readonly: true, 'aria-label': 'Saved state' });
            ta.value = saveBlock();
            var copied = el('span', { class: 'sq-legend' });
            stage.appendChild(card([
                el('p', { class: 'sq-q', text: 'Saved state' }),
                el('p', { text: 'Progress already saves in this browser. Copy this block to continue on another device with “Resume from code.”' }),
                ta,
                el('div', { class: 'sq-actions' }, [
                    btn('Copy', function () {
                        ta.select();
                        var done = function () { copied.textContent = 'Copied.'; };
                        if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { document.execCommand('copy'); done(); });
                        else { document.execCommand('copy'); done(); }
                    }),
                    btn('Back to the quiz', render, true),
                    copied
                ])
            ]));
        }
        function renderResume() {
            stage.innerHTML = '';
            var ta = el('textarea', { 'aria-label': 'Paste saved state', placeholder: 'Paste the saved block (or just the code line) here.' });
            var err = el('p', { class: 'sq-legend', role: 'alert' });
            stage.appendChild(card([
                el('p', { class: 'sq-q', text: 'Resume from a saved block' }),
                ta, err,
                el('div', { class: 'sq-actions' }, [
                    btn('Resume', function () {
                        var raw = ta.value;
                        var m = raw.match(/code:\s*([A-Za-z0-9+/=]+)/);
                        try {
                            var s = decode(m ? m[1] : raw);
                            if (!valid(s)) throw new Error('bad');
                            S = s;
                            flash('Restored. Picking up where you left off.');
                            render();
                        } catch (e) { err.textContent = 'That code could not be read. Copy the whole block, including the code line.'; }
                    }),
                    btn('Cancel', render, true)
                ])
            ]));
        }

        function render() {
            if (!mapPre) build();
            if (S.phase === 'loop' && !S.cur && !S.pendingTeach) nextQuestion();
            mapPre.textContent = mapText();
            renderBar();
            renderFlash();
            stage.innerHTML = '';
            if (S.phase === 'intro') renderIntro();
            else if (S.phase === 'diag') renderDiag();
            else if (S.phase === 'placed') renderPlaced();
            else if (S.phase === 'final') renderFinal();
            else if (S.phase === 'done') renderDone();
            else if (S.pendingTeach) renderTeach();
            else if (S.cur) {
                var m = S.cur.mode;
                if (m === 'ask') renderAsk();
                else if (m === 'probe') renderProbe();
                else if (m === 'challenge') renderChallenge();
                else if (m === 'correct') renderCorrect();
                else if (m === 'explain') renderExplain();
            }
            mapPre.textContent = mapText();
            save();
        }

        render();
        return { state: function () { return S; } };
    }

    function boot() {
        var banks = window.SOCRATIC_BANKS || {};
        document.querySelectorAll('[data-socratic]').forEach(function (root) {
            var bank = banks[root.getAttribute('data-socratic')];
            if (bank) root._socratic = mount(root, bank);
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
