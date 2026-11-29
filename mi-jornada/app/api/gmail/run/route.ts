// @ts-nocheck
import {env} from 'cloudflare:workers';
import {json,failure} from '../../../../lib/http.mjs';
import {digest} from '../../../../lib/gmail-vault.mjs';
import {runGmailJob} from '../../../../lib/gmail-server.mjs';
export const dynamic='force-dynamic';
export async function POST(request){try{
 const expected=env.GMAIL_JOB_TOKEN,actual=request.headers.get('x-jornada-job-token');
 if(!expected||!actual||actual.length>512)return json({error:'Tarea no autorizada.'},403);
 const a=await digest(actual),b=await digest(expected);let difference=a.length^b.length;
 for(let i=0;i<a.length;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);
 if(difference)return json({error:'Tarea no autorizada.'},403);
 return json(await runGmailJob(env.DB,env));
}catch(e){return failure(e);}}
