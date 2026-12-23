/**
 * Layanan Integrasi Telegram Bot API - NemuSnack
 * Menangani:
 * - Pengiriman notifikasi otomatis ke Admin saat proses bisnis berhasil
 * - Mekanisme Long Polling (getUpdates) dengan proteksi single-instance
 * - Penanganan command interaktif berbasis data database & otorisasi Admin
 */

const telegramConfig = require('../config/telegram');
const productModel = require('../models/productModel');
const userModel = require('../models/userModel');
const logModel = require('../models/logModel');
const formatCurrency = require('../utils/formatCurrency');

let isPolling = false;
let pollingAbortController = null;
let lastUpdateId = 0;

/**
 * Memanggil endpoint Telegram Bot API menggunakan fetch
 * @param {string} method - Nama method API Telegram
 * @param {Object} payload - Payload JSON
 * @param {AbortSignal} [signal] - Optional abort signal
 * @returns {Promise<Object>}
 */
async function callTelegramApi(method, payload = {}, signal = undefined) {
  if (!telegramConfig.isBotTokenConfigured()) {
    return {
      ok: false,
      error_code: 401,
      description: 'TELEGRAM_BOT_TOKEN belum dikonfigurasi'
    };
  }

  const url = telegramConfig.getApiUrl(method);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal
  });

  const data = await response.json();
  return data;
}

/**
 * Mengirim pesan teks ke chat Telegram tertentu atau ke Admin default
 * Tidak melempar error ke pemanggil agar proses bisnis web tetap berjalan jika Telegram gagal.
 * @param {string} text - Isi pesan
 * @param {string|number} [chatId] - Target chat ID (opsional, default ke TELEGRAM_CHAT_ID)
 * @param {Object} [options] - Opsi tambahan Telegram sendMessage
 * @returns {Promise<{ok: boolean, data?: Object, error?: string}>}
 */
async function sendMessage(text, chatId = undefined, options = {}) {
  try {
    if (!telegramConfig.isBotTokenConfigured()) {
      console.warn('⚠️ [Telegram] Notifikasi dilewati: TELEGRAM_BOT_TOKEN belum dikonfigurasi.');
      return { ok: false, error: 'TELEGRAM_BOT_TOKEN belum dikonfigurasi' };
    }

    const targetChatIds = chatId !== undefined && chatId !== null && String(chatId).trim() !== ''
      ? [String(chatId).trim()]
      : telegramConfig.getAdminChatId().split(',').map((id) => id.trim()).filter(Boolean);

    if (targetChatIds.length === 0 || !telegramConfig.isChatIdConfigured() && chatId === undefined) {
      console.warn('⚠️ [Telegram] Notifikasi dilewati: TELEGRAM_CHAT_ID belum dikonfigurasi.');
      return { ok: false, error: 'TELEGRAM_CHAT_ID belum dikonfigurasi' };
    }

    let lastResult = null;
    for (const targetId of targetChatIds) {
      const result = await callTelegramApi('sendMessage', {
        chat_id: targetId,
        text,
        ...options
      });

      if (!result || !result.ok) {
        const errMsg = result?.description || 'Gagal mengirim pesan ke Telegram API';
        console.error(`❌ [Telegram] Gagal mengirim pesan ke chat ${targetId}: ${errMsg}`);
        return { ok: false, error: errMsg };
      }
      lastResult = result;
    }

    return { ok: true, data: lastResult?.result };
  } catch (error) {
    console.error('❌ [Telegram] Error saat mengirim pesan:', error.message);
    return { ok: false, error: error.message };
  }
}

/**
 * Mengirim notifikasi ke Admin ketika produk jajanan baru berhasil ditambahkan
 * @param {Object} params
 * @param {Object} params.product - Data produk yang baru dibuat
 * @param {string} [params.sellerName] - Nama penjual/pedagang
 * @returns {Promise<Object>}
 */
async function notifyNewProduct({ product, sellerName = 'Pedagang NemuSnack' }) {
  const message = [
    'PRODUK BARU DITAMBAHKAN',
    '',
    `ID Produk: #${product.id || '-'}`,
    `Nama Produk: ${product.name}`,
    `Kategori: ${product.category || 'Lainnya'}`,
    `Harga: ${formatCurrency(product.price)}`,
    `Penjual: ${sellerName}`,
    '',
    'Status: Berhasil ditambahkan'
  ].join('\n');

  return sendMessage(message);
}

