const $ = (s) => document.querySelector(s),
  main = $("main");
const nav = {
  home: "Tổng quan",
  read: "Tài liệu",
  practice: "Luyện tập",
  exam: "Thi thử",
  review: "Ôn lại",
  stats: "Thống kê",
};
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const md = (s) => DOMPurify.sanitize(marked.parse(s));
const btn = (text, click, cl = "") =>
  `<button class="${cl}" onclick="${click}">${text}</button>`;
const link = (text, to, cl = "btn") =>
  `<a class="${cl}" href="#${to}">${text}</a>`;
const bar = (n) => `<div class="bar"><i style="width:${n}%"></i></div>`;
const pct = (n, d) => (d ? Math.round((n * 100) / d) : 0);
const average = (a) =>
  a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
const metric = (label, value, sub) =>
  `<div class="metric"><small>${label}</small><strong>${value}</strong><span>${sub}</span></div>`;
const date = (t) => new Date(t).toLocaleDateString("vi-VN");
const clock = (n) => new Date(n).toISOString().slice(11, 19);
const day = 86400000;
let state,
  p,
  bank,
  lessons,
  finished,
  due,
  plan,
  route,
  arg,
  timer,
  chart,
  toastTimer,
  session,
  idx,
  seen,
  lang,
  activeDay,
  reading,
  docs;
function toast(s) {
  $("#toast").textContent = s;
  $("#toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").hidden = true), 3500);
}
window.onunhandledrejection = (e) => toast(e.reason.message);
async function api(path, body) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Không thể kết nối");
  return data;
}
function pref(key, value) {
  p[key] = value;
  return api("prefs", { key, value });
}
function theme() {
  document.documentElement.classList.toggle("dark", !!p.dark);
  $("#theme").textContent = p.dark ? "☀" : "☾";
}
$("#theme").onclick = () => {
  pref("dark", !p.dark);
  theme();
};
const study = () => lessons.filter((l) => l.study);
const lesson = (id) => lessons.find((l) => l.id === id);
const done = (l) => p["done:" + l.id];
const running = (mode) =>
  state.sessions.find((s) => !s.finished && s.mode === mode);
const resume = (s) =>
  link(
    `Tiếp tục ${s.mode === "exam" ? "thi thử" : "luyện tập"} · ${s.ids.length} câu →`,
    "run/" + s.id,
    "btn primary",
  );
const attempts = () =>
  finished.flatMap((s) =>
    s.ids.map((id) => ({
      ...bank.find((q) => q.id === id),
      ok: s.results[id],
      answered: s.answers[id]?.some(Boolean),
      time: s.times[id] || 0,
    })),
  );
