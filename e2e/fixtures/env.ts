/**
 * Strong password for registration (meets app zxcvbn expectations).
 */
export const E2E_DEFAULT_PASSWORD = 'E2E_Playwright_Strong#2026';

/** Intentionally weak — server should reject via zxcvbn policy. */
export const WEAK_PASSWORD = 'weak';

/** English getting-started template board title in the sidebar. */
export const GETTING_STARTED_BOARD_NAME = 'Learn 4ga Boards';

export function uniqueTestEmail(): string {
  return `e2e.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
}
