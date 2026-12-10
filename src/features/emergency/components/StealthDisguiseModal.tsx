"use client";

import React, { useState } from "react";
import { EyeOff, Calculator } from "lucide-react";

/**
 * Safe arithmetic evaluator for the disguise calculator (+ - * / and decimals,
 * with unary +/-). Replaces the previous Function() eval; anything outside this
 * grammar throws and the caller shows "Error".
 */
export function evaluateCalculatorExpression(input: string): number {
  let pos = 0;
  const current = () => input[pos];

  function parseFactor(): number {
    if (current() === "-") {
      pos++;
      return -parseFactor();
    }
    if (current() === "+") {
      pos++;
      return parseFactor();
    }
    const match = /^(?:\d+(?:\.\d*)?|\.\d+)/.exec(input.slice(pos));
    if (!match) throw new Error("Invalid expression");
    pos += match[0].length;
    return Number(match[0]);
  }

  function parseTerm(): number {
    let value = parseFactor();
    while (current() === "*" || current() === "/") {
      const op = current();
      pos++;
      const rhs = parseFactor();
      value = op === "*" ? value * rhs : value / rhs;
    }
    return value;
  }

  function parseExpression(): number {
    let value = parseTerm();
    while (current() === "+" || current() === "-") {
      const op = current();
      pos++;
      const rhs = parseTerm();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  const result = parseExpression();
  if (pos !== input.length) throw new Error("Invalid expression");
  return result;
}

export function StealthDisguiseModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [acPressCount, setAcPressCount] = useState(0);

  const handleDigit = (digit: string) => {
    setAcPressCount(0);
    setCalcDisplay((prev) => (prev === "0" ? digit : prev + digit));
  };

  const handleClear = () => {
    setCalcDisplay("0");
    const count = acPressCount + 1;
    setAcPressCount(count);

    if (count >= 3 || calcDisplay === "112") {
      setIsOpen(false);
      setCalcDisplay("0");
      setAcPressCount(0);
    }
  };

  const handleCalculate = () => {
    try {
      const result = evaluateCalculatorExpression(calcDisplay);
      setCalcDisplay(String(result));
    } catch {
      setCalcDisplay("Error");
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#F7F4EE] text-[#1F1B16] flex flex-col justify-between p-6 select-none font-mono">
          <div className="flex items-center justify-between text-[12px] text-[#6E655A] pb-2">
            <span>Calculator</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[#6E655A] hover:text-[#1F1B16] text-[12px] px-2 py-2 min-h-[36px] cursor-pointer"
              title="Exit disguise"
            >
              Exit decoy
            </button>
          </div>

          <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.1)] rounded-[12px] p-6 text-right mb-4">
            <span className="text-[36px] font-medium text-[#1F1B16] tabular-nums overflow-x-auto block">
              {calcDisplay}
            </span>
            <span className="text-[11px] text-[#6E655A] block mt-1 font-sans">
              Press AC 3 times or evaluate 112 to return
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto w-full">
            <button
              type="button"
              onClick={handleClear}
              className="p-4 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#99261E] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              AC
            </button>
            <button
              type="button"
              onClick={() => handleDigit("/")}
              className="p-4 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              ÷
            </button>
            <button
              type="button"
              onClick={() => handleDigit("*")}
              className="p-4 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              ×
            </button>
            <button
              type="button"
              onClick={() => handleDigit("-")}
              className="p-4 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              −
            </button>

            {["7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="p-4 bg-[#FDFBF7] hover:bg-[#EFE9DF] border border-[rgba(31,27,22,0.08)] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleDigit("+")}
              className="p-4 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              +
            </button>

            {["4", "5", "6"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="p-4 bg-[#FDFBF7] hover:bg-[#EFE9DF] border border-[rgba(31,27,22,0.08)] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={handleCalculate}
              className="p-4 bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium rounded-[10px] text-[18px] row-span-2 flex items-center justify-center cursor-pointer"
            >
              =
            </button>

            {["1", "2", "3"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="p-4 bg-[#FDFBF7] hover:bg-[#EFE9DF] border border-[rgba(31,27,22,0.08)] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
              >
                {d}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="p-4 bg-[#FDFBF7] hover:bg-[#EFE9DF] border border-[rgba(31,27,22,0.08)] text-[#1F1B16] font-medium rounded-[10px] text-[18px] col-span-2 cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleDigit(".")}
              className="p-4 bg-[#FDFBF7] hover:bg-[#EFE9DF] border border-[rgba(31,27,22,0.08)] text-[#1F1B16] font-medium rounded-[10px] text-[18px] cursor-pointer"
            >
              .
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[12px] p-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 flex items-center justify-center text-[#0E4D52]">
              <EyeOff className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <h3 className="text-[14.5px] font-medium text-[#1F1B16]">Stealth decoy screen</h3>
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5] mb-4">
            Replaces your screen with a working neutral calculator when sharing rides or in crowded spaces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full h-9 px-3.5 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer"
        >
          <Calculator className="w-4 h-4 text-[#5EEAD4]" strokeWidth={1.6} />
          <span>Open decoy calculator</span>
        </button>
      </div>
    </>
  );
}
