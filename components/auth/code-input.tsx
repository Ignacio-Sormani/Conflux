"use client";

import React from "react";
import { cn } from "@/lib/utils";

export const CODE_LENGTH = 6;

interface CodeInputProps {
  value: string[];
  onChange: (digits: string[]) => void;
  invalid?: boolean;
  disabled?: boolean;
}

// One box per digit: typing moves to the next box, Backspace on an empty box
// goes back, and pasting the whole code fills every box.
export function CodeInput({ value, onChange, invalid, disabled }: CodeInputProps) {
  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const digit = e.target.value;
    if (!/^\d*$/.test(digit)) return;

    const next = [...value];
    next[index] = digit.slice(-1);
    onChange(next);
    if (digit && index < CODE_LENGTH - 1) {
      (e.target.nextElementSibling as HTMLInputElement | null)?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      (e.currentTarget.previousElementSibling as HTMLInputElement | null)?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim().slice(0, CODE_LENGTH);
    if (!/^\d+$/.test(pasted)) return;

    const next = pasted.split("").concat(Array(CODE_LENGTH).fill("")).slice(0, CODE_LENGTH);
    onChange(next);
    const firstEmpty = next.findIndex((digit) => !digit);
    e.currentTarget.querySelectorAll("input")[firstEmpty === -1 ? CODE_LENGTH - 1 : firstEmpty]?.focus();
  };

  return (
    <div className="flex justify-center gap-2 md:gap-3" onPaste={handlePaste}>
      {value.map((digit, index) => (
        <input
          key={index}
          type="text"
          inputMode="numeric"
          maxLength={1}
          aria-label={`Dígito ${index + 1} del código`}
          value={digit}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          disabled={disabled}
          className={cn(
            "size-12 md:size-14 rounded-xl border-2 text-center text-2xl font-bold transition-all duration-200 shadow-sm",
            "focus:outline-none focus:ring-4 focus:ring-primary-500/20",
            digit
              ? "border-primary-500 bg-primary-50 text-primary-700"
              : "border-neutral-300 bg-white hover:border-primary-300",
            invalid && "border-error-500 bg-error-50",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        />
      ))}
    </div>
  );
}

export function emptyCode() {
  return Array<string>(CODE_LENGTH).fill("");
}
