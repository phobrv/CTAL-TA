import { chromium } from "playwright-core";
import { createApp } from "../server.js";
import assert from "node:assert/strict";
const app = createApp(":memory:");
const server = app.listen(0, "127.0.0.1");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.setDefaultTimeout(4000);
  page.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  page.on("dialog", (d) => d.accept());
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  const base = "http://127.0.0.1:" + server.address().port;
  const go = async (route, selector) => {
    await page.goto(base + "/#" + route);
    await page.waitForSelector(selector);
  };
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  await go("home", "#schedule");
  await page.waitForSelector("#schedule .task");
  await go("read/3.1", "article");
  await click("Đánh dấu đã học");
  await page.waitForSelector(".toolbar .primary", { state: "hidden" });
  await click("Luyện bài này");
  await click("Bắt đầu luyện tập →");
  await page.locator("#options input").first().click();
  await click("Kiểm tra");
  await page.waitForSelector(".tip");
  await click("Nộp bài");
  await page.waitForSelector("text=Kết quả:");
  await go("stats", ".metrics");
  await go("exam", "#minutes");
  await click("Bắt đầu thi →");
  await page.locator("#options input").last().click();
  await click("Tiếp →");
  await page.evaluate(() => saving);
  await page.reload();
  await page.waitForSelector(".numbers .here");
  assert.equal(await page.locator(".numbers .here").innerText(), "2");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.locator(".numbers button").nth(21).click();
  await page.waitForSelector(".prose table");
  assert.equal(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    true,
  );
  await click("Nộp bài");
  await page.waitForSelector("text=Kết quả: 1/78");
  await go("review", "main .grid");
  await go("stats", "canvas");
  await go("practice", "#source");
  await page.selectOption("#source", "extra");
  await click("Bắt đầu luyện tập →");
  await page.waitForSelector("#options select");
  for (const [id, key] of [
    ["A1", "DCAB"],
    ["A5", "ABCDBC"],
    ["A6", "264153"],
  ]) {
    await page
      .locator(".numbers button")
      .getByText(id, { exact: true })
      .click();
    for (const [index, char] of [...key].entries()) {
      await page.locator("#options select").nth(index).selectOption(char);
    }
    await click("Kiểm tra");
    await page.waitForSelector(".tip .good");
  }
  await click("Nộp bài");
  await page.waitForSelector("text=Kết quả: 5/12");
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
  server.close();
  app.locals.db.close();
}
