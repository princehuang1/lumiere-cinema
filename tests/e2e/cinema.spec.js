import { test, expect } from "@playwright/test";

test("movie discovery, full-price checkout without personal data, persistence and sold seats", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page
      .locator(".hero")
      .getByRole("heading", { name: "鏈鋸人 劇場版：蕾潔篇", exact: true }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "搜尋電影" }).fill("蜘蛛人");
  await expect(page.locator(".movie-card")).toHaveCount(1);
  await page.getByRole("button", { name: "清除搜尋" }).click();
  await page.getByRole("tab", { name: /即將上映/ }).click();
  await expect(page.locator(".movie-card")).toHaveCount(3);
  await expect(page.locator(".movie-card h3")).toHaveText([
    "沙丘：第三部",
    "復仇者聯盟：毀滅日",
    "玩具總動員 5",
  ]);
  await page.getByRole("tab", { name: /現正熱映/ }).click();
  await page.locator(".hero-actions .gold").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const seats = page.locator(".seat:not(:disabled)");
  const seatOne = await seats.nth(0).getAttribute("aria-label");
  const seatTwo = await seats.nth(1).getAttribute("aria-label");
  await seats.nth(0).click();
  await seats.nth(1).click();
  await expect(page.locator(".summary-total strong")).toHaveText("NT$ 700");
  await page.getByRole("button", { name: /下一步/ }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveCount(0);
  await expect(
    page.getByRole("dialog").getByText("學生票", { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".summary-total strong")).toHaveText("NT$ 700");
  await page.getByRole("button", { name: "確認訂票", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "訂票成功", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".ticket-card")).toContainText("NT$ 700");
  await expect(page.locator(".ticket-card")).not.toContainText(/DEMO|模擬|LM-/);
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem("lumiere-orders-v1"))[0],
  );
  expect(saved.quantity).toBe(2);
  expect(saved.ticketType).toBe("adult");
  expect(saved).not.toHaveProperty("name");
  expect(saved).not.toHaveProperty("email");
  expect(saved).not.toHaveProperty("students");
  await page.getByRole("button", { name: "關閉視窗" }).click();
  await page.reload();
  await page.getByRole("button", { name: /我的票券/ }).click();
  await expect(page.locator(".ticket-card")).toHaveCount(1);
  await expect(page.locator(".ticket-card")).toContainText("全票 · 2 張");
  await expect(page.getByRole("dialog").locator(".modal-intro")).toHaveCount(0);
  await page
    .getByRole("dialog")
    .screenshot({ path: "test-results/tickets-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("dialog")
    .screenshot({ path: "test-results/tickets-mobile.png" });
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "關閉視窗" }).click();
  await page.locator(".hero-actions .gold").click();
  await expect(
    page.getByRole("button", {
      name: seatOne.replace(" 座位", " 已售出"),
      exact: true,
    }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", {
      name: seatTwo.replace(" 座位", " 已售出"),
      exact: true,
    }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "17:40", exact: true }).click();
  await expect(page.locator(".selected-seats")).toHaveText("尚未選擇");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("desktop and mobile layouts load assets without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".movie-card")).toHaveCount(10);
  for (const img of await page.locator(".movie-card img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator(".hero-actions .gold").click();
    expect(
      await page
        .locator(".seat-map")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.getByRole("button", { name: "關閉視窗" }).click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "切換選單" }).click();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "即將上映" })
    .click();
  await expect(page.locator(".movie-card h3")).toHaveText([
    "沙丘：第三部",
    "復仇者聯盟：毀滅日",
    "玩具總動員 5",
  ]);
});
