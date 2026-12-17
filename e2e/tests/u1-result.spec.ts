import { expect, test } from "@playwright/test";
import type { APIRequestContext, Page } from "@playwright/test";

async function startDraw(page: Page, request: APIRequestContext) {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
  const roomText = await page.getByText(/Room code:/).textContent();
  const code = roomText?.replace("Room code:", "").trim();
  expect(code).toBeTruthy();
  await request.post(`/api/rooms/${code}/join`, { data: { name: "Leo" } });
  await request.post(`/api/rooms/${code}/join`, { data: { name: "Sam" } });
  await expect(page.getByRole("button", { name: "Start draw" })).toBeEnabled();
  await page.getByRole("button", { name: "Start draw" }).click();
  await expect(page.getByText("You got")).toBeVisible();
  return code!;
}

test("U9: Result screen", async ({ page, request }) => {
  await startDraw(page, request);
  const recipient = page.locator(".recipient");
  const copyButton = page.getByRole("button", { name: "Copy" });
  const warning = page.getByText(/Save this result now/);
  await expect(recipient).toBeVisible();
  await expect(copyButton).toBeVisible();
  await expect(warning).toBeVisible();

  const copyBounds = await copyButton.boundingBox();
  const warningBounds = await warning.boundingBox();
  expect(copyBounds!.y + copyBounds!.height).toBeLessThanOrEqual(667);
  expect(warningBounds!.y + warningBounds!.height).toBeLessThanOrEqual(667);
  await page.screenshot({ path: "test-results/u1-result-375.png" });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: "test-results/u1-result-1280.png" });
});

test("U10: Result overflow and touch targets", async ({ page, request }) => {
  await startDraw(page, request);
  await page.setViewportSize({ width: 320, height: 667 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
  const copyButton = page.getByRole("button", { name: "Copy" });
  const bounds = await copyButton.boundingBox();
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
});

test("U11: Result reduced motion", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startDraw(page, request);
  await expect(page.locator(".recipient")).toHaveCSS("animation-name", "none");
});

test("U12: Result accessibility", async ({ page, request }) => {
  await startDraw(page, request);
  await expect(page.getByRole("status")).toContainText("Draw started");
  const copyButton = page.getByRole("button", { name: "Copy" });
  await copyButton.focus();
  await expect(copyButton).toBeFocused();
});
