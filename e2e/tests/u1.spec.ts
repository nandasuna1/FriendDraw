import { expect, test } from "@playwright/test";

test("U2: Home screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "FriendDraw" })).toBeVisible();
  await expect(page.getByText("A simple way to draw names with friends.")).toBeVisible();

  const createButton = page.getByRole("button", { name: "Create a draw" });
  const joinButton = page.getByRole("button", { name: "Enter a room code" });
  await expect(createButton).toHaveCSS("background-color", "rgb(21, 128, 61)");
  await expect(createButton).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(joinButton).toHaveCSS("background-color", "rgb(255, 255, 255)");

  const createBounds = await createButton.boundingBox();
  const joinBounds = await joinButton.boundingBox();
  expect(createBounds).not.toBeNull();
  expect(joinBounds).not.toBeNull();
  expect(createBounds!.y).toBeGreaterThan(333);
  expect(createBounds!.height).toBeGreaterThanOrEqual(44);
  expect(createBounds!.width).toBeGreaterThanOrEqual(44);
  expect(joinBounds!.height).toBeGreaterThanOrEqual(44);
  expect(joinBounds!.width).toBeGreaterThanOrEqual(44);

  await page.keyboard.press("Tab");
  await expect(createButton).toBeFocused();
  await expect(createButton).toHaveCSS("outline-style", "solid");
  await page.screenshot({ path: "test-results/u1-home-375.png" });

  await page.setViewportSize({ width: 320, height: 667 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);

  await page.setViewportSize({ width: 1280, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(1280);
  await expect(page.locator(".app")).toHaveCSS("width", "480px");
  await page.screenshot({ path: "test-results/u1-home-1280.png" });
});
