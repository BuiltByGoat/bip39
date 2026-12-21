import { expect, test } from "@playwright/test";
import {
  GOLDEN_MNEMONIC,
  openApp,
  selectHexadecimalEntropyType,
} from "../helpers/playwright-app.js";

const ABANDON_MNEMONIC_SEED_PREFIX = "5eb00bbd";
const ALT_SEED_HEX = "1".repeat(128);

async function installSlowPbkdf2(page: import("@playwright/test").Page, delayMs = 3000) {
  await page.addInitScript((delay) => {
    const subtle = globalThis.crypto.subtle;
    const deriveBits = subtle.deriveBits.bind(subtle);
    subtle.deriveBits = (...args: Parameters<typeof deriveBits>) =>
      new Promise<BufferSource>((resolve, reject) => {
        window.setTimeout(() => {
          deriveBits(...args).then(resolve).catch(reject);
        }, delay);
      });
  }, delayMs);
}

test.describe("async seed derivation races", () => {
  test.beforeEach(async ({ page }) => {
    await installSlowPbkdf2(page);
    await openApp(page);
  });

  test("invalid phrase during slow derivation does not restore stale seed or rows", async ({ page }) => {
    await page.locator(".phrase").fill(GOLDEN_MNEMONIC);
    await page.locator(".phrase").fill(`${GOLDEN_MNEMONIC} notaword`);
    await page.waitForTimeout(4000);
    await expect(page.locator(".phrase")).toHaveValue(`${GOLDEN_MNEMONIC} notaword`);
    await expect(page.locator("#seed")).toHaveValue("");
    await expect(page.locator("tbody.addresses tr")).toHaveCount(0);
  });

  test("direct seed input supersedes slow mnemonic derivation", async ({ page }) => {
    await page.evaluate(() => {
      window.confirm = () => true;
    });
    await page.locator(".phrase").fill(GOLDEN_MNEMONIC);
    await page.locator("#seed").fill(ALT_SEED_HEX);
    await page.waitForTimeout(4500);
    await expect(page.locator(".phrase")).toHaveValue("");
    await expect(page.locator("#seed")).toHaveValue(ALT_SEED_HEX);
    expect(await page.locator("#seed").inputValue()).not.toMatch(
      new RegExp(`^${ABANDON_MNEMONIC_SEED_PREFIX}`),
    );
    await expect(page.locator(".address span").first()).not.toHaveText("1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA");
  });

  test("direct root key input does not get mnemonic seed filled after slow derivation", async ({
    page,
  }) => {
    const userRoot =
      "xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stbPy6cq3jPPqjiChkVvvNKmPGJxWUtg6LnF5kejMRNNU3TGtRBeJgk33yuGBxrMPHi";
    await page.evaluate(() => {
      window.confirm = () => true;
    });
    await page.locator(".phrase").fill(GOLDEN_MNEMONIC);
    await page.locator("#root-key").fill(userRoot);
    await page.waitForTimeout(4500);
    await expect(page.locator(".phrase")).toHaveValue("");
    await expect(page.locator("#seed")).toHaveValue("");
    await expect(page.locator("#root-key")).toHaveValue(userRoot);
    expect(await page.locator("#seed").inputValue()).not.toMatch(
      new RegExp(`^${ABANDON_MNEMONIC_SEED_PREFIX}`),
    );
    await expect(page.locator(".address span").first()).not.toHaveText(
      "1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA",
    );
  });
});