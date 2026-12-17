import { expect, test } from "@playwright/test";

test("B6: Return to a room after refreshing", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
  await expect(page.getByRole("heading", { name: "Waiting room" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Waiting room" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show name: Ana" })).toBeVisible();

  const codeText = await page.getByText(/Room code:/).textContent();
  const code = codeText?.replace("Room code:", "").trim();

  const leoPage = await context.newPage();
  await leoPage.goto("/");
  await leoPage.evaluate(() => localStorage.clear());
  await leoPage.reload();
  await leoPage.getByRole("button", { name: "Enter a room code" }).click();
  await leoPage.getByLabel("Room code").fill(code!);
  await leoPage.getByLabel("Your name").fill("Leo");
  await leoPage.getByRole("button", { name: "Join room" }).click();
  await expect(leoPage.getByRole("heading", { name: "Waiting room" })).toBeVisible();

  await leoPage.reload();
  await expect(leoPage.getByRole("heading", { name: "Waiting room" })).toBeVisible();

  const samPage = await context.newPage();
  await samPage.goto("/");
  await samPage.evaluate(() => localStorage.clear());
  await samPage.reload();
  await samPage.getByRole("button", { name: "Enter a room code" }).click();
  await samPage.getByLabel("Room code").fill(code!);
  await samPage.getByLabel("Your name").fill("Sam");
  await samPage.getByRole("button", { name: "Join room" }).click();

  await page.getByRole("button", { name: "Start draw" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Draw started" })).toHaveText("Draw started");

  await leoPage.reload();
  await expect(leoPage.getByRole("heading", { name: "You got" })).toBeVisible();
  const recipient = leoPage.locator(".recipient");
  await expect(recipient).not.toHaveText("Leo");
});
