const validateChatInput = require('../../../middlewares/validateChatInput');

function createMockRes() {
  const res = {
    status: vi.fn(function status() {
      return res;
    }),
    json: vi.fn(() => res)
  };
  return res;
}

describe('middlewares/validateChatInput', () => {
  it('melanjutkan request jika pesan valid dan memangkas spasi berlebih', () => {
    const req = { body: { message: '   Rekomendasi jajanan pedas di kampus   ' } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(req.body.message).toBe('Rekomendasi jajanan pedas di kampus');
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('menolak dengan 400 jika field message undefined atau null', () => {
    const next = vi.fn();
    const res1 = createMockRes();
    validateChatInput({ body: {} }, res1, next);
    expect(res1.status).toHaveBeenCalledWith(400);
    expect(res1.json).toHaveBeenCalledWith({
      success: false,
      message: 'Field "message" wajib diisi dalam request body'
    });

    const res2 = createMockRes();
    validateChatInput({ body: { message: null } }, res2, next);
    expect(res2.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it('menolak dengan 400 jika tipe message bukan string', () => {
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput({ body: { message: 12345 } }, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Format pesan harus berupa teks string'
    });
  });

  it('menolak dengan 400 jika pesan kosong atau hanya spasi', () => {
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput({ body: { message: '    \t\n  ' } }, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Pesan chat tidak boleh kosong'
    });
  });

  it('menolak dengan 400 jika pesan melebihi 500 karakter dan menerima tepat 500 karakter', () => {
    const resTooLong = createMockRes();
    const nextFail = vi.fn();
    validateChatInput({ body: { message: 'a'.repeat(501) } }, resTooLong, nextFail);

    expect(nextFail).not.toHaveBeenCalled();
    expect(resTooLong.status).toHaveBeenCalledWith(400);
    expect(resTooLong.json).toHaveBeenCalledWith({
      success: false,
      message: 'Pesan terlalu panjang. Maksimal diperbolehkan 500 karakter (dikirim: 501 karakter)'
    });

    const resExact = createMockRes();
    const nextOk = vi.fn();
    validateChatInput({ body: { message: 'a'.repeat(500) } }, resExact, nextOk);
    expect(nextOk).toHaveBeenCalledTimes(1);
  });
});
