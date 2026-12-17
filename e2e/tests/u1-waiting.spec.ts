import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function createRoom(page: Page, name = "Ana") {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("button", { name: "Create room" }).click();
  await expect(page.getByRole("heading", { name: "Waiting room" })).toBeVisible();
  const roomText = await page.getByText(/Room code:/).textContent();
  const code = roomText?.replace("Room code:", "").trim();
  expect(code).toBeTruthy();
  return code!;
}

test("U4: Waiting room balls", async ({ page }) => {
  await createRoom(page);

  await expect(page.getByText(/Room code:/)).toBeVisible();
  await expect(page.getByText("1 people")).toBeVisible();
  await expect(page.getByLabel("Participants").locator(".participant")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Show name: Ana" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show name: Ana" }).locator(".participant-ball"))
    .toHaveCSS("background-color", "rgb(250, 204, 21)");
  await expect(page.getByLabel("Participants")).toHaveCSS("overflow", "hidden");
  await page.screenshot({ path: "test-results/u1-waiting-375.png" });
});

test("U5: Joining and leaving motion", async ({ page, request }) => {
  const code = await createRoom(page);
  const ana = page.getByRole("button", { name: "Show name: Ana" });
  await expect(ana).toHaveCSS("animation-name", "drift");
  const driftBefore = await ana.evaluate((element) => ({
    duration: getComputedStyle(element).animationDuration,
    delay: getComputedStyle(element).animationDelay
  }));

  await request.post(`/api/rooms/${code}/join`, { data: { name: "Leo" } });
  await expect(page.getByRole("button", { name: "Show name: Leo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show name: Leo" }).locator(".participant-ball"))
    .toHaveCSS("animation-name", "grow-in");
  await expect(ana).toHaveCount(1);
  await expect(ana).toHaveCSS("animation-name", "drift");
  const driftAfter = await ana.evaluate((element) => ({
    duration: getComputedStyle(element).animationDuration,
    delay: getComputedStyle(element).animationDelay
  }));
  expect(driftAfter).toEqual(driftBefore);
});

test("U6: Ball sizes by participant count", async ({ page, request }) => {
  const code = await createRoom(page);
  for (let index = 1; index < 11; index += 1) {
    await request.post(`/api/rooms/${code}/join`, { data: { name: `Guest ${index}` } });
  }
  await expect(page.getByLabel("Participants").locator(".participant")).toHaveCount(11);
  await expect(page.getByLabel("Participants")).toHaveCSS(
    "--participant-size",
    "3.25rem"
  );

  for (let index = 11; index < 26; index += 1) {
    await request.post(`/api/rooms/${code}/join`, { data: { name: `Guest ${index}` } });
  }
  await expect(page.getByLabel("Participants").locator(".participant")).toHaveCount(26);
  await expect(page.getByLabel("Participants")).toHaveClass(/participants-small/);
  await expect(page.getByLabel("Participants")).toHaveCSS(
    "--participant-size",
    "2.5rem"
  );
});

test("U7: Full names for balls", async ({ page, request }) => {
  const code = await createRoom(page);
  await request.post(`/api/rooms/${code}/join`, { data: { name: "Leo Martins" } });

  const leo = page.getByRole("button", { name: "Show name: Leo Martins" });
  await expect(leo).toBeVisible();
  await leo.click({ force: true });
  await expect(leo.locator(".participant-name")).toHaveCSS("opacity", "1");
  await expect(page.getByRole("list", { name: "All participant names" })).toContainText("Ana");
  await expect(page.getByRole("list", { name: "All participant names" })).toContainText("Leo Martins");
});

test("U8: Creator start control", async ({ page, request }) => {
  const code = await createRoom(page);
  const startButton = page.getByRole("button", { name: "Start draw" });
  await expect(startButton).toBeDisabled();
  await expect(page.getByText("Add 2 more people to start.")).toBeVisible();

  await request.post(`/api/rooms/${code}/join`, { data: { name: "Leo" } });
  await request.post(`/api/rooms/${code}/join`, { data: { name: "Sam" } });
  await expect(page.getByRole("button", { name: "Show name: Sam" })).toBeVisible();
  await expect(startButton).toBeEnabled();
  await expect(page.locator(".start-draw-controls")).toHaveCSS("position", "fixed");

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(startButton).toHaveCSS("position", "static");
  await page.screenshot({ path: "test-results/u1-waiting-1280.png" });

  await page.setViewportSize({ width: 320, height: 667 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
});

test("U11: Reduced motion", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const code = await createRoom(page);
  await request.post(`/api/rooms/${code}/join`, { data: { name: "Leo" } });

  await expect(page.getByRole("button", { name: "Show name: Ana" })).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("button", { name: "Show name: Leo" }).locator(".participant-ball"))
    .toHaveCSS("animation-name", "none");
});
