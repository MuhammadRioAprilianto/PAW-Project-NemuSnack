/**
 * Konfigurasi Integrasi Telegram Bot API
 * NemuSnack - Platform Direktori & Pemetaan Jajanan Kaki Lima
 *
 * Keamanan Kredensial:
 * - TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID HANYA dibaca dari environment variable (.env) di sisi backend.
 * - File .env berada pada .gitignore agar tidak terunggah ke repository GitHub.
 */

require('dotenv').config();

const getBotToken = () => (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const getAdminChatId = () => (process.env.TELEGRAM_CHAT_ID || '').trim();

const isPlaceholder = (value, placeholders) => {
  if (!value) return true;
  return placeholders.includes(value);
};

/**
 * Memeriksa apakah token Telegram Bot sudah dikonfigurasi dengan nilai valid
 * @returns {boolean}
 */
const isBotTokenConfigured = () => {
  const token = getBotToken();
  return !isPlaceholder(token, ['your_bot_token', 'your_telegram_bot_token_here']);
};

/**
 * Memeriksa apakah Chat ID admin sudah dikonfigurasi dengan nilai valid
 * @returns {boolean}
 */
const isChatIdConfigured = () => {
  const chatId = getAdminChatId();
  return !isPlaceholder(chatId, ['your_chat_id', 'your_telegram_chat_id_here']);
};

/**
 * Memeriksa apakah konfigurasi Telegram (token & chat ID) sudah lengkap
 * @returns {boolean}
 */
const isTelegramConfigured = () => {
  return isBotTokenConfigured() && isChatIdConfigured();
};

/**
 * Memeriksa apakah chatId termasuk admin yang diizinkan
 * Mendukung satu ID atau beberapa ID yang dipisahkan koma di TELEGRAM_CHAT_ID
 * @param {string|number} chatId
 * @returns {boolean}
 */
const isAuthorizedAdmin = (chatId) => {
  if (!isChatIdConfigured() || chatId === undefined || chatId === null) {
    return false;
  }

  const allowedIds = getAdminChatId()
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  return allowedIds.includes(String(chatId).trim());
};

/**
 * Membangun URL endpoint Telegram Bot API
 * @param {string} method - Nama method Telegram Bot API (mis. sendMessage, getUpdates)
 * @returns {string}
 */
const getApiUrl = (method) => {
  return `https://api.telegram.org/bot${getBotToken()}/${method}`;
};

module.exports = {
  getBotToken,
  getAdminChatId,
  isBotTokenConfigured,
  isChatIdConfigured,
  isTelegramConfigured,
  isAuthorizedAdmin,
  getApiUrl,
  POLLING_TIMEOUT_SECONDS: 30,
  POLLING_ERROR_DELAY_MS: 3000
};