/**
 * Mengirim notifikasi ke Admin ketika pengguna baru berhasil mendaftar
 * @param {Object} params
 * @param {Object} params.user - Data pengguna yang baru dibuat
 * @returns {Promise<Object>}
 */
async function notifyNewUser({ user }) {
  const roleLabel = user.role === 'penjual' ? 'Penjual (Pedagang)' : 'Pembeli';
  const message = [
    'PENDAFTARAN AKUN BARU',
    '',
    `ID User: #${user.id || '-'}`,
    `Nama: ${user.name}`,
    `Email: ${user.email}`,
    `Role: ${roleLabel}`,
    `Telepon: ${user.phone || '-'}`,
    '',
    'Status: Berhasil didaftarkan'
  ].join('\n');

  return sendMessage(message);
}

/**
 * Mengirim notifikasi ke Admin ketika ulasan baru berhasil disimpan
 * @param {Object} params
 * @param {Object} params.review - Data ulasan
 * @param {string} [params.productName] - Nama produk
 * @returns {Promise<Object>}
 */
async function notifyNewReview({ review, productName = 'Produk NemuSnack' }) {
  const stars = '⭐'.repeat(Math.max(1, Math.min(5, Number(review.rating) || 1)));
  const message = [
    'ULASAN PRODUK BARU',
    '',
    `Produk: ${productName}`,
    `Rating: ${review.rating}/5 ${stars}`,
    `Komentar: ${review.comment}`,
    '',
    'Status: Berhasil disimpan'
  ].join('\n');

  return sendMessage(message);
}

/**
 * Membangun pesan bantuan untuk command /start atau /help
 * @param {string} senderName
 * @returns {string}
 */
function buildStartMessage(senderName) {
  return [
    `Halo, ${senderName}! Selamat datang di Bot Resmi NemuSnack.`,
    '',
    'Bot ini menghubungkan aplikasi web NemuSnack dengan Admin secara real-time.',
    '',
    'Daftar Perintah Tersedia:',
    '/start - Menampilkan informasi dan panduan bot',
    '/stok [kata kunci] - Melihat daftar produk & harga jajanan dari database',
    '/lapak - Melihat daftar lapak pedagang yang sedang aktif',
    '',
    'Perintah Khusus Admin:',
    '/statistik - Melihat ringkasan statistik sistem NemuSnack',
    '/logs - Melihat 5 log aktivitas HTTP terbaru'
  ].join('\n');
}

/**
 * Menangani command /stok atau /produk dengan mengambil data dari PostgreSQL
 * @param {string} queryArg - Kata kunci filter opsional
 * @returns {Promise<string>}
 */
async function handleStokCommand(queryArg) {
  const products = queryArg
    ? await productModel.searchProducts(queryArg)
    : await productModel.getAllProducts();

  if (!products || products.length === 0) {
    return queryArg
      ? `Tidak ditemukan jajanan dengan kata kunci "${queryArg}".`
      : 'Belum ada data produk jajanan di database NemuSnack.';
  }

  const maxItems = 10;
  const shown = products.slice(0, maxItems);
  const lines = shown.map((item, idx) => {
    const seller = item.shop_name || item.seller || 'Pedagang';
    const status = item.status || 'Mangkal';
    return `${idx + 1}. ${item.name} (${item.category || 'Lainnya'})\n   Harga: ${formatCurrency(item.price)} | Lapak: ${seller} [${status}]`;
  });

  const header = queryArg
    ? `HASIL PENCARIAN PRODUK "${queryArg}" (${products.length} ditemukan)`
    : `DAFTAR PRODUK JAJANAN NEMUSNACK (Total: ${products.length})`;

  const footer = products.length > maxItems
    ? `\n\nMenampilkan ${maxItems} dari ${products.length} produk. Gunakan /stok <kata kunci> untuk mencari lebih spesifik.`
    : '';

  return `${header}\n\n${lines.join('\n')}${footer}`;
}

