import { test, expect } from "@playwright/test";
import { newsItems } from "../../src/news.js";

test("nine stories wrap in both directions with faded neighboring cards", async ({
  page,
}) => {
  expect(newsItems.filter((item) => item.category === "concert")).toHaveLength(
    2,
  );
  expect(newsItems.filter((item) => item.category === "series")).toHaveLength(
    3,
  );
  expect(newsItems.filter((item) => item.category === "movie")).toHaveLength(4);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const section = page.getByRole("region", { name: "最新消息", exact: true });
  const stage = section.locator(".news-stage");
  const previous = section.getByRole("button", { name: "上一則消息" }),
    next = section.getByRole("button", { name: "下一則消息" });
  await section.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-center-id", "twice");
  await expect(section.locator(".news-card.is-active")).toHaveCount(3);
  await expect(section.locator(".news-card.is-preview").first()).toHaveCSS(
    "opacity",
    "0.28",
  );
  await expect(section.locator(".news-meta,.news-bottom")).toHaveCount(0);
  await expect(
    page.getByText("遊戲與電影，精彩持續發生。", { exact: true }),
  ).toHaveCount(0);
  await previous.click();
  await expect(stage).toHaveAttribute("data-center-id", "blackpink");
  await previous.click();
  await expect(stage).toHaveAttribute("data-center-id", "odyssey");
  await next.click();
  await expect(stage).toHaveAttribute("data-center-id", "blackpink");
  const seen = new Set();
  for (let i = 0; i < newsItems.length; i++) {
    seen.add(await stage.getAttribute("data-center-id"));
    for (const img of await section.locator(".news-card.is-active img").all()) {
      await expect(img).toHaveJSProperty("complete", true);
      expect(await img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
    }
    const expectedId = newsItems[(i + 1) % newsItems.length].id;
    await next.click();
    await expect(stage).toHaveAttribute("data-center-id", expectedId);
  }
  expect(seen.size).toBe(9);
  await expect(previous).toBeEnabled();
  await expect(next).toBeEnabled();
  await section.screenshot({ path: "test-results/news-loop-desktop.png" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("mobile news keeps side previews and opens the original Odyssey article", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const section = page.getByRole("region", { name: "最新消息", exact: true }),
    stage = section.locator(".news-stage");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator(".news-card.is-active")).toHaveCount(1);
  await section.getByRole("button", { name: "上一則消息" }).click();
  await expect(stage).toHaveAttribute("data-center-id", "blackpink");
  await section.getByRole("button", { name: "上一則消息" }).click();
  await expect(stage).toHaveAttribute("data-center-id", "odyssey");
  await section.screenshot({ path: "test-results/news-loop-mobile.png" });
  const more = section.getByRole("link", { name: /了解更多：.*奧德賽/ });
  const expected = await more.getAttribute("href"),
    popupPromise = page.waitForEvent("popup");
  await more.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(expected, { timeout: 20000 });
  await popup.close();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("each featured movie has its own official YouTube trailer", async ({
  page,
}) => {
  await page.goto("/");
  const expected = ["tAzAhDNdehs", "Way9Dexny3w", "irVNGjRFZGk"];
  for (let i = 0; i < 3; i++) {
    if (i) {
      await page
        .getByRole("button", { name: `切換精選電影 ${i + 1}`, exact: true })
        .click();
      await expect(page.locator(".hero-slide.exit-next")).toHaveCount(0);
    }
    const slide = page.locator(".hero-slide:not([aria-hidden])"),
      link = slide.getByRole("link", { name: /觀看預告片/ });
    await expect(link).toHaveAttribute(
      "href",
      `https://www.youtube.com/watch?v=${expected[i]}`,
    );
    await expect(link).toHaveAttribute("target", "_blank");
  }
});
