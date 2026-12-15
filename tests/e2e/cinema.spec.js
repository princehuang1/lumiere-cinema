import { test, expect } from "@playwright/test";

test("movie discovery, checkout validation, mixed pricing, persistence and sold seats", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page
      .locator(".hero")
      .getByRole("heading", { name: "沙丘：第二部", exact: true }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "搜尋電影" }).fill("星際");
  await expect(page.locator(".movie-card")).toHaveCount(1);
  await page.getByRole("button", { name: "清除搜尋" }).click();
  await page.getByRole("tab", { name: /即將上映/ }).click();
  await expect(page.locator(".movie-card")).toHaveCount(1);
  await expect(page.locator(".movie-card h3")).toHaveText("神隱少女");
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
  await page.getByRole("button", { name: "增加學生票" }).click();
  await expect(page.locator(".summary-total strong")).toHaveText("NT$ 650");
  await page.getByRole("button", { name: "確認模擬訂票" }).click();
  await expect(page.getByRole("alert")).toHaveText("請填寫訂票人姓名。");
  await page.getByRole("textbox", { name: "訂票人姓名" }).fill("測試同學");
  await page.getByRole("textbox", { name: "電子郵件" }).fill("invalid");
  await page.getByRole("button", { name: "確認模擬訂票" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "請輸入有效的電子郵件地址。",
  );
  await page
    .getByRole("textbox", { name: "電子郵件" })
    .fill("demo@example.com");
  await page.getByRole("button", { name: "確認模擬訂票" }).click();
  await expect(
    page.getByRole("heading", { name: "你的電影時光，已經留好。" }),
  ).toBeVisible();
  await expect(page.locator(".ticket-card")).toContainText("NT$ 650");
  await page.getByRole("button", { name: "關閉視窗" }).click();
  await page.reload();
  await page.getByRole("button", { name: /我的票券/ }).click();
  await expect(page.locator(".ticket-card")).toHaveCount(1);
  await expect(page.locator(".ticket-card")).toContainText("測試同學");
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
  await expect(page.locator(".movie-card")).toHaveCount(5);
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
  await expect(page.locator(".movie-card h3")).toHaveText("神隱少女");
});
