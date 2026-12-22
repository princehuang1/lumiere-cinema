import { test, expect } from "@playwright/test";

test("eight news items scroll in both directions and link to their sources", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "最新消息", exact: true });
  const track = section.locator(".news-track");
  const previous = section.getByRole("button", { name: "上一則消息" });
  const next = section.getByRole("button", { name: "下一則消息" });
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator(".news-card")).toHaveCount(8);
  await expect(section.getByRole("link", { name: /了解更多/ })).toHaveCount(8);
  await expect(previous).toBeDisabled();
  await next.click();
  await expect
    .poll(() => track.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100);
  await previous.click();
  await expect
    .poll(() => track.evaluate((el) => el.scrollLeft))
    .toBeLessThan(2);
  for (const card of await section.locator(".news-card").all()) {
    const img = card.locator("img");
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
    const more = card.getByRole("link", { name: /了解更多/ });
    await expect(more).toHaveAttribute("href", /^https:\/\//);
    await expect(more).toHaveAttribute("target", "_blank");
  }
  await expect(next).toBeDisabled();
  await section.screenshot({ path: "test-results/news-desktop.png" });
  const link = section.getByRole("link", { name: /了解更多：.*奧德賽/ });
  const expected = await link.getAttribute("href");
  const popupPromise = page.waitForEvent("popup");
  await link.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(expected, { timeout: 20000 });
  await popup.close();
  await page.setViewportSize({ width: 390, height: 844 });
  await track.evaluate((el) => el.scrollTo({ left: 0, behavior: "instant" }));
  await expect(previous).toBeDisabled();
  await next.click();
  await expect
    .poll(() => track.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await section.screenshot({ path: "test-results/news-mobile.png" });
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
    const slide = page.locator(".hero-slide:not([aria-hidden])");
    const link = slide.getByRole("link", { name: /觀看預告片/ });
    await expect(link).toHaveAttribute(
      "href",
      `https://www.youtube.com/watch?v=${expected[i]}`,
    );
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(
      slide.getByRole("button", { name: "電影介紹", exact: true }),
    ).toHaveCount(0);
  }
});
