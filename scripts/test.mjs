import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    baseURL: "http://localhost:4173",
    viewport: { width: 1440, height: 960 },
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cards = p.locator("article.opportunity-card");
  await p.goto("/");
  await p.waitForLoadState("networkidle");
  await p.screenshot({ path: "/tmp/hub.png" });
  assert.equal(await cards.count(), 18);
  await p.getByLabel("Search", { exact: true }).fill("Python");
  await p.locator("form button").click();
  await p.waitForURL("**/opportunities?q=Python");
  await p.locator("summary").click();
  await p.getByLabel("Country", { exact: true }).selectOption("India");
  await p.waitForURL("**/*India");
  await p.locator("summary").filter({ hasText: "India" }).waitFor();
  assert((await cards.count()) > 0);
  for (const place of await p
    .locator(".opportunity-location")
    .allTextContents())
    assert(place.includes("India"));
  await p.getByText("Clear filters").click();
  await p.waitForURL("**/opportunities");
  await p.getByText("100 results").waitFor();
  await p.getByLabel("Sort").selectOption("deadline");
  await p.waitForURL("**/opportunities?sort=deadline");
  await p
    .locator(".application-deadline")
    .first()
    .filter({ hasText: "1 Feb 2027" })
    .waitFor();
  assert.equal(
    await p.locator(".application-deadline").first().getAttribute("datetime"),
    "2027-02-01",
  );
  await p.locator(".pages a").nth(1).click();
  await p.waitForURL("**/page/2?sort=deadline");
  await p.locator(".pages [aria-current]").filter({ hasText: "2" }).waitFor();
  await cards.first().locator("a").click();
  await p.locator(".detail").waitFor();
  await p.reload();
  await p.waitForLoadState("networkidle");
  await p.locator(".detail .save").click();
  await p.getByLabel("Saved opportunities").click();
  await p.waitForURL("**/saved");
  await p.getByRole("heading", { name: "Saved opportunities" }).waitFor();
  await cards.first().waitFor();
  assert.equal(await cards.count(), 1);
  await p.reload();
  await p.locator(".save").click();
  await p.getByText(/No bookmarks/).waitFor();
  await p.getByLabel("Theme").selectOption("Dark");
  await p.reload();
  assert.equal(await p.locator("html").getAttribute("class"), "dark");
  await p.getByLabel("Theme").selectOption("Light");
  await p.setViewportSize({ width: 375, height: 812 });
  for (const route of [
    "/",
    "/jobs",
    "/internships",
    "/developers",
    "/opportunities/page/2",
    "/opportunities/frontend-developer-intern-1",
  ]) {
    await p.goto(route);
    await p.waitForLoadState("networkidle");
    if (route === "/") await p.screenshot({ path: "/tmp/mobile.png" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
