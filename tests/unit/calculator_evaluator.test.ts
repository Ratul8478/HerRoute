import { describe, it, expect } from "vitest";
import { evaluateCalculatorExpression } from "@/features/emergency/components/StealthDisguiseModal";

describe("Stealth disguise calculator evaluator (replaces Function() eval)", () => {
  it("evaluates basic arithmetic with correct precedence", () => {
    expect(evaluateCalculatorExpression("2+3*4")).toBe(14);
    expect(evaluateCalculatorExpression("10-4/2")).toBe(8);
    expect(evaluateCalculatorExpression("12")).toBe(12);
  });

  it("handles decimals and unary signs like the old eval did", () => {
    expect(evaluateCalculatorExpression("1.5*2")).toBe(3);
    expect(evaluateCalculatorExpression(".5+.25")).toBe(0.75);
    expect(evaluateCalculatorExpression("-3+5")).toBe(2);
    expect(evaluateCalculatorExpression("5*-3")).toBe(-15);
  });

  it("rejects anything outside the arithmetic grammar", () => {
    expect(() => evaluateCalculatorExpression("5+")).toThrow();
    expect(() => evaluateCalculatorExpression("")).toThrow();
    expect(() => evaluateCalculatorExpression("2(3)")).toThrow();
    expect(() => evaluateCalculatorExpression("alert(1)")).toThrow();
    expect(() => evaluateCalculatorExpression("1;2")).toThrow();
  });
});
