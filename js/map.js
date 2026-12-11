/* Interactive map tab: image (shipped file or one you drop in) + pins linked to quest steps / side EEs.
   Pins: data/pins.js (window.MAP_PINS[mapId]) unless you've edited locally (localStorage "bo7ee:pins:<id>"). */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LS = "bo7ee:pins:";
  const getPins = (id) => { try { const l = localStorage.getItem(LS + id); if (l) return JSON.parse(l); } catch {} return (window.MAP_PINS && window.MAP_PINS[id]) || []; };
  const setPins = (id, p) => { try { localStorage.setItem(LS + id, JSON.stringify(p)); } catch {} };

  /* ---- image storage (IndexedDB, optional) ---- */
  const idb = () => new Promise((res, rej) => { try { const r = indexedDB.open("bo7ee", 1); r.onupgradeneeded = () => r.result.createObjectStore("img"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  const idbGet = async (k) => { try { const db = await idb(); return await new Promise((res) => { const q = db.transaction("img").objectStore("img").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch { return null; } };
  const idbPut = async (k, v) => { try { const db = await idb(); db.transaction("img", "readwrite").objectStore("img").put(v, k); } catch {} };
  const idbDel = async (k) => { try { const db = await idb(); db.transaction("img", "readwrite").objectStore("img").delete(k); } catch {} };
  const probe = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src; });
  async function findImage(id) {
    const b = await idbGet(id); if (b) return { src: URL.createObjectURL(b), local: true };
    for (const ext of ["webp", "jpg", "png"]) { const s = await probe(`img/${id}.${ext}`); if (s) return { src: s, local: false }; }
    return null;
  }

  function render(el, m, ctx) {
    const { done, R, focus, openStep } = ctx;
    const sides = m.sides.map((s, i) => ({ ...s, ref: "side:" + i }));
    let pins = getPins(m.id), filter = focus ? "focus" : "next", sel = focus ? "step:" + focus : null, edit = false, undo = [];
    const stepOf = (ref) => ref && ref.startsWith("step:") ? m.steps.find((s) => "step:" + s.id === ref) : null;
    const sideOf = (ref) => ref && ref.startsWith("side:") ? sides[+ref.slice(5)] : null;
    const isNext = (s) => !done[s.id] && (s.deps || []).every((d) => done[d]);

    el.innerHTML = `<div class="mapwrap">
      <div class="maptool">
        <div class="row chips">${[["next", "Next up"], ["remaining", "Remaining"], ["all", "All"], ["sides", "Side EEs"], ["poi", "Other spots"], ["focus", "Selected only"]].map(([k, l]) => `<button class="chip" data-f="${k}">${l}</button>`).join("")}</div>
        <div class="row"><button class="btn ghost" data-z="1">＋</button><button class="btn ghost" data-z="-1">－</button><button class="btn ghost" data-z="0">Fit</button>
          <label class="sw"><input type="checkbox" data-k="edit"> Edit pins</label></div>
      </div>
      <div class="mapgrid">
        <div class="viewport" data-k="vp"><div class="stage" data-k="st"><img data-k="img" alt="${esc(m.name)} map" draggable="false"><div class="pins" data-k="pins"></div></div>
          <div class="drop" data-k="drop"><p><b>No map image yet.</b></p><p>Drop an image here or <label class="btn">choose a file<input type="file" accept="image/*" hidden data-k="file"></label></p>
            <p class="muted small">It's stored in this browser only. To make it permanent for everyone, send it to me and I'll ship it as <code>img/${m.id}.jpg</code>.</p></div></div>
        <aside class="mapside" data-k="side"></aside>
      </div>
      <div class="editbar" data-k="eb" hidden>
        <div class="row"><label>Pin for <select class="in" data-k="target"><option value="">— Custom spot (label below) —</option>
          <optgroup label="Main quest">${m.steps.map((s, i) => `<option value="step:${s.id}">${i + 1}. ${esc(s.title)}</option>`).join("")}</optgroup>
          <optgroup label="Side EEs">${sides.map((s) => `<option value="${s.ref}">★ ${esc(s.name)}</option>`).join("")}</optgroup></select></label>
          <input class="in" data-k="label" placeholder="Label (e.g. 'Key spawn 2', 'Perk: Jugger-Nog')"></div>
        <div class="row"><span class="muted small">Click the map to drop a pin. Click a pin to delete it.</span>
          <button class="btn ghost" data-k="undo">Undo</button><button class="btn ghost" data-k="copy">Copy pins JSON</button><button class="btn ghost" data-k="imp">Import JSON</button>
          <button class="btn ghost" data-k="revert">Revert to shipped pins</button><button class="btn ghost" data-k="rmimg">Remove local image</button></div>
        <textarea class="in json" data-k="json" hidden placeholder="Paste pins JSON and click Import again"></textarea>
      </div></div>`;
    const $ = (k) => el.querySelector(`[data-k="${k}"]`);
    const vp = $("vp"), st = $("st"), img = $("img");

    /* ---- pan & zoom ---- */
    let s = 1, tx = 0, ty = 0;
    const apply = () => { st.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; st.style.setProperty("--s", s); };
    const fit = () => { if (!img.naturalWidth) return; const k = Math.min(vp.clientWidth / img.naturalWidth, vp.clientHeight / img.naturalHeight); s = k; tx = (vp.clientWidth - img.naturalWidth * k) / 2; ty = (vp.clientHeight - img.naturalHeight * k) / 2; apply(); };
    const zoomAt = (f, cx, cy) => { const ns = Math.min(Math.max(s * f, 0.05), 12); tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply(); };
    vp.addEventListener("wheel", (e) => { if (!img.naturalWidth) return; e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    let drag = null;
    vp.addEventListener("pointerdown", (e) => { if (!img.naturalWidth || e.target.closest(".pin")) return; drag = { x: e.clientX, y: e.clientY, tx, ty, moved: false }; vp.setPointerCapture(e.pointerId); });
    vp.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; tx = drag.tx + dx; ty = drag.ty + dy; apply(); });
    vp.addEventListener("pointerup", (e) => { const d = drag; drag = null; if (!d || d.moved || !edit) return;
      const r = img.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; if (x < 0 || y < 0 || x > 100 || y > 100) return;
      const ref = $("target").value, label = $("label").value.trim();
      undo.push(pins.slice()); pins = [...pins, { x: +x.toFixed(2), y: +y.toFixed(2), ref, label }]; setPins(m.id, pins); if (ref) sel = ref; draw(); });
    el.querySelectorAll("[data-z]").forEach((b) => b.addEventListener("click", () => { const z = +b.dataset.z; if (!z) return fit(); zoomAt(z > 0 ? 1.4 : 1 / 1.4, vp.clientWidth / 2, vp.clientHeight / 2); }));

    /* ---- image loading ---- */
    const show = (src) => { img.src = src; img.onload = () => { $("drop").hidden = true; img.hidden = false; fit(); draw(); }; };
    img.hidden = true;
    findImage(m.id).then((f) => { if (f) show(f.src); else draw(); });
    const take = (file) => { if (!file || !file.type.startsWith("image/")) return; idbPut(m.id, file); show(URL.createObjectURL(file)); };
    $("file").addEventListener("change", (e) => take(e.target.files[0]));
    vp.addEventListener("dragover", (e) => e.preventDefault());
    vp.addEventListener("drop", (e) => { e.preventDefault(); take(e.dataTransfer.files[0]); });

    /* ---- pins & side panel ---- */
    const visible = (p) => {
      const st_ = stepOf(p.ref), sd = sideOf(p.ref);
      if (filter === "focus") return p.ref === sel;
      if (filter === "sides") return !!sd;
      if (filter === "poi") return !st_ && !sd;
      if (filter === "all") return true;
      if (filter === "remaining") return st_ ? !done[st_.id] : true;
      if (filter === "next") return st_ ? isNext(st_) : !!sd || !p.ref;
      return true;
    };
    const cls = (p) => { const s_ = stepOf(p.ref); if (s_) return done[s_.id] ? "done" : isNext(s_) ? "next" : "later"; return sideOf(p.ref) ? "side" : "poi"; };
    const mark = (p) => { const s_ = stepOf(p.ref); if (s_) return m.steps.indexOf(s_) + 1; return sideOf(p.ref) ? "★" : "•"; };
    function draw() {
      el.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("on", b.dataset.f === filter));
      $("pins").innerHTML = pins.map((p, i) => visible(p) ? `<button class="pin ${cls(p)} ${p.ref && p.ref === sel ? "sel" : ""}" style="left:${p.x}%;top:${p.y}%" data-i="${i}" title="${esc(p.label || (stepOf(p.ref) || sideOf(p.ref) || {}).title || (sideOf(p.ref) || {}).name || "")}">${mark(p)}</button>` : "").join("");
      $("pins").querySelectorAll(".pin").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); const i = +b.dataset.i;
        if (edit) { undo.push(pins.slice()); pins = pins.filter((_, k) => k !== i); setPins(m.id, pins); draw(); return; }
        sel = pins[i].ref || "poi:" + i; draw(); }));
      side();
    }
    function side() {
      const s_ = stepOf(sel), sd = sideOf(sel), count = (ref) => pins.filter((p) => p.ref === ref).length;
      const next = m.steps.filter(isNext);
      let body = "";
      if (s_) body = `<h3>${m.steps.indexOf(s_) + 1}. ${esc(s_.title)}</h3><p class="muted">📍 ${esc(s_.where)} · planned round ${R[s_.id]}</p>
        <ul>${s_.how.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${pins.filter((p) => p.ref === sel && p.label).map((p) => `<span class="pill">${esc(p.label)}</span>`).join(" ")}
        <p><button class="btn ghost" data-open="${s_.id}">Open in main quest</button></p>`;
      else if (sd) body = `<h3>★ ${esc(sd.name)}</h3><p class="muted">${esc(sd.when)} · ${esc(sd.reward)}</p><p class="tip">⭐ ${esc(sd.recommend)}</p><ul>${sd.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
      else if (sel && sel.startsWith("poi:")) body = `<h3>${esc((pins[+sel.slice(4)] || {}).label || "Spot")}</h3>`;
      $("side").innerHTML = body + `<h4>Next up</h4><ul class="nextlist">${next.map((s) => `<li><a href="javascript:void 0" data-sel="step:${s.id}">${m.steps.indexOf(s) + 1}. ${esc(s.title)}</a> <small class="muted">${count("step:" + s.id) ? count("step:" + s.id) + " pin(s)" : "no pins yet"}</small></li>`).join("") || "<li>Quest complete 🎉</li>"}</ul>
        ${pins.length ? "" : `<p class="muted small">No pins on this map yet. Turn on <b>Edit pins</b>, pick a step and click the map.</p>`}`;
      $("side").querySelectorAll("[data-sel]").forEach((a) => a.addEventListener("click", () => { sel = a.dataset.sel; if (filter === "focus" || !pins.some((p) => p.ref === sel && visible(p))) filter = "focus"; draw(); }));
      $("side").querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openStep(b.dataset.open)));
    }
    el.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.f; draw(); }));

    /* ---- editing ---- */
    $("edit").addEventListener("change", (e) => { edit = e.target.checked; $("eb").hidden = !edit; vp.classList.toggle("editing", edit); if (edit) filter = "all"; draw(); });
    $("target").addEventListener("change", (e) => { sel = e.target.value || null; draw(); });
    $("undo").addEventListener("click", () => { if (!undo.length) return; pins = undo.pop(); setPins(m.id, pins); draw(); });
    $("copy").addEventListener("click", () => { const txt = JSON.stringify(pins); const ta = $("json"); ta.hidden = false; ta.value = txt;
      navigator.clipboard?.writeText(txt).then(() => { $("copy").textContent = "Copied ✓"; }, () => { ta.select(); $("copy").textContent = "Select & copy below"; }); });
    $("imp").addEventListener("click", () => { const ta = $("json"); if (ta.hidden || !ta.value.trim()) { ta.hidden = false; ta.value = ""; ta.focus(); return; }
      try { const p = JSON.parse(ta.value); if (!Array.isArray(p)) throw 0; undo.push(pins.slice()); pins = p; setPins(m.id, pins); ta.hidden = true; draw(); } catch { $("imp").textContent = "Invalid JSON"; } });
    $("revert").addEventListener("click", () => { try { localStorage.removeItem(LS + m.id); } catch {} undo.push(pins.slice()); pins = getPins(m.id); draw(); });
    $("rmimg").addEventListener("click", async () => { await idbDel(m.id); const f = await findImage(m.id); if (f) show(f.src); else { img.hidden = true; img.removeAttribute("src"); $("drop").hidden = false; } });
    new ResizeObserver(() => fit()).observe(vp);
    draw();
  }
  window.MapTab = { render, pinCount: (id, ref) => getPins(id).filter((p) => p.ref === ref).length };
})();
