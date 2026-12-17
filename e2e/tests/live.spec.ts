import { expect, test } from "@playwright/test";

test("D4: live waiting room updates across browsers", async ({ browser }) => {
  const creatorContext = await browser.newContext();
  const joinerContext = await browser.newContext();
  const creator = await creatorContext.newPage();
  const joiner = await joinerContext.newPage();

  await creator.goto("/");
  await creator.getByRole("button", { name: "Create a draw" }).click();
  await creator.getByLabel("Your name").fill("Ana");
  await creator.getByRole("button", { name: "Create room" }).click();
  const codeText = await creator.getByText(/Room code:/).textContent();
  const code = codeText?.replace("Room code:", "").trim();
  expect(code).toBeTruthy();

  await joiner.goto("/");
  await joiner.getByRole("button", { name: "Enter a room code" }).click();
  await joiner.getByLabel("Room code").fill(code!);
  await joiner.getByLabel("Your name").fill("Leo");
  await joiner.getByRole("button", { name: "Join room" }).click();

  await expect(creator.getByLabel("Participants").getByRole("button", { name: "Show name: Leo" }), {
    timeout: 2000
  }).toBeVisible();

  await creator.waitForTimeout(3000);
  await expect(creator.getByRole("heading", { name: "Waiting room" })).toBeVisible();

  const samContext = await browser.newContext();
  const sam = await samContext.newPage();
  await sam.goto("/");
  await sam.getByRole("button", { name: "Enter a room code" }).click();
  await sam.getByLabel("Room code").fill(code!);
  await sam.getByLabel("Your name").fill("Sam");
  await sam.getByRole("button", { name: "Join room" }).click();
  await expect(creator.getByRole("button", { name: "Start draw" }), {
    timeout: 2000
  }).toBeEnabled();

  await creator.getByRole("button", { name: "Start draw" }).click();
  await expect(joiner.getByRole("status").filter({ hasText: "Draw started" }), {
    timeout: 2000
  }).toHaveText("Draw started");

  await creatorContext.close();
  await joinerContext.close();
  await samContext.close();
});
