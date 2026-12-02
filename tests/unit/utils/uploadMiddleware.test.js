const path = require('path');
const fs = require('fs');

describe('middlewares/uploadMiddleware', () => {
  const uploadPath = require.resolve('../../../middlewares/uploadMiddleware');

  afterEach(() => {
    delete process.env.VERCEL;
    delete require.cache[uploadPath];
  });

  it('mengonfigurasi batas ukuran file 5 MB dan folder tujuan lokal', () => {
    delete process.env.VERCEL;
    delete require.cache[uploadPath];
    const upload = require('../../../middlewares/uploadMiddleware');

    expect(upload.limits.fileSize).toBe(5 * 1024 * 1024);

    upload.storage.getDestination({}, {}, (err, dest) => {
      expect(err).toBeNull();
      expect(dest).toBe(path.join(__dirname, '../../../public/uploads'));
    });

    upload.storage.getFilename({}, { originalname: 'Foto Snack.PNG' }, (err, filename) => {
      expect(err).toBeNull();
      expect(filename).toMatch(/^snack-\d+-\d+\.png$/);
    });
  });

  it('menggunakan direktori /tmp/nemusnack-uploads saat VERCEL=1', () => {
    process.env.VERCEL = '1';
    delete require.cache[uploadPath];
    const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(false);
    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);

    const upload = require('../../../middlewares/uploadMiddleware');

    expect(mkdirSpy).toHaveBeenCalledWith(path.join('/tmp', 'nemusnack-uploads'), { recursive: true });
    upload.storage.getDestination({}, {}, (err, dest) => {
      expect(err).toBeNull();
      expect(dest).toBe(path.join('/tmp', 'nemusnack-uploads'));
    });
    expect(existsSpy).toHaveBeenCalled();
  });

  it('menerima format gambar valid (JPG, PNG, WEBP) dan menolak format lain', () => {
    const upload = require('../../../middlewares/uploadMiddleware');

    const validFiles = [
      { originalname: 'kebab.jpg', mimetype: 'image/jpeg' },
      { originalname: 'piscok.jpeg', mimetype: 'image/jpeg' },
      { originalname: 'cireng.png', mimetype: 'image/png' },
      { originalname: 'jasuke.webp', mimetype: 'image/webp' }
    ];

    for (const file of validFiles) {
      upload.fileFilter({}, file, (err, accepted) => {
        expect(err).toBeNull();
        expect(accepted).toBe(true);
      });
    }

    const invalidFiles = [
      { originalname: 'script.svg', mimetype: 'image/svg+xml' },
      { originalname: 'doc.pdf', mimetype: 'application/pdf' },
      { originalname: 'spoofed.jpg', mimetype: 'text/plain' }
    ];

    for (const file of invalidFiles) {
      upload.fileFilter({}, file, (err) => {
        expect(err).toBeInstanceOf(Error);
        expect(err.message).toBe('Format file tidak didukung. Pilih JPG, PNG, atau WEBP.');
      });
    }
  });
});
