import handler from "vinext/server/fetch-handler";
// @ts-ignore - módulo JS sin tipos
import { runGmailJob } from "../lib/gmail-server.mjs";
// @ts-ignore - módulo JS sin tipos
import { checkHealth } from "../lib/health.mjs";

const worker = {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    return handler.fetch(request, env, ctx);
  },
  // Sincronización de Gmail cada hora (sustituye la automatización que existía en ChatGPT).
  async scheduled(_event: ScheduledController, env: Cloudflare.Env, ctx: ExecutionContext) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const e = env as any;
    if (!e.GMAIL_VAULT_KEY || !e.DB) return;
    // Cada 30 minutos: revisar el estado y avisar a la persona administradora si algo falla.
    if (new Date(_event.scheduledTime).getUTCMinutes() % 30 === 0) {
      ctx.waitUntil(checkHealth(e.DB, e).catch((error: unknown) => console.error("health failed", error)));
    }
    ctx.waitUntil(
      runGmailJob(e.DB, e).then(
        (result: unknown) => console.log("gmail-job", JSON.stringify(result)),
        (error: unknown) => console.error("gmail-job failed", error),
      ),
    );
  },
};

export default worker;
