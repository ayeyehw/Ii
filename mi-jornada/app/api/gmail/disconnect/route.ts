// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../../lib/http.mjs';
import {gmailStatus,syncGmail,disconnectGmail} from '../../../../lib/gmail-server.mjs';
export const dynamic='force-dynamic';
export async function POST(request){try{const owner=await authenticated(request);sameOrigin(request);return json(await disconnectGmail(env.DB,env,owner));}catch(e){return failure(e);}}
