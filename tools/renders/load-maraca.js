await ba.session.reset({width: 1600, height: 1000, fps: 24});
bpy.ops.import_scene.gltf({filepath: params.root + '/maraca.glb'});
const objs = [...D.objects].filter(o => o.type === 'MESH');
const names = objs.map(o => o.name);
const info = await ba.scene.inspect({});
return {names, objects: info.objects ? info.objects.length : null, bounds: objs.map(o => o.dimensions ? [...o.dimensions] : null)};
