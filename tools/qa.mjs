// OPIIUS site QA: serves opiius-site locally and checks pages, layout, links, forms, leads and insights.
// Run from opiius-site/:  node tools/qa.mjs
import { chromium } from "../../opiius-proof/node_modules/playwright/index.mjs";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8099, BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.QA_SHOTS || "";
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain", ".pdf": "application/pdf", ".mp4": "video/mp4", ".zip": "application/zip" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, BASE).pathname);
  if (p.endsWith("/")) p += "index.html";
  let file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(PORT, "127.0.0.1", r));

const fails = [], notes = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); else notes.push("PASS " + msg); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error" && !/ERR_FAILED|404 \(Not Found\)|net::/.test(m.text())) errors.push("console: " + m.text()); });

// 1. new pages load, no errors, no overflow
const pages = ["/", "/rental-businesses/", "/websites/", "/software/", "/pricing/", "/work/", "/leads.html", "/insights.html", "/demos/rental-manager/", "/samples/clinic/", "/coaching/", "/demos/"];
for (const p of pages) {
  errors.length = 0;
  await page.setViewportSize({ width: 1280, height: 900 });
  const resp = await page.goto(BASE + p, { waitUntil: "load" });
  ok(resp && resp.status() === 200, `${p} returns 200`);
  await page.waitForTimeout(250);
  const overflowD = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflowD <= 1, `${p} desktop no horizontal overflow (${overflowD}px)`);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  const overflowM = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflowM <= 1, `${p} mobile no horizontal overflow (${overflowM}px)`);
  ok(errors.length === 0, `${p} no console errors ${errors.length ? "→ " + errors.join(" | ") : ""}`);
}

// 2. internal links on the new pages resolve
const newPages = ["/", "/rental-businesses/", "/websites/", "/software/", "/pricing/", "/work/"];
const internal = new Set();
await page.setViewportSize({ width: 1280, height: 900 });
for (const p of newPages) {
  await page.goto(BASE + p, { waitUntil: "domcontentloaded" });
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")));
  hrefs.forEach(h => { if (h && h.startsWith("/") && !h.startsWith("//")) internal.add(h.split("#")[0].split("?")[0]); });
}
internal.delete("");
internal.add("/leads.html"); internal.add("/insights.html");
for (const h of internal) {
  const r = await fetch(BASE + h);
  ok(r.status === 200, `link ${h} → ${r.status}`);
}
// external live links present
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
const wa = await page.evaluate(() => [...document.querySelectorAll('a[href*="wa.me/"]')].map(a => a.href));
ok(wa.length >= 2 && wa.every(h => h.includes("wa.me/918638830682")), `WhatsApp links use 918638830682 (${wa.length} found)`);

