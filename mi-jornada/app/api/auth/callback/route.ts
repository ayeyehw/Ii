// @ts-nocheck
import {finishLogin} from '../../../../lib/google-login.mjs';
export const dynamic='force-dynamic';
export async function GET(r){return finishLogin(r);}
