import { expect, test } from "@playwright/test";
import { openApp, readAddressRows, selectCoin } from "../helpers/playwright-app.js";

const MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const BIP38_PASSWORD = "bip38-parity-pass";

test.describe("XRP BIP38 private key column", () => {
  test("keeps 6P ciphertext instead of slicing to a hex scalar", async ({ page }) => {
    await openApp(page);
    await page.locator(".phrase").fill(MNEMONIC);
    await page.waitForTimeout(400);
    await page.locator(".use-bip38").check();
    await page.locator(".bip38-password").fill(BIP38_PASSWORD);
    await page.waitForTimeout(200);
    await selectCoin(page, "XRP - Ripple");
    await page.locator(".privkey span").first().waitFor({ timeout: 120_000 });
    const rows = await readAddressRows(page, 1);
    const privkey = rows[0]?.privkey ?? "";
    expect(privkey).toMatch(/^6P/);
    expect(privkey.length).toBeGreaterThan(50);
    expect(privkey).not.toMatch(/^[0-9a-f]{64}$/i);
    expect(rows[0]?.address).toMatch(/^r/);
  });
});