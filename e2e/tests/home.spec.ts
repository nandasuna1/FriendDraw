import { expect, test } from "@playwright/test";

test("S0: home loads", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "FriendDraw" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create a draw" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Enter a room code" })).toBeVisible();
  await expect(page.getByText("Health: ok")).toBeVisible();
});
