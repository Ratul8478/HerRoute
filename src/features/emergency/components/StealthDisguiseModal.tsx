"use client";

import React, { useState } from "react";
import { EyeOff, Calculator, Lock, ArrowLeft, RefreshCw } from "lucide-react";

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

    // Secret exit combination: press Clear/AC 3 times or type 112 then Clear
    if (count >= 3 || calcDisplay === "112") {
      setIsOpen(false);
      setCalcDisplay("0");
      setAcPressCount(0);
    }
  };

  const handleCalculate = () => {
    try {
      if (/[^0-9+\-*/.]/.test(calcDisplay)) {
        setCalcDisplay("Error");
        return;
      }
      // Safe arithmetic evaluator
      const sanitized = calcDisplay;
      // eslint-disable-next-line no-eval
      const result = Function(`'use strict'; return (${sanitized})`)();
      setCalcDisplay(String(result));
    } catch {
      setCalcDisplay("Error");
    }
  };

  return (
    <>
      {/* Full-Screen Decoy Calculator Screen */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#0a0e17] flex flex-col justify-between p-6 select-none font-mono">
          <div className="flex items-center justify-between text-xs text-gray-600 pb-2">
            <span>Calculator</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-700 hover:text-gray-400 text-[10px] px-2 py-0.5"
              title="Emergency Exit"
            >
              Exit Decoy
            </button>
          </div>

          {/* Calculator Display */}
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 text-right shadow-inner mb-4">
            <span className="text-3xl sm:text-4xl font-bold text-white tracking-wider overflow-x-auto block">
              {calcDisplay}
            </span>
            <span className="text-[10px] text-gray-500 block mt-1 font-sans">
              Press AC 3 times or calculate 112 to exit disguise
            </span>
          </div>

          {/* Calculator Keypad */}
          <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto w-full">
            <button
              onClick={handleClear}
              className="p-4 bg-gray-800 hover:bg-gray-700 text-rose-400 font-black rounded-xl text-lg cursor-pointer"
            >
              AC
            </button>
            <button
              onClick={() => handleDigit("/")}
              className="p-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl text-lg cursor-pointer"
            >
              ÷
            </button>
            <button
              onClick={() => handleDigit("*")}
              className="p-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl text-lg cursor-pointer"
            >
              ×
            </button>
            <button
              onClick={() => handleDigit("-")}
              className="p-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl text-lg cursor-pointer"
            >
              −
            </button>

            <button
              onClick={() => handleDigit("7")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              7
            </button>
            <button
              onClick={() => handleDigit("8")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              8
            </button>
            <button
              onClick={() => handleDigit("9")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              9
            </button>
            <button
              onClick={() => handleDigit("+")}
              className="p-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl text-lg cursor-pointer"
            >
              +
            </button>

            <button
              onClick={() => handleDigit("4")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              4
            </button>
            <button
              onClick={() => handleDigit("5")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              5
            </button>
            <button
              onClick={() => handleDigit("6")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              6
            </button>
            <button
              onClick={handleCalculate}
              className="p-4 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-lg row-span-2 flex items-center justify-center cursor-pointer shadow-lg shadow-rose-950"
            >
              =
            </button>

            <button
              onClick={() => handleDigit("1")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              1
            </button>
            <button
              onClick={() => handleDigit("2")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              2
            </button>
            <button
              onClick={() => handleDigit("3")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              3
            </button>

            <button
              onClick={() => handleDigit("0")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg col-span-2 cursor-pointer"
            >
              0
            </button>
            <button
              onClick={() => handleDigit(".")}
              className="p-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-lg cursor-pointer"
            >
              .
            </button>
          </div>
        </div>
      )}

      {/* Toolkit Card */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400">
              <EyeOff className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white">Stealth Decoy Disguise</h3>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed mb-4">
            Instantly replaces the safety app screen with a fully functioning decoy calculator if being observed by inquisitive cab drivers or intrusive co-passengers.
          </p>
        </div>

        <div>
          <button
            onClick={() => setIsOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-950 transition cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Launch Decoy Screen</span>
          </button>
        </div>
      </div>
    </>
  );
}
