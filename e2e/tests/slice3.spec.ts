import { expect, test } from "@playwright/test";

test("B5: View and copy a result", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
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

  const samPage = await context.newPage();
  await samPage.goto("/");
  await samPage.evaluate(() => localStorage.clear());
  await samPage.reload();
  await samPage.getByRole("button", { name: "Enter a room code" }).click();
  await samPage.getByLabel("Room code").fill(code!);
  await samPage.getByLabel("Your name").fill("Sam");
  await samPage.getByRole("button", { name: "Join room" }).click();

  await page.getByRole("button", { name: "Start draw" }).click();
  await expect(leoPage.getByRole("heading", { name: "You got" })).toBeVisible();

  const recipient = leoPage.locator(".recipient");
  await expect(recipient).not.toHaveText("Leo");
  await leoPage.getByRole("button", { name: "Copy" }).click();
  await expect(leoPage.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(leoPage.getByRole("alert")).toContainText("Save this result now");

  const copied = await leoPage.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await recipient.textContent());
});
