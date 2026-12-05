// Empaqueta dist/client dentro del Worker y lo sirve desde código.
// Motivo: así no hace falta el endpoint de subida de "assets" de Cloudflare.
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,relative,extname} from 'node:path';
import {createHash} from 'node:crypto';
const root='dist/client',server='dist/server';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2','.woff':'font/woff'};
const files={};
const PREVIEW=process.env.PREVIEW==='1';
(function walk(dir){for(const name of readdirSync(dir)){const p=join(dir,name);if(statSync(p).isDirectory())walk(p);else{if(!PREVIEW&&/theme-/.test(name))continue;const path='/'+relative(root,p).split('\\').join('/');let buf=readFileSync(p);if(!PREVIEW&&name.endsWith('.html'))buf=Buffer.from(buf.toString().replace(/<script src="\.\/theme-loader\.js[^"]*"><\/script>/g,''));files[path]=[types[extname(p).toLowerCase()]||'application/octet-stream',buf.toString('base64'),createHash('sha1').update(buf).digest('hex').slice(0,16)];}}})(root);
writeFileSync(join(server,'static-assets.js'),'export default '+JSON.stringify(files)+';\n');
writeFileSync(join(server,'entry.js'),`import app from './index.js';
export * from './index.js';
import files from './static-assets.js';
const cache=new Map();
function bytes(b64){let v=cache.get(b64);if(!v){const s=atob(b64);v=new Uint8Array(s.length);for(let i=0;i<s.length;i++)v[i]=s.charCodeAt(i);cache.set(b64,v);}return v;}
function serve(request){
 const url=new URL(request.url);if(request.method!=='GET'&&request.method!=='HEAD')return null;
 let path=decodeURIComponent(url.pathname);if(path.endsWith('/'))path+='index.html';
 const hit=files[path];if(!hit)return null;
 const immutable=path.startsWith('/_next/static/');
 // Archivos de la app: el navegador siempre comprueba si cambiaron (ETag) para no mezclar versiones.
 const etag='"'+hit[2]+'"',headers={'Content-Type':hit[0],'X-Content-Type-Options':'nosniff','Cache-Control':immutable?'public, max-age=31536000, immutable':'no-cache',ETag:etag};
 if(!immutable&&request.headers.get('If-None-Match')===etag)return new Response(null,{status:304,headers});
 return new Response(request.method==='HEAD'?null:bytes(hit[1]),{headers});
}
const ASSETS={fetch(input,init){const req=input instanceof Request?input:new Request(input,init);return serve(req)||new Response('Not found',{status:404});}};
export default {
 ...app,
 fetch(request,env,ctx){${PREVIEW?"const u=new URL(request.url);if(u.pathname==='/'||u.pathname==='/jornada/'&&!u.search)return Response.redirect(u.origin+'/jornada/?demo=1',302);":''}const hit=serve(request);if(hit)return hit;return app.fetch(request,{...env,ASSETS},ctx);},
};
`);
const cfgPath=join(server,'wrangler.json'),cfg=JSON.parse(readFileSync(cfgPath,'utf8'));
cfg.main='entry.js';delete cfg.assets;
writeFileSync(cfgPath,JSON.stringify(cfg));
console.log('inline-assets:',Object.keys(files).length,'archivos');
