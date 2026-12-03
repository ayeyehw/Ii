import vinext from "vinext";
import { defineConfig } from "vite";

// Mi Jornada en Cloudflare Workers: https://app.mijornada.workers.dev
// Los secretos (GMAIL_VAULT_KEY, GMAIL_JOB_TOKEN) se guardan con `wrangler secret put`, nunca aquí.
const SITE_ORIGIN = "https://app.mijornada.workers.dev";
const GOOGLE_CLIENT_ID =
  "228324033621-jb0ljnngkvhhticul7l8ja5qkc4ot3t9.apps.googleusercontent.com";

// PREVIEW=1: versión de prueba separada (preview.mijornada.workers.dev), sin base de datos ni tareas programadas.
const PREVIEW = process.env.PREVIEW === "1";
const workerConfig = {
  name: PREVIEW ? "preview" : "app",
  main: "./worker/index.ts",
  compatibility_date: "2026-05-15",
  compatibility_flags: ["nodejs_compat"],
  workers_dev: true,
  d1_databases: PREVIEW ? [] : [
    {
      binding: "DB",
      database_name: "mijornada-db",
      database_id: "081e3f30-3fb4-47c8-a7a1-43af7887c956",
      migrations_dir: "drizzle",
    },
  ],
  vars: {
    GOOGLE_CLIENT_ID,
    PUBLIC_SITE_ORIGIN: SITE_ORIGIN,
    // Clave pública VAPID para notificaciones (la privada es el secreto VAPID_PRIVATE_JWK).
    VAPID_PUBLIC_KEY: "BF8EsASjQ9jyCgi10rhtoA6YJFXhdgElftavL6B3G2gK7xCvFb4s97iwsxBsq5HqHNoPkYY1K73wFdyy3xgn9Jw",
  },
  // Plaza: sala en vivo (Durable Object con SQLite, disponible en el plan gratis).
  ...(PREVIEW ? {} : {
    durable_objects: { bindings: [{ name: "PLAZA", class_name: "PlazaRoom" }] },
    migrations: [{ tag: "v1", new_sqlite_classes: ["PlazaRoom"] }],
  }),
  triggers: { crons: PREVIEW ? [] : ["* * * * *"] },
  observability: { enabled: true },
};

export default defineConfig(async () => {
  const { cloudflare } = await import("@cloudflare/vite-plugin");
  return {
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: workerConfig,
      }),
    ],
  };
});
