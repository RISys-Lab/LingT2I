(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const D = window.LINGT2I;
  const G = window.GALLERY;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ASSET = "assets/gen/";
  const LANGS = D.langs.map((l) => l[0]);
  const LANG = Object.fromEntries(D.langs.map((l) => [l[0], { name: l[1], native: l[2], script: l[3], branch: l[4], spk: l[5] }]));
  const RTL = new Set(["ar"]);
  const langAttrs = (code) => `lang="${code}"${RTL.has(code) ? ' dir="rtl"' : ""}`;

  /* ---------------- Nav, TOC, reveal ---------------- */
  const nav = $("#navbar");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const tocLinks = $$(".toc a");
  const tocObs = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      }),
    { rootMargin: "-40% 0px -55% 0px" }
  );
  tocLinks.forEach((a) => {
    const s = $(a.getAttribute("href"));
    if (s) tocObs.observe(s);
  });

  const onVisible = (el, fn, opts = { threshold: 0.2 }) => {
    if (!el) return;
    const o = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          fn(e.target);
          o.unobserve(e.target);
        }
      }), opts);
    o.observe(el);
  };
  $$(".reveal").forEach((el) => onVisible(el, (t) => t.classList.add("is-in"), { threshold: 0.12 }));

  $$("[data-count]").forEach((el) => {
    if (reduceMotion) return;
    const target = parseFloat(el.dataset.count);
    const dec = +el.dataset.dec || 0;
    const fmt = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(dec);
    el.textContent = fmt(0);
    onVisible(el, () => {
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1100);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });

  /* ---------------- Hero: one prompt, ten languages ---------------- */
  (function hero() {
    const box = $("#langHero");
    const set = G.textile;
    const img = $("#lhImg");
    const langsEl = $("#lhLangs");
    langsEl.innerHTML = LANGS.map((c) => `<button data-l="${c}" title="${LANG[c].name}">${c}</button>`).join("");
    // preload so switching is instant
    LANGS.forEach((c) => (new Image().src = `${ASSET}textile/${c}.jpg`));
    let idx = 0, timer = null, visible = true, auto = !reduceMotion;

    const show = (i) => {
      idx = i;
      const c = LANGS[i];
      $$("button", langsEl).forEach((b) => b.classList.toggle("is-active", b.dataset.l === c));
      img.classList.add("is-fading");
      setTimeout(() => {
        img.src = `${ASSET}textile/${c}.jpg`;
        img.alt = `Image generated from the ${LANG[c].name} prompt`;
        img.classList.remove("is-fading");
      }, reduceMotion ? 0 : 160);
      $("#lhLabel").textContent = `${LANG[c].name} · ${LANG[c].script} script · ${set.dim}`;
      const p = $("#lhPrompt");
      p.textContent = set.prompts[c];
      p.setAttribute("lang", c);
      if (RTL.has(c)) p.setAttribute("dir", "rtl");
      else p.removeAttribute("dir");
      $("#lhGloss").textContent = c === "en" ? "Same meaning in all ten languages. The model is the same too; only the language changes." : `English: ${set.prompts.en}`;
      clearTimeout(timer);
      if (auto && visible) timer = setTimeout(() => show((idx + 1) % LANGS.length), 3200);
    };
    langsEl.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      auto = false;
      show(LANGS.indexOf(b.dataset.l));
    });
    new IntersectionObserver((es) =>
      es.forEach((e) => {
        const was = visible;
        visible = e.isIntersecting;
        if (!visible) clearTimeout(timer);
        else if (!was && auto) show((idx + 1) % LANGS.length);
      })
    ).observe(box);
    show(0);
  })();

  /* ---------------- Language table ---------------- */
  (function langTable() {
    const el = $("#langTable");
    const max = Math.max(...D.langs.map((l) => l[5]));
    el.innerHTML =
      `<div class="lang-row head"><span>Code</span><span>Language</span><span>Script</span><span class="branch">Branch</span><span>Speakers</span><span class="num">billion</span></div>` +
      D.langs
        .map(
          ([c, name, native, script, branch, spk]) => `
        <div class="lang-row">
          <span class="lc">${c}</span>
          <span>${name}${c !== "en" ? `<span class="native" ${langAttrs(c)}>${native}</span>` : ""}</span>
          <span>${script}</span>
          <span class="branch">${branch}</span>
          <span class="bar"><i data-w="${((spk / max) * 100).toFixed(1)}"></i></span>
          <span class="num">${spk.toFixed(2)}</span>
        </div>`
        )
        .join("");
    onVisible(el, () => $$(".bar i", el).forEach((i) => (i.style.width = i.dataset.w + "%")));
  })();

  /* ---------------- Heat helpers ---------------- */
  const shade = (t) => {
    // t in [0,1] -> grayscale background with readable text
    const a = 0.06 + 0.94 * Math.max(0, Math.min(1, t));
    return `background: rgba(5,5,5,${a.toFixed(3)}); color: ${a > 0.5 ? "#fff" : "#050505"}`;
  };

  /* ---------------- Overall inequality heatmap ---------------- */
  (function overall() {
    const table = $("#heat");
    const readout = $("#heatReadout");
    const state = { task: "cg", sort: "paper" };
    const LO = 0.05, HI = 0.85;

    const render = () => {
      const T = D.overall[state.task];
      $$("#taskTabs button").forEach((b) => b.classList.toggle("is-active", b.dataset.k === state.task));
      $$("#sortTabs button").forEach((b) => b.classList.toggle("is-active", b.dataset.k === state.sort));
      const head = `<thead><tr><th class="model">${esc(T.metric)}</th>${LANGS.map((c) => `<th title="${LANG[c].name}"><span class="lc">${c}</span></th>`).join("")}<th class="gap"></th><th>Avg ↑</th><th>Std ↓</th></tr></thead>`;
      const bestAvg = Math.max(...T.rows.map((r) => r[3]));
      const bestStd = Math.min(...T.rows.map((r) => r[4]));
      const rowHtml = (r) => {
        const [name, , vals, avg, std] = r;
        return `<tr><td class="model">${esc(name)}</td>${vals
          .map((v, i) => `<td class="cell" data-m="${esc(name)}" data-l="${LANGS[i]}" data-v="${v}" data-en="${vals[0]}" style="${shade((v - LO) / (HI - LO))}">${v.toFixed(2)}</td>`)
          .join("")}<td></td><td class="side${avg === bestAvg ? " best" : ""}">${avg.toFixed(2)}</td><td class="side${std === bestStd ? " best" : ""}">${std.toFixed(2)}</td></tr>`;
      };
      let body = "";
      if (state.sort === "paper") {
        T.groups.forEach((g, gi) => {
          body += `<tr class="group"><td colspan="14">${esc(g)} models</td></tr>`;
          body += T.rows.filter((r) => r[1] === gi).map(rowHtml).join("");
        });
      } else {
        const rows = [...T.rows].sort((a, b) => (state.sort === "std" ? a[4] - b[4] || b[3] - a[3] : b[3] - a[3]));
        body = `<tr class="group"><td colspan="14">${state.sort === "std" ? "Smallest spread across languages first" : "Highest average first"}</td></tr>` + rows.map(rowHtml).join("");
      }
      table.innerHTML = head + `<tbody>${body}</tbody>`;
      readout.innerHTML = "Hover a cell to compare it with English.";
    };

    table.addEventListener("mouseover", (e) => {
      const td = e.target.closest("td.cell");
      if (!td) return;
      const v = +td.dataset.v, en = +td.dataset.en, l = td.dataset.l;
      const d = v - en;
      readout.innerHTML =
        l === "en"
          ? `<b>${esc(td.dataset.m)}</b> · English <b>${v.toFixed(2)}</b>`
          : `<b>${esc(td.dataset.m)}</b> · ${LANG[l].name} <b>${v.toFixed(2)}</b> · ${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)} vs English (${en.toFixed(2)})`;
    });
    $("#taskTabs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { state.task = b.dataset.k; render(); }
    });
    $("#sortTabs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { state.sort = b.dataset.k; render(); }
    });
    render();
  })();

  /* ---------------- Per-dimension heatmap ---------------- */
  (function dims() {
    const models = Object.keys(D.dims);
    let cur = models[0];
    const tabs = $("#dimTabs");
    tabs.innerHTML = models.map((m) => `<button data-k="${esc(m)}">${esc(m)}</button>`).join("");
    const table = $("#dimHeat");
    const render = () => {
      $$("button", tabs).forEach((b) => b.classList.toggle("is-active", b.dataset.k === cur));
      const M = D.dims[cur];
      const cols = M.cols.map((_, j) => M.rows.map((r) => r[j]));
      const mins = cols.map((c) => Math.min(...c)), maxs = cols.map((c) => Math.max(...c));
      table.innerHTML =
        `<thead><tr><th class="model">${esc(M.task)}</th>${M.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
        M.rows
          .map(
            (r, i) =>
              `<tr><td class="model">${LANG[LANGS[i]].name}</td>${r
                .map((v, j) => `<td class="cell" style="${shade(maxs[j] > mins[j] ? 0.12 + 0.88 * ((v - mins[j]) / (maxs[j] - mins[j])) : 0.6)}">${v.toFixed(2)}</td>`)
                .join("")}</tr>`
          )
          .join("") +
        "</tbody>";
    };
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { cur = b.dataset.k; render(); }
    });
    render();
  })();

  /* ---------------- Side-by-side gallery ---------------- */
  const zoom = document.createElement("div");
  zoom.className = "zoom";
  zoom.innerHTML = "<img alt=''/><span></span>";
  document.body.appendChild(zoom);
  const moveZoom = (e) => {
    const w = 300, pad = 18;
    let x = e.clientX + pad, y = e.clientY + pad;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
    const h = zoom.offsetHeight || 330;
    if (y + h > window.innerHeight - 8) y = window.innerHeight - h - 8;
    zoom.style.left = x + "px";
    zoom.style.top = y + "px";
  };

  (function gallery() {
    const grid = $("#galGrid");
    const state = { set: "reality", lang: "en" };

    const promptFor = (set, c) => {
      const S = G[set];
      if (set === "render") {
        const txt = `<mark ${langAttrs(c)}>${esc(S.texts[c])}</mark>`;
        return { html: esc(S.background).replace(/&lt;sks1&gt;/g, txt), attrs: "" };
      }
      return { html: esc(S.prompts[c]), attrs: langAttrs(c) };
    };

    const render = () => {
      const S = G[state.set];
      $$("#galTabs button").forEach((b) => b.classList.toggle("is-active", b.dataset.k === state.set));
      let html = `<span class="corner">model ↓</span>` + LANGS.map((c) => `<button class="colhead${c === state.lang ? " is-active" : ""}" data-l="${c}" title="${LANG[c].name}">${c}</button>`).join("");
      S.models.forEach(([key, label]) => {
        html += `<span class="rowhead">${esc(label)}</span>`;
        html += LANGS.map(
          (c) => `<div class="cell${c === state.lang ? " in-col" : ""}" data-l="${c}" data-cap="${esc(label)} · ${LANG[c].name}"><img loading="lazy" src="${ASSET}${state.set}/${key}_${c}.jpg" alt="${esc(label)}, ${LANG[c].name} prompt" /></div>`
        ).join("");
      });
      grid.innerHTML = html;
      grid.classList.add("has-col");
      const p = promptFor(state.set, state.lang);
      $("#galLabel").textContent =
        state.set === "render" ? `${S.dim} · ${LANG[state.lang].name} · text to draw is highlighted` : `${S.dim} · ${LANG[state.lang].name} prompt`;
      const el = $("#galPrompt");
      el.innerHTML = p.html;
      el.removeAttribute("dir");
      el.removeAttribute("lang");
      if (p.attrs) {
        el.setAttribute("lang", state.lang);
        if (RTL.has(state.lang)) el.setAttribute("dir", "rtl");
      }
    };

    grid.addEventListener("click", (e) => {
      const t = e.target.closest("[data-l]");
      if (!t) return;
      state.lang = t.dataset.l;
      render();
    });
    grid.addEventListener("mouseover", (e) => {
      const cell = e.target.closest(".cell");
      if (!cell) return zoom.classList.remove("is-on");
      $("img", zoom).src = $("img", cell).src;
      $("span", zoom).textContent = cell.dataset.cap;
      zoom.classList.add("is-on");
    });
    grid.addEventListener("mousemove", moveZoom);
    grid.addEventListener("mouseleave", () => zoom.classList.remove("is-on"));
    $("#galTabs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { state.set = b.dataset.k; render(); }
    });
    render();
  })();

  /* ---------------- Pattern figures ---------------- */
  $("#statueGrid").innerHTML = G.statue.langs
    .map((c) => `<figure><img loading="lazy" src="${ASSET}statue/${c}.jpg" alt="Statue generated from the ${LANG[c].name} prompt" /><figcaption><span class="lc">${c}</span>${LANG[c].name}</figcaption></figure>`)
    .join("");
  $("#stepGrid").innerHTML = LANGS.map(
    (c) => `<figure><img loading="lazy" src="${ASSET}step/${c}.jpg" alt="Platform sign rendered from the ${LANG[c].name} text" /><figcaption><span class="lc">${c}</span>${LANG[c].name}<span class="req" ${langAttrs(c)}>${esc(G.step.texts[c])}</span></figcaption></figure>`
  ).join("");

  /* ---------------- Copy ---------------- */
  $$(".copy-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const text = $("#" + btn.dataset.copy).innerText;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Press Ctrl+C";
      }
      setTimeout(() => (btn.textContent = "Copy"), 1600);
    })
  );
})();
