/* Puzzle helpers. Each tool: { id, name, map, desc, render(el) }. */
(function () {
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const opts = (arr, sel) => arr.map((v) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(v)}</option>`).join("");

  /* ---------- Pigpen glyphs ---------- */
  function pigpenSVG(letter, size = 34) {
    const L = letter.toUpperCase();
    const code = L.charCodeAt(0) - 65;
    if (code < 0 || code > 25) return "";
    const s = size, m = 5, a = m, b = s - m;
    let lines = [], dot = false, cx = s / 2, cy = s / 2;
    if (code < 18) {
      const idx = code % 9; dot = code >= 9;
      const r = Math.floor(idx / 3), c = idx % 3;
      // A cell's border is drawn on every side that touches another cell in the 3x3 grid
      if (r > 0) lines.push([a, a, b, a]);        // top
      if (r < 2) lines.push([a, b, b, b]);        // bottom
      if (c > 0) lines.push([a, a, a, b]);        // left
      if (c < 2) lines.push([b, a, b, b]);        // right
    } else {
      const idx = (code - 18) % 4; dot = code >= 22;
      // S: V (top wedge) · T: > (left wedge) · U: < (right wedge) · V: ^ (bottom wedge)
      if (idx === 0) { lines.push([a, a, cx, b], [cx, b, b, a]); cy = s * 0.4; }
      if (idx === 1) { lines.push([a, a, b, cy], [b, cy, a, b]); cx = s * 0.4; }
      if (idx === 2) { lines.push([b, a, a, cy], [a, cy, b, b]); cx = s * 0.6; }
      if (idx === 3) { lines.push([a, b, cx, a], [cx, a, b, b]); cy = s * 0.6; }
    }
    const ls = lines.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join("");
    return `<svg class="pig" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${ls}${dot ? `<circle cx="${cx}" cy="${cy}" r="2.6"/>` : ""}</svg>`;
  }
  const pigWord = (w) => `<span class="pigword">${[...w].map((ch) => pigpenSVG(ch)).join("")}</span>`;

  const SERUM = [
    ["FUNGI", "Widow's Lantern (spore jar on the Vandorn horse carcass, 2–4 rounds)"],
    ["LIMBS", "Mysterious Limb (yellow-eyed Zursa, round 16+, killed by the Tessie beam)"],
    ["OCULI", "Ravager Eyes (kill a Ravager with a saw trap)"],
    ["CONCH", "Hoard Husk Chunks (shoot purple fog rocks with the beam)"],
    ["TALUS", "Human Bones (Combat Axe + Molotov the foot in the Vandorn barn)"]
  ];
  const ROCKET = ["ROCKET", "ENGINE", "LAUNCH", "WEAPON"];
  const rocketCode = (w) => [...w].map((c) => String(c.charCodeAt(0) - 65).padStart(2, "0"));

  const TOOLS = [];
  const add = (t) => TOOLS.push(t);

  add({ id: "pigpen", name: "Pigpen decoder", map: "ashes", desc: "Yuri's Lab chalkboard words → serum ingredients. Each candidate word starts with a different glyph, so matching the FIRST glyph is enough.",
    render(el) {
      el.append(h(`
        <h4>Serum words (Yuri's Lab)</h4>
        <table class="t"><tr><th>Pigpen</th><th>Word</th><th>Ingredient</th></tr>
        ${SERUM.map(([w, i]) => `<tr><td>${pigWord(w)}</td><td><b>${w}</b></td><td>${esc(i)}</td></tr>`).join("")}</table>
        <p class="muted">Interact with the 3 items in board order, top line first.</p>
        <h4>Rocket console words</h4>
        <table class="t"><tr><th>Pigpen</th><th>Word</th><th>Monitor code (A=00)</th></tr>
        ${ROCKET.map((w) => `<tr><td>${pigWord(w)}</td><td><b>${w}</b></td><td class="code">${rocketCode(w).join(" · ")}</td></tr>`).join("")}</table>
        <h4>Full alphabet</h4>
        <div class="pigalpha">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => `<div>${pigpenSVG(c, 40)}<span>${c}</span></div>`).join("")}</div>
        <h4>Encode any word</h4><input class="in" placeholder="type a word" data-k="w"> <div data-k="o" class="pigout"></div>`));
      const inp = el.querySelector('[data-k="w"]'), out = el.querySelector('[data-k="o"]');
      inp.addEventListener("input", () => { out.innerHTML = pigWord(inp.value.replace(/[^a-z]/gi, "")); });
    } });

  add({ id: "rocket", name: "Rocket code", map: "ashes", desc: "Zarya Control Room: stop the 6 monitors left → right on these numbers (letter position, A = 00).",
    render(el) {
      el.append(h(`<div class="row">${ROCKET.map((w) => `<button class="chip" data-w="${w}">${pigWord(w)} ${w}</button>`).join("")}</div><div class="big code" data-k="o">Pick the word on the console</div>`));
      el.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => {
        el.querySelector('[data-k="o"]').innerHTML = rocketCode(b.dataset.w).map((n, i) => `<span class="digit"><small>M${i + 1}</small>${n}</span>`).join("");
      }));
    } });

  add({ id: "projector", name: "Projector reels", map: "ashes", desc: "Pick the 4 images in the order the projector shows them; get the reel route.",
    render(el) {
      const R = { "Front of cabin": "Cabin 2nd floor shelf, left of the power switch", "Boathouse": "Roof beam inside the boathouse", "Back of cabin / upstairs": "Under the stairs by the Ammo Crate", "Shed": "Back room behind the Crafting Table, shelf between the door and the Fumigator" };
      const keys = Object.keys(R);
      el.append(h(`<div class="row">${[1, 2, 3, 4].map((i) => `<label>#${i} <select class="in" data-i="${i}"><option></option>${opts(keys)}</select></label>`).join("")}</div><ol data-k="o"></ol>`));
      const upd = () => { const v = [...el.querySelectorAll("select")].map((s) => s.value).filter(Boolean); el.querySelector('[data-k="o"]').innerHTML = v.map((k) => `<li><b>${esc(k)}</b>: ${esc(R[k])}</li>`).join(""); };
      el.querySelectorAll("select").forEach((s) => s.addEventListener("change", upd));
    } });

  const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
  add({ id: "planet", name: "Planet code", map: "astra", desc: "O.S.C.A.R.'s 'Elimination 20' recording names 3 planets → their order from the Sun.",
    render(el) {
      el.append(h(`<div class="row">${[0, 1, 2].map((i) => `<select class="in" data-i="${i}"><option></option>${opts(PLANETS)}</select>`).join("")}</div><div class="big code" data-k="o">—</div><p class="muted">Try the 3-digit form first. If it's rejected, try the 2-digit-per-planet form.</p>`));
      const upd = () => { const v = [...el.querySelectorAll("select")].map((s) => s.value); if (v.some((x) => !x)) return; const n = v.map((p) => PLANETS.indexOf(p) + 1);
        el.querySelector('[data-k="o"]').innerHTML = `${n.join("")} <small>or</small> ${n.map((x) => String(x).padStart(2, "0")).join("-")}`; };
      el.querySelectorAll("select").forEach((s) => s.addEventListener("change", upd));
    } });

  add({ id: "astra-codes", name: "Mars DEC + book tally", map: "astra", desc: "Pads the telescope's declination to 4 digits, and counts the listed books per bust.",
    render(el) {
      el.append(h(`<h4>Mars DEC</h4><div class="row"><label>Degrees <input class="in n" type="number" data-k="d"></label><label>Minutes <input class="in n" type="number" data-k="m"></label><span class="big code" data-k="dec">—</span></div>
        <h4>Book / bust tally</h4><p class="muted">For each book on the reading list, tap the bust whose colour-coded shelves hold it. Then turn each bust that many times (or press each book that many times, per Dexerto).</p>
        <div class="row">${["Bust 1", "Bust 2", "Bust 3"].map((b, i) => `<div class="counter"><span>${b}</span><button class="btn" data-b="${i}" data-d="-1">−</button><b data-c="${i}">0</b><button class="btn" data-b="${i}" data-d="1">+</button></div>`).join("")}</div>`));
      const d = el.querySelector('[data-k="d"]'), m = el.querySelector('[data-k="m"]'), o = el.querySelector('[data-k="dec"]');
      const upd = () => { if (d.value === "") return; o.textContent = String(Math.abs(+d.value)).padStart(2, "0") + String(Math.abs(+m.value || 0)).padStart(2, "0"); };
      d.addEventListener("input", upd); m.addEventListener("input", upd);
      const c = [0, 0, 0];
      el.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.b; c[i] = Math.max(0, c[i] + +b.dataset.d); el.querySelector(`[data-c="${i}"]`).textContent = c[i]; }));
    } });

  add({ id: "pillars", name: "Mars pillar order", map: "astra", desc: "The organ shows 5 positions: 4 symbols plus 1 static. Name your pillars, set the sequence, and the static slot is filled by elimination.",
    render(el) {
      el.append(h(`<p>Pillar names (whatever helps you recognise them):</p><div class="row">${[1, 2, 3, 4, 5].map((i) => `<input class="in s" data-p="${i}" value="Pillar ${i}">`).join("")}</div>
        <p>Organ sequence:</p><div class="row" data-k="seq"></div><ol class="big" data-k="o"></ol>`));
      const seq = el.querySelector('[data-k="seq"]');
      const names = () => [...el.querySelectorAll("[data-p]")].map((i) => i.value);
      const draw = () => { const prev = [...seq.querySelectorAll("select")].map((s) => s.value); seq.innerHTML = [0, 1, 2, 3, 4].map((i) => `<select class="in">${opts(["", "STATIC", ...names()], prev[i] || "")}</select>`).join(""); seq.querySelectorAll("select").forEach((s) => s.addEventListener("change", solve)); solve(); };
      const solve = () => { const v = [...seq.querySelectorAll("select")].map((s) => s.value); const used = v.filter((x) => x && x !== "STATIC"); const missing = names().filter((n) => !used.includes(n));
        el.querySelector('[data-k="o"]').innerHTML = v.map((x) => `<li>${x === "STATIC" ? `<b class="hl">${esc(missing.length === 1 ? missing[0] : "?")}</b> (static)` : esc(x || "?")}</li>`).join(""); };
      el.querySelectorAll("[data-p]").forEach((i) => i.addEventListener("input", draw)); draw();
    } });

  add({ id: "notes", name: "Blue notes order", map: "paradox", desc: "Count each note's blinks (1–8). Interact in ascending blink order.",
    render(el) {
      const L = ["Behind the greenhouse bunker", "Behind the Yellow House fence", "Garage door", "Wall opposite the M8A1 wall buy", "Spawn-area fence", "Side of the yellow bus", "Wooden panel by the phone box (Trinity)", "Rock near PaP / the tree", "Fence left of the cul-de-sac"];
      el.append(h(`<table class="t">${L.map((l, i) => `<tr><td>${esc(l)}</td><td><input class="in n" type="number" min="1" max="8" data-i="${i}"></td></tr>`).join("")}</table><ol class="big" data-k="o"></ol><p class="warn" data-k="w"></p>`));
      const upd = () => { const v = [...el.querySelectorAll("[data-i]")].map((i) => ({ l: L[+i.dataset.i], n: +i.value })).filter((x) => x.n);
        v.sort((a, b) => a.n - b.n); el.querySelector('[data-k="o"]').innerHTML = v.map((x) => `<li>${esc(x.l)} <small>(${x.n})</small></li>`).join("");
        const dup = v.filter((x, i) => i && x.n === v[i - 1].n).length; el.querySelector('[data-k="w"]').textContent = dup ? "Duplicate blink counts: recount." : v.length === 8 ? "" : `${v.length}/8 notes entered`; };
      el.querySelectorAll("[data-i]").forEach((i) => i.addEventListener("input", upd));
    } });

  add({ id: "blink", name: "Tyr blink code", map: "totenreich", desc: "After the simultaneous flash, tap once per blink. Left = Amplitude, Right = Frequency. There are 2 codes.",
    render(el) {
      el.append(h(`${[1, 2].map((p) => `<div class="row"><b>Code ${p}</b>${["L", "R"].map((s) => `<button class="btn tap" data-p="${p}" data-s="${s}">${s === "L" ? "Left blink" : "Right blink"} <b data-v="${p}${s}">0</b></button>`).join("")}</div>`).join("")}
        <button class="btn ghost" data-k="r">Reset</button><div class="big code" data-k="o"></div>`));
      const v = { "1L": 0, "1R": 0, "2L": 0, "2R": 0 };
      const show = () => { Object.keys(v).forEach((k) => el.querySelector(`[data-v="${k}"]`).textContent = v[k]); el.querySelector('[data-k="o"]').innerHTML = `#1 Amp ${v["1L"]} · Freq ${v["1R"]}<br>#2 Amp ${v["2L"]} · Freq ${v["2R"]}`; };
      el.querySelectorAll(".tap").forEach((b) => b.addEventListener("click", () => { v[b.dataset.p + b.dataset.s]++; show(); }));
      el.querySelector('[data-k="r"]').addEventListener("click", () => { Object.keys(v).forEach((k) => (v[k] = 0)); show(); }); show();
    } });

  add({ id: "lab", name: "Genetic lab jars", map: "totenreich", desc: "Two of the hallway doors show the radiation symbol with a number 1–5. Number → jar letter.",
    render(el) {
      el.append(h(`<div class="row">${[0, 1].map((i) => `<select class="in" data-i="${i}"><option></option>${opts(["1", "2", "3", "4", "5"])}</select>`).join("")}</div><div class="big code" data-k="o">—</div><p class="muted">A blue jar = wrong jar.</p>`));
      el.querySelectorAll("select").forEach((s) => s.addEventListener("change", () => { const v = [...el.querySelectorAll("select")].map((x) => x.value).filter(Boolean); el.querySelector('[data-k="o"]').textContent = v.map((n) => "Jar " + "ABCDE"[n - 1]).join("  +  "); }));
    } });

  add({ id: "bonfire", name: "Sky compass bonfires", map: "totenreich", desc: "Enter the tick count (1–3) the compass gives each platform; get the order to Flame Strike them.",
    render(el) {
      const P = ["Burial Grounds (E)", "Eidskallen Square centre", "Square, left of the Lighthouse", "Eidskallen Landing", "Tyr's Foot, left of Storm Bridge"];
      el.append(h(`<table class="t">${P.map((p, i) => `<tr><td>${p}</td><td><select class="in" data-i="${i}">${opts(["", "1", "2", "3"])}</select></td></tr>`).join("")}</table><ol class="big" data-k="o"></ol>`));
      el.querySelectorAll("select").forEach((s) => s.addEventListener("change", () => { const v = [...el.querySelectorAll("select")].map((x, i) => ({ p: P[i], n: +x.value })).filter((x) => x.n).sort((a, b) => a.n - b.n);
        el.querySelector('[data-k="o"]').innerHTML = v.map((x) => `<li>${esc(x.p)}</li>`).join(""); }));
    } });

  /* ---------- Claw machine planner ---------- */
  add({ id: "claw", name: "Claw machine planner (Atomkraft Core)", map: "totenreich",
    desc: "Copy the right-hand grid (click cells: empty → existing bulb). The planner tries every placement of the 3 uranium rods and counts adjacency lines. Zombies Codex: an isolated rod adds a tiny charge, each yellow adjacency line adds a big one, and the target is usually 7–8 lines. Set the target to what your meter shows. Exact game values aren't documented anywhere, so treat this as a planner, not a guaranteed solver.",
    render(el) {
      let R = 4, C = 4, grid = [], pick = null;
      el.append(h(`<div class="row"><label>Rows <input class="in n" type="number" min="3" max="9" value="4" data-k="r"></label><label>Cols <input class="in n" type="number" min="3" max="9" value="4" data-k="c"></label>
        <label>Target lines <input class="in n" type="number" value="7" data-k="lo"> – <input class="in n" type="number" value="8" data-k="hi"></label>
        <label><input type="checkbox" data-k="diag"> diagonals count</label><label><input type="checkbox" data-k="rr" checked> rod-to-rod lines count</label></div>
        <div class="grid" data-k="g"></div><div class="row"><button class="btn" data-k="go">Find placements</button><button class="btn ghost" data-k="clr">Clear</button></div><div data-k="o"></div>`));
      const $ = (k) => el.querySelector(`[data-k="${k}"]`);
      const reset = () => { R = +$("r").value; C = +$("c").value; grid = Array.from({ length: R * C }, () => 0); pick = null; draw(); $("o").innerHTML = ""; };
      const draw = () => { const g = $("g"); g.style.gridTemplateColumns = `repeat(${C}, 42px)`;
        g.innerHTML = grid.map((v, i) => `<div class="cell ${v ? "bulb" : ""} ${pick && pick.includes(i) ? "rod" : ""}" data-i="${i}">${pick && pick.includes(i) ? "U" + (pick.indexOf(i) + 1) : v ? "●" : ""}</div>`).join("");
        g.querySelectorAll(".cell").forEach((c) => c.addEventListener("click", () => { grid[+c.dataset.i] ^= 1; pick = null; draw(); })); };
      const nbrs = (i, diag) => { const r = Math.floor(i / C), c = i % C, out = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; if (!diag && dr && dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R && cc >= 0 && cc < C) out.push(rr * C + cc); } return out; };
      const score = (rods, diag, rr) => { const occ = new Set(grid.map((v, i) => (v ? i : -1)).filter((x) => x >= 0)); rods.forEach((x) => occ.add(x));
        const seen = new Set(); let lines = 0, iso = 0;
        rods.forEach((x) => { let any = false; nbrs(x, diag).forEach((n) => { if (!occ.has(n)) return; const isRod = rods.includes(n); if (isRod && !rr) return; any = true; const key = Math.min(x, n) + "-" + Math.max(x, n); if (!seen.has(key)) { seen.add(key); lines++; } }); if (!any) iso++; });
        return { lines, iso }; };
      $("go").addEventListener("click", () => {
        const lo = +$("lo").value, hi = +$("hi").value, diag = $("diag").checked, rr = $("rr").checked;
        const empty = grid.map((v, i) => (v ? -1 : i)).filter((x) => x >= 0), res = [];
        for (let a = 0; a < empty.length; a++) for (let b = a + 1; b < empty.length; b++) for (let c = b + 1; c < empty.length; c++) { const rods = [empty[a], empty[b], empty[c]]; const s = score(rods, diag, rr); res.push({ rods, ...s }); }
        const mid = (lo + hi) / 2;
        res.sort((x, y) => { const ix = x.lines >= lo && x.lines <= hi, iy = y.lines >= lo && y.lines <= hi; if (ix !== iy) return iy - ix; return Math.abs(x.lines - mid) - Math.abs(y.lines - mid) || x.iso - y.iso; });
        const top = res.slice(0, 12), name = (i) => `R${Math.floor(i / C) + 1}C${(i % C) + 1}`;
        $("o").innerHTML = `<p class="muted">${res.filter((x) => x.lines >= lo && x.lines <= hi).length} placements hit the target. Click one to preview it on the grid.</p>` +
          `<table class="t"><tr><th>#</th><th>Rods</th><th>Lines</th><th>Isolated rods</th></tr>${top.map((x, k) => `<tr class="pick" data-k2="${k}"><td>${k + 1}</td><td>${x.rods.map(name).join(", ")}</td><td>${x.lines}</td><td>${x.iso}</td></tr>`).join("")}</table>`;
        $("o").querySelectorAll(".pick").forEach((tr) => tr.addEventListener("click", () => { pick = top[+tr.dataset.k2].rods; draw(); }));
      });
      $("clr").addEventListener("click", reset); $("r").addEventListener("change", reset); $("c").addEventListener("change", reset); reset();
    } });

  /* ---------- Scroll lights-out ---------- */
  add({ id: "scroll", name: "Scroll puzzle solver (3×3)", map: "kowakujo",
    desc: "Storage Rooms scroll rack. Hitting a scroll toggles it and its orthogonal neighbours (lights-out, per Zombies Codex). Click the scrolls that are STICKING OUT, then Solve. If the game behaves differently, change the toggle mode.",
    render(el) {
      let s = Array(9).fill(0), sol = null;
      el.append(h(`<div class="row"><label>Toggle mode <select class="in" data-k="m">${opts(["orthogonal (+)", "orthogonal + diagonal", "row + column"], "orthogonal (+)")}</select></label>
        <label><input type="checkbox" data-k="sim"> Simulate mode (clicks = hits)</label></div>
        <div class="grid g3" data-k="g"></div><div class="row"><button class="btn" data-k="go">Solve</button><button class="btn ghost" data-k="clr">Clear</button></div><div data-k="o" class="big"></div>`));
      const $ = (k) => el.querySelector(`[data-k="${k}"]`);
      const mask = (i) => { const r = Math.floor(i / 3), c = i % 3, m = $("m").value, out = [i];
        for (let j = 0; j < 9; j++) { if (j === i) continue; const rr = Math.floor(j / 3), cc = j % 3, dr = Math.abs(rr - r), dc = Math.abs(cc - c);
          if (m.startsWith("orthogonal (") && dr + dc === 1) out.push(j);
          if (m.startsWith("orthogonal +") && dr <= 1 && dc <= 1) out.push(j);
          if (m.startsWith("row") && (rr === r || cc === c)) out.push(j); } return out; };
      const draw = () => { $("g").innerHTML = s.map((v, i) => `<div class="cell scroll ${v ? "out" : ""} ${sol && sol.includes(i) ? "hit" : ""}" data-i="${i}">${v ? "OUT" : "in"}${sol && sol.includes(i) ? "<em>HIT</em>" : ""}</div>`).join("");
        $("g").querySelectorAll(".cell").forEach((c) => c.addEventListener("click", () => { const i = +c.dataset.i; if ($("sim").checked) mask(i).forEach((j) => (s[j] ^= 1)); else s[i] ^= 1; sol = null; $("o").textContent = ""; draw(); })); };
      $("go").addEventListener("click", () => { let best = null;
        for (let p = 0; p < 512; p++) { const t = s.slice(), presses = []; for (let i = 0; i < 9; i++) if (p >> i & 1) { presses.push(i); mask(i).forEach((j) => (t[j] ^= 1)); }
          if (t.every((x) => !x) && (!best || presses.length < best.length)) best = presses; }
        sol = best; draw();
        $("o").innerHTML = best === null ? "No solution in this mode: re-check the grid or the mode." : best.length === 0 ? "Already solved." : `Hit ${best.length} scroll(s), any order: ${best.map((i) => `R${Math.floor(i / 3) + 1}C${i % 3 + 1}`).join(", ")}`; });
      $("clr").addEventListener("click", () => { s = Array(9).fill(0); sol = null; $("o").textContent = ""; draw(); });
      $("m").addEventListener("change", () => { sol = null; draw(); }); draw();
    } });

  /* ---------- Flags / clock ---------- */
  add({ id: "flags", name: "Clock & flag solver", map: "kowakujo",
    desc: "Enter the 4 clock numbers (in order = glyph locations 1–4) and the value of each flag you have (value = symbol count). Each location takes 1 or 2 flags that sum to its number; each flag is used once.",
    render(el) {
      el.append(h(`<div class="row">Clock: ${[0, 1, 2, 3].map((i) => `<input class="in n" type="number" data-c="${i}" placeholder="#${i + 1}">`).join("")}</div>
        <div class="row">Flags (comma separated): <input class="in" data-k="f" placeholder="e.g. 1,2,3,5,6,4"></div><button class="btn" data-k="go">Solve</button><div data-k="o"></div>`));
      el.querySelector('[data-k="go"]').addEventListener("click", () => {
        const T = [...el.querySelectorAll("[data-c]")].map((i) => +i.value), F = el.querySelector('[data-k="f"]').value.split(/[ ,]+/).filter(Boolean).map(Number);
        const used = Array(F.length).fill(false), ans = [];
        const go = (k) => { if (k === 4) return true; for (let i = 0; i < F.length; i++) { if (used[i]) continue;
            if (F[i] === T[k]) { used[i] = true; ans[k] = [F[i]]; if (go(k + 1)) return true; used[i] = false; }
            for (let j = i + 1; j < F.length; j++) { if (used[j] || F[i] + F[j] !== T[k]) continue; used[i] = used[j] = true; ans[k] = [F[i], F[j]]; if (go(k + 1)) return true; used[i] = used[j] = false; } } return false; };
        el.querySelector('[data-k="o"]').innerHTML = go(0) ? `<ol class="big">${ans.map((a, k) => `<li>Glyph ${k + 1} (=${T[k]}): flag${a.length > 1 ? "s" : ""} <b>${a.join(" + ")}</b></li>`).join("")}</ol>` : `<p class="warn">No combination works. Collect more flags.</p>`;
      });
    } });

  /* ---------- Murder board ---------- */
  const ZODIAC = ["Rat", "Ox", "Tiger", "Hare / Rabbit", "Dragon", "Snake", "Horse / Stallion", "Sheep / Goat", "Monkey", "Rooster", "Dog", "Boar / Pig"];
  add({ id: "murder", name: "Murder board solver", map: "kowakujo",
    desc: "Accomplice (from the trap ghost) + symptom on the Doctor's Note → murder weapon. Background → location item. Then the zodiac dial.",
    render(el) {
      const W = { Noble: { "Noxious plant": "Monkshood Flower", "Emesis / noxious food": "Pufferfish", "Paralysis": "?" },
                  Gardener: { "Noxious plant": "?", "Emesis / noxious food": "Plum Pit", "Paralysis": "Monkshood Flower" },
                  Merchant: { "Noxious plant": "Plum Pit", "Emesis / noxious food": "?", "Paralysis": "Pufferfish" } };
      const ITEM = { Noble: "Noble's Hat", Gardener: "Gardening Shears", Merchant: "Mercantile Abacus" };
      const BG = { Fish: "Tea Whisk", Bird: "Calligraphy Brush", Mountain: "Horse Statuette" };
      el.append(h(`<div class="row"><label>Accomplice <select class="in" data-k="a">${opts(["", ...Object.keys(W)])}</select></label>
        <label>Symptom <select class="in" data-k="s">${opts(["", "Noxious plant", "Emesis / noxious food", "Paralysis"])}</select></label>
        <label>Painting 4 background <select class="in" data-k="b">${opts(["", ...Object.keys(BG)])}</select></label></div>
        <div class="row"><label>'Hour of' animal <select class="in" data-k="z">${opts(["", ...ZODIAC])}</select></label><label>Poison hours-to-kill (from the Compendium) <input class="in n" type="number" data-k="hrs"></label></div>
        <div data-k="o"></div>`));
      const $ = (k) => el.querySelector(`[data-k="${k}"]`);
      const upd = () => { const a = $("a").value, s = $("s").value, b = $("b").value, z = $("z").value, hrs = +$("hrs").value;
        const poison = a && s ? W[a][s] : "";
        let dial = "";
        if (z && hrs) { const i = ZODIAC.indexOf(z), one = ZODIAC[((i - hrs) % 12 + 12) % 12], two = ZODIAC[((i - Math.round(hrs / 2)) % 12 + 12) % 12];
          dial = `<li>Zodiac dial: from <b>${esc(z)}</b> turn ${hrs} hour(s) anticlockwise → <b class="hl">${esc(one)}</b> <small>(if each animal covers 2 hours: ${esc(two)})</small></li>`; }
        $("o").innerHTML = `<ol class="big"><li>Comb</li><li>${a ? esc(ITEM[a]) : "?"}</li><li>${poison === "?" ? `<span class="warn">Not documented for this combo: re-read the note or try the trap ghost again</span>` : esc(poison || "?")}</li><li>${b ? esc(BG[b]) : "?"}</li><li>Crest Medallion</li>${dial}</ol>
          <p class="muted">Poison table: Zombies Codex and Dexerto agree. The dial order uses the standard Rat → Boar zodiac order going clockwise; check it against the disc in the room.</p>`; };
      el.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", upd)); upd();
    } });

  /* ---------- Rex ---------- */
  add({ id: "riddle", name: "Dravakar riddle levers", map: "rex", desc: "Match the riddle wording, then pull each lever that many times (L1 = left, L2 = bottom/back, L3 = right) and confirm with the centre lever.",
    render(el) {
      const RD = [["A", "The runner travels to the stars; moons and galaxies stay true", [0, 2, 3]], ["B", "The runner travels to the moons, borrowing from the galaxies", [3, 2, 1]],
                  ["C", "The stars remember the moons, borrowing the galaxy runner", [1, 2, 2]], ["D", "The galaxies drift to the moons, borrowing the stars' runner", [2, 0, 2]]];
      el.append(h(`<table class="t"><tr><th></th><th>Riddle gist</th><th>L1</th><th>L2</th><th>L3</th></tr>${RD.map(([k, t, l]) => `<tr><td>${k}</td><td>${t}</td>${l.map((x) => `<td class="code">${x}</td>`).join("")}</tr>`).join("")}</table><p class="muted">From Skycoach; GameRant has the same lever counts. Wrong = reset next round.</p>`));
    } });

  add({ id: "rexsymbols", name: "Her House symbol clock", map: "rex", desc: "Log the round you shot the basketball and where each symbol shows up; get the Exfil round to cash in on.",
    render(el) {
      el.append(h(`<div class="row"><label>Round you shot the basketball <input class="in n" type="number" data-k="r"></label></div>
        <table class="t">${[1, 2, 3, 4].map((i) => `<tr><td>Symbol ${i} (round <span data-rr="${i}">?</span>)</td><td><input class="in" data-s="${i}" placeholder="where on the house"></td></tr>`).join("")}</table><div class="big" data-k="o"></div>`));
      const upd = () => { const r = +el.querySelector('[data-k="r"]').value; if (!r) return;
        [1, 2, 3, 4].forEach((i) => (el.querySelector(`[data-rr="${i}"]`).textContent = r + i));
        let ex = 11; while (ex < r + 4) ex += 5;
        const order = [1, 2, 3, 4].map((i) => el.querySelector(`[data-s="${i}"]`).value || `symbol ${i}`);
        el.querySelector('[data-k="o"]').innerHTML = `Earliest Exfil round: <b class="hl">${ex}</b><br>Shoot: ${order.map(esc).join(" → ")}`; };
      el.querySelectorAll("input").forEach((x) => x.addEventListener("input", upd));
    } });

  window.TOOLS = TOOLS;
  window.pigpenSVG = pigpenSVG;
})();
