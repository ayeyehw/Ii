import {journalOwner} from './session';
export function json(value,status=200,extra={}){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...extra}});}
export async function authenticated(request){const id=await journalOwner(request);if(!id)throw Object.assign(Error('Inicia sesión para continuar.'),{status:401});return id;}
export function sameOrigin(request){if(request.headers.get('origin')!==new URL(request.url).origin)throw Object.assign(Error('Origen no permitido.'),{status:403});}
export async function body(request,max=900000){if(!request.headers.get('content-type')?.startsWith('application/json'))throw Object.assign(Error('Formato inválido.'),{status:415});const raw=await request.text();if(new TextEncoder().encode(raw).length>max)throw Object.assign(Error('La solicitud es demasiado grande.'),{status:413});try{return JSON.parse(raw);}catch{throw Object.assign(Error('Datos inválidos.'),{status:400});}}
export function failure(error){return json({error:error.status?error.message:'No se pudo completar la operación. Vuelve a intentar.'},error.status||503);}
