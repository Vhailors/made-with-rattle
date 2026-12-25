import { Vector } from 'mathutils';
const S = C.scene;
const body = D.objects.get('maraca-body');
const root = D.objects.get('maraca');
// floor
bpy.ops.mesh.primitive_plane_add({size: 12, location: [0, 0, 0]});
const floor = C.active_object; floor.name = 'Floor';
const fm = D.materials.new('FloorMat'); fm.use_nodes = true;
const bsdf = fm.node_tree.nodes.get('Principled BSDF');
bsdf.inputs['Base Color'].default_value = params.floor;
bsdf.inputs['Roughness'].default_value = 0.85;
floor.data.materials.append(fm);
if (params.catcher) { floor.is_shadow_catcher = true; }
// lacquer on the maraca
const mm = body.active_material; mm.use_nodes = true;
const mb = mm.node_tree.nodes.get('Principled BSDF');
if (mb) { mb.inputs['Roughness'].default_value = 0.32; mb.inputs['Coat Weight'].default_value = 0.35; }
root.rotation_euler = [0, 0, params.spin];
root.location = [0, 0, params.plinthH];
if (params.plinthH > 0) {
  bpy.ops.mesh.primitive_cylinder_add({vertices: 48, radius: params.plinthR, depth: params.plinthH, location: [0, 0, params.plinthH / 2]});
  const pl = C.active_object; pl.name = 'Plinth';
  const pm = D.materials.new('PlinthMat'); pm.use_nodes = true;
  const pb = pm.node_tree.nodes.get('Principled BSDF');
  pb.inputs['Base Color'].default_value = params.plinth; pb.inputs['Roughness'].default_value = 0.4;
  pl.data.materials.append(pm);
  bpy.ops.object.shade_smooth({});
}
// key spot
const key = D.lights.new('Key', 'SPOT'); key.energy = params.keyW; key.color = [1.0, 0.78, 0.55];
key.spot_size = params.spot; key.spot_blend = 0.6; key.shadow_soft_size = 0.18;
const ko = D.objects.new('Key', key); S.collection.objects.link(ko);
ko.location = params.keyAt;
ko.rotation_euler = Vector([0, 0, 0.12 + params.plinthH]).sub(ko.location).to_track_quat('-Z', 'Y').to_euler();
// rim
const rim = D.lights.new('Rim', 'AREA'); rim.energy = params.rimW; rim.color = [1.0, 0.86, 0.7]; rim.size = 0.5;
const ro = D.objects.new('Rim', rim); S.collection.objects.link(ro);
ro.location = params.rimAt;
ro.rotation_euler = Vector([0, 0, 0.12]).sub(ro.location).to_track_quat('-Z', 'Y').to_euler();
// world
const w = D.worlds.new('Stage'); w.use_nodes = true; S.world = w;
w.node_tree.nodes.get('Background').inputs['Color'].default_value = params.world;
w.node_tree.nodes.get('Background').inputs['Strength'].default_value = 1.0;
// camera
const cd = D.cameras.new('Cam'); cd.lens = params.lens;
const co = D.objects.new('Cam', cd); S.collection.objects.link(co); S.camera = co;
co.location = params.cam;
co.rotation_euler = Vector(params.target).sub(co.location).to_track_quat('-Z', 'Y').to_euler();
S.render.film_transparent = !!params.catcher;
S.render.engine = 'CYCLES'; S.cycles.samples = params.samples; S.cycles.use_denoising = true;
S.view_settings.view_transform = 'AgX'; S.view_settings.look = params.look;
S.render.resolution_x = params.w; S.render.resolution_y = params.h;
const still = await ba.render.frame({path: params.out, attach: 'none'});
await ba.session.save({path: params.blend});
return {luma: still.stats ? still.stats.mean_luma : null, device: still.device};