/**
 * Menangani command /lapak untuk melihat pedagang aktif
 * @returns {Promise<string>}
 */
async function handleLapakCommand() {
  const sellers = await userModel.getActiveSellersForMap();

  if (!sellers || sellers.length === 0) {
    return 'Saat ini belum ada lapak pedagang yang terdata.';
  }

  const maxItems = 10;
  const shown = sellers.slice(0, maxItems);
  const lines = shown.map((s, idx) => {
    const shopName = s.shop_name || s.name;
    const loc = s.seller_location || 'Lokasi belum diatur';
    return `${idx + 1}. ${shopName} [${s.seller_status || 'Mangkal'}]\n   Lokasi: ${loc} (${s.products_count || 0} menu)`;
  });

  return `DAFTAR LAPAK PEDAGANG NEMUSNACK (Total: ${sellers.length})\n\n${lines.join('\n')}`;
}

/**
 * Menangani command /statistik (Khusus Admin)
 * @returns {Promise<string>}
 */
async function handleStatistikCommand() {
  const stats = await userModel.getDashboardStats();
  return [
    'STATISTIK SISTEM NEMUSNACK',
    '',
    `Total Pengguna: ${stats.totalUsers}`,
    `- Pedagang (Penjual): ${stats.totalSellers}`,
    `- Pembeli: ${stats.totalBuyers}`,
    `Total Produk Jajanan: ${stats.totalProducts}`,
    `Total Ulasan: ${stats.totalReviews}`,
    `Total Log Aktivitas: ${stats.totalLogs}`
  ].join('\n');
}

/**
 * Menangani command /logs (Khusus Admin)
 * @returns {Promise<string>}
 */
async function handleLogsCommand() {
  const logs = await logModel.getRecentLogs(5);
  if (!logs || logs.length === 0) {
    return 'Belum ada catatan log aktivitas di database.';
  }

  const lines = logs.map((log, idx) => {
    const time = log.created_at ? new Date(log.created_at).toLocaleString('id-ID') : '-';
    return `${idx + 1}. [${log.method}] ${log.path} -> ${log.status_code} (${log.response_time_ms || 0}ms)\n   Waktu: ${time}`;
  });

  return `5 LOG AKTIVITAS TERBARU\n\n${lines.join('\n')}`;
}

/**
 * Memproses satu objek message dari Telegram update
 * @param {Object} message - Objek Telegram Message
 * @returns {Promise<Object>}
 */
async function handleIncomingMessage(message) {
  if (!message || !message.chat || typeof message.text !== 'string') {
    return { handled: false };
  }

  const chatId = message.chat.id;
  const rawText = message.text.trim();
  if (!rawText) {
    return { handled: false };
  }

  const senderName = (message.from && message.from.first_name) ? message.from.first_name : 'Pengguna';
  const parts = rawText.split(/\s+/);
  const command = parts[0].toLowerCase().split('@')[0];
  const args = parts.slice(1).join(' ').trim();

  try {
    let replyText = '';

    switch (command) {
      case '/start':
      case '/help':
        replyText = buildStartMessage(senderName);
        break;

      case '/stok':
      case '/produk':
        replyText = await handleStokCommand(args);
        break;

      case '/lapak':
        replyText = await handleLapakCommand();
        break;

      case '/statistik':
        if (!telegramConfig.isAuthorizedAdmin(chatId)) {
          replyText = '⛔ Akses ditolak. Perintah /statistik hanya dapat digunakan oleh Admin NemuSnack.';
        } else {
          replyText = await handleStatistikCommand();
        }
        break;

      case '/logs':
        if (!telegramConfig.isAuthorizedAdmin(chatId)) {
          replyText = '⛔ Akses ditolak. Perintah /logs hanya dapat digunakan oleh Admin NemuSnack.';
        } else {
          replyText = await handleLogsCommand();
        }
        break;

      default:
        if (command.startsWith('/')) {
          replyText = `Perintah "${command}" tidak dikenali.\nKetik /start untuk melihat daftar perintah yang tersedia.`;
        } else {
          return { handled: false };
        }
    }

    await sendMessage(replyText, chatId);
    return { handled: true, command, replyText };
  } catch (error) {
    console.error(`❌ [Telegram] Error memproses command ${command}:`, error.message);
    await sendMessage('⚠️ Terjadi kesalahan saat mengambil data dari server NemuSnack.', chatId);
    return { handled: true, command, error: error.message };
  }
}