// 3. home form: validation, success with mocked log, failure path
// 3a. validation
await page.goto(BASE + "/", { waitUntil: "load" });
await page.locator("#enquire").scrollIntoViewIfNeeded();
const next = page.locator("form.op-form button[type=submit]");
await page.selectOption("#bKind", "Café");
await next.click();
await next.click();
let err = await page.locator("form.op-form .err").textContent();
ok(/about your business/i.test(err) && await page.locator("#bMsg").isVisible(), `step 2 asks about the business: "${err}"`);
await page.fill("#bMsg", "Test message from the local QA script.");
await next.click();
ok(await page.locator("#bName").isVisible(), "step 3 shows the contact fields");
await next.click();
err = await page.locator("form.op-form .err").textContent();
ok(/name/i.test(err), `empty submit asks for name: "${err}"`);
await page.fill("#bName", "QA Test");
await page.locator("form.op-form button[type=submit]").click();
err = await page.locator("form.op-form .err").textContent();
ok(/WhatsApp number/i.test(err), `missing phone is caught: "${err}"`);
await page.fill("#bPhone", "8638830682");
// 3b. success with mock
let payload = null;
await page.route("https://script.google.com/**", async route => { const d0 = JSON.parse(route.request().postData()); if (d0 && d0.type === "project") payload = d0; await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true,"v":5,"notified":["email"]}' }); });
await page.locator("form.op-form button[type=submit]").click();
await page.locator(".done .ref b").waitFor({ state: "visible", timeout: 8000 });
let ref = await page.locator(".done .ref b").textContent();
ok(/^OP-\d{6}-[A-Z0-9]{5}$/.test(ref), `success panel shows reference ${ref}`);
ok(payload && payload.type === "project" && payload.ref === ref && payload.vehicle === "Business website" && payload.page === "home" && payload.phone === "8638830682", `form payload correct: vehicle=${payload && payload.vehicle}, page=${payload && payload.page}`);
ok(await page.locator("form.op-form").isHidden(), "form hides after success");
// 3c. failure path on a fresh page
const p2 = await ctx.newPage();
await p2.route("https://script.google.com/**", r => r.abort());
await p2.route("https://formsubmit.co/**", r => r.abort());
await p2.goto(BASE + "/rental-businesses/", { waitUntil: "load" });
await p2.fill("#bName", "QA Fail");
await p2.fill("#bPhone", "8638830682");
await p2.fill("#bMsg", "This should fail cleanly.");
await p2.locator("form.op-form button[type=submit]").click();
await p2.waitForFunction(() => document.querySelector("form.op-form .err").textContent.length > 0, null, { timeout: 8000 });
const ferr = await p2.locator("form.op-form .err").textContent();
ok(/Couldn't send/i.test(ferr), `failed send shows error, not success: "${ferr}"`);
ok(await p2.locator(".done").isHidden(), "success panel stays hidden when delivery fails");
ok(await p2.locator("form.op-form").isVisible(), "form stays visible after failed send");
await p2.close();
await page.unroute("https://script.google.com/**");

// 4. leads tracker
await page.goto(BASE + "/leads.html", { waitUntil: "load" });
await page.locator("#add").click();
await page.fill("#f_business", "QA Rentals");
await page.fill("#f_industry", "Car rental");
await page.fill("#f_location", "Guwahati");
await page.fill("#f_phone", "9864012345");
await page.fill("#f_problem", "No website");
await page.selectOption("#f_status", "Contacted");
await page.fill("#f_followup", "2020-01-01");
await page.locator("#save").click();
ok((await page.locator("#tbl").textContent()).includes("QA Rentals"), "lead saved and listed");
ok((await page.locator("#kpis").textContent()).includes("Follow-up due"), "KPI strip renders");
const kp = await page.locator("#kpis .kpi").nth(5).locator("b").textContent();
ok(kp === "1", `overdue follow-up counted: ${kp}`);
await page.fill("#q", "QA Rentals");
await page.waitForTimeout(100);
ok((await page.locator("#cnt").textContent()).includes("(1 of 1)"), "search filter works");
await page.fill("#q", "");
await page.selectOption("#fs", "Won");
await page.waitForTimeout(100);
ok((await page.locator("#cnt").textContent()).includes("(0 of 1)"), "status filter works");
await page.selectOption("#fs", "");
// edit + persistence
await page.locator("[data-edit]").first().click();
await page.selectOption("#f_status", "Demo prepared");
await page.locator("#save").click();
await page.reload({ waitUntil: "load" });
ok((await page.locator("#tbl").textContent()).includes("Demo prepared"), "edit persists after reload");
await page.evaluate(() => localStorage.removeItem("opiius:leads:v1"));

// 5. insights local events
await page.goto(BASE + "/pricing/", { waitUntil: "load" });
await page.locator('a[href="#plans"]').first().click();
await page.goto(BASE + "/insights.html", { waitUntil: "load" });
const localTxt = await page.locator("#local").textContent();
ok(/page_view/.test(localTxt) && /cta_click/.test(localTxt), "insights shows local events (page_view, cta_click)");

// 6. screenshots
if (SHOTS) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(SHOTS, "home-desktop.png") });
  await page.screenshot({ path: path.join(SHOTS, "home-full.png"), fullPage: true });
  for (const [name, u] of [["rental", "/rental-businesses/"], ["work", "/work/"], ["pricing", "/pricing/"]]) {
    await page.goto(BASE + u, { waitUntil: "load" }); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOTS, name + "-desktop.png"), fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + "/", { waitUntil: "load" }); await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(SHOTS, "home-mobile.png") });
  await page.screenshot({ path: path.join(SHOTS, "home-mobile-full.png"), fullPage: true });
  await page.goto(BASE + "/rental-businesses/", { waitUntil: "load" }); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, "rental-mobile-full.png"), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE + "/leads.html", { waitUntil: "load" });
  await page.screenshot({ path: path.join(SHOTS, "leads.png") });
}

await browser.close();
server.close();
console.log(notes.join("\n"));
console.log("\n" + (fails.length ? "FAILURES:\n" + fails.join("\n") : "ALL CHECKS PASSED") + `\n(${notes.length} passed, ${fails.length} failed)`);
process.exit(fails.length ? 1 : 0);
