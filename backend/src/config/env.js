process.loadEnvFile();

export const env = {
  PORT: process.env.PORT ?? 3000,
  CORS_ORIGIN: process.env.CORS_ORIGIN ,
  PGHOST: process.env.PGHOST ,
  PGPORT: process.env.PGPORT ,
  PGUSER: process.env.PGUSER ,
  PGPASSWORD: process.env.PGPASSWORD ,
  PGDATABASE: process.env.PGDATABASE ,

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '1000h',

  MP_ACCESS_TOKEN: process.env.MP_ACCESS_TOKEN,
  FRONTEND_URL: process.env.FRONTEND_URL ,
  BACKEND_URL: process.env.BACKEND_URL
};

// Si falta el secreto, el servidor no arranca (mejor fallar ahora que firmar tokens inseguros)
if (!env.JWT_SECRET) {
  throw new Error('Falta JWT_SECRET en el archivo .env');
}
