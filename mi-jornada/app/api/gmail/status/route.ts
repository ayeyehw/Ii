// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../../lib/http.mjs';
import {gmailStatus,configureGmail,startGmail,finishGmail,syncGmail,disconnectGmail,runGmailJob} from '../../../../lib/gmail-server.mjs';
export const dynamic='force-dynamic';
export async function GET(request){try{const owner=await authenticated(request);return json(await gmailStatus(env.DB,env,owner,request));}catch(e){return failure(e);}}
