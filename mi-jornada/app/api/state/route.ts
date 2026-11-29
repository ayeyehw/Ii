// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,sameOrigin,body,json,failure} from '../../../lib/http.mjs';
import {readJournal,saveJournal,validateState,JournalError} from '../../../lib/journal.mjs';
export const dynamic='force-dynamic';
export async function GET(request){try{const owner=await authenticated(request),current=await readJournal(env.DB,owner);const closed=await env.DB.prepare("SELECT month FROM month_closures WHERE owner_id = ? AND status = 'closed'").bind(owner).all();return json({...current,closedMonths:closed.results.map(x=>x.month)});}catch(e){return failure(e);}}
export async function PUT(request){try{const owner=await authenticated(request);sameOrigin(request);const input=await body(request);let data;try{data=validateState(input.data);}catch(e){throw new JournalError(e.message);}return json(await saveJournal(env.DB,owner,data,input.baseRevision));}catch(e){return failure(e);}}
