// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../../lib/http.mjs';
import {gmailStatus,configureGmail,startGmail,finishGmail,syncGmail,disconnectGmail,runGmailJob} from '../../../../lib/gmail-server.mjs';
export const dynamic='force-dynamic';
export async function POST(request){try{const owner=await authenticated(request);sameOrigin(request);return json(await configureGmail(env.DB,env,owner,await body(request,2000)));}catch(e){return failure(e);}}
