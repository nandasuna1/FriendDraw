import { expect, test } from "@playwright/test";

test("D1: production app and API share one origin", async ({ page, request }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "FriendDraw" })).toBeVisible();

  const health = await request.get("/api/health");
  expect(health.ok()).toBe(true);
  expect(await health.json()).toEqual({ status: "ok" });

  await page.goto("/room/ABC123");
  await expect(page).toHaveURL(/\/room\/ABC123$/);

  const missingApi = await request.get("/api/missing");
  expect(missingApi.status()).toBe(404);
  expect(await missingApi.json()).toEqual({ error: "Not found" });
});
