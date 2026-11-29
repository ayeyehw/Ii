// @ts-nocheck
import {startLogin} from '../../../../lib/google-login.mjs';
export const dynamic='force-dynamic';
export async function GET(r){return startLogin(r);}
