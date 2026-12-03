import handler from "vinext/server/fetch-handler";
// @ts-ignore - módulo JS sin tipos
import { runGmailJob } from "../lib/gmail-server.mjs";
// @ts-ignore - módulo JS sin tipos
import { checkHealth } from "../lib/health.mjs";
// @ts-ignore - módulo JS sin tipos
import { PlazaRoom } from "../lib/plaza-room.mjs";
// @ts-ignore - módulo JS sin tipos
import { validLook } from "../lib/plaza-core.mjs";
import { user } from "../lib/session";

export { PlazaRoom };

// Plaza: autentica la sesión y entrega la identidad al Durable Object en cabeceras internas.
async function plazaSocket(request: Request, env: Cloudflare.Env): Promise<Response> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = env as any;
  if (!e.PLAZA) return new Response("La plaza no está disponible aquí.", { status: 503 });
  if (request.headers.get("Upgrade") !== "websocket") return new Response("Se esperaba WebSocket", { status: 426 });
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Origen no permitido.", { status: 403 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const u: any = await user(request);
  if (!u) return new Response("Inicia sesión para continuar.", { status: 401 });
  const owner = u.journal_owner;
  let look = null;
  try {
    const row = await e.DB.prepare("SELECT look FROM plaza_avatars WHERE owner_id = ?").bind(owner).first();
    if (row) look = validLook(JSON.parse(row.look));
  } catch { /* tabla aún no creada */ }
  const headers = new Headers(request.headers);
  headers.set("X-Plaza-Owner", owner);
  headers.set("X-Plaza-Name", encodeURIComponent(u.name || ""));
  headers.set("X-Plaza-Look", JSON.stringify(look));
  headers.set("X-Plaza-Admin", e.ADMIN_OWNER_ID && owner === e.ADMIN_OWNER_ID ? "1" : "0");
  // La página de la casa se conecta con ?casa=mia o ?casa=<id> para entrar directo a una casa.
  const casa = new URL(request.url).searchParams.get("casa") || "";
  if (/^(mia|[0-9a-f]{8})$/.test(casa)) headers.set("X-Plaza-Casa", casa);
  else headers.delete("X-Plaza-Casa");
  return e.PLAZA.get(e.PLAZA.idFromName("plaza")).fetch(new Request(request.url, { headers }));
}

const worker = {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    if (new URL(request.url).pathname === "/api/plaza/ws") return plazaSocket(request, env);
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
