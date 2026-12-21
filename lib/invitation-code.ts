import { randomInt } from "node:crypto";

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
