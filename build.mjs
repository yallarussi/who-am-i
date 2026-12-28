import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SITE = process.env.SITE_URL || "https://whoam-i-8mt.pages.dev";
const CONTENT = path.join(ROOT, "content");
const DIST = path.join(ROOT, "dist");
const CATS = ["personality","love","social","friends","work","fun","logic","self","celebrity","challenge"];
const errors = [];

function readAll() {
  const files = fs.readdirSync(CONTENT).filter(f => f.endsWith(".json")).sort();
  const out = [];
  for (const f of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(CONTENT, f), "utf8"));
    for (const q of raw.quizzes) out.push({ ...q, _file: f });
  }
  return out;
}

function checkQuiz(q) {
  const id = q.slug || "(no slug)";
  const need = (cond, msg) => { if (!cond) errors.push(`${id}: ${msg}`); };
  need(/^[a-z0-9-]+$/.test(q.slug || ""), "slug must be kebab-case");
  need(CATS.includes(q.cat), `bad category ${q.cat}`);
  need(q.emoji && q.emoji.length > 0, "missing emoji");
  for (const l of ["ar", "en"]) {
    need(q.title?.[l], `missing title.${l}`);
    need(q.desc?.[l], `missing desc.${l}`);
  }
  const rids = (q.results || []).map(r => r.id);
  need(q.results && q.results.length >= 3 && q.results.length <= 5, `results count ${q.results?.length} (need 3-5)`);
  need(new Set(rids).size === rids.length, "duplicate result ids");
  for (const r of q.results || []) {
    for (const l of ["ar", "en"]) {
      need(r.name?.[l], `result ${r.id} missing name.${l}`);
      need(r.tagline?.[l], `result ${r.id} missing tagline.${l}`);
      need(r.desc?.[l] && r.desc[l].length > 40, `result ${r.id} desc.${l} too short`);
      need(r.advice?.[l] && r.advice[l].length > 20, `result ${r.id} advice.${l} too short`);
      need((r.strengths?.[l] || []).length >= 2, `result ${r.id} strengths.${l} < 2`);
      need((r.weaknesses?.[l] || []).length >= 2, `result ${r.id} weaknesses.${l} < 2`);
    }
    need(r.emoji, `result ${r.id} missing emoji`);
    need(r.color, `result ${r.id} missing color`);
  }
  need(q.questions && q.questions.length >= 7 && q.questions.length <= 15, `questions count ${q.questions?.length} (need 7-15)`);
  for (const [i, item] of (q.questions || []).entries()) {
    for (const l of ["ar", "en"]) need(item.q?.[l], `q${i + 1} missing q.${l}`);
    need(item.o && item.o.length >= 3 && item.o.length <= 5, `q${i + 1} options ${item.o?.length} (need 3-5)`);
    for (const [k, o] of (item.o || []).entries()) {
      for (const l of ["ar", "en"]) need(o.t?.[l], `q${i + 1} opt${k} missing t.${l}`);
      need(o.w && Object.keys(o.w).length > 0, `q${i + 1} opt${k} has no weights`);
      for (const rid of Object.keys(o.w || {})) need(rids.includes(rid), `q${i + 1} opt${k} weight -> unknown result ${rid}`);
    }
  }
  // every result must be reachable as a top weight somewhere
  const top = new Set();
  for (const item of q.questions || []) for (const o of item.o) {
    const best = Object.entries(o.w).sort((a, b) => b[1] - a[1])[0];
    if (best) top.add(best[0]);
  }
  for (const r of rids) need(top.has(r), `result ${r} never the strongest answer of any option`);
}

function pageMeta(q) {
  const ar = q ? q.title.ar + " — " + q.desc.ar : "WHO AM I؟ — اختبارات شخصية قصيرة وممتعة، ونتيجة تقدر تبعتها لأصحابك في صورة";
  const en = q ? q.title.en + " — " + q.desc.en : "WHO AM I? — short personality quizzes with a result card you can share";
  return { title: ar, desc: ar + " | " + en };
}

