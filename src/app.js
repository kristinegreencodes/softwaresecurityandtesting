/* SecureTest – Mimo-style study app for WGU D385 */
(() => {
  const C = window.COURSE;
  const view = document.getElementById("view");
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------------- State ----------------
  const KEY = "securetest-d385";
  const defaults = {
    done: {}, xp: 0, streak: 0, lastDay: null, hearts: 5, heartsDay: today(), mistakes: [],
    settings: { tts: true, autoRead: true, rate: 1, engine: "auto", hearts: true },
  };
  let S;
  try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = { ...defaults }; }
  S.settings = Object.assign({}, defaults.settings, S.settings || {});
  if (S.heartsDay !== today()) { S.hearts = 5; S.heartsDay = today(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} renderStats(); };

  function bumpStreak() {
    const t = today();
    if (S.lastDay === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak = S.lastDay === y ? S.streak + 1 : 1;
    S.lastDay = t;
  }

  const allLessons = () => C.units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
  const isUnlocked = (id) => {
    const list = allLessons(); const i = list.findIndex((l) => l.id === id);
    return i === 0 || S.done[id] || S.done[list[i - 1].id];
  };
  const nextLesson = () => allLessons().find((l) => !S.done[l.id]);

  // ---------------- Text-to-speech (ON by default) ----------------
  let nativeEngines = [];
  const hasNative = () => window.native && nativeEngines.length && S.settings.engine !== "web";
  if (window.native) window.native.ttsEngines().then((e) => { nativeEngines = e || []; });

  function speechText(s) {
    return String(s)
      .replace(/\bD385\b/g, "D 3 85")
      .replace(/==/g, " equals equals ")
      .replace(/\/\//g, " slash slash ")
      .replace(/_{3,}/g, " blank ")
      .replace(/[`*#]/g, " ");
  }
  function speak(text) {
    if (!S.settings.tts || !text) return;
    stopSpeak();
    const t = speechText(text);
    if (hasNative()) { window.native.speak(t, S.settings.rate, S.settings.engine); return; }
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(t);
      u.rate = S.settings.rate; u.lang = "en-US";
      speechSynthesis.speak(u);
    }
  }
  function stopSpeak() {
    if (window.native) window.native.stop();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }

  // ---------------- Header ----------------
  function renderStats() {
    $("#streak").textContent = `🔥 ${S.streak}`;
    $("#xp").textContent = `⚡ ${S.xp}`;
    $("#hearts").textContent = S.settings.hearts ? `❤️ ${S.hearts}` : "❤️ ∞";
    const b = $("#ttsToggle");
    b.textContent = S.settings.tts ? "🔊" : "🔇";
    b.classList.toggle("off", !S.settings.tts);
  }
  $("#ttsToggle").onclick = () => { S.settings.tts = !S.settings.tts; if (!S.settings.tts) stopSpeak(); save(); };

  // ---------------- Tabs ----------------
  let tab = "learn";
  document.querySelectorAll("#tabs button").forEach((b) => b.onclick = () => go(b.dataset.tab));
  function go(t) {
    stopSpeak(); tab = t;
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
    $("#tabs").style.display = "";
    ({ learn: renderHome, practice: renderPractice, glossary: renderGlossary, settings: renderSettings })[t]();
    view.scrollTop = 0;
  }

  // ---------------- Home / path ----------------
  function renderHome() {
    const list = allLessons();
    const doneCount = list.filter((l) => S.done[l.id]).length;
    const nl = nextLesson();
    let h = `<div class="wrap">
      <div class="hero">
        <h1>${esc(C.subtitle)}</h1>
        <p>${doneCount} of ${list.length} lessons complete</p>
        <div class="bar"><i style="width:${(doneCount / list.length) * 100}%"></i></div>
        ${nl ? `<button class="continue" data-l="${nl.id}">▶ ${doneCount ? "Continue" : "Start"}: ${esc(nl.title)}</button>`
             : `<button class="continue" data-p="exam">🏆 Course complete – take a practice exam</button>`}
      </div>`;
    C.units.forEach((u, ui) => {
      const ud = u.lessons.filter((l) => S.done[l.id]).length;
      h += `<section class="unit" style="--c:${u.color}">
        <div class="unit-head"><span class="ic">${u.icon}</span><div><h2>Unit ${ui + 1}: ${esc(u.title)}</h2><small>${ud}/${u.lessons.length} lessons</small></div></div>
        <div class="path">`;
      u.lessons.forEach((l, i) => {
        const done = S.done[l.id], open = isUnlocked(l.id), cur = nl && nl.id === l.id;
        const off = [0, 60, 0, -60][i % 4];
        h += `<button class="node ${done ? "done" : ""} ${cur ? "current" : ""} ${open ? "" : "locked"}" data-l="${l.id}" style="transform:translateX(${off}px)">
          <span class="circle">${done ? "✓" : open ? (cur ? "▶" : "★") : "🔒"}</span><span class="label">${esc(l.title)}</span></button>`;
      });
      h += `</div></section>`;
    });
    view.innerHTML = h + `</div>`;
    view.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => {
      if (!isUnlocked(b.dataset.l)) return;
      startLesson(b.dataset.l);
    });
    const p = view.querySelector("[data-p]"); if (p) p.onclick = () => startPractice("exam");
  }

  // ---------------- Lesson player ----------------
  let L = null; // { title, queue, total, doneN, mode, lessonId, unitColor, correct, wrong }

  function startLesson(id) {
    const l = allLessons().find((x) => x.id === id);
    if (S.settings.hearts && S.hearts <= 0) {
      view.innerHTML = `<div class="wrap done-screen"><div class="big">💔</div><h2>Out of hearts</h2>
        <p class="note">Hearts refill tomorrow. Each correct Practice answer also gives you a heart back.</p>
        <button class="go" id="toP">Go to Practice</button></div>`;
      $("#toP").onclick = () => go("practice"); return;
    }
    L = { title: l.title, queue: l.steps.slice(), total: l.steps.length, doneN: 0, mode: "lesson", lessonId: id, correct: 0, wrong: 0 };
    playStep();
  }

  function questionPool(unitId) {
    const out = [];
    C.units.forEach((u) => { if (unitId && u.id !== unitId) return;
      u.lessons.forEach((l) => l.steps.forEach((s, i) => { if (s.type !== "learn") out.push({ ...s, _k: `${l.id}:${i}` }); })); });
    return out;
  }

  function startPractice(mode, unitId) {
    let pool;
    if (mode === "mistakes") pool = questionPool().filter((q) => S.mistakes.includes(q._k));
    else pool = questionPool(unitId);
    const n = mode === "exam" ? 30 : 10;
    pool = shuffle(pool).slice(0, n);
    if (!pool.length) { alertBox("Nothing to review yet. Great job!"); return; }
    const title = mode === "exam" ? "Practice exam" : mode === "mistakes" ? "Mistakes review" : unitId ? C.units.find((u) => u.id === unitId).title : "Quick practice";
    L = { title, queue: pool, total: pool.length, doneN: 0, mode, correct: 0, wrong: 0, noRepeat: mode === "exam" };
    playStep();
  }

  function alertBox(msg) {
    view.innerHTML = `<div class="wrap done-screen"><div class="big">🎉</div><h2>${esc(msg)}</h2><button class="go" id="bk">Back</button></div>`;
    $("#bk").onclick = () => go(tab); speak(msg);
  }

  function header() {
    const pct = (L.doneN / L.total) * 100;
    return `<div class="lesson-top"><button class="x" id="quit" title="Quit">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div>
      ${L.mode === "lesson" && S.settings.hearts ? `<span class="pill">❤️ ${S.hearts}</span>` : `<span class="pill">${L.doneN}/${L.total}</span>`}</div>`;
  }

  function playStep() {
    stopSpeak();
    $("#tabs").style.display = "none";
    if (!L.queue.length) return finish();
    const s = L.queue[0];
    const kinds = { learn: "📘 Learn", mcq: "❓ Choose the answer", fill: "🧩 Fill in the blank", order: "🔢 Put in order", tf: "✅ True or false" };
    let body = "", read = "";
    if (s.type === "learn") {
      body = `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${s.code ? `<pre>${esc(s.code)}</pre>` : ""}`;
      read = `${s.title}. ${s.text}`;
    } else if (s.type === "mcq") {
      const opts = shuffle(s.options.map((o, i) => ({ o, i })));
      const mono = s.options.some((o) => /[()=\[\]]/.test(o));
      body = `<h3>${esc(s.q)}</h3>${s.code ? `<pre>${esc(s.code)}</pre>` : ""}<div class="opts">${opts.map((x) =>
        `<button class="opt ${mono ? "mono" : ""}" data-i="${x.i}">${esc(x.o)}</button>`).join("")}</div>`;
      read = `${s.q} ${opts.map((x, n) => `Option ${n + 1}: ${x.o}.`).join(" ")}`;
    } else if (s.type === "tf") {
      body = `<h3>${esc(s.q)}</h3><div class="opts"><button class="opt" data-i="true">True</button><button class="opt" data-i="false">False</button></div>`;
      read = s.q;
    } else if (s.type === "fill") {
      const code = esc(s.code).replace("___", `<span class="blank" id="blank">?</span>`);
      body = `<h3>${esc(s.q)}</h3><pre>${code}</pre><div class="chips">${shuffle(s.options).map((o) =>
        `<button class="chip" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
      read = `${s.q} Choose the missing piece: ${s.options.join(", ")}.`;
    } else if (s.type === "order") {
      body = `<h3>${esc(s.q)}</h3><div class="order-list">${s.items.map((_, i) =>
        `<div class="order-slot" data-slot="${i}"><b>${i + 1}.</b><span></span></div>`).join("")}</div>
        <div class="chips">${shuffle(s.items).map((o) => `<button class="chip" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
      read = `${s.q} The items are: ${s.items.slice().sort().join(". ")}.`;
    }

    view.innerHTML = `<div class="lesson">${header()}
      <div class="card" style="--c:var(--accent)"><div class="kind"><span>${kinds[s.type]}</span><button class="speak" id="say">🔊 Listen</button></div>${body}</div>
      <div class="lesson-foot" id="foot"><button class="check" id="check" ${s.type === "learn" ? "" : "disabled"}>${s.type === "learn" ? "Continue" : "Check"}</button></div></div>`;
    view.scrollTop = 0;
    $("#quit").onclick = () => { stopSpeak(); go(L.mode === "lesson" ? "learn" : "practice"); };
    $("#say").onclick = () => speak(read);
    if (S.settings.autoRead) speak(read);

    let answer = null; const check = $("#check");
    if (s.type === "learn") { check.onclick = () => advance(true, s, true); return; }

    if (s.type === "mcq" || s.type === "tf") {
      view.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
        view.querySelectorAll(".opt").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel"); answer = b.dataset.i; check.disabled = false;
      });
    }
    if (s.type === "fill") {
      view.querySelectorAll(".chip").forEach((b) => b.onclick = () => {
        view.querySelectorAll(".chip").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel"); answer = b.dataset.v; $("#blank").textContent = answer; check.disabled = false;
      });
    }
    if (s.type === "order") {
      const picked = [];
      const draw = () => {
        view.querySelectorAll(".order-slot").forEach((el, i) => { el.querySelector("span").textContent = picked[i] || ""; });
        view.querySelectorAll(".chip").forEach((c) => c.classList.toggle("used", picked.includes(c.dataset.v)));
        check.disabled = picked.length !== s.items.length; answer = picked;
      };
      view.querySelectorAll(".chip").forEach((b) => b.onclick = () => { if (!picked.includes(b.dataset.v)) { picked.push(b.dataset.v); draw(); } });
      view.querySelectorAll(".order-slot").forEach((el, i) => el.onclick = () => { if (picked[i]) { picked.splice(i, 1); draw(); } });
    }

    check.onclick = () => {
      let ok;
      if (s.type === "mcq") ok = Number(answer) === s.answer;
      else if (s.type === "tf") ok = (answer === "true") === s.answer;
      else if (s.type === "fill") ok = answer === s.answer;
      else if (s.type === "order") ok = answer.every((v, i) => v === s.items[i]);

      if (s.type === "mcq" || s.type === "tf") {
        view.querySelectorAll(".opt").forEach((b) => {
          const isRight = s.type === "mcq" ? Number(b.dataset.i) === s.answer : (b.dataset.i === "true") === s.answer;
          if (isRight) b.classList.add("right"); else if (b.classList.contains("sel")) b.classList.add("wrong");
          b.disabled = true;
        });
      }
      view.querySelectorAll(".chip").forEach((c) => c.disabled = true);
      let correctTxt = "";
      if (!ok) {
        if (s.type === "fill") correctTxt = `Answer: ${s.answer}. `;
        if (s.type === "order") correctTxt = `Correct order: ${s.items.join(" → ")}. `;
      }
      const praise = ["Nice!", "Correct!", "Great job!", "You got it!", "Awesome!"][Math.floor(Math.random() * 5)];
      $("#foot").innerHTML = `<div class="feedback ${ok ? "ok" : "no"}"><b>${ok ? "✓ " + praise : "✗ Not quite"}</b>${esc(correctTxt + (s.explain || ""))}</div>
        <button class="check ${ok ? "" : "again"}" id="next">Continue</button>`;
      speak(`${ok ? praise : "Not quite."} ${correctTxt}${s.explain || ""}`);
      $("#next").onclick = () => advance(ok, s);
    };
  }

  function advance(ok, s, isLearn) {
    const k = s._k;
    if (isLearn) { L.queue.shift(); L.doneN++; return playStep(); }
    if (ok) {
      L.correct++; L.queue.shift(); L.doneN++;
      if (L.mode !== "lesson") {
        if (S.hearts < 5) S.hearts++;
        if (k && S.mistakes.includes(k) && L.mode === "mistakes") S.mistakes = S.mistakes.filter((m) => m !== k);
      }
    } else {
      L.wrong++;
      const q = L.queue.shift();
      if (L.mode === "lesson") {
        if (S.settings.hearts) S.hearts = Math.max(0, S.hearts - 1);
        const key = `${L.lessonId}:${allLessons().find((l) => l.id === L.lessonId).steps.indexOf(s)}`;
        if (!S.mistakes.includes(key)) S.mistakes.push(key);
      } else if (k && !S.mistakes.includes(k)) S.mistakes.push(k);
      if (L.noRepeat) L.doneN++; else L.queue.push(q); // Mimo-style: missed questions come back at the end
    }
    save();
    if (L.mode === "lesson" && S.settings.hearts && S.hearts <= 0) {
      stopSpeak();
      view.innerHTML = `<div class="wrap done-screen"><div class="big">💔</div><h2>Out of hearts</h2>
        <p class="note">Do some Practice to earn hearts back, then try this lesson again.</p><button class="go" id="toP">Go to Practice</button></div>`;
      speak("Out of hearts. Do some practice to earn hearts back.");
      $("#toP").onclick = () => go("practice"); return;
    }
    playStep();
  }

  function finish() {
    const gained = L.mode === "lesson" ? 20 + L.correct * 2 : L.correct * 3;
    const first = L.mode === "lesson" && !S.done[L.lessonId];
    if (L.mode === "lesson") S.done[L.lessonId] = true;
    S.xp += gained; bumpStreak(); save();
    const totalQ = L.correct + L.wrong;
    const acc = totalQ ? Math.round((L.correct / totalQ) * 100) : 100;
    const examScore = L.mode === "exam" ? Math.round((L.correct / L.total) * 100) : null;
    const msg = L.mode === "lesson" ? (first ? "Lesson complete!" : "Lesson reviewed!") : examScore !== null ? `You scored ${examScore} percent` : "Practice complete!";
    view.innerHTML = `<div class="wrap done-screen"><div class="big">${examScore !== null && examScore < 70 ? "📚" : "🏆"}</div>
      <h2>${esc(msg.replace("percent", "%"))}</h2><p class="note">${esc(L.title)}</p>
      <div class="reward"><div><b>+${gained}</b>XP</div><div><b>${acc}%</b>accuracy</div><div><b>🔥 ${S.streak}</b>streak</div></div>
      ${examScore !== null ? `<p class="note">${examScore >= 80 ? "Strong! You look ready for this material." : "Keep going – review your mistakes and try again."}</p>` : ""}
      <button class="go" id="cont">Continue</button></div>`;
    speak(`${msg}. You earned ${gained} X P.`);
    $("#cont").onclick = () => go(L.mode === "lesson" ? "learn" : "practice");
  }

  // ---------------- Practice tab ----------------
  function renderPractice() {
    let h = `<div class="wrap"><h2>🎯 Practice</h2><p class="note">Practice doesn't cost hearts – each correct answer gives one back.</p>
      <div class="practice-card"><div><h3>⚡ Quick 10</h3><p>10 random questions from the whole course</p></div><button class="go" data-m="quick">Start</button></div>
      <div class="practice-card"><div><h3>📝 Practice exam</h3><p>30 questions, no repeats, scored like the OA</p></div><button class="go" data-m="exam">Start</button></div>
      <div class="practice-card"><div><h3>🩹 Mistakes review</h3><p>${S.mistakes.length} question(s) you missed before</p></div><button class="go" data-m="mistakes">Start</button></div>
      <h3 style="margin-top:22px">By unit</h3>`;
    C.units.forEach((u) => { h += `<div class="practice-card"><div><h3>${u.icon} ${esc(u.title)}</h3><p>10 questions</p></div><button class="go" data-u="${u.id}">Start</button></div>`; });
    view.innerHTML = h + `</div>`;
    view.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => startPractice(b.dataset.m));
    view.querySelectorAll("[data-u]").forEach((b) => b.onclick = () => startPractice("unit", b.dataset.u));
  }

  // ---------------- Glossary ----------------
  function renderGlossary() {
    view.innerHTML = `<div class="wrap"><h2>📖 Glossary</h2><input class="search" id="q" placeholder="Search terms…" /><div id="gl"></div></div>`;
    const draw = (f = "") => {
      $("#gl").innerHTML = C.glossary.filter(([t, d]) => (t + d).toLowerCase().includes(f.toLowerCase()))
        .map(([t, d]) => `<div class="gl"><div><b>${esc(t)}</b><p>${esc(d)}</p></div><button class="speak" data-t="${esc(t)}. ${esc(d)}">🔊</button></div>`).join("");
      view.querySelectorAll("#gl .speak").forEach((b) => b.onclick = () => speak(b.dataset.t));
    };
    $("#q").oninput = (e) => draw(e.target.value); draw();
  }

  // ---------------- Settings ----------------
  function renderSettings() {
    const st = S.settings;
    const engOpts = [["auto", "Automatic"], ...nativeEngines.map((e) => [e, e]), ["web", "Built-in browser voice"]];
    view.innerHTML = `<div class="wrap"><h2>⚙️ Settings</h2>
      <div class="setting"><div><b>Text-to-speech</b><small>Read lessons and questions aloud</small></div><button class="switch ${st.tts ? "on" : ""}" data-k="tts"></button></div>
      <div class="setting"><div><b>Auto-read each card</b><small>Start reading as soon as a card opens</small></div><button class="switch ${st.autoRead ? "on" : ""}" data-k="autoRead"></button></div>
      <div class="setting"><div><b>Speech speed</b><small id="rv">${st.rate.toFixed(1)}×</small></div><input type="range" min="0.6" max="1.8" step="0.1" value="${st.rate}" id="rate" /></div>
      <div class="setting"><div><b>Voice engine</b><small>${nativeEngines.length ? "Found: " + nativeEngines.join(", ") : "No Linux speech engine found – install espeak-ng"}</small></div>
        <select id="eng">${engOpts.map(([v, n]) => `<option value="${v}" ${st.engine === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="setting"><div><b>Test voice</b></div><button class="btn" id="test">🔊 Play</button></div>
      <div class="setting"><div><b>Hearts</b><small>Lose a heart for each wrong lesson answer</small></div><button class="switch ${st.hearts ? "on" : ""}" data-k="hearts"></button></div>
      <div class="setting"><div><b>Reset progress</b><small>Clears lessons, XP and streak</small></div><button class="btn danger" id="reset">Reset</button></div>
      <p class="note">If you hear nothing, install a speech engine:<br><code>sudo apt install espeak-ng</code></p>
      <p class="note">Study content is written for WGU D385 Software Security and Testing. Use it to learn the material – always check your course page for current requirements.</p></div>`;
    view.querySelectorAll(".switch").forEach((b) => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; if (!st.tts) stopSpeak(); save(); renderSettings(); });
    $("#rate").oninput = (e) => { st.rate = Number(e.target.value); $("#rv").textContent = st.rate.toFixed(1) + "×"; save(); };
    $("#eng").onchange = (e) => { st.engine = e.target.value; save(); };
    $("#test").onclick = () => { const was = st.tts; st.tts = true; speak("Hi Kristine! Text to speech is working. Let's study software security."); st.tts = was; };
    $("#reset").onclick = () => {
      if (!$("#reset").dataset.sure) { $("#reset").dataset.sure = 1; $("#reset").textContent = "Tap again to confirm"; return; }
      S = { ...defaults, settings: st, done: {}, mistakes: [] }; save(); go("learn");
    };
  }

  // ---------------- Keyboard ----------------
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const b = $("#next") || $("#check"); if (b && !b.disabled) b.click(); }
    if (/^[1-4]$/.test(e.key)) { const o = view.querySelectorAll(".opt")[Number(e.key) - 1]; if (o && !o.disabled) o.click(); }
    if (e.key === "Escape") stopSpeak();
  });

  renderStats();
  go("learn");
})();
