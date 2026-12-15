import express from "express";
import Database from "better-sqlite3";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const read = (name) => readFileSync(resolve(root, "content", name), "utf8");
const lessons = JSON.parse(read("lessons.json"));
const bank = ["sample-exam", "additional-questions"].flatMap((file) =>
  JSON.parse(read(`questions/${file}.json`)),
);
const byId = new Map(bank.map((q) => [q.id, q]));
const day = 86400000;
const valid = (ok, message = "Dữ liệu không hợp lệ") => {
  if (!ok) throw Object.assign(new Error(message), { status: 400 });
};
export function grade(q, answer) {
  const values = q.type === "multiple" ? [...answer].sort() : answer;
  return JSON.stringify(q.correctAnswers) === JSON.stringify(values);
}
export function createApp(
  file = resolve(root, "database/study.sqlite"),
  now = Date.now,
) {
  mkdirSync(resolve(root, "database"), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS prefs(key TEXT PRIMARY KEY,value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(id INTEGER PRIMARY KEY,data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reviews(id TEXT PRIMARY KEY,step INTEGER,due INTEGER);
    CREATE TABLE IF NOT EXISTS questions(id TEXT PRIMARY KEY,data TEXT NOT NULL);
  `);
  const put = db.prepare("INSERT OR REPLACE INTO questions VALUES (?,?)");
  db.transaction(() => bank.forEach((q) => put.run(q.id, JSON.stringify(q))))();
  const prefs = () =>
    Object.fromEntries(
      db
        .prepare("SELECT * FROM prefs")
        .all()
        .map((r) => [r.key, JSON.parse(r.value)]),
    );
  const sessions = () =>
    db
      .prepare("SELECT data FROM sessions ORDER BY id DESC")
      .all()
      .map((r) => JSON.parse(r.data));
  const store = (s) =>
    db
      .prepare("UPDATE sessions SET data=? WHERE id=?")
      .run(JSON.stringify(s), s.id);
  const reviews = () => db.prepare("SELECT * FROM reviews ORDER BY due").all();
  function check(s, id) {
    const q = byId.get(id);
    const ok = grade(q, s.answers[id] || []);
    s.results[id] = ok;
    const old = db.prepare("SELECT step FROM reviews WHERE id=?").get(id);
    if (ok && !old) return;
    const step = ok ? Math.min(old.step + 1, 5) : 0;
    db.prepare("INSERT OR REPLACE INTO reviews VALUES (?,?,?)").run(
      id,
      step,
      step === 5 ? null : now() + [1, 3, 7, 14, 30][step] * day,
    );
  }
  function finish(s) {
    if (s.finished) return;
    for (const id of s.ids) if (!(id in s.results)) check(s, id);
    s.finished = Math.min(now(), s.deadline || Infinity);
    s.score = s.ids.reduce(
      (sum, id) => sum + (s.results[id] ? byId.get(id).points : 0),
      0,
    );
    store(s);
  }
  const expire = db.transaction(() =>
    sessions().forEach((s) => {
      if (s.deadline && s.deadline <= now()) finish(s);
    }),
  );
  function show(s) {
    return {
      ...s,
      now: now(),
      questions: s.ids.map((id) => {
        const { correctAnswers, explanation, answerPage, ...q } = byId.get(id);
        if (s.finished || id in s.results) return byId.get(id);
        if (s.mode === "exam")
          return {
            id,
            type: q.type,
            points: q.points,
            requiredAnswers: q.requiredAnswers,
            question: { en: q.question.en },
            options: q.options.map(({ id, en }) => ({ id, en })),
          };
        return q;
      }),
    };
  }
  const app = express();
  app.locals.db = db;
  app.use(express.static(resolve(root, "public")));
  for (const [url, path] of Object.entries({
    "marked.js": "marked/lib/marked.umd.js",
    "purify.js": "dompurify/dist/purify.min.js",
    "chart.js": "chart.js/dist/chart.umd.min.js",
  })) {
    app.get("/" + url, (_, res) =>
      res.sendFile(resolve(root, "node_modules", path)),
    );
  }
  for (const dir of ["syllabus", "questions"])
    app.use("/assets/" + dir, express.static(resolve(root, "assets", dir)));
  app.use("/api", express.json({ limit: "100kb" }), (req, res, next) => {
    if (
      req.method !== "GET" &&
      (!req.is("application/json") ||
        req.get("sec-fetch-site") === "cross-site")
    )
      return res.sendStatus(403);
    res.set("Cache-Control", "no-store");
    expire();
    next();
  });
  app.get("/api/state", (_, res) =>
    res.json({
      lessons,
      prefs: prefs(),
      sessions: sessions(),
      reviews: reviews(),
      bank: bank.map(
        ({ id, chapter, lesson, kLevel, points, learningObjective }) => ({
          id,
          chapter,
          lesson,
          kLevel,
          points,
          learningObjective,
        }),
      ),
    }),
  );
  app.post("/api/prefs", (req, res) => {
    const { key, value } = req.body;
    valid(
      typeof key === "string" &&
        /^[a-zA-Z0-9:.-]{1,80}$/.test(key) &&
        value !== undefined,
    );
    db.prepare("INSERT OR REPLACE INTO prefs VALUES (?,?)").run(
      key,
      JSON.stringify(value),
    );
    res.json({ ok: true });
  });
  app.get("/api/lessons/:lang", (req, res) => {
    const { lang } = req.params;
    valid(["en", "vi"].includes(lang));
    res.json(
      Object.fromEntries(
        lessons.map(({ id }) => [id, read(`${lang}/${id}.md`)]),
      ),
    );
  });
  app.get("/api/sessions/:id", (req, res) => {
    const s = sessions().find((s) => s.id === Number(req.params.id));
    valid(s);
    res.json(show(s));
  });
  app.get("/api/answer/:session/:id", (req, res) => {
    const s = sessions().find((s) => s.id === Number(req.params.session));
    const { id } = req.params;
    valid(s?.finished && s.ids.includes(id));
    res.sendFile(
      resolve(
        root,
        `assets/answers/${String(byId.get(id).answerPage).padStart(2, "0")}.png`,
      ),
    );
  });
  app.post("/api/sessions", (req, res) => {
    const { mode, minutes = 120 } = req.body;
    valid(["exam", "practice"].includes(mode));
    const exam = mode === "exam";
    valid(!exam || [120, 150].includes(minutes));
    valid(
      !sessions().some((s) => !s.finished && s.mode === mode),
      "Hãy hoàn thành lượt đang làm trước.",
    );
    const ids = exam ? bank.slice(0, 45).map((q) => q.id) : req.body.ids;
    valid(
      Array.isArray(ids) &&
        ids.length &&
        new Set(ids).size === ids.length &&
        ids.every((id) => byId.has(id)),
    );
    const started = now();
    const s = {
      mode,
      ids,
      started,
      deadline: exam ? started + minutes * 60000 : null,
      answers: {},
      flags: {},
      times: {},
      results: {},
      index: 0,
      total: ids.reduce((n, id) => n + byId.get(id).points, 0),
    };
    s.id = Number(
      db.prepare("INSERT INTO sessions(data) VALUES ('{}')").run()
        .lastInsertRowid,
    );
    store(s);
    res.json(show(s));
  });
  app.post("/api/sessions/:id", (req, res) => {
    const s = sessions().find((s) => s.id === Number(req.params.id));
    valid(s);
    if (!s.finished)
      db.transaction(() => {
        const { index, id, answer, flag, elapsed, action } = req.body;
        valid(s.ids.includes(id));
        const q = byId.get(id);
        if (Number.isInteger(index) && s.ids[index]) s.index = index;
        if (typeof flag === "boolean") s.flags[id] = flag;
        if (Number.isFinite(elapsed))
          s.times[id] =
            (s.times[id] || 0) +
            Math.max(0, Math.min(elapsed, now() - s.started));
        if (answer !== undefined && !(id in s.results)) {
          const choices = q.allowedValues || q.options.map((x) => x.id);
          valid(
            Array.isArray(answer) &&
              answer.length <= q.requiredAnswers &&
              answer.every(
                (a) =>
                  typeof a === "string" &&
                  a.length <= 1 &&
                  (a === "" || choices.includes(a)),
              ),
          );
          if (q.type === "multiple")
            valid(new Set(answer).size === answer.length);
          s.answers[id] = answer;
        }
        if (action === "check") {
          valid(
            s.mode === "practice" &&
              !(id in s.results) &&
              s.answers[id]?.filter(Boolean).length === q.requiredAnswers,
            "Hãy trả lời đủ trước khi kiểm tra.",
          );
          check(s, id);
        }
        if (action === "submit") finish(s);
        store(s);
      })();
    res.json(show(s));
  });
  app.use((err, req, res, next) => {
    if (!err.status) console.error(err);
    res
      .status(err.status || 500)
      .json({ error: err.status ? err.message : "Không thể lưu dữ liệu." });
  });
  return app;
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3030);
  createApp().listen(port, "127.0.0.1", () =>
    console.log(`http://127.0.0.1:${port}`),
  );
}
