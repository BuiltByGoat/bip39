import { expect, test } from "@playwright/test";
import {
  GOLDEN_MNEMONIC,
  openApp,
  selectHexadecimalEntropyType,
} from "../helpers/playwright-app.js";

test.describe("UX: clear secrets and copy buttons", () => {
  test("Clear All Secrets wipes mnemonic, seed, and derived rows", async ({ page }) => {
    await openApp(page);
    await page.locator(".phrase").fill(GOLDEN_MNEMONIC);
    await page.waitForTimeout(900);
    await expect(page.locator(".word-indexes")).toContainText("0, 0, 0", { timeout: 10_000 });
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
    await expect(page.locator(".word-indexes")).not.toContainText("0, 0, 0");
    await expect(page.locator(".checksum")).not.toContainText("0");
    await expect(page.locator(".phraseSplitWarn")).toHaveText("");
  });

  test("Clear All Secrets clears entropy displays", async ({ page }) => {
    await openApp(page);
    await page.locator(".use-entropy").check();
    await selectHexadecimalEntropyType(page);
    await page.locator("#entropy").fill("00000000000000000000000000000000");
    await page.waitForFunction(
      (expected) => document.querySelector<HTMLTextAreaElement>("#phrase")?.value === expected,
      GOLDEN_MNEMONIC,
      { timeout: 5000 },
    );
    await expect(page.locator(".filtered")).not.toHaveText(/^(\s|&nbsp;)*$/);
    await expect(page.locator(".binary")).not.toHaveText(/^(\s|&nbsp;)*$/);

    page.once("dialog", (dialog) => dialog.accept());
    await page.locator(".clear-all-secrets").click();

    await expect(page.locator(".entropy")).toHaveValue("");
    await expect(page.locator(".filtered")).toHaveText(/^(\s|&nbsp;)*$/);
    await expect(page.locator(".binary")).toHaveText(/^(\s|&nbsp;)*$/);
    await expect(page.locator(".word-indexes")).not.toContainText("0, 0, 0");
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