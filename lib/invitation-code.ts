import { randomInt } from "node:crypto";
import type { GuestDocument } from "@/models";

// Uppercase letters and digits, without the ones that look alike (0, O, 1, I, L).
const CODE_CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

// Random, so a code cannot be guessed from another guest's.
export function generateCode(): string {
  let code = "";
  for (let index = 0; index < CODE_LENGTH; index++) {
    code += CODE_CHARACTERS[randomInt(CODE_CHARACTERS.length)];
  }
  return code;
}

// generarCodigosFaltantes: a resent invitation keeps its code; a new one never
// repeats a code of the event, removed guests included.
export function generateMissingCodes(guests: GuestDocument[], used: Set<string>): void {
  for (const guest of guests) {
    if (guest.code) continue;
    let code = generateCode();
    while (used.has(code)) code = generateCode();
    used.add(code);
    guest.code = code;
  }
}
