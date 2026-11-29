// @ts-nocheck
import {env} from 'cloudflare:workers';
import {authenticated,json,failure} from '../../../lib/http.mjs';
import {healthReport} from '../../../lib/health.mjs';
export const dynamic='force-dynamic';
export async function GET(request){try{const owner=await authenticated(request);if(!env.ADMIN_OWNER_ID||owner!==env.ADMIN_OWNER_ID)return json({admin:false});return json({admin:true,...await healthReport(env.DB)});}catch(e){return failure(e);}}
