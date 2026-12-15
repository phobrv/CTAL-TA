let pool = [],
  saving = Promise.resolve(),
  offset = 0;
const select = (label, id, list) =>
  `<label>${label}<select id="${id}" onchange="filterPool()"><option value="">Tất cả</option>${list.map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></label>`;
function practice() {
  const current = running("practice");
  main.innerHTML = `<h1>Luyện tập</h1><section class="panel">
  ${current ? `<div class="tip">${resume(current)} · Hoàn thành lượt này trước khi bắt đầu lượt khác.</div>` : ""}
  <h2>Chọn câu hỏi</h2>
  <div class="filters">
  ${select("Nguồn", "source", [
    ["main", "45 câu đề mẫu"],
    ["extra", "8 câu bổ sung"],
  ])}
  ${select(
    "Chương",
    "chapter",
    [1, 2, 3, 4, 5].map((n) => [n, n + ". " + lesson(String(n)).title]),
  )}
  ${select(
    "Bài học",
    "lesson",
    study()
      .filter((l) => l.id.includes("."))
      .map((l) => [l.id, l.id + " " + l.title]),
  )}
  ${select(
    "Mục tiêu",
    "lo",
    [...new Set(bank.map((q) => q.learningObjective))].map((l) => [l, l]),
  )}
  ${select(
    "Cấp độ",
    "level",
    ["K2", "K3", "K4"].map((k) => [k, k]),
  )}
  ${select(
    "Điểm",
    "points",
    [1, 2, 3].map((n) => [n, n + " điểm"]),
  )}
  ${select("Tiến độ", "status", [
    ["new", "Chưa làm"],
    ["wrong", "Từng sai"],
    ["due", "Đến hạn"],
    ["book", "Đã lưu"],
  ])}
  <label>Số câu tối đa<input id="limit" type="number" min="1" max="53" value="53" oninput="filterPool()"></label>
  </div><label><input id="shuffle" type="checkbox"> Trộn câu hỏi</label>
  <hr><div class="row between"><b id="count"></b>${current ? "" : btn("Bắt đầu luyện tập →", "beginPractice()", "primary")}</div></section>
  <p class="muted mt">Có thể chuyển ngôn ngữ và xem giải thích sau từng câu. Bản Việt là bản dịch máy tham khảo.</p>`;
  if (lesson(arg)) $(arg.includes(".") ? "#lesson" : "#chapter").value = arg;
  filterPool();
}
function filterPool() {
  const get = (id) => $("#" + id).value,
    all = attempts();
  pool = bank
    .filter((q) => {
      const fields = {
        chapter: q.chapter,
        lesson: q.lesson,
        lo: q.learningObjective,
        level: q.kLevel,
        points: q.points,
        source: q.id.startsWith("A") ? "extra" : "main",
      };
      return (
        Object.entries(fields).every(
          ([k, v]) => !get(k) || get(k) === String(v),
        ) &&
        {
          "": true,
          new: !all.some((a) => a.id === q.id && a.answered),
          wrong: all.some((a) => a.id === q.id && !a.ok),
          due: due.some((r) => r.id === q.id),
          book: p["q:" + q.id],
        }[get("status")]
      );
    })
    .map((q) => q.id);
  $("#count").textContent =
    `${pool.length} câu phù hợp · Chọn ${Math.min(pool.length, Math.max(0, Math.trunc(+get("limit"))))} câu`;
}
function beginPractice() {
  if (!$("#limit").checkValidity() || !pool.length || !+$("#limit").value)
    return toast("Hãy chọn lại bộ lọc hoặc số câu.");
  const ids = [...pool];
  if ($("#shuffle").checked)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  start("practice", ids.slice(0, +$("#limit").value));
}
async function start(mode, ids, minutes) {
  const s = await api("sessions", { mode, ids, minutes });
  location.hash = "run/" + s.id;
}
function exam() {
  const s = running("exam");
  main.innerHTML = `<section class="hero"><div class="eyebrow">Đề mẫu · v4.0 · English</div><h1>Thi thử CTAL-TA</h1><p>45 câu hỏi · 78 điểm · Đạt từ 51 điểm</p>${s ? resume(s) : btn("Bắt đầu thi →", `start('exam',null,+$('#minutes').value)`, "gold")}</section>
  <section class="panel mt"><h2>Quy định làm bài</h2>
  <p>Mỗi câu có thể có một hoặc nhiều đáp án. Chọn đúng toàn bộ mới nhận điểm. Không trừ điểm khi trả lời sai.</p>
  <p>Đáp án được tự động lưu. Đồng hồ tiếp tục chạy khi bạn đóng trang. Hết giờ, hệ thống chốt các câu đã lưu.</p>
  ${s ? "" : `<label>Thời lượng <select id="minutes"><option value="120">120 phút · Tiêu chuẩn</option><option value="150">150 phút · Thêm 25%</option></select></label>`}
  <p class="mt"><a href="https://istqb.org/certifications/certified-tester-advanced-level-test-analyst/">Thông tin kỳ thi ISTQB ↗</a></p></section>`;
}
function review() {
  const pending = state.reviews.filter((r) => r.due);
  const notes = lessons.filter((l) => p["book:" + l.id] || p["note:" + l.id]);
  const saved = bank.filter((q) => p["q:" + q.id] || p["qn:" + q.id]);
  const current = running("practice");
  main.innerHTML = `<h1>Ôn lại</h1><div class="grid">
  <section class="panel"><h2>${due.length} câu đến hạn</h2>
  <p class="muted">Ôn sau 1, 3, 7, 14 và 30 ngày. Trả lời sai sẽ quay lại mốc 1 ngày.</p>
  ${current ? resume(current) : due.length ? btn("Ôn ngay", `start('practice',due.map(r=>r.id))`, "primary") : link("Chọn bài luyện tập", "practice")}
  ${pending.map((r) => `<div class="line row between"><b>Câu ${r.id} · Lần ${r.step + 1}</b><span>${date(r.due)}</span>${current ? "" : btn("Làm lại", `start('practice',['${r.id}'])`)}</div>`).join("")}
  </section><section class="panel"><h2>Đã lưu và ghi chú</h2>
  ${notes.map((l) => `<div class="line">${link(l.id + " " + l.title, "read/" + l.id, "")}<p>${esc(p["note:" + l.id])}</p></div>`).join("")}
  ${saved.map((q) => `<div class="line">Câu ${q.id} ${current ? "" : btn("Luyện lại", `start('practice',['${q.id}'])`)}<p>${esc(p["qn:" + q.id])}</p></div>`).join("")}
  ${notes.length + saved.length ? "" : "Chọn ☆ ở bài học hoặc câu hỏi để lưu tại đây."}</section></div>`;
}
function stats() {
  const all = attempts(),
    exams = finished.filter((s) => s.mode === "exam").reverse();
  function group(key, name) {
    const rows = [...new Set(all.map((a) => a[key]))]
      .map((k) => {
        const list = all.filter((a) => a[key] === k),
          n = list.filter((a) => a.ok).length;
        return { k, list, n, v: pct(n, list.length) };
      })
      .sort((a, b) => a.v - b.v);
    return `<section class="panel"><h2>${name}</h2>${rows.map(({ k, list, n, v }) => `<div class="line"><div class="row between">${link((key === "chapter" ? "Chương " : "") + k, "read/" + (key === "chapter" ? k : list[0].lesson), "")}<small>${n}/${list.length} đúng · ${v}%</small></div>${bar(v)}</div>`).join("")}</section>`;
  }
  main.innerHTML = `<h1>Thống kê</h1>${
    !all.length
      ? '<div class="panel">Hoàn thành một lượt luyện tập hoặc thi thử để xem kết quả.</div>'
      : `
  <div class="metrics">${metric("Tỉ lệ đúng", pct(all.filter((a) => a.ok).length, all.length) + "%", all.length + " lượt câu hỏi")}${metric("Trung bình mỗi câu", Math.round(average(all.map((a) => a.time)) / 1000) + " giây", "Thời gian làm bài")}${metric("Thi thử", exams.length, "Lượt hoàn thành")}${metric("Đạt", exams.filter((s) => s.score >= 51).length, "Từ 51 điểm")}</div>
  <div class="grid"><div class="stack">
  ${exams.length ? '<section class="panel"><h2>Điểm thi thử</h2><div class="chart"><canvas></canvas></div></section>' : ""}
  ${group("chapter", "Theo chương")}${group("kLevel", "Theo cấp độ")}
  <section class="panel"><h2>Lịch sử</h2>${finished.map((s) => `<div class="line row between"><span>${date(s.finished)} · ${nav[s.mode]} #${s.id}</span>${link(`${s.score}/${s.total} →`, "run/" + s.id)}</div>`).join("")}</section>
  </div><div><p>Ưu tiên ôn các mục có tỉ lệ đúng thấp nhất.</p>${group("learningObjective", "Mục tiêu cần ôn")}</div></div>`
  }`;
  if (exams.length)
    chart = new Chart($("canvas"), {
      type: "line",
      data: {
        labels: exams.map((s) => "#" + s.id),
        datasets: [
          {
            label: "Điểm",
            data: exams.map((s) => s.score),
            borderColor: "#339e85",
          },
          {
            label: "Mức đạt",
            data: exams.map(() => 51),
            borderColor: "#de9653",
            borderDash: [6, 5],
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        scales: { y: { min: 0, max: 78 } },
      },
    });
}
async function run() {
  await saving;
  session = await api("sessions/" + arg);
  idx = session.finished ? 0 : session.index;
  lang = session.mode === "exam" ? "en" : p.quizLang || "vi";
  offset = session.now - Date.now();
  seen = Date.now();
  draw();
  if (session.deadline && !session.finished) {
    timer = setInterval(tick, 500);
    tick();
  }
}
function tick() {
  if (!session || session.finished) return clearInterval(timer);
  const left = session.deadline - Date.now() - offset;
  $("#time").textContent = clock(Math.max(0, left));
  if (left <= 0) {
    clearInterval(timer);
    update({ action: "submit" });
  }
}
const complete = (q) =>
  session.answers[q.id]?.filter(Boolean).length === q.requiredAnswers;
function update(change) {
  const s = session,
    q = s.questions[idx];
  if (s.finished) return;
  const payload = { id: q.id, elapsed: Date.now() - seen, ...change };
  seen = Date.now();
  if (change.answer) s.answers[q.id] = change.answer;
  if ("flag" in change) s.flags[q.id] = change.flag;
  if (!change.action) navigatorGrid();
  saving = saving
    .then(async () => {
      if (s.finished) return;
      const data = await api("sessions/" + s.id, payload);
      if (session !== s) return;
      if (data.finished || change.action) {
        Object.assign(s, data);
        draw();
        if (data.finished) {
          clearInterval(timer);
          scrollTo(0, 0);
        }
      }
    })
    .catch((err) => {
      toast("Chưa lưu: " + err.message);
      if (session === s) draw();
    });
  return saving;
}
function go(n) {
  if (!session.finished) update({ index: n });
  idx = n;
  draw();
  scrollTo(0, 0);
}
function answer() {
  const q = session.questions[idx];
  const values = [
    ...document.querySelectorAll("#options input:checked,#options select"),
  ].map((e) => e.value);
  if (values.length > q.requiredAnswers) {
    toast("Chỉ chọn " + q.requiredAnswers + " phương án");
    draw();
    return;
  }
  update({ answer: values });
  document
    .querySelectorAll(".option")
    .forEach((l) =>
      l.classList.toggle("selected", l.querySelector("input").checked),
    );
}
function submitQuiz() {
  const n = session.questions.filter((q) => !complete(q)).length;
  if (
    confirm(
      `${n ? "Còn " + n + " câu chưa hoàn tất. Câu bỏ trống tính sai. " : ""}Nộp bài ngay?`,
    )
  )
    update({ action: "submit" });
}
function navigatorGrid() {
  const s = session;
  $("#grid").innerHTML =
    `<div class="row between"><strong>${s.questions.filter(complete).length}/${s.ids.length} đã làm</strong><span>⚑ ${Object.values(s.flags).filter(Boolean).length}</span></div>
  <div class="numbers mt">${s.ids.map((id, i) => btn((s.flags[id] ? "⚑" : "") + id, `go(${i})`, (idx === i ? "here " : "") + (id in s.results ? (s.results[id] ? "on" : "bad warm") : s.flags[id] ? "flagged" : complete(s.questions[i]) ? "on" : ""))).join("")}</div>
  <div class="mt">${s.finished ? link("Thống kê", "stats") : btn("Nộp bài", "submitQuiz()", "primary")}</div>`;
}
function draw() {
  const s = session,
    q = s.questions[idx],
    id = q.id,
    checked = id in s.results,
    exam = s.mode === "exam" && !s.finished;
  const values = s.answers[id] || [];
  const options = q.options.length
    ? q.options
        .map(
          (
            o,
          ) => `<label class="option ${values.includes(o.id) ? "selected" : ""}">
  <input type="${q.type === "multiple" ? "checkbox" : "radio"}" name="choice" value="${o.id}" ${checked ? "disabled" : ""} ${values.includes(o.id) ? "checked" : ""} onchange="answer()"><b>${o.id.toUpperCase()}.</b><div>${md(o[lang])}</div></label>`,
        )
        .join("")
    : Array.from(
        { length: q.requiredAnswers },
        (_, i) =>
          `<label>${q.type === "order" ? "Bước " : id === "A5" ? "Từ khóa " : ""}${q.slots[i]} <select ${checked ? "disabled" : ""} onchange="answer()"><option value="">—</option>${q.allowedValues.map((v) => `<option ${values[i] === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>`,
      ).join(" ");
  main.innerHTML = `${s.finished ? `<div class="panel row between"><h2>Kết quả: ${s.score}/${s.total} điểm · ${Object.values(s.results).filter(Boolean).length}/${s.ids.length} câu đúng</h2><b>${s.mode === "exam" ? (s.score >= 51 ? "Đạt" : "Chưa đạt") + " · " : ""}${pct(s.score, s.total)}%</b>${link("Luyện tiếp", "practice")}</div>` : ""}
  <div class="grid exam mt"><section class="panel">
  <div class="row between"><h2>Câu ${id} <small>· ${q.points} điểm</small></h2><div class="toolbar">
  ${!exam ? btn(lang === "en" ? "Tiếng Việt" : "English", `lang=lang==='vi'?'en':'vi';pref('quizLang',lang);draw()`) + bookmark("q:" + id) : ""}
  ${s.finished ? "" : btn(s.flags[id] ? "⚑ Bỏ cờ" : "⚐ Đặt cờ", `update({flag:!session.flags['${id}']});draw()`, s.flags[id] ? "warm" : "")}
  </div></div>
  ${exam ? "" : `<small>${q.learningObjective} · ${q.kLevel} ${lang === "vi" ? "· Dịch máy tham khảo" : ""}</small>`}
  <div class="prose mt">${md(q.question[lang])}</div>
  ${exam ? "" : `<details><summary>Đề gốc · trang ${q.questionPage}</summary><img width="100%" loading="lazy" src="/assets/questions/${String(q.questionPage).padStart(2, "0")}.png"></details>`}
  ${q.options.length ? `<b>${lang === "vi" ? `Chọn ${q.requiredAnswers} đáp án` : `Select ${q.requiredAnswers} option(s)`}</b>` : ""}
  <div id="options" class="${q.options.length ? "" : "filters"}">${options}</div>
  <div class="row between mt">${idx ? btn("← Trước", `go(${idx - 1})`) : "<span></span>"}
  ${!exam && !checked ? btn("Kiểm tra", `update({action:'check'})`, "primary") : ""}
  ${idx < s.ids.length - 1 ? btn("Tiếp →", `go(${idx + 1})`) : s.finished ? link("Kết thúc", "stats") : btn("Nộp bài", "submitQuiz()")}</div>
  ${
    checked
      ? `<div class="tip"><b class="${s.results[id] ? "good" : "bad"}">${s.results[id] ? "Chính xác" : "Chưa đúng"} · Đáp án: ${q.correctAnswers.join(" · ").toUpperCase()}</b></div>
  <div class="prose">${md(q.explanation[lang])}</div>
  ${link("Đọc bài " + q.lesson, "read/" + q.lesson)}
  ${s.finished ? `<details><summary>Đáp án gốc · trang ${q.answerPage}</summary><img loading="lazy" width="100%" src="/api/answer/${s.id}/${id}"></details>` : ""}`
      : ""
  }
  ${exam ? "" : note("qn:" + id)}</section>
  <aside class="panel sticky">${exam ? `<div class="timer" id="time">${clock(Math.max(0, s.deadline - Date.now() - offset))}</div><hr>` : ""}<div id="grid"></div></aside></div>`;
  navigatorGrid();
}
window.addEventListener("pagehide", () => {
  if (reading)
    navigator.sendBeacon(
      "/api/prefs",
      new Blob([JSON.stringify({ key: "scroll:" + reading, value: scrollY })], {
        type: "application/json",
      }),
    );
});
render();
