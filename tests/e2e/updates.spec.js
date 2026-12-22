import { test, expect } from "@playwright/test";

test("directional hero transitions, requested cleanup and upcoming feature", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("navigation").getByRole("button")).toHaveText([
    "探索電影",
    "即將上映",
  ]);
  for (const text of [
    "THE SPOTLIGHT",
    "本週精選",
    "LUMIÈRE 精選",
    "經典重映",
    "好故事，值得在大銀幕相遇。",
    "THE MOVIE COLLECTION",
    "留一點時間，給一個好故事。",
    "關於本專題",
  ]) {
    await expect(page.getByText(text, { exact: true })).toHaveCount(0);
  }
  await expect(page.locator(".location-button")).toHaveCount(0);
  const hero = page.locator(".hero-slide:not([aria-hidden])");
  await page.getByRole("button", { name: "下一部精選", exact: true }).click();
  await expect(page.locator(".hero-slide.enter-next")).toHaveCSS(
    "animation-name",
    "hero-enter-next",
  );
  await expect(
    hero.getByRole("heading", { name: "沙丘：第二部", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".hero-slide.exit-next")).toHaveCount(0);
  await page.getByRole("button", { name: "上一部精選", exact: true }).click();
  await expect(page.locator(".hero-slide.enter-previous")).toHaveCSS(
    "animation-name",
    "hero-enter-previous",
  );
  await expect(
    hero.getByRole("heading", { name: "鏈鋸人 劇場版：蕾潔篇", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".hero-slide.exit-previous")).toHaveCount(0);
  await page.getByRole("button", { name: "上一部精選", exact: true }).click();
  await expect(page.locator(".hero-slide.exit-previous")).toHaveCount(0);
  await expect(
    hero.getByRole("heading", { name: "復仇者聯盟：毀滅日", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/doomsday-desktop.png" });
  await hero.getByRole("button", { name: "即將上映", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("場次尚未開放");
  await expect(
    page.getByRole("dialog").getByRole("button", { name: "選擇場次與座位" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "關閉視窗" }).click();
  await page
    .getByRole("button", { name: "切換精選電影 1", exact: true })
    .click();
  await expect(page.locator(".hero-slide.exit-previous")).toHaveCount(0);
  await expect(page.locator(".hero-slide.exit-next")).toHaveCount(0);
  await page.locator(".hero-actions .gold").click();
  await expect(
    page.getByRole("dialog", { name: "訂票", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("展示專用 · 無實際付款", { exact: true }),
  ).toHaveCount(0);
});

test("all three upcoming movie posters load", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: /即將上映/ }).click();
  await expect(page.locator(".movie-card")).toHaveCount(3);
  for (const image of await page.locator(".movie-card img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
  }
});
