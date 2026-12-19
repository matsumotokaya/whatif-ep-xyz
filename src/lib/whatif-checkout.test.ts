import { expect, it } from "vitest";
import { whatifCheckout } from "./whatif-checkout";

it("isolates product and environment without inheriting Default", () => {
  const ids = new Set<string>();
  for (const mode of ["test", "live"]) {
    for (const product of ["shop", "premium"] as const) {
      const config = whatifCheckout(product, "sk_" + mode + "_example");
      expect(config).not.toHaveProperty("payment_method_types");
      expect(config.payment_method_configuration).toMatch(/^pmc_/);
      expect(config.branding_settings.display_name).toBe("WHATIF");
      expect(config.custom_text.submit.message).toContain("/legal/terms");
      ids.add(config.payment_method_configuration);
    }
  }
  expect(ids.size).toBe(4);
  expect(() => whatifCheckout("shop", "unknown")).toThrow();
});
