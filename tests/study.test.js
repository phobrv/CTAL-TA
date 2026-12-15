import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createApp, grade } from "../server.js";
const load = (f) => JSON.parse(readFileSync("content/" + f + ".json"));
const main = load("questions/sample-exam"),
  appendix = load("questions/additional-questions");
test("All syllabus pages and media are available; question translations preserve choices", () => {
  const text = readFileSync("CTAL-TA-v4.0-VI.md", "utf8");
  assert.deepEqual(
    [...text.matchAll(/id="page-(\d+)"/g)].map((m) => +m[1]),
    Array.from({ length: 77 }, (_, i) => i + 1),
  );
  assert.equal(
    new Set(
      [...text.matchAll(/^TA-([1-5]\.\d\.\d) \(K[234]\)/gm)].map((m) => m[1]),
    ).size,
    36,
  );
  for (const content of [
    text,
    ...[...main, ...appendix].flatMap((q) => [q.question.en, q.question.vi]),
  ]) {
    assert.ok(!content.includes("<unk>"));
    for (const m of content.matchAll(/\((assets\/[^)]+\.png)\)/g))
      assert.ok(existsSync(m[1]), m[1]);
  }
  for (const q of [...main, ...appendix]) {
    assert.equal(
      new Set(q.options.map((o) => o.vi)).size,
      q.options.length,
      q.id,
    );
  }
});
test("Question bank agrees with both answer keys and lesson files", () => {
  const src = readFileSync(
    "ISTQB-CTAL-TA-Sample_Exam_Answers-v4.0-EN.md",
    "utf8",
  );
  const keys =
    src.split('id="page-9"')[1].split('id="page-10"')[0] +
    src.split('id="page-39"')[1].split('id="page-40"')[0];
  assert.equal(main.length, 45);
  assert.equal(appendix.length, 8);
  assert.equal(
    main.reduce((n, q) => n + q.points, 0),
    78,
  );
  for (const q of [...main, ...appendix]) {
    assert.ok(q.question.vi && q.explanation.vi && q.explanation.en);
    assert.ok(existsSync("content/vi/" + q.lesson + ".md"));
    assert.ok(grade(q, q.correctAnswers));
    assert.ok(!grade(q, []));
    if (q.options.length) {
      assert.ok(
        keys.includes(
          `| ${q.id} | ${q.correctAnswers.join(", ")} | ${q.learningObjective} | ${q.kLevel} | ${q.points} |`,
        ),
        q.id,
      );
      assert.ok(q.options.length >= 4);
      assert.ok(grade(q, q.correctAnswers.toReversed()));
      assert.ok(!grade(q, q.correctAnswers.slice(1)));
    } else assert.ok(!grade(q, q.correctAnswers.toReversed()));
  }
});
test("Server-side grading, resume, timeout, review intervals", async (t) => {
  let time = Date.now();
  const app = createApp(":memory:", () => time);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => {
    server.close();
    app.locals.db.close();
  });
  const api = async (path, body) => {
    const r = await fetch(
      `http://127.0.0.1:${server.address().port}/api/${path}`,
      body
        ? {
            method: "POST",
            body: JSON.stringify(body),
            headers: { "Content-Type": "application/json" },
          }
        : {},
    );
    return r.json();
  };
  const s = await api("sessions", { mode: "exam" });
  assert.equal(s.questions.length, 45);
  assert.ok(!JSON.stringify(s).includes("correctAnswers"));
  assert.ok((await api("sessions/1", { id: "1", action: "check" })).error);
  await api("sessions/1", { id: "1", answer: ["d"], flag: true, index: 2 });
  assert.equal((await api("sessions/1")).index, 2);
  time += 7200001;
  const result = await api("sessions/1", { id: "2", answer: ["b"] });
  assert.equal(result.score, 1);
  assert.equal(result.flags["1"], true);
  assert.equal((await api("state")).reviews.length, 44);
  time += 86400000;
  await api("sessions", { mode: "practice", ids: ["2", "A1"] });
  const checked = await api("sessions/2", {
    id: "2",
    answer: ["b"],
    action: "check",
  });
  assert.ok(checked.results["2"]);
  assert.equal(checked.questions[1].correctAnswers, undefined);
  const answer = await api("sessions/2", {
    id: "A1",
    answer: ["D", "C", "A", "B"],
    action: "submit",
  });
  assert.equal(answer.score, 2);
  assert.equal(
    (await api("state")).reviews.find((r) => r.id === "2").due,
    time + 3 * 86400000,
  );
});
