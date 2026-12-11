(function () {
  const MAPS = window.MAPS, TOOLS = window.TOOLS, SUPER = window.SUPER_EE;
  const ORDER = ["ashes", "astra", "paradox", "totenreich", "kowakujo", "rex"];
  MAPS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const byId = (id) => MAPS.find((m) => m.id === id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const app = document.getElementById("app"), nav = document.getElementById("nav");

  /* ---------- persistence ---------- */
  const KEY = "bo7ee:";
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} };

  /* ---------- scheduling ---------- */
  const COOP = { parallel: ["Split it across players", "ok"], carrier: ["One player carries / does it", "mid"], team: ["Whole team together", "team"], any: ["Anyone", "neutral"] };
  const snapExfil = (r) => { let e = 11; while (e < r) e += 5; return e; };

  function schedule(map, done, current) {
    const R = {}, steps = map.steps;
    const visit = (s) => {
      if (R[s.id] != null) return R[s.id];
      if (done[s.id]) return (R[s.id] = current);
      let r = Math.max(s.minRound || 1, current);
      (s.deps || []).forEach((d) => { const ds = steps.find((x) => x.id === d); const dr = visit(ds); r = Math.max(r, dr + (done[d] ? 0 : ds.flipAfter || 0)); });
      if (s.onRounds === "exfil") r = snapExfil(r);
      return (R[s.id] = r);
    };
    steps.forEach(visit);
    return R;
  }

  function roundBadges(s) {
    const b = [];
    if (s.minRound) b.push(`<span class="bad gate">Round ${s.minRound}+${s.onRounds === "exfil" ? " · Exfil rounds only (11, 16, 21…)" : ""}</span>`);
    if (s.flipAfter) b.push(`<span class="bad flip">Next step waits ${s.flipAfter} round${s.flipAfter > 1 ? "s" : ""}</span>`);
    if (!s.minRound && !s.flipAfter) b.push(`<span class="bad ok">Same round OK</span>`);
    if (s.flipOnFail) b.push(`<span class="bad warnb">Fail = retry next round</span>`);
    return b.join("");
  }

  /* ---------- views ---------- */
  function navHTML(active) {
    return `<a href="#" class="${!active ? "on" : ""}">Home</a>` +
      MAPS.map((m) => { const d = load("done:" + m.id, {}), n = m.steps.filter((s) => d[s.id]).length;
        return `<a href="#${m.id}" class="${active === m.id ? "on" : ""}">${esc(m.name)}<small>${n}/${m.steps.length}</small></a>`; }).join("") +
      `<a href="#super" class="${active === "super" ? "on" : ""}">Super Easter Egg</a><a href="#tools" class="${active === "tools" ? "on" : ""}">All puzzle tools</a>`;
  }

  function home() {
    return `<section class="hero"><h1>BO7 Zombies Easter Egg Planner</h1>
      <p>Main quest, side EEs, loadouts and puzzle solvers for all six round-based maps, built around finishing in as few rounds as possible.</p>
      <ul class="legend"><li><span class="bad ok">Same round OK</span> can be done without waiting for a round change</li><li><span class="bad flip">Next step waits N rounds</span> you have to flip the round(s) before the step that depends on it</li>
      <li><span class="bad gate">Round N+</span> hard round gate</li><li><span class="bad warnb">Fail = retry next round</span></li><li><span class="bad ok">Split it across players</span> / <span class="bad mid">One player carries</span> / <span class="bad team">Whole team</span></li></ul></section>
      <div class="cards">${MAPS.map((m) => `<a class="card" href="#${m.id}"><h3>${esc(m.name)}</h3><p class="muted">${esc(m.season)} · ${esc(m.difficulty)}</p><p>${esc(m.wonder)}</p><p class="muted">Boss: ${esc(m.boss.name)}</p></a>`).join("")}</div>
      <p class="muted small">Compiled from community guides (Dexerto, Zombies Codex, gameranx, Skycoach, Playhub, fdaytalk, GameRant). Where guides disagree, the step shows a ⚠ note. No guide publishes round records, so the round plan is a minimum worked out from the known round gates.</p>`;
  }

  const TABS = [["quest", "Main quest"], ["plan", "Round plan"], ["map", "Map"], ["coop", "Co-op split"], ["loadout", "Loadout"], ["sides", "Side EEs"], ["boss", "Boss"], ["toy", "Super EE toy"], ["relics", "Cursed relics"], ["tools", "Puzzle tools"]];

  function mapView(m, tab) {
    const head = `<header class="maphead"><h1>${esc(m.name)}</h1><p class="muted">${esc(m.season)} · ${esc(m.difficulty)} · Wonder weapon: ${esc(m.wonder)} · Boss: ${esc(m.boss.name)}</p><p>${esc(m.summary)}</p>
      <nav class="tabs">${TABS.map(([k, l]) => `<a href="#${m.id}-${k}" class="${tab === k ? "on" : ""}">${l}</a>`).join("")}</nav></header>`;
    if (tab === "map") return head + `<div class="tabbody" data-maptab="${m.id}"></div>`;
    const body = { quest: questTab, plan: planTab, coop: coopTab, loadout: loadoutTab, sides: sidesTab, boss: bossTab, toy: toyTab, tools: toolsTab, relics: relicsTab }[tab](m);
    return head + `<div class="tabbody">${body}</div>`;
  }

  /* side EE placement: available from its anchor step (or start) and its round gate */
  const sideRound = (m, sd, R, done, cur) => Math.max(sd.minRound || 1, cur, sd.after ? (done[sd.after] ? cur : R[sd.after]) : 1);
  const sideAvail = (sd, done) => !sd.after || !!done[sd.after];
  function sideCard(m, sd, r, done) {
    const open = sideAvail(sd, done), key = m.sides.indexOf(sd), fin = !!load("sides:" + m.id, {})[key];
    return `<details class="sidecard ${open ? "open" : ""} ${fin ? "done" : ""}"><summary><input type="checkbox" data-side="${key}" ${fin ? "checked" : ""}> ★ Side EE: <b>${esc(sd.name)}</b> <span class="bad ${open ? "ok" : "gate"}">${open ? "Available now" : "Unlocks here"}${sd.minRound ? " · round " + sd.minRound + "+" : ""} · planned round ${r}</span> <span class="muted small">${esc(sd.reward)}</span></summary>
      <p class="tip">⭐ ${esc(sd.recommend)}</p>${sd.steps.length ? `<ul>${sd.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<p class="muted small">Available: ${esc(sd.when)}</p></details>`;
  }
  function stepBody(m, s) {
    const title = (id) => { const x = m.steps.find((y) => y.id === id); return x ? x.title : id; };
    const children = m.steps.filter((x) => (x.deps || []).includes(s.id));
    const deps = (s.deps || []).length ? `Needs: ${s.deps.map((d) => `<a href="#step-${d}">${esc(title(d))}</a>`).join(", ")}` : "No prerequisites: start any time";
    const [cl, cc] = COOP[s.coop] || COOP.any, tool = s.tool && TOOLS.find((t) => t.id === s.tool), pc = window.MapTab ? MapTab.pinCount(m.id, "step:" + s.id) : 0;
    return `<p class="where">📍 ${esc(s.where)} <a class="maplink" href="#${m.id}-map" data-mapfocus="${s.id}">🗺 ${pc ? "show " + pc + " pin(s) on map" : "map"}</a></p>
      <div class="badges">${roundBadges(s)}<span class="bad ${cc}">${cl}</span></div>
      <ul>${s.how.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      ${s.split ? `<p class="split">Co-op split: ${s.split.map((x) => `<span class="pill">${esc(x)}</span>`).join(" ")}</p>` : ""}
      <p class="deps">${deps}${children.length ? ` · Unlocks: ${children.map((u) => esc(u.title)).join(", ")}` : ""}</p>
      ${s.tip ? `<p class="tip">💡 ${esc(s.tip)}</p>` : ""}${s.verify ? `<p class="verify">⚠ ${esc(s.verify)}</p>` : ""}
      ${tool ? `<details class="inline-tool" data-tool="${tool.id}"><summary>🧩 Open tool: ${esc(tool.name)}</summary><div class="toolbody"></div></details>` : ""}
      ${m.templeLoop && /^Temple/.test(s.title) ? `<details><summary>Common temple loop</summary><ol>${m.templeLoop.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></details>` : ""}`;
  }

  function questTab(m) {
    const done = load("done:" + m.id, {}), cur = load("round:" + m.id, 1), showSides = load("inlineSides", true), R = schedule(m, done, cur);
    const nextIds = new Set(m.steps.filter((s) => !done[s.id] && (s.deps || []).every((d) => done[d])).map((s) => s.id));
    let lastGroup = "";
    const sidesAfter = (id) => showSides ? m.sides.filter((sd) => (sd.after || null) === id).map((sd) => sideCard(m, sd, sideRound(m, sd, R, done, cur), done)).join("") : "";
    return `<div class="row"><label>Current round <input class="in n" type="number" min="1" value="${cur}" data-act="round"></label>
      <label class="sw"><input type="checkbox" data-act="inlineSides" ${showSides ? "checked" : ""}> Show side EEs inline</label>
      <button class="btn ghost" data-act="reset">Reset progress</button></div>
      <p class="muted small">Tick steps as you go. Steps you can do right now are marked <span class="bad next">Next up</span>. Side EEs appear right after the step that unlocks them.</p>
      ${showSides && m.sides.some((sd) => !sd.after) ? `<h2 class="group">Side EEs available from the start</h2>${sidesAfter(null)}` : ""}` +
      m.steps.map((s, i) => {
        const g = s.group !== lastGroup ? `<h2 class="group">${esc(s.group)}</h2>` : ""; lastGroup = s.group;
        return `${g}<article class="step ${done[s.id] ? "done" : ""} ${nextIds.has(s.id) ? "isnext" : ""}" id="step-${s.id}">
          <label class="chk"><input type="checkbox" data-step="${s.id}" ${done[s.id] ? "checked" : ""}><span>${i + 1}. ${esc(s.title)}</span>
          ${done[s.id] ? "" : `<span class="bad ${nextIds.has(s.id) ? "next" : "neutral"}">${nextIds.has(s.id) ? "Next up · " : ""}planned round ${R[s.id]}</span>`}</label>
          ${stepBody(m, s)}</article>${sidesAfter(s.id)}`;
      }).join("");
  }

  function planTab(m) {
    const done = load("done:" + m.id, {}), cur = load("round:" + m.id, 1);
    const R = schedule(m, done, cur), groups = {}, sg = {};
    m.steps.filter((s) => !done[s.id]).forEach((s) => (groups[R[s.id]] ||= []).push(s));
    const sdone = load("sides:" + m.id, {});
    m.sides.forEach((sd, k) => { if (sdone[k]) return; (sg[sideRound(m, sd, R, done, cur)] ||= []).push(sd); });
    const rounds = [...new Set([...Object.keys(groups), ...Object.keys(sg)].map(Number))].sort((a, b) => a - b);
    const why = (s) => { if (s.onRounds === "exfil") return "Exfil round"; const r = []; if (s.minRound && R[s.id] === s.minRound) r.push(`round gate ${s.minRound}`);
      (s.deps || []).forEach((d) => { const ds = m.steps.find((x) => x.id === d); if (!done[d] && ds.flipAfter && R[d] + ds.flipAfter === R[s.id]) r.push(`waits on “${ds.title}”`); }); return r.join(", "); };
    const boss = m.steps[m.steps.length - 1];
    return `<div class="row"><label>Current round <input class="in n" type="number" min="1" value="${cur}" data-act="round"></label>
      <span class="muted">Each step sits in the earliest round its prerequisites, round gates and round flips allow. Click a step for its details; tick it off right here.</span></div>
      <div class="callout">Fastest possible boss start: <b>round ${R[boss.id] ?? "—"}</b>, if nothing fails. Steps marked “risk” add a round each time they fail. Points and PaP levels usually push real runs further.</div>
      ${rounds.map((r, i) => `<section class="round"><h3>Round ${r}${i ? ` <small>(flip from ${rounds[i - 1]})</small>` : ""}</h3>
        ${(groups[r] || []).map((s) => `<details class="planstep" id="step-${s.id}"><summary><input type="checkbox" data-step="${s.id}"> <b>${m.steps.indexOf(s) + 1}. ${esc(s.title)}</b>
          ${s.coop === "parallel" ? '<span class="bad ok">split</span>' : ""}${s.flipOnFail ? '<span class="bad warnb">risk</span>' : ""} <small class="muted">${esc(why(s))}</small></summary>${stepBody(m, s)}</details>`).join("")}
        ${(sg[r] || []).map((sd) => sideCard(m, sd, r, done)).join("")}
      </section>`).join("")}`;
  }

  function coopTab(m) {
    const done = load("done:" + m.id, {}), cur = load("round:" + m.id, 1), N = load("players", 2);
    const R = schedule(m, done, cur), groups = {};
    m.steps.filter((s) => !done[s.id]).forEach((s) => (groups[R[s.id]] ||= []).push(s));
    const rounds = Object.keys(groups).map(Number).sort((a, b) => a - b);
    const out = rounds.map((r) => {
      const P = Array.from({ length: N }, () => []), load_ = Array(N).fill(0), team = [];
      const least = () => load_.indexOf(Math.min(...load_));
      groups[r].forEach((s) => {
        if (s.coop === "team") { team.push(s.title); return; }
        if (s.coop === "parallel" && s.split && N > 1) { s.split.forEach((sub) => { const p = least(); P[p].push(`${esc(s.title)}: <b>${esc(sub)}</b>`); load_[p]++; }); return; }
        const p = least(); P[p].push(esc(s.title)); load_[p] += s.coop === "carrier" ? 2 : 1;
      });
      return `<section class="round"><h3>Round ${r}</h3>${team.length ? `<p class="team">👥 Everyone: ${team.map(esc).join(" → ")}</p>` : ""}
        <div class="players">${P.map((l, i) => `<div class="player"><h4>Player ${i + 1}</h4>${l.length ? `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>` : `<p class="muted">Free: hold the horde, buy perks, or do a side EE</p>`}</div>`).join("")}</div></section>`;
    }).join("");
    return `<div class="row"><label>Players <select class="in" data-act="players">${[1, 2, 3, 4].map((n) => `<option ${n === N ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <span class="muted">Splittable steps are broken into their subtasks and dealt out to the least busy player. “Everyone” steps are lockdowns and fights.</span></div>
      <div class="callout">Steps marked <span class="bad mid">One player carries</span> stick to the item holder (barrel, core, cat, cup…). Keep that player's hands free and let the others clear the path.</div>${out}`;
  }

  function loadoutTab(m) {
    const L = m.loadout, rows = [["Primary", L.primary], ["Secondary", L.secondary], ["Lethal", L.lethal], ["Tactical", L.tactical], ["Field upgrade", L.field], ["Ammo mods", L.ammo], ["Perks & augments", L.perks], ["GobbleGums", L.gums]];
    return `<table class="t loadout">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}</table><div class="callout">${esc(L.notes)}</div>`;
  }

  function sidesTab(m) {
    return m.sides.map((s) => `<article class="step"><h3>${esc(s.name)}</h3><div class="badges"><span class="bad gate">Available: ${esc(s.when)}</span><span class="bad ok">Reward: ${esc(s.reward)}</span></div>
      <p class="tip">⭐ ${esc(s.recommend)}</p>${s.steps.length ? `<ul>${s.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</article>`).join("");
  }

  function bossTab(m) {
    return `<h2>${esc(m.boss.name)}</h2><ol>${m.boss.phases.map((p) => `<li>${esc(p)}</li>`).join("")}</ol><h3>Tips</h3><ul>${m.boss.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  }

  function toyTab(m) {
    return `<h2>Toy: ${esc(m.toy.name)}</h2><p class="muted">Needs this map's main quest finished. Do it in Standard or Cursed (see the Super EE page).</p><ol>${m.toy.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      <h3>Sources</h3><ul class="small">${m.sources.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></li>`).join("")}</ul>`;
  }

  function relicsTab(m) {
    const list = (window.RELICS || {})[m.id] || [], got = load("relics:" + m.id, {}), RR = window.RELIC_RULES;
    const rules = `<details class="callout"><summary>How Cursed relics work</summary><ul>${RR.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <table class="t">${RR.tierRewards.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</table><p class="verify">⚠ ${esc(RR.verify)}</p></details>`;
    if (!list.length) return rules + `<p class="callout">${esc(m.name)} has no Cursed relics.</p>`;
    const tiers = ["Grim", "Sinister", "Wicked"];
    return rules + `<p class="muted">${list.filter((r, i) => got[i]).length}/${list.length} unlocked on this map. Setups can start any time, but the trial portal only opens from the tier's round.</p>` +
      tiers.map((t) => `<h2 class="group">${t} · round ${{ Grim: 20, Sinister: 40, Wicked: 60 }[t]}+</h2>` + list.map((r, i) => r.tier !== t ? "" : `<article class="step ${got[i] ? "done" : ""}">
        <label class="chk"><input type="checkbox" data-relic="${i}" ${got[i] ? "checked" : ""}><span>${esc(r.name)}</span></label>
        <div class="badges"><span class="bad gate">Trial: round ${r.round}+</span><span class="bad mid">Needs: ${esc(r.prereq)}</span></div>
        <p><b>Cursed effect when equipped:</b> ${esc(r.effect)}</p>
        <ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
        ${r.tip ? `<p class="tip">💡 ${esc(r.tip)}</p>` : ""}${r.verify ? `<p class="verify">⚠ ${esc(r.verify)}</p>` : ""}</article>`).join("")).join("") +
      `<h3>Sources</h3><ul class="small">${(window.RELIC_SOURCES || []).map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></li>`).join("")}</ul>`;
  }

  function toolsTab(m) {
    const list = TOOLS.filter((t) => !m || t.map === m.id);
    return list.map((t) => `<section class="tool" data-tool="${t.id}"><h3>${esc(t.name)} ${m ? "" : `<small class="muted">· ${esc(byId(t.map).name)}</small>`}</h3><p class="muted">${esc(t.desc)}</p><div class="toolbody"></div></section>`).join("") || "<p>No tools for this map.</p>";
  }

  function superView() {
    const got = load("toys", {});
    return `<h1>Super Easter Egg</h1><div class="callout">${esc(SUPER.prereq)}</div>
      <h2>Toys</h2><div class="cards">${SUPER.toys.map((t) => { const m = byId(t.map); return `<div class="card ${got[t.map] ? "done" : ""}"><label class="chk"><input type="checkbox" data-toy="${t.map}" ${got[t.map] ? "checked" : ""}><span>${esc(t.toy)}</span></label><p class="muted">${esc(m.name)}</p><a href="#${m.id}-toy">Steps →</a></div>`; }).join("")}</div>
      <h2>Boss rush</h2><ol>${SUPER.finale.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>Rewards</h2><p>${esc(SUPER.rewards)}</p>`;
  }

  /* ---------- router ---------- */
  let jump = null, mapFocus = null;
  function mountTools(root) {
    root.querySelectorAll("section.tool[data-tool]").forEach((sec) => { const t = TOOLS.find((x) => x.id === sec.dataset.tool); t.render(sec.querySelector(".toolbody")); });
    root.querySelectorAll("details.inline-tool").forEach((d) => d.addEventListener("toggle", () => { const b = d.querySelector(".toolbody"); if (d.open && !b.childNodes.length) TOOLS.find((x) => x.id === d.dataset.tool).render(b); }));
  }

  function curMap() { return location.hash.slice(1).split("-")[0]; }
  function route(keep) {
    const p = location.hash.slice(1).split("-");
    let html, active = null;
    if (byId(p[0])) { active = p[0]; html = mapView(byId(p[0]), TABS.some(([k]) => k === p[1]) ? p[1] : "quest"); }
    else if (p[0] === "super") { active = "super"; html = superView(); }
    else if (p[0] === "tools") { active = "tools"; html = `<h1>All puzzle tools</h1>` + toolsTab(null); }
    else if (p[0] && p[0].startsWith("step-")) return; // in-page anchor
    else html = home();
    nav.innerHTML = navHTML(active); app.innerHTML = html; mountTools(app);
    const mt = app.querySelector("[data-maptab]");
    if (mt) { const m = byId(mt.dataset.maptab), done = load("done:" + m.id, {}), f = mapFocus; mapFocus = null;
      MapTab.render(mt, m, { done, R: schedule(m, done, load("round:" + m.id, 1)), focus: f, openStep: (id) => { jump = id; location.hash = m.id + "-quest"; } }); }
    const pending = jump; if (pending) { jump = null; document.getElementById("step-" + pending)?.scrollIntoView({ block: "center" }); } else if (!keep) window.scrollTo(0, 0);
  }

  document.addEventListener("change", (e) => {
    const t = e.target, mid = curMap();
    if (t.dataset.step) { const d = load("done:" + mid, {}); t.checked ? (d[t.dataset.step] = 1) : delete d[t.dataset.step]; save("done:" + mid, d); nav.innerHTML = navHTML(mid); route(true); }
    if (t.dataset.relic) { const d = load("relics:" + mid, {}); t.checked ? (d[t.dataset.relic] = 1) : delete d[t.dataset.relic]; save("relics:" + mid, d); route(true); }
    if (t.dataset.side) { const d = load("sides:" + mid, {}); t.checked ? (d[t.dataset.side] = 1) : delete d[t.dataset.side]; save("sides:" + mid, d); route(true); }
    if (t.dataset.act === "inlineSides") { save("inlineSides", t.checked); route(true); }
    if (t.dataset.toy) { const g = load("toys", {}); g[t.dataset.toy] = t.checked; save("toys", g); route(); }
    if (t.dataset.act === "round") { save("round:" + mid, Math.max(1, +t.value || 1)); route(true); }
    if (t.dataset.act === "players") { save("players", +t.value); route(true); }
  });
  document.addEventListener("click", (e) => {
    if (e.target.matches("summary input[type=checkbox]")) e.stopPropagation();
    const mf = e.target.closest("[data-mapfocus]"); if (mf) mapFocus = mf.dataset.mapfocus;
    const t = e.target.closest("[data-act='reset'],[data-jump],a[href^='#step-']"); if (!t) return;
    const mid = curMap();
    if (t.dataset.act === "reset") { if (t.dataset.armed) { save("done:" + mid, {}); route(); } else { t.dataset.armed = 1; t.textContent = "Click again to reset"; } }
    else if (t.dataset.jump) jump = t.dataset.jump;
    else { e.preventDefault(); document.querySelector(t.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
  window.addEventListener("hashchange", () => route());
  route();
})();
