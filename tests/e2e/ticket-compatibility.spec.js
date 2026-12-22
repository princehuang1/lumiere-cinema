import { test, expect } from "@playwright/test";

test("previously saved tickets hide personal data and keep their original seat and amount", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "lumiere-orders-v1",
      JSON.stringify([
        {
          id: "LM-LEGACY-0001",
          movieId: "reze",
          showKey: "reze|台北・光影旗艦館|2026-12-16|14:30",
          venue: "台北・光影旗艦館",
          date: "2026-12-16",
          time: "14:30",
          seats: ["C3", "C4"],
          adults: 1,
          students: 1,
          total: 650,
          name: "舊資料姓名",
          email: "old@example.com",
        },
      ]),
    ),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /我的票券/ }).click();
  const dialog = page.getByRole("dialog"),
    ticket = dialog.locator(".ticket-card");
  await expect(ticket).toContainText("C3");
  await expect(ticket).toContainText("C4");
  await expect(ticket).toContainText("NT$ 650");
  await expect(ticket).toContainText("票券 · 2 張");
  await expect(ticket).not.toContainText(
    /LM-LEGACY|舊資料姓名|old@example.com|學生票|DEMO|模擬/,
  );
  await expect(dialog.locator(".modal-intro")).toHaveCount(0);
});
