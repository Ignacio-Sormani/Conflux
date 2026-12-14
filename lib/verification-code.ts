//! Replace the fixed code with a single-use token sent by email
export function getVerificationCode(): string | undefined {
  return process.env.MOCK_VERIFICATION_CODE;
}

// Without the variable no code is valid, so a missing setting never opens the door.
export function isValidVerificationCode(code: string): boolean {
  const expected = getVerificationCode();
  return !!expected && code === expected;
}
