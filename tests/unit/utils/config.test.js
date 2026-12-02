describe('config modules (appConfig, db, gemini)', () => {
  const appConfigPath = require.resolve('../../../config/appConfig');
  const dbPath = require.resolve('../../../config/db');
  const geminiPath = require.resolve('../../../config/gemini');
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    delete require.cache[appConfigPath];
    delete require.cache[dbPath];
    delete require.cache[geminiPath];
  });

  it('appConfig membaca konfigurasi dari env dan menyediakan nilai default', () => {
    process.env.APP_NAME = 'NemuSnack Test';
    process.env.PORT = '4500';
    process.env.NODE_ENV = 'production';
    process.env.SESSION_SECRET = 'secret-prod';
    delete require.cache[appConfigPath];

    const config = require('../../../config/appConfig');
    expect(config.appName).toBe('NemuSnack Test');
    expect(config.port).toBe(4500);
    expect(config.env).toBe('production');
    expect(config.sessionSecret).toBe('secret-prod');

    delete process.env.APP_NAME;
    delete process.env.PORT;
    delete process.env.NODE_ENV;
    delete process.env.SESSION_SECRET;
    delete require.cache[appConfigPath];
    const defaultCfg = require('../../../config/appConfig');
    expect(defaultCfg.appName).toBe('NemuSnack');
    expect(defaultCfg.port).toBe(3000);
  });

  it('db mengekspor pool, fungsi query, mengaktifkan SSL saat DB_SSL=true, serta menangani error pool', async () => {
    process.env.DB_SSL = 'true';
    delete require.cache[dbPath];
    const db = require('../../../config/db');
    expect(db.pool.options.ssl).toEqual({ rejectUnauthorized: false });

    const poolQuerySpy = vi.spyOn(db.pool, 'query').mockResolvedValueOnce({ rows: [{ ok: 1 }] });
    const res = await db.query('SELECT 1 AS ok', []);
    expect(res.rows[0].ok).toBe(1);
    expect(poolQuerySpy).toHaveBeenCalledWith('SELECT 1 AS ok', []);

    db.pool.emit('error', new Error('idle client error'));
    expect(console.error).toHaveBeenCalledWith(
      'Unexpected error on idle PostgreSQL client:',
      expect.any(Error)
    );
  });

  it('gemini.js mendeteksi API key kosong, placeholder, dan API key valid beserta fallback unik', () => {
    process.env.GEMINI_API_KEY = '';
    delete require.cache[geminiPath];
    const emptyCfg = require('../../../config/gemini');
    expect(emptyCfg.isGeminiConfigured()).toBe(false);
    expect(emptyCfg.genAI).toBeNull();
    expect(console.warn).toHaveBeenCalled();

    process.env.GEMINI_API_KEY = 'your_gemini_api_key_here';
    delete require.cache[geminiPath];
    const placeholderCfg = require('../../../config/gemini');
    expect(placeholderCfg.isGeminiConfigured()).toBe(false);
    expect(placeholderCfg.genAI).not.toBeNull();

    process.env.GEMINI_API_KEY = 'AIzaTestValidKey123';
    process.env.GEMINI_MODEL = 'gemini-flash-lite-latest';
    delete require.cache[geminiPath];
    const validCfg = require('../../../config/gemini');
    expect(validCfg.isGeminiConfigured()).toBe(true);
    expect(validCfg.FALLBACK_MODELS.length).toBe(new Set(validCfg.FALLBACK_MODELS).size);
  });
});
