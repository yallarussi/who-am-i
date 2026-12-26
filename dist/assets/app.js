/* WHO AM I? — quiz app (vanilla, no build step at runtime) */
(function () {
  "use strict";

  var CATS = [
    { id: "personality", ar: "الشخصية", en: "Personality", emoji: "🎭" },
    { id: "love", ar: "الحب والعلاقات", en: "Love & Relationships", emoji: "💞" },
    { id: "social", ar: "الذكاء الاجتماعي", en: "Social Intelligence", emoji: "🗣️" },
    { id: "friends", ar: "الأصدقاء", en: "Friends", emoji: "🤝" },
    { id: "work", ar: "العمل والقيادة", en: "Work & Leadership", emoji: "🧭" },
    { id: "fun", ar: "المرح والترفيه", en: "Fun", emoji: "🎉" },
    { id: "logic", ar: "التفكير والمنطق", en: "Thinking & Logic", emoji: "🧠" },
    { id: "self", ar: "اكتشاف الذات", en: "Self Discovery", emoji: "🪞" },
    { id: "celebrity", ar: "المشاهير والشخصيات", en: "Celebrities & Icons", emoji: "⭐" },
    { id: "challenge", ar: "اختبارات التحدي", en: "Challenges", emoji: "⚡" }
  ];

  var T = {
    ar: {
      brand: "WHO AM I?", brandSub: "مين أنا؟",
      navHome: "الرئيسية", start: "ابدأ الاختبار", random: "اختبار عشوائي",
      allCats: "الكل", categories: "التصنيفات", quizzes: "الاختبارات",
      heroKicker: "٣٠ اختبار · عربي وإنجليزي · مجاني",
      heroAr: "اعرف شخصيتك في ٤٠ ثانية",
      heroSub: "اختبارات قصيرة وممتعة، ونتيجة تقدر تبعتها لأصحابك في صورة واحدة. من غير تسجيل، ومن غير ما تسيب بياناتك.",
      statQuizzes: "اختبار", statQuestions: "سؤال", statResults: "نتيجة",
      questions: "أسئلة", minutes: "دقايق", resultsCount: "نتايج",
      startNow: "يلا نبدأ", back: "رجوع", next: "التالي", prev: "السابق", seeResult: "شوف نتيجتي",
      questionOf: "سؤال", of: "من", pickOne: "اختار اللي أقرب ليك",
      resultEyebrow: "نتيجتك", match: "درجة المطابقة",
      strengths: "نقاط القوة", weaknesses: "نقاط الضعف", traits: "سمات مميزة", advice: "نصيحة",
      share: "شارك النتيجة", whatsapp: "واتساب", download: "حمّل الصورة",
      retake: "أعد الاختبار", nextQuiz: "اختبار تاني",
      copyLink: "انسخ اللينك", copied: "اللينك اتنسخ", saved: "الصورة اتحمّلت",
      shareTitle: "نتيجتي في", shareCta: "أنت شخصيتك إيه؟ جرّب الاختبار",
      disclaimer: "ترفيهي — مش تشخيص نفسي ولا طبي. النتيجة للهزار والاكتشاف، مش تقييم علمي.",
      footNote: "كل النتايج ترفيهية. مفيش حسابات، مفيش بيانات بتتسجل، ومفيش تتبع شخصي.",
      notFound: "الصفحة مش موجودة", backHome: "ارجع للرئيسية",
      otherQuizzes: "اختبارات تانية تجربها"
    },
    en: {
      brand: "WHO AM I?", brandSub: "Know yourself",
      navHome: "Home", start: "Start the quiz", random: "Random quiz",
      allCats: "All", categories: "Categories", quizzes: "Quizzes",
      heroKicker: "30 quizzes · Arabic & English · free",
      heroAr: "Find out who you are in 40 seconds",
      heroSub: "Short, fun quizzes with a result you can send your friends as one image. No sign-up, no personal data left behind.",
      statQuizzes: "quizzes", statQuestions: "questions", statResults: "results",
      questions: "questions", minutes: "min", resultsCount: "results",
      startNow: "Let's go", back: "Back", next: "Next", prev: "Previous", seeResult: "See my result",
      questionOf: "Question", of: "of", pickOne: "Pick the closest one",
      resultEyebrow: "Your result", match: "Match",
      strengths: "Strengths", weaknesses: "Watch out for", traits: "Signature traits", advice: "One piece of advice",
      share: "Share result", whatsapp: "WhatsApp", download: "Download image",
      retake: "Retake", nextQuiz: "Another quiz",
      copyLink: "Copy link", copied: "Link copied", saved: "Image downloaded",
      shareTitle: "My result on", shareCta: "What's your type? Take the quiz",
      disclaimer: "Entertainment only — not a psychological or medical assessment.",
      footNote: "All results are for fun. No accounts, no stored data, no personal tracking.",
      notFound: "Page not found", backHome: "Back home",
      otherQuizzes: "More quizzes to try"
    }
  };

  var lang = localStorage.getItem("wai-lang") || "ar";
  if (lang !== "ar" && lang !== "en") lang = "ar";
  var theme = localStorage.getItem("wai-theme") || "dark";
  var DATA = null;
  var S = { quiz: null, idx: 0, answers: [], result: null, scores: null };

  function t(k) { return (T[lang] && T[lang][k]) || T.ar[k] || k; }
  function pick(o) {
    if (o == null) return "";
    if (typeof o === "string") return o;
    return o[lang] || o.ar || o.en || "";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(id) { return document.getElementById(id); }
  function app() { return el("app"); }
  function baseUrl() { return location.origin; }
  function quizUrl(slug) { return baseUrl() + "/q/" + slug + "/"; }
  function qs(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = S.quiz ? pick(S.quiz.title) + " — WHO AM I?" : "WHO AM I? — " + (lang === "ar" ? "اعرف شخصيتك" : "Know yourself");
  }
  function applyTheme() { document.documentElement.setAttribute("data-theme", theme); }
  function toggleLang() { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("wai-lang", lang); render(); }
  function toggleTheme() { theme = theme === "dark" ? "light" : "dark"; localStorage.setItem("wai-theme", theme); applyTheme(); }
  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return CATS[0]; }
  function findQuiz(slug) { if (!DATA) return null; for (var i = 0; i < DATA.quizzes.length; i++) if (DATA.quizzes[i].slug === slug) return DATA.quizzes[i]; return null; }
  function fmt(n) { return String(n); }
  var AR_D = "٠١٢٣٤٥٦٧٨٩";
  function dg(n) { return lang === "ar" ? String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }) : String(n); }
  function pctLabel(p) { return dg(p) + (lang === "ar" ? "٪" : "%"); }

  function header() {
    return '<header class="site-head"><div class="wrap">' +
      '<a class="brand" href="/"><span class="brand-mark">?</span><span class="brand-txt"><b>' + t("brand") + '</b><span>' + t("brandSub") + '</span></span></a>' +
      '<div class="head-actions">' +
      '<button class="pill-btn" id="lang-btn" aria-label="Switch language">' + (lang === "ar" ? "EN" : "ع") + '</button>' +
      '<button class="pill-btn" id="theme-btn" aria-label="Toggle theme">' + (theme === "dark" ? "☀︎" : "☾") + '</button>' +
      '</div></div></header>';
  }

  function footer() {
    return '<footer class="site-foot"><div class="wrap"><span>' + esc(t("footNote")) + '</span>' +
      '<span>WHO AM I? · <a href="/">' + esc(t("navHome")) + '</a></span></div></footer>';
  }

  function wireChrome() {
    var lb = el("lang-btn"); if (lb) lb.onclick = toggleLang;
    var tb = el("theme-btn"); if (tb) tb.onclick = toggleTheme;
  }

  function quizCard(q) {
    var c = cat(q.cat);
    return '<a class="qcard" href="/q/' + q.slug + '/">' +
      '<span class="emoji">' + esc(q.emoji) + '</span>' +
      '<h3>' + esc(pick(q.title)) + '</h3>' +
      '<p>' + esc(pick(q.desc)) + '</p>' +
      '<span class="meta"><span>' + dg(q.questions.length) + ' ' + t("questions") + '</span>' +
      '<span><i>·</i> ' + dg(q.results.length) + ' ' + t("resultsCount") + '</span>' +
      '<span><i>·</i> ' + dg(Math.max(1, Math.round(q.questions.length * 0.3))) + ' ' + t("minutes") + '</span></span></a>';
  }

  function renderHome() {
    S.quiz = null;
    var qs = DATA.quizzes;
    var cats = CATS.filter(function (c) { return qs.some(function (q) { return q.cat === c.id; }); });
    var active = qs.slice(0, 6);
    var totalQ = qs.reduce(function (n, q) { return n + q.questions.length; }, 0);
    var totalR = qs.reduce(function (n, q) { return n + q.results.length; }, 0);
    var html = header() + '<main><div class="wrap">' +
      '<section class="hero fade-in">' +
      '<span class="hero-kicker"><i></i>' + esc(t("heroKicker")) + '</span>' +
      '<h1 class="hero-title" dir="ltr">WHO AM I?</h1>' +
      '<p class="hero-ar">' + esc(t("heroAr")) + '</p>' +
      '<p class="hero-sub">' + esc(t("heroSub")) + '</p>' +
      '<div class="hero-cta"><button class="btn btn-primary" id="random-btn">🎲 ' + esc(t("random")) + '</button>' +
      '<a class="btn btn-ghost" href="#all">' + esc(t("quizzes")) + '</a></div>' +
      '<div class="stats"><div><b>' + dg(qs.length) + '</b>' + esc(t("statQuizzes")) + '</div>' +
      '<div><b>' + dg(totalQ) + '</b>' + esc(t("statQuestions")) + '</div>' +
      '<div><b>' + dg(totalR) + '</b>' + esc(t("statResults")) + '</div></div>' +
      '</section>' +
      '<div class="section-head"><h2>' + esc(t("categories")) + '</h2><span>' + esc(t("allCats")) + '</span></div>' +
      '<div class="cats" id="cats">' + '<button class="chip on" data-cat="all">' + esc(t("allCats")) + '</button>' +
      cats.map(function (c) { return '<button class="chip" data-cat="' + c.id + '">' + c.emoji + ' ' + esc(pick(c)) + '</button>'; }).join("") +
      '</div>' +
      '<div class="section-head" id="all"><h2>' + esc(t("quizzes")) + '</h2><span id="count-lbl">' + dg(qs.length) + '</span></div>' +
      '<div class="grid" id="grid">' + qs.map(quizCard).join("") + '</div>' +
      '</div></main>' + footer();
    app().innerHTML = html;
    wireChrome();
    var rb = el("random-btn");
    if (rb) rb.onclick = function () {
      var q = qs[Math.floor(Math.random() * qs.length)];
      location.href = "/q/" + q.slug + "/";
    };
    var chips = el("cats");
    if (chips) chips.onclick = function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      var id = b.getAttribute("data-cat");
      Array.prototype.forEach.call(chips.querySelectorAll(".chip"), function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var list = id === "all" ? qs : qs.filter(function (q) { return q.cat === id; });
      el("grid").innerHTML = list.map(quizCard).join("");
      el("count-lbl").textContent = dg(list.length);
    };
  }


  /* ---------- quiz flow ---------- */
  function renderQuizIntro() {
    var q = S.quiz;
    var c = cat(q.cat);
    var html = header() + '<main><div class="wrap"><section class="quiz-intro fade-in">' +
      '<div class="emoji-big">' + esc(q.emoji) + '</div>' +
      '<span class="result-eyebrow">' + c.emoji + " " + esc(pick(c)) + '</span>' +
      '<h1>' + esc(pick(q.title)) + '</h1>' +
      '<p>' + esc(pick(q.desc)) + '</p>' +
      '<div class="meta-row"><span class="meta-chip">' + dg(q.questions.length) + " " + esc(t("questions")) + '</span>' +
      '<span class="meta-chip">~' + dg(Math.max(1, Math.round(q.questions.length * 0.3))) + " " + esc(t("minutes")) + '</span>' +
      '<span class="meta-chip">' + dg(q.results.length) + " " + esc(t("resultsCount")) + '</span></div>' +
      '<button class="btn btn-primary" id="start-btn">' + esc(t("startNow")) + ' →</button>' +
      '</section></div></main>' + footer();
    app().innerHTML = html;
    wireChrome();
    el("start-btn").onclick = function () { S.idx = 0; S.answers = []; renderQuestion(); };
  }

  function renderQuestion() {
    var q = S.quiz, i = S.idx, total = q.questions.length, item = q.questions[i];
    var pct = Math.round(((i) / total) * 100);
    var selected = S.answers[i];
    var html = header() + '<main><div class="wrap"><section class="q-screen fade-in">' +
      '<div class="progress"><i style="width:' + Math.max(4, pct) + '%"></i></div>' +
      '<div class="progress-meta"><span>' + esc(t("questionOf")) + " " + dg(i + 1) + " " + esc(t("of")) + " " + dg(total) + '</span><span>' + esc(pick(q.title)) + '</span></div>' +
      '<h2 class="q-text">' + esc(pick(item.q)) + '</h2>' +
      '<div class="opts" id="opts">' + item.o.map(function (o, k) {
        return '<button class="opt' + (selected === k ? " sel" : "") + '" data-k="' + k + '"><span class="key">' + "ABCDE"[k] + '</span><span>' + esc(pick(o.t)) + '</span></button>';
      }).join("") + '</div>' +
      '<div class="q-nav"><button class="btn btn-ghost btn-sm" id="prev-btn"' + (i === 0 ? " disabled" : "") + '>← ' + esc(t("prev")) + '</button>' +
      '<button class="btn btn-primary btn-sm" id="next-btn"' + (selected == null ? " disabled" : "") + '>' + (i === total - 1 ? esc(t("seeResult")) : esc(t("next"))) + ' →</button></div>' +
      '</section></div></main>' + footer();
    app().innerHTML = html;
    wireChrome();
    window.scrollTo(0, 0);
    var opts = el("opts");
    opts.onclick = function (e) {
      var b = e.target.closest(".opt"); if (!b) return;
      var k = parseInt(b.getAttribute("data-k"), 10);
      S.answers[i] = k;
      Array.prototype.forEach.call(opts.querySelectorAll(".opt"), function (x) { x.classList.remove("sel"); });
      b.classList.add("sel");
      el("next-btn").disabled = false;
      setTimeout(function () {
        if (S.answers[i] !== k) return;
        if (i === total - 1) computeResult(); else { S.idx = i + 1; renderQuestion(); }
      }, 260);
    };
    el("next-btn").onclick = function () {
      if (S.answers[i] == null) return;
      if (i === total - 1) computeResult(); else { S.idx = i + 1; renderQuestion(); }
    };
    el("prev-btn").onclick = function () { if (i > 0) { S.idx = i - 1; renderQuestion(); } };
  }

  function computeResult() {
    var q = S.quiz;
    var scores = {}, order = [];
    q.results.forEach(function (r) { scores[r.id] = 0; order.push(r.id); });
    var max = 0;
    q.questions.forEach(function (item, i) {
      var o = item.o[S.answers[i]];
      if (!o || !o.w) return;
      Object.keys(o.w).forEach(function (rid) {
        scores[rid] = (scores[rid] || 0) + o.w[rid];
        max = Math.max(max, o.w[rid]);
      });
    });
    var best = null, bestScore = -1;
    order.forEach(function (rid) { if (scores[rid] > bestScore) { bestScore = scores[rid]; best = rid; } });
    // tie-break: the result the first answer pointed to most strongly
    var ties = order.filter(function (rid) { return scores[rid] === bestScore; });
    if (ties.length > 1) {
      var first = q.questions[0].o[S.answers[0]];
      if (first && first.w) {
        var fp = Object.keys(first.w).sort(function (a, b) { return first.w[b] - first.w[a]; })[0];
        if (ties.indexOf(fp) !== -1) best = fp;
      }
    }
    var ceiling = 0;
    q.questions.forEach(function (item) {
      var m = 0;
      item.o.forEach(function (o) { Object.keys(o.w || {}).forEach(function (rid) { m = Math.max(m, o.w[rid]); }); });
      ceiling += m;
    });
    var pct = ceiling ? 60 + Math.round((bestScore / ceiling) * 40) : 60;
    S.scores = scores;
    S.result = { id: best, pct: Math.max(35, Math.min(100, pct)) };
    renderResult();
  }

  /* ---------- result ---------- */
  function resultOf() {
    var q = S.quiz;
    for (var i = 0; i < q.results.length; i++) if (q.results[i].id === S.result.id) return q.results[i];
    return q.results[0];
  }

  function renderResult() {
    var q = S.quiz, r = resultOf(), url = quizUrl(q.slug);
    var pct = S.result.pct;   // captured here: the page pill and the card both draw from this one value
    var isAr = lang === "ar";
    var html = header() + '<main><div class="wrap"><section class="result-wrap fade-in">' +
      '<div class="result-hero">' +
      '<div class="result-badge" style="background:linear-gradient(150deg,' + (r.color || "#8b5cf6") + '33, rgba(255,255,255,.05))">' + esc(r.emoji || q.emoji) + '</div>' +
      '<div class="result-eyebrow">' + esc(t("resultEyebrow")) + ' · ' + esc(pick(q.title)) + '</div>' +
      '<h1 class="result-name">' + esc(pick(r.name)) + '</h1>' +
      '<p class="result-tagline">' + esc(pick(r.tagline)) + '</p>' +
      '<span class="score-pill">' + esc(t("match")) + ' <b>' + pctLabel(pct) + '</b></span>' +
      '</div>' +
      '<div class="card-panel"><canvas id="card-canvas" width="1080" height="1350" aria-label="result card"></canvas>' +
      '<div class="share-row">' +
      '<button class="btn btn-primary btn-sm" id="share-btn">' + esc(t("share")) + '</button>' +
      '<a class="btn btn-wa btn-sm" id="wa-btn" target="_blank" rel="noopener">' + esc(t("whatsapp")) + '</a>' +
      '<button class="btn btn-ghost btn-sm" id="dl-btn">' + esc(t("download")) + '</button>' +
      '</div></div>' +
      '<div class="detail-grid">' +
      '<div class="detail-card"><h4>' + esc(t("traits")) + '</h4><p>' + esc(pick(r.desc)) + '</p></div>' +
      '<div class="detail-card"><h4>' + esc(t("advice")) + '</h4><p>' + esc(pick(r.advice)) + '</p></div>' +
      '<div class="detail-card"><h4>' + esc(t("strengths")) + '</h4><ul class="tag-list good">' +
      (r.strengths[lang] || r.strengths.ar).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>' +
      '<div class="detail-card"><h4>' + esc(t("weaknesses")) + '</h4><ul class="tag-list bad">' +
      (r.weaknesses[lang] || r.weaknesses.ar).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>' +
      '</div>' +
      '<p class="disclaimer">' + esc(t("disclaimer")) + '</p>' +
      '<div class="next-row"><button class="btn btn-ghost" id="retake-btn">↺ ' + esc(t("retake")) + '</button>' +
      '<a class="btn btn-primary" href="/q/' + nextSlug(q.slug) + '/">' + esc(t("nextQuiz")) + ' →</a></div>' +
      '<div class="section-head"><h2>' + esc(t("otherQuizzes")) + '</h2></div>' +
      '<div class="grid">' + DATA.quizzes.filter(function (x) { return x.slug !== q.slug; }).slice(0, 3).map(quizCard).join("") + '</div>' +
      '</section></div></main>' + footer();
    app().innerHTML = html;
    wireChrome();
    window.scrollTo(0, 0);
    var shareText = isAr
      ? "نتيجتي في «" + pick(q.title) + "»: " + pick(r.name) + " — " + t("shareCta")
      : "My result on \"" + pick(q.title) + "\": " + pick(r.name) + " — " + t("shareCta");
    var wa = el("wa-btn");
    wa.href = "https://wa.me/?text=" + encodeURIComponent(shareText + " " + url);
    el("retake-btn").onclick = function () { S.idx = 0; S.answers = []; S.result = null; renderQuizIntro(); };
    var cv = el("card-canvas");
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawCard(cv, q, r, pct); });
    else drawCard(cv, q, r, pct);
    el("dl-btn").onclick = function () { downloadCard(cv, q); };
    el("share-btn").onclick = function () { shareCard(cv, q, r, shareText, url); };
  }

  function nextSlug(slug) {
    var i = 0;
    for (var k = 0; k < DATA.quizzes.length; k++) if (DATA.quizzes[k].slug === slug) { i = k; break; }
    return DATA.quizzes[(i + 1) % DATA.quizzes.length].slug;
  }

  function wrapText(ctx, text, maxWidth, maxLines) {
    var words = String(text).split(/\s+/), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, "") + "…";
    }
    return lines;
  }

  function drawCard(cv, q, r, pct) {
    // the percentage is passed in, never read from S at draw time: the deferred font-ready draw
    // must not be able to pick up a newer result's number and pair it with this result's name
    if (typeof pct !== "number" || !isFinite(pct)) throw new Error("drawCard: pct must be a finite number, got " + pct);
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, ar = lang === "ar";
    var font = ar ? "Cairo" : "Manrope";
    var M = 70, SAFE = 34;           // card margin + required clearance from the edge
    ctx.clearRect(0, 0, W, H);
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.textAlign = "center";

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0a0c17"); g.addColorStop(0.55, "#141031"); g.addColorStop(1, "#0a1622");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r1 = ctx.createRadialGradient(W * 0.82, H * 0.06, 0, W * 0.82, H * 0.06, W * 0.8);
    r1.addColorStop(0, "rgba(139,92,246,.55)"); r1.addColorStop(1, "rgba(139,92,246,0)");
    ctx.fillStyle = r1; ctx.fillRect(0, 0, W, H);
    var r2 = ctx.createRadialGradient(W * 0.1, H * 0.95, 0, W * 0.1, H * 0.95, W * 0.75);
    r2.addColorStop(0, "rgba(34,211,238,.32)"); r2.addColorStop(1, "rgba(34,211,238,0)");
    ctx.fillStyle = r2; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.10)"; ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, W - 68, H - 68);

    /* brand */
    ctx.direction = "ltr";
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = "800 34px " + font;
    ctx.fillText("WHO AM I?", W / 2, 112);
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.font = "600 26px " + font;
    ctx.fillText(ar ? "مين أنا؟" : "know yourself", W / 2, 150);

    /* result emoji badge */
    var badge = r.color || "#8b5cf6";
    var bs = 172, bx = W / 2 - bs / 2, by = 196, br = 50;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + br, by); ctx.arcTo(bx + bs, by, bx + bs, by + bs, br); ctx.arcTo(bx + bs, by + bs, bx, by + bs, br);
    ctx.arcTo(bx, by + bs, bx, by, br); ctx.arcTo(bx, by, bx + bs, by, br); ctx.closePath();
    var bg = ctx.createLinearGradient(bx, by, bx + bs, by + bs);
    bg.addColorStop(0, badge + "55"); bg.addColorStop(1, "rgba(255,255,255,.06)");
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    ctx.font = "92px " + font; ctx.fillStyle = "#fff";
    ctx.fillText(r.emoji || q.emoji || "✨", W / 2, by + 116);

    /* quiz line */
    var y = 452;
    ctx.font = "700 27px " + font; ctx.fillStyle = "rgba(255,255,255,.52)";
    ctx.fillText((ar ? "نتيجتك في " : "Your result on ") + pick(q.title), W / 2, y);

    /* result name */
    y += 96;
    ctx.font = "900 86px " + font;
    var nameLines = wrapText(ctx, pick(r.name), W - 180, 2);
    ctx.fillStyle = "#ffffff";
    nameLines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, y + i * 98); });
    y += (nameLines.length - 1) * 98;

    /* tagline */
    y += 92;
    ctx.font = "600 37px " + font; ctx.fillStyle = "rgba(226,230,255,.84)";
    var tagLines = wrapText(ctx, pick(r.tagline), W - 220, 2);
    tagLines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, y + i * 50); });
    y += (tagLines.length - 1) * 50;

    /* score pill */
    y += 76;
    ctx.font = "800 40px " + font;
    var numTxt = pctLabel(pct);
    var wordTxt = ar ? "مطابقة" : "match";
    var wNum = ctx.measureText(numTxt).width, wWord = ctx.measureText(wordTxt).width, gap = 16;
    var pw = wNum + gap + wWord + 76;
    ctx.fillStyle = "rgba(255,255,255,.09)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - pw / 2, y - 50, pw, 78, 39); else ctx.rect(W / 2 - pw / 2, y - 50, pw, 78);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.20)"; ctx.lineWidth = 2; ctx.stroke();
    /* draw the number and the label as separate runs: inside one RTL run the bidi
       algorithm puts the percent sign on the wrong side of the digits */
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    var startX = W / 2 - (wNum + gap + wWord) / 2;
    if (ar) {
      ctx.direction = "ltr";
      ctx.fillText(numTxt, startX, y + 2);
      ctx.direction = "rtl";
      ctx.fillText(wordTxt, startX + wNum + gap, y + 2);
    } else {
      ctx.direction = "ltr";
      ctx.fillText(numTxt, startX, y + 2);
      ctx.fillText(wordTxt, startX + wNum + gap, y + 2);
    }
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.textAlign = "center";

    /* advice inside the card, centred in the gap above the footer block */
    var footerTop = H - 236;
    var gapTop = y + 66, gapBottom = footerTop - 10;
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 210, gapTop); ctx.lineTo(W / 2 + 210, gapTop); ctx.stroke();
    ctx.font = "600 34px " + font;
    var advLines = wrapText(ctx, pick(r.advice), W - 300, 3);
    var blockH = advLines.length * 48;
    var firstBase = gapTop + 44 + Math.max(0, (gapBottom - gapTop - 44 - blockH) / 2) + 24;
    if (firstBase + blockH < gapBottom) {
      ctx.fillStyle = "rgba(238,241,255,.78)";
      advLines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, firstBase + i * 48); });
    }

    /* footer: CTA, quiz link, disclaimer — anchored, measured so nothing clips */
    ctx.font = "700 30px " + font; ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.fillText(ar ? "جرّب الاختبار واعرف شخصيتك" : "Take the quiz, find your type", W / 2, H - 196);
    ctx.direction = "ltr";
    ctx.font = "800 35px " + font; ctx.fillStyle = "#a8ecff";
    ctx.fillText(quizUrl(q.slug).replace(/^https?:\/\//, ""), W / 2, H - 138);
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.font = "600 27px " + font; ctx.fillStyle = "rgba(255,255,255,.66)";
    var disc = ar ? "ترفيهي — مش تشخيص نفسي ولا طبي" : "Entertainment only — not a diagnosis";
    var discBottom = H - 74 + 27 * 0.28;          // baseline + descender estimate
    if (discBottom > H - SAFE) throw new Error("card footer overflow");
    ctx.fillText(disc, W / 2, H - 74);
  }

  function cardBlob(cv) {
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png", 0.94); });
  }
  function downloadCard(cv, q) {
    cardBlob(cv).then(function (b) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "who-am-i-" + q.slug + "-" + S.result.id + ".png";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast(t("saved"));
    });
  }
  function shareCard(cv, q, r, text, url) {
    cardBlob(cv).then(function (b) {
      var f = new File([b], "who-am-i-" + q.slug + ".png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], text: text, url: url }).catch(function () {});
      } else {
        downloadCard(cv, q);
        if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { toast(t("copied")); }).catch(function () {});
      }
    });
  }
  function toast(msg) {
    var d = document.createElement("div");
    d.className = "toast"; d.textContent = msg;
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add("show"); });
    setTimeout(function () { d.classList.remove("show"); setTimeout(function () { d.remove(); }, 300); }, 2400);
  }

  /* ---------- boot ---------- */
  function render() {
    applyLang(); applyTheme();
    if (!DATA) return;
    var slug = document.body.getAttribute("data-quiz");
    if (slug) {
      var q = findQuiz(slug);
      if (!q) { notFound(); return; }
      S.quiz = q;
      if (S.result) renderResult(); else if (S.answers.length) renderQuestion(); else renderQuizIntro();
    } else {
      renderHome();
    }
  }
  function notFound() {
    app().innerHTML = header() + '<main><div class="wrap"><section class="quiz-intro"><h1>' + esc(t("notFound")) + '</h1><a class="btn btn-primary" href="/">' + esc(t("backHome")) + '</a></section></div></main>' + footer();
    wireChrome();
  }
  applyTheme();
  fetch("/data/quizzes.json").then(function (r) { return r.json(); }).then(function (d) {
    DATA = d; render();
  }).catch(function () {
    app().innerHTML = header() + '<main><div class="wrap"><section class="quiz-intro"><h1>⚠️</h1><p>' + esc(t("notFound")) + '</p><a class="btn btn-primary" href="/">' + esc(t("backHome")) + '</a></section></div></main>';
    wireChrome();
  });
})();
