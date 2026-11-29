// glTF retains author names in userData even when animation-safe names are sanitized.
export function apartmentActors(gltf){
 const named=name=>{let found;gltf.scene.traverse(object=>{if(object.userData?.name===name||object.name===name)found=object;});return found;};
 const capri=named('Capri_Teleport_Root'),node=named('Capri 2D | Arte aprobado sin redibujar');let portrait=node?.isMesh?node:null;
 if(node&&!portrait)node.traverse(object=>{if(!portrait&&object.isMesh)portrait=object;});
 if(!capri||!portrait)throw Error('La escena no contiene la Capri 2D esperada.');
 return {capri,portrait};
}
