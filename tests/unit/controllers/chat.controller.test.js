const geminiServicePath = require.resolve('../../../services/gemini.service');
const chatControllerPath = require.resolve('../../../controllers/chat.controller');

const mockAskGemini = vi.fn();

// Inject mock ke require.cache sebelum chat.controller di-load (karena chat.controller mendestructure askGemini saat require)
delete require.cache[chatControllerPath];
require.cache[geminiServicePath] = {
  id: geminiServicePath,
  filename: geminiServicePath,
  loaded: true,
  exports: {
    askGemini: mockAskGemini
  }
};

const chatController = require('../../../controllers/chat.controller');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status: vi.fn(function status(code) {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn(function json(payload) {
      res.body = payload;
      return res;
    })
  };
  return res;
}

describe('controllers/chat.controller', () => {
  afterAll(() => {
    delete require.cache[chatControllerPath];
    delete require.cache[geminiServicePath];
  });

  it('mengembalikan status 200 dan balasan AI saat askGemini berhasil', async () => {
    mockAskGemini.mockResolvedValueOnce('Rekomendasi kami adalah Pisang Cokelat Lumer Pak Yono.');
    const req = { body: { message: 'Rekomendasi jajanan manis?' } };
    const res = createMockRes();

    await chatController.chat(req, res);

    expect(mockAskGemini).toHaveBeenCalledWith('Rekomendasi jajanan manis?');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Berhasil mendapatkan balasan dari AI Assistant',
      data: {
        reply: 'Rekomendasi kami adalah Pisang Cokelat Lumer Pak Yono.'
      }
    });
  });

  it('mengembalikan status 503 saat error menyebut GEMINI_API_KEY', async () => {
    mockAskGemini.mockRejectedValueOnce(new Error('GEMINI_API_KEY belum dikonfigurasi'));
    const req = { body: { message: 'Halo' } };
    const res = createMockRes();

    await chatController.chat(req, res);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Asisten sedang mengalami kendala. Silakan coba kembali nanti.'
    });
  });

  it('mengembalikan status 500 saat terjadi error internal lain dari service', async () => {
    mockAskGemini.mockRejectedValueOnce(new Error('Network timeout'));
    const req = { body: { message: 'Halo' } };
    const res = createMockRes();

    await chatController.chat(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Asisten sedang mengalami kendala. Silakan coba kembali nanti.'
    });
  });
});
