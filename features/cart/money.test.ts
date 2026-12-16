import { describe, expect, it } from "vitest";
import {
  formatPhpFromCentavos,
  lineSubtotalCentavos,
  priceToCentavos,
} from "./money";

describe("priceToCentavos", () => {
  it("parses whole pesos and two-decimal prices", () => {
    expect(priceToCentavos("15.00")).toBe(1500);
    expect(priceToCentavos("15")).toBe(1500);
    expect(priceToCentavos("15.5")).toBe(1550);
  });

  it("returns 0 for invalid input", () => {
    expect(priceToCentavos("")).toBe(0);
    expect(priceToCentavos("abc")).toBe(0);
    expect(priceToCentavos("15.999")).toBe(0);
  });
});

describe("formatPhpFromCentavos", () => {
  it("formats peso strings with two decimal places", () => {
    expect(formatPhpFromCentavos(1500)).toBe("₱15.00");
    expect(formatPhpFromCentavos(55)).toBe("₱0.55");
  });
});

describe("lineSubtotalCentavos", () => {
  it("multiplies unit price by quantity in centavos", () => {
    expect(lineSubtotalCentavos("15.00", 3)).toBe(4500);
  });
});
