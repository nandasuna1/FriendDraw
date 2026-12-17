import { expect, test } from "@playwright/test";

test("U3: Forms", async ({ page, context, request }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Create a draw" })).toBeFocused();
  await page.keyboard.press("Enter");

  const createName = page.getByLabel("Your name");
  await page.keyboard.press("Tab");
  await expect(createName).toBeFocused();
  await expect(createName).toHaveCSS("font-size", "16px");
  await expect(createName).toHaveCSS("outline-style", "solid");
  const createInputBounds = await createName.boundingBox();
  expect(createInputBounds?.height).toBeGreaterThanOrEqual(44);

  await page.getByRole("button", { name: "Create room" }).click();
  const nameError = page.getByRole("alert");
  await expect(nameError).toHaveText("Enter a name");
  await expect(createName).toHaveAttribute("aria-invalid", "true");
  await expect(createName).toHaveAttribute("aria-describedby", "create-name-error");
  const nameBounds = await createName.boundingBox();
  const nameErrorBounds = await nameError.boundingBox();
  expect(nameBounds).not.toBeNull();
  expect(nameErrorBounds!.y).toBeGreaterThanOrEqual(nameBounds!.y + nameBounds!.height);
  await page.screenshot({ path: "test-results/u1-create-375.png" });
  await page.setViewportSize({ width: 320, height: 667 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1280, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(1280);
  await expect(page.locator("form")).toHaveCSS("width", "320px");
  await page.screenshot({ path: "test-results/u1-create-1280.png" });

  const room = await request.post("/api/rooms", { data: { name: "U3 Host" } });
  const roomCode = (await room.json()).code as string;
  const joinPage = await context.newPage();
  await joinPage.setViewportSize({ width: 375, height: 667 });
  await joinPage.goto("/");
  await joinPage.getByRole("button", { name: "Enter a room code" }).click();
  const roomCodeInput = joinPage.getByLabel("Room code");
  const joinName = joinPage.getByLabel("Your name");
  await expect(roomCodeInput).toHaveCSS("font-size", "16px");
  await expect(joinName).toHaveCSS("font-size", "16px");
  expect((await roomCodeInput.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await roomCodeInput.fill(roomCode);
  await joinName.fill("U3 Host");
  await joinPage.getByRole("button", { name: "Join room" }).click();

  const duplicateError = joinPage.getByRole("alert");
  await expect(duplicateError).toHaveText("That name is taken");
  await expect(joinName).toHaveAttribute("aria-describedby", "join-name-error");
  const duplicateBounds = await duplicateError.boundingBox();
  const joinNameBounds = await joinName.boundingBox();
  expect(duplicateBounds!.y).toBeGreaterThanOrEqual(joinNameBounds!.y + joinNameBounds!.height);
  await joinPage.screenshot({ path: "test-results/u1-join-375.png" });

  await roomCodeInput.fill("MISSING");
  await joinName.fill("U3 Guest");
  await joinPage.getByRole("button", { name: "Join room" }).click();
  await expect(joinPage.getByRole("alert")).toHaveText("Room not found");
  await expect(roomCodeInput).toHaveAttribute("aria-describedby", "room-code-error");

  const fullRoom = await request.post("/api/rooms", { data: { name: "U3 Full" } });
  const fullCode = (await fullRoom.json()).code as string;
  for (let index = 1; index < 50; index += 1) {
    const joined = await request.post(`/api/rooms/${fullCode}/join`, {
      data: { name: `Guest ${index}` }
    });
    expect(joined.ok()).toBe(true);
  }
  await roomCodeInput.fill(fullCode);
  await joinName.fill("Late Guest");
  await joinPage.getByRole("button", { name: "Join room" }).click();
  await expect(joinPage.getByRole("alert")).toHaveText("This room is full");
  await expect(roomCodeInput).toHaveAttribute("aria-describedby", "room-code-error");

  await joinPage.setViewportSize({ width: 320, height: 667 });
  expect(await joinPage.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
  await joinPage.setViewportSize({ width: 1280, height: 800 });
  expect(await joinPage.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(1280);
  await expect(joinPage.locator("form")).toHaveCSS("width", "320px");
  await joinPage.screenshot({ path: "test-results/u1-join-1280.png" });
});