async function render() {
  clearInterval(timer);
  await saving;
  chart?.destroy();
  reading = null;
  session = null;
  [route, arg] = (location.hash.slice(1) || "home").split("/");
  state = await api("state");
  ({ prefs: p, bank, lessons } = state);
  finished = state.sessions.filter((s) => s.finished);
  due = state.reviews.filter((r) => r.due && r.due <= Date.now());
  theme();
  $("nav").innerHTML = Object.entries(nav)
    .map(([key, name]) => link(name, key, key === route ? "active" : ""))
    .join("");
  window.scrollTo(0, 0);
  await ({ home, read, practice, exam, review, stats, run }[route] || home)();
}
window.onhashchange = render;
async function home() {
  if (!plan)
    plan = [
      ...(await (await fetch("/plan.md")).text()).matchAll(
        /^- ([\d.a-z]+) \| (.+)$/gm,
      ),
    ].map((m) => m.slice(1));
  if (!p.start) await pref("start", new Date().setHours(0, 0, 0, 0));
  activeDay = Math.max(
    0,
    Math.min(41, Math.round((new Date().setHours(0, 0, 0, 0) - p.start) / day)),
  );
  const last = lesson(p.last);
  const next =
    (last?.study && !done(last) ? last : null) ||
    study().find((l) => !done(l)) ||
    lesson("1");
  const count = study().filter(done).length;
  const exams = finished.filter((s) => s.mode === "exam");
  const attemptsDone = attempts();
  const target = new Date(p.start + 42 * day);
  main.innerHTML = `<section class="hero">
    <div class="eyebrow">ISTQB® &nbsp; / &nbsp; Test Analyst v4.0</div>
    <h1>Hành trình chinh phục CTAL-TA</h1>
    <p>${p.last ? "Đang đọc" : "Bắt đầu với"} · ${next.id} &nbsp;${next.title}</p>
    ${link((p.last ? "Tiếp tục học" : "Bắt đầu học") + " &nbsp; →", "read/" + next.id, "btn gold")}
  </section>
  <div class="metrics">
  ${metric("Tiến độ giáo trình", pct(count, study().length) + "%", `${count}/${study().length} bài đã học`)}
  ${metric("Điểm thi trung bình", exams.length ? average(exams.map((s) => s.score)) + "/78" : "—", `${exams.length} lượt thi thử`)}
  ${metric("Câu đã làm", new Set(attemptsDone.filter((a) => a.answered).map((a) => a.id)).size + "/53", "45 câu mẫu · 8 bổ sung")}
  ${metric("Đến hạn ôn", due.length, link("Xem lịch ôn →", "review", ""))}
  </div>
  <div class="grid"><div class="stack">
  ${state.sessions
    .filter((s) => !s.finished)
    .map((s) => `<div>${resume(s)}</div>`)
    .join("")}
  <section class="panel"><div class="row between"><h2>Lộ trình 6 tuần</h2><details><summary>Ngày thi · ${date(target)}</summary>
  <input type="date" aria-label="Ngày thi" value="${new Date(+target - target.getTimezoneOffset() * 60000).toISOString().slice(0, 10)}" onchange="if(this.value)pref('start',+new Date(this.value+'T00:00:00')-42*day).then(home)"></details></div>
  <div id="schedule"></div></section>
  <div class="row">${link("Luyện theo chủ đề", "practice", "btn primary")}${link("Thi thử 45 câu", "exam")}<a href="/plan.md" download>Tải lịch .md</a></div>
  </div><section class="panel"><h2>Tiến độ từng chương</h2>
  ${[1, 2, 3, 4, 5]
    .map((n) => {
      const ls = study().filter((l) => l.id.startsWith(n)),
        v = pct(ls.filter(done).length, ls.length);
      return `<div class="line"><div class="row between">${link(`${n}. ${lesson(String(n)).title}`, "read/" + n, "")}<small>${v}%</small></div>${bar(v)}</div>`;
    })
    .join("")}</section></div>`;
  schedule(activeDay);
}
function schedule(d) {
  const w = Math.floor(d / 7),
    n = d % 7;
  const [id, text] = plan[w * 6 + n] || [];
  const tasks =
    n === 6
      ? ["Nghỉ ngơi hoặc xem lại ghi chú."]
      : id === "exam"
        ? [text, "Ghi lại những câu chưa chắc chắn."]
        : [
            text,
            "Thực hành và kiểm tra lại đáp án.",
            "Ghi chú điều cần nhớ và lỗi thường gặp.",
          ];
  $("#schedule").innerHTML =
    `<div class="days">${Array.from({ length: 6 }, (_, i) => btn("Tuần " + (i + 1), `schedule(${i * 7})`, i === w ? "current" : "")).join("")}</div>
    <div class="row between">${btn("←", `schedule(${Math.max(0, d - 1)})`)}<b>Ngày ${d + 1} · ${date(p.start + d * day)}</b>${btn("→", `schedule(${Math.min(41, d + 1)})`)}</div>
    <div class="mt">${tasks.map((t, i) => `<label class="task"><input type="checkbox" ${p[`task:${d}:${i}`] ? "checked" : ""} onchange="pref('task:${d}:${i}',this.checked)">${t}</label>`).join("")}</div>
    ${n === 6 ? link("Xem ghi chú", "review", "") : link((lesson(id)?.title || nav[id]) + " →", lesson(id) ? "read/" + id : id, "pill mt")}`;
}
function bookmark(key) {
  return btn(
    p[key] ? "★ Đã lưu" : "☆ Lưu",
    `pref('${key}',!p['${key}']);this.outerHTML=bookmark('${key}')`,
    p[key] ? "on" : "",
  );
}
function note(key) {
  return `<details><summary>Ghi chú cá nhân ${p[key] ? "•" : ""}</summary><textarea class="mt" placeholder="Điều cần nhớ…" onchange="pref('${key}',this.value)">${esc(p[key])}</textarea><small>Tự lưu khi rời ô.</small></details>`;
}
async function read() {
  const l = lesson(arg) || lesson(p.last) || lesson("1");
  const i = lessons.indexOf(l),
    id = l.id;
  lang = p.lang || "vi";
  docs = await api("lessons/" + lang);
  if (route !== "read") return;
  pref("last", id);
  main.innerHTML = `<div class="reader"><aside class="sidebar panel sticky"><input type="search" placeholder="Tìm trong giáo trình…" oninput="search(this.value)" aria-label="Tìm trong giáo trình"><div id="toc"></div></aside>
  <section class="panel"><div class="toolbar">${btn(lang === "vi" ? "English" : "Tiếng Việt", `pref('lang','${lang === "vi" ? "en" : "vi"}').then(read)`)}
    ${btn("A−", "resizeText(-1)")}${btn("A+", "resizeText(1)")}${bookmark("book:" + id)}
    ${l.study ? btn(done(l) ? "✓ Đã học" : "Đánh dấu đã học", `pref('done:${id}',!p['done:${id}']).then(read)`, done(l) ? "on" : "primary") : ""}
  </div>
  <div class="mt muted">PDF · ${l.page} / 77 ${lang === "vi" ? " · Bản dịch máy tham khảo, đối chiếu bản tiếng Anh khi cần." : ""}</div>
  <details><summary>Trang gốc ${l.page}</summary><img width="100%" src="/assets/syllabus/${String(l.page).padStart(2, "0")}.png"></details>
  ${note("note:" + id)}
  <article class="prose" style="font-size:${p.font || 17}px">${md(docs[id])}</article>
  <hr><div class="row between">${i ? link("← Bài trước", "read/" + lessons[i - 1].id) : ""}${l.study ? link("Luyện bài này", "practice/" + id, "btn primary") : ""}${i + 1 < lessons.length ? link("Bài sau →", "read/" + lessons[i + 1].id) : ""}</div></section></div>`;
  search("", id);
  const active = $("#toc .on");
  if (active && innerWidth > 960)
    $(".sidebar").scrollTop = Math.max(0, active.offsetTop - 150);
  for (const a of document.querySelectorAll('article a[href^="#page-"]')) {
    const pg = +a.hash.slice(6);
    a.href =
      "#read/" + (lessons.filter((l) => l.page <= pg).at(-1)?.id || "front");
  }
  for (const img of document.querySelectorAll("article img"))
    img.loading = "lazy";
  window.scrollTo(0, p["scroll:" + id] || 0);
  reading = id;
}
function resizeText(d) {
  const size = Math.max(14, Math.min(28, (p.font || 17) + d));
  $("article").style.fontSize = size + "px";
  pref("font", size);
}
function search(term, id = p.last) {
  const t = term.trim().toLowerCase();
  $("#toc").innerHTML =
    lessons
      .map((l) => {
        const pos = docs[l.id].toLowerCase().indexOf(t);
        if (pos < 0 && !l.title.toLowerCase().includes(t)) return "";
        const snip =
          t && pos >= 0
            ? `<br><small>…${esc(docs[l.id].slice(Math.max(0, pos - 24), pos + 55))}…</small>`
            : "";
        return link(
          `${done(l) ? "✓ " : ""}${l.id === "front" ? "" : l.id + " "}${l.title}${snip}`,
          "read/" + l.id,
          (id === l.id ? "on " : "") + (l.id.includes(".") ? "" : "section"),
        );
      })
      .join("") || "Không có kết quả.";
}
let saveScroll;
window.addEventListener("scroll", () => {
  if (!reading) return;
  const id = reading,
    y = scrollY;
  clearTimeout(saveScroll);
  saveScroll = setTimeout(() => pref("scroll:" + id, y), 180);
});
