// Almacén de fotos. Usa R2 (env.BUCKET) si existe; si no, guarda las fotos en D1 (tabla mj_blobs).
// Las fotos ya llegan comprimidas desde el navegador (JPEG, máx. 1600 px).
export const MAX_D1_BLOB=1_800_000;
export function photoStore(env){
 if(env.BUCKET)return env.BUCKET;
 const db=env.DB;
 return {
  async put(id,bytes,options){
   const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
   if(data.byteLength>MAX_D1_BLOB)throw Object.assign(Error('La foto es demasiado grande.'),{status:413});
   await db.prepare('INSERT INTO mj_blobs(id,mime,data) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET mime=excluded.mime,data=excluded.data').bind(id,options?.httpMetadata?.contentType||'application/octet-stream',data).run();
  },
  async get(id){
   const row=await db.prepare('SELECT data FROM mj_blobs WHERE id=?').bind(id).first();
   if(!row)return null;
   return {body:new Uint8Array(row.data)};
  },
  async delete(id){await db.prepare('DELETE FROM mj_blobs WHERE id=?').bind(id).run();},
 };
}