function adSlot() {
  const p = path.join(ROOT, "ads.json");
  if (!fs.existsSync(p)) return "";                       // no units configured: render nothing at all
  const cfg = JSON.parse(fs.readFileSync(p, "utf8"));
  const units = Array.isArray(cfg.units) ? cfg.units : (cfg.key ? [{ key: cfg.key, w: 300, h: 250, src: cfg.src }] : []);
  if (!units.length) return "";
  // Inline tags, one after another. Adsterra's publisher terms forbid placing the ad tag inside an
  // iframe without their written consent, and their banner script reads the atOptions global when it
  // runs, so sequential inline pairs work without any iframe wrapper.
  const inner = units.map(u => {
    const src2 = (u.src || "https://bicea.org/22/") + u.key;
    return `<div class="ad-unit" data-size="${u.w}x${u.h}">`
      + "<script>atOptions={'key':'" + u.key + "','format':'iframe','height':" + u.h + ",'width':" + u.w + ",'params':{}};<\/script>"
      + '<script data-cfasync="false" src="' + src2 + '"><\/script>'
      + "</div>";
  }).join("");
  return `<div class="ad-slot" aria-hidden="true">${inner}</div>`;
}

function quizIndex() {
  const quizzes = readAll().slice().sort((a, b) => a.cat.localeCompare(b.cat) || a.slug.localeCompare(b.slug));
  const byCat = new Map();
  for (const q of quizzes) {
    if (!byCat.has(q.cat)) byCat.set(q.cat, []);
    byCat.get(q.cat).push(q);
  }
  const groups = [...byCat.entries()].map(([cat, list]) =>
    `<div class="qi-group"><h3>${cat}</h3><ul>` +
    list.map(q => `<li><a href="/q/${q.slug}/">${q.emoji} ${q.title.ar}</a></li>`).join("") +
    `</ul></div>`).join("");
  return `<nav class="quiz-index" aria-label="كل الاختبارات"><h2>كل الاختبارات — All quizzes</h2>${groups}</nav>`;
}

function relatedLinks(q) {
  const all = readAll().filter(x => x.slug !== q.slug);
  const same = all.filter(x => x.cat === q.cat);
  const rest = all.filter(x => x.cat !== q.cat);
  const pick = [...same.slice(0, 4), ...rest.slice(0, 2)];
  const items = pick.map(x => `<li><a href="/q/${x.slug}/">${x.emoji} ${x.title.ar}</a></li>`).join("");
  return `<nav class="related" aria-label="اختبارات تانية"><h2>اختبارات تانية — More quizzes</h2><ul>${items}</ul><p><a href="/">كل الاختبارات</a></p></nav>`;
}

