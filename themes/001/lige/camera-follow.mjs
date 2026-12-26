import {WORLD} from './world.mjs';
// Ground-plane follow rig. Kept independent of rendering for frame-rate checks.
export function createFollowRig() {
  let owner, x=4.6, z=2.2, focusX=x, focusZ=z;
  return {
    update(player, dt, active=true) {
      if(owner!==player){owner=player;x=focusX=player.x;z=focusZ=player.y;}
      if(active){
        const overflow=d=>Math.sign(d)*Math.max(0,Math.abs(d)-.18);
        focusX+=overflow(player.x-focusX);focusZ+=overflow(player.y-focusZ);
        const a=1-Math.exp(-7*Math.max(0,dt));
        x+=(Math.max(WORLD.minX,Math.min(WORLD.maxX,focusX))-x)*a;
        z+=(Math.max(WORLD.minY,Math.min(WORLD.maxY,focusZ))-z)*a;
      }
      return {x,z};
    }
  };
}
