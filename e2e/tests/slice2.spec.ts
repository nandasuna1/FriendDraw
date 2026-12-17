import { expect, test } from "@playwright/test";

test("B4: Start the draw", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a draw" }).click();
  await page.getByLabel("Your name").fill("Ana");
  await page.getByRole("button", { name: "Create room" }).click();
  const codeText = await page.getByText(/Room code:/).textContent();
  const code = codeText?.replace("Room code:", "").trim();

  await expect(page.getByRole("button", { name: "Start draw" })).toBeDisabled();

  for (const participantName of ["Leo", "Sam"]) {
    const joinPage = await context.newPage();
    await joinPage.goto("/");
    await joinPage.evaluate(() => localStorage.clear());
    await joinPage.reload();
    await joinPage.getByRole("button", { name: "Enter a room code" }).click();
    await joinPage.getByLabel("Room code").fill(code!);
    await joinPage.getByLabel("Your name").fill(participantName);
    await joinPage.getByRole("button", { name: "Join room" }).click();
    await expect(joinPage.getByRole("heading", { name: "Waiting room" })).toBeVisible();
  }

  await expect(page.getByRole("button", { name: "Start draw" })).toBeEnabled();
  await page.getByRole("button", { name: "Start draw" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Draw started" })).toHaveText("Draw started");

  const latePage = await context.newPage();
  await latePage.goto("/");
  await latePage.evaluate(() => localStorage.clear());
  await latePage.reload();
  await latePage.getByRole("button", { name: "Enter a room code" }).click();
  await latePage.getByLabel("Room code").fill(code!);
  await latePage.getByLabel("Your name").fill("Mia");
  await latePage.getByRole("button", { name: "Join room" }).click();
  await expect(latePage.getByRole("alert")).toHaveText("The room draw has started");
});