function html(template, q) {
  const m = pageMeta(q);
  const url = q ? `${SITE}/q/${q.slug}/` : `${SITE}/`;
  return template
    .replaceAll("{{TITLE}}", m.title.replace(/"/g, "&quot;"))
    .replaceAll("{{DESC}}", m.desc.replace(/"/g, "&quot;"))
    .replaceAll("{{URL}}", url)
    .replaceAll("{{OGIMAGE}}", `${SITE}/og/home.png`)
    .replaceAll("{{QUIZ}}", q ? q.slug : "")
    .replaceAll("{{ADSLOT}}", adSlot())
    .replaceAll("{{QUIZINDEX}}", q ? "" : quizIndex())
    .replaceAll("{{RELATED}}", q ? relatedLinks(q) : "");
}

function legalPages(cssHash) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "src/legal.json"), "utf8"));
  const tpl = fs.readFileSync(path.join(ROOT, "src/legal.html"), "utf8");
  const out = [];
  for (const kind of Object.keys(data)) {
    const page = data[kind];
    const body = page.sections.map(s =>
      `<h2>${s.h.ar}</h2>\n<p>${s.p.ar}</p>\n<h3>${s.h.en}</h3>\n<p dir="ltr" lang="en">${s.p.en}</p>`
    ).join("\n");
    const head = `<h1>${page.title.ar}</h1>\n<p class="legal-lead">${page.desc.ar}</p>`;
    const doc = tpl
      .replaceAll("{{LANG}}", "ar")
      .replaceAll("{{DIR}}", "rtl")
      .replaceAll("{{TITLE}}", page.title.ar.replace(/"/g, "&quot;"))
      .replaceAll("{{DESC}}", page.desc.ar.replace(/"/g, "&quot;"))
      .replaceAll("{{URL}}", `${SITE}/${kind}/`)
      .replace("{{BODY}}", head + "\n" + body)
      .replaceAll("{{ADSLOT}}", adSlot())
      .replace('href="/assets/styles.css"', `href="/assets/styles.css?v=${cssHash}"`);
    const dir = path.join(DIST, kind);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), doc);
    out.push(kind);
  }
  return out;
}

function main() {
  const quizzes = readAll();
  const slugs = new Set();
  for (const q of quizzes) {
    if (slugs.has(q.slug)) errors.push(`duplicate slug ${q.slug}`);
    slugs.add(q.slug);
    checkQuiz(q);
  }
  const perCat = {};
  for (const q of quizzes) perCat[q.cat] = (perCat[q.cat] || 0) + 1;
  for (const c of CATS) if ((perCat[c] || 0) < 3) errors.push(`category ${c} has ${perCat[c] || 0} quizzes (need at least 3)`);
  if (errors.length) {
    console.error("CONTENT VALIDATION FAILED:\n" + errors.slice(0, 60).join("\n"));
    console.error(`\n${errors.length} error(s)`);
    process.exit(1);
  }

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });
  fs.mkdirSync(path.join(DIST, "data"), { recursive: true });
  fs.mkdirSync(path.join(DIST, "og"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "og.png"), path.join(DIST, "og/home.png"));

  const template = fs.readFileSync(path.join(ROOT, "src/index.html"), "utf8");
  fs.writeFileSync(path.join(DIST, "index.html"), html(template, null));
  for (const q of quizzes) {
    const dir = path.join(DIST, "q", q.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html(template, q));
  }
  const cssHash = crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, "src/styles.css"))).digest("hex").slice(0, 8);
  const jsHash = crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, "src/app.js"))).digest("hex").slice(0, 8);
  for (const f of ["index.html", ...quizzes.map(q => path.join("q", q.slug, "index.html"))]) {
    const fp = path.join(DIST, f);
    const htmlOut = fs.readFileSync(fp, "utf8")
      .replace('href="/assets/styles.css"', `href="/assets/styles.css?v=${cssHash}"`)
      .replace('src="/assets/app.js"', `src="/assets/app.js?v=${jsHash}"`);
    fs.writeFileSync(fp, htmlOut);
  }
  const legal = legalPages(cssHash);
  fs.copyFileSync(path.join(ROOT, "src/styles.css"), path.join(DIST, "assets/styles.css"));
  fs.copyFileSync(path.join(ROOT, "src/app.js"), path.join(DIST, "assets/app.js"));
  fs.copyFileSync(path.join(ROOT, "src/favicon.svg"), path.join(DIST, "assets/favicon.svg"));

  const clean = { generatedAt: new Date().toISOString(), quizzes: quizzes.map(q => ({
    slug: q.slug, cat: q.cat, emoji: q.emoji, title: q.title, desc: q.desc,
    results: q.results.map(r => ({ id: r.id, emoji: r.emoji, color: r.color, name: r.name, tagline: r.tagline, desc: r.desc, advice: r.advice, strengths: r.strengths, weaknesses: r.weaknesses })),
    questions: q.questions
  })) };
  fs.writeFileSync(path.join(DIST, "data/quizzes.json"), JSON.stringify(clean));

  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `<url><loc>${SITE}/</loc></url>`,
    ...quizzes.map(q => `<url><loc>${SITE}/q/${q.slug}/</loc></url>`),
    ...legal.map(k => `<url><loc>${SITE}/${k}/</loc></url>`), "</urlset>"].join("\n");
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);
  fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  const inKey = path.join(ROOT, "indexnow-key.txt");
  if (fs.existsSync(inKey)) {
    const k = fs.readFileSync(inKey, "utf8").trim();
    if (!/^[a-f0-9]{32}$/.test(k)) { console.error("indexnow-key.txt must be 32 lowercase hex chars"); process.exit(1); }
    fs.writeFileSync(path.join(DIST, k + ".txt"), k);
  }
  fs.writeFileSync(path.join(DIST, "_headers"), `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/data/*\n  Cache-Control: public, max-age=3600\n`);
  fs.writeFileSync(path.join(DIST, "404.html"), html(template, null));
  // Google Search Console HTML-file ownership proof for https://whoam-i-8mt.pages.dev/
  fs.writeFileSync(path.join(DIST, "googleead00db948172135.html"),
    "google-site-verification: googleead00db948172135.html\n");


  const qCount = quizzes.length;
  const qn = quizzes.reduce((n, q) => n + q.questions.length, 0);
  const on = quizzes.reduce((n, q) => n + q.questions.reduce((m, i) => m + i.o.length, 0), 0);
  const rn = quizzes.reduce((n, q) => n + q.results.length, 0);
  console.log(JSON.stringify({ quizzes: qCount, questions: qn, options: on, results: rn, pages: qCount + 1 + legal.length,
    questionsPerQuiz: [...new Set(quizzes.map(q => q.questions.length))].sort((a,b)=>a-b),
    optionsPerQuestion: [...new Set(quizzes.flatMap(q => q.questions.map(i => i.o.length)))].sort((a,b)=>a-b),
    bytes: fs.readdirSync(DIST, { recursive: true }).length }, null, 2));
}
main();
