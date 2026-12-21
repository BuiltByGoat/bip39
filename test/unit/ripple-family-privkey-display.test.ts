import { describe, expect, it } from "vitest";
import { rippleFamilyPrivkeyForDisplay } from "../../src/mnemonic/coin-encoders.mjs";

const SAMPLE_CIPHERTEXT =
  "6PRJoMAbU5MwDS1PowhbQ1XPXC4cARBQusnCvfQLiycwbux6XW3bW2bF59";
const SCALAR_HEX = "90802a50aa84efb6cdb225f17c27616ea94048c179142fecf03f4712a07ea7a4";

describe("rippleFamilyPrivkeyForDisplay", () => {
  it("preserves BIP38 ciphertext for XRP rows", () => {
    expect(
      rippleFamilyPrivkeyForDisplay({
        privkey: SAMPLE_CIPHERTEXT,
        useBip38: true,
        hasPrivkey: true,
        scalarHex: SCALAR_HEX,
      }),
    ).toBe(SAMPLE_CIPHERTEXT);
  });

  it("returns scalar hex when BIP38 is off", () => {
    expect(
      rippleFamilyPrivkeyForDisplay({
        privkey: "KwDiBf89QgGbjEhKnhWXKuRBQf6vxUrXgGFziW",
        useBip38: false,
        hasPrivkey: true,
        scalarHex: SCALAR_HEX,
      }),
    ).toBe(SCALAR_HEX);
  });

  it("leaves NA for neutered rows", () => {
    expect(
      rippleFamilyPrivkeyForDisplay({
        privkey: "NA",
        useBip38: true,
        hasPrivkey: false,
        scalarHex: SCALAR_HEX,
      }),
    ).toBe("NA");
  });
});