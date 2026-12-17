import { expect, test } from "@playwright/test";

test("B1: Create a room", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();

  await expect(page.getByRole("heading", { name: "Waiting room" })).toBeVisible();
  await expect(page.getByText(/Room code:/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Show name: Ana" })).toBeVisible();
});

test("B2: Join a room", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
  const codeText = await page.getByText(/Room code:/).textContent();
  const code = codeText?.replace("Room code:", "").trim();
  expect(code).toBeTruthy();

  const joinPage = await context.newPage();
  await joinPage.goto("/");
  await joinPage.evaluate(() => localStorage.clear());
  await joinPage.reload();
  await joinPage.getByRole("button", { name: "Enter a room code" }).click();
  await joinPage.getByLabel("Room code").fill(code!);
  await joinPage.getByLabel("Your name").fill("Ana");
  await joinPage.getByRole("button", { name: "Join room" }).click();
  await expect(joinPage.getByRole("alert")).toHaveText("That name is taken");

  await joinPage.getByLabel("Your name").fill("Leo");
  await joinPage.getByRole("button", { name: "Join room" }).click();
  await expect(joinPage.getByRole("heading", { name: "Waiting room" })).toBeVisible();
});

test("B3: View the waiting room", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
  const codeText = await page.getByText(/Room code:/).textContent();
  const code = codeText?.replace("Room code:", "").trim();

  const joinPage = await context.newPage();
  await joinPage.goto("/");
  await joinPage.evaluate(() => localStorage.clear());
  await joinPage.reload();
  await joinPage.getByRole("button", { name: "Enter a room code" }).click();
  await joinPage.getByLabel("Room code").fill(code!);
  await joinPage.getByLabel("Your name").fill("Leo");
  await joinPage.getByRole("button", { name: "Join room" }).click();

  const participants = page.getByLabel("Participants");
  const balls = participants.locator(".participant-ball");
  await expect(balls).toHaveCount(2);
  await expect(balls).toContainText(["A", "L"]);
  await expect(participants.locator(".participant")).toHaveCount(2);
});