/**
 * Melakukan satu siklus request getUpdates (Long Polling)
 * @returns {Promise<{ok: boolean, processed: number, conflict?: boolean}>}
 */
async function pollOnce() {
  const signal = pollingAbortController ? pollingAbortController.signal : undefined;
  const result = await callTelegramApi(
    'getUpdates',
    {
      offset: lastUpdateId + 1,
      timeout: telegramConfig.POLLING_TIMEOUT_SECONDS,
      allowed_updates: ['message']
    },
    signal
  );

  if (!result || !result.ok) {
    const errorCode = result?.error_code;
    const description = result?.description || 'Unknown Telegram API error';
    if (errorCode === 409) {
      console.error('❌ [Telegram Polling] Konflik (409): Bot token sedang digunakan oleh proses polling lain. Polling dihentikan.');
      stopPolling();
      return { ok: false, processed: 0, conflict: true };
    }
    throw new Error(description);
  }

  const updates = Array.isArray(result.result) ? result.result : [];
  let processed = 0;

  for (const update of updates) {
    if (typeof update.update_id === 'number' && update.update_id >= lastUpdateId) {
      lastUpdateId = update.update_id;
    }
    if (update.message) {
      await handleIncomingMessage(update.message);
      processed += 1;
    }
  }

  return { ok: true, processed };
}

/**
 * Loop internal Long Polling
 */
async function _pollLoop() {
  while (isPolling) {
    try {
      await pollOnce();
    } catch (error) {
      if (!isPolling || error.name === 'AbortError') {
        break;
      }
      console.error(`⚠️ [Telegram Polling] Error: ${error.message}. Mencoba lagi dalam ${telegramConfig.POLLING_ERROR_DELAY_MS}ms...`);
      await new Promise((resolve) => setTimeout(resolve, telegramConfig.POLLING_ERROR_DELAY_MS));
    }
  }
}

/**
 * Memulai mekanisme Long Polling Telegram Bot
 * Memastikan hanya ada satu proses polling aktif untuk satu bot token.
 * @returns {boolean} true jika polling baru dimulai, false jika dilewati
 */
function startPolling() {
  if (!telegramConfig.isBotTokenConfigured()) {
    console.warn('ℹ️ [Telegram Polling] Tidak dijalankan: TELEGRAM_BOT_TOKEN belum dikonfigurasi di .env.');
    return false;
  }

  if (isPolling) {
    console.warn('⚠️ [Telegram Polling] Proses polling sudah aktif. Mencegah duplikasi polling.');
    return false;
  }

  isPolling = true;
  pollingAbortController = new AbortController();
  console.log('🤖 [Telegram Polling] Long polling Telegram Bot aktif.');

  _pollLoop().catch((err) => {
    console.error('❌ [Telegram Polling] Loop berhenti tak terduga:', err.message);
    isPolling = false;
  });

  return true;
}

/**
 * Menghentikan mekanisme Long Polling dengan aman
 */
function stopPolling() {
  if (!isPolling) return;
  isPolling = false;
  if (pollingAbortController) {
    pollingAbortController.abort();
    pollingAbortController = null;
  }
  console.log('🛑 [Telegram Polling] Long polling Telegram Bot dihentikan.');
}

/**
 * Mengembalikan status polling saat ini (berguna untuk monitoring/testing)
 * @returns {boolean}
 */
function getPollingStatus() {
  return isPolling;
}

/**
 * Reset state internal (khusus keperluan unit testing)
 */
function _resetStateForTest() {
  stopPolling();
  lastUpdateId = 0;
}

module.exports = {
  callTelegramApi,
  sendMessage,
  notifyNewProduct,
  notifyNewUser,
  notifyNewReview,
  handleIncomingMessage,
  pollOnce,
  startPolling,
  stopPolling,
  getPollingStatus,
  _resetStateForTest
};
