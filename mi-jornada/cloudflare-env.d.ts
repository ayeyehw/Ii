declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    GOOGLE_CLIENT_ID?: string;
    PUBLIC_SITE_ORIGIN?: string;
    GMAIL_VAULT_KEY?: string;
    GMAIL_JOB_TOKEN?: string;
  }
}
