import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import {GLTFLoader} from '../public/jornada/vendor/three/loaders/GLTFLoader.js';import {Texture,PropertyBinding,Box3,Vector3} from '../public/jornada/vendor/three/three.module.min.js';import {apartmentActors} from '../public/jornada/apartment-scene.js';
test('real apartment loads geometry, original-name actors and teleport animation',async()=>{
 const data=await fs.readFile(new URL('../public/jornada/models/apartment-capri-2d.glb',import.meta.url));
 // This Node test exercises the real loader and scene graph; GPU texture decoding is browser-only.
 const loader=new GLTFLoader();loader.register(()=>({name:'test_texture_decode',loadTexture:()=>Promise.resolve(new Texture())}));
 const gltf=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 const actors=apartmentActors(gltf);assert.ok(actors.capri);assert.ok(actors.portrait.isMesh);assert.notEqual(actors.portrait.name,'Capri 2D | Arte aprobado sin redibujar');assert.equal(actors.portrait.userData.name,'Capri 2D | Arte aprobado sin redibujar');assert.equal(actors.portrait.name,PropertyBinding.sanitizeNodeName('Capri 2D | Arte aprobado sin redibujar'));assert.ok(gltf.animations.some(a=>a.tracks.length));const size=new Box3().setFromObject(gltf.scene).getSize(new Vector3());assert.ok(size.x>7&&size.z>7);console.log('Actors resolved:',actors.portrait.name,'; room bounds:',size.toArray());
});
