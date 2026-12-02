/**
 * Global Vitest Test Setup - NemuSnack
 * Mengatur environment variabel pengujian dan pembersihan state antar test
 */

process.env.NODE_ENV = 'test';
process.env.APP_NAME = 'NemuSnack';
process.env.SESSION_SECRET = 'test_session_secret_nemusnack';
process.env.GEMINI_MODEL = 'gemini-flash-lite-latest';

beforeEach(() => {
  // Redam output console yang bising saat menguji skenario error/middleware logger,
  // tetap dapat di-assert dengan expect(console.error).toHaveBeenCalled()
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});
