// @ts-nocheck
// El libro de visitas: cuánto juega cada persona. Solo lo abre la cuenta de ADMIN_OWNER_ID, con su sesión de Google; a
// cualquier otra se le responde 403 y no sale ni un nombre. Los identificadores internos no llegan al navegador.
import {env} from 'cloudflare:workers';
import {authenticated,json,failure} from '../../../../lib/http.mjs';
import {conNombres} from '../../../../lib/visitas-nombres.mjs';
export const dynamic='force-dynamic';
export async function GET(request){try{
 const owner=await authenticated(request);
 if(!env.ADMIN_OWNER_ID||owner!==env.ADMIN_OWNER_ID)return json({error:'Este libro no es tuyo.'},403);
 if(!env.PLAZA)return json({error:'La plaza no está disponible aquí.'},503);
 const [r,users]=await Promise.all([env.PLAZA.get(env.PLAZA.idFromName('plaza')).fetch('https://plaza/visitas'),env.DB.prepare('SELECT journal_owner,name FROM mj_users').all()]);
 if(!r.ok)throw Error('visitas');
 return json(conNombres(await r.json(),users.results));
}catch(e){return failure(e);}}
