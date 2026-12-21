import { expect, test } from "@playwright/test";
import { GOLDEN_MNEMONIC, openApp } from "../helpers/playwright-app.js";

test.describe("UX: clear secrets and copy buttons", () => {
  test("Clear All Secrets wipes mnemonic, seed, and derived rows", async ({ page }) => {
    await openApp(page);
    await page.locator(".phrase").fill(GOLDEN_MNEMONIC);
    await page.waitForTimeout(900);
    await expect(page.locator(".phrase")).not.toHaveValue("");
    await expect(page.locator(".seed")).not.toHaveValue("");
    await expect(page.locator(".addresses .address span").first()).not.toBeEmpty({ timeout: 15_000 });

    page.once("dialog", (dialog) => dialog.accept());
    await page.locator(".clear-all-secrets").click();

    await expect(page.locator(".phrase")).toHaveValue("");
    await expect(page.locator(".passphrase")).toHaveValue("");
    await expect(page.locator(".seed")).toHaveValue("");
    await expect(page.locator(".root-key")).toHaveValue("");
    await expect(page.locator(".csv")).toHaveValue("");
    await expect(page.locator(".addresses tr")).toHaveCount(0);
  });

  test("Copy button on mnemonic shows confirmation only after click", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openApp(page);
    await page.locator(".phrase").fill("legal winner thank year wave sausage worth useful legal winner thank yellow");
    const copyBtn = page.locator("#phrase + .btn-copy-field");
    await copyBtn.scrollIntoViewIfNeeded();
    await expect(copyBtn).toHaveText("Copy");
    await copyBtn.click();
    await expect(copyBtn).toHaveText("Copied!");
    await expect(copyBtn).toHaveText("Copy", { timeout: 3000 });
  });
});