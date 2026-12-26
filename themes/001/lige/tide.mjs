// Deliberately stylized jam rule, not an astronomical tide simulation.
export const TIDE_TIMING=Object.freeze({day:30,night:10,dusk:8,dawn:3});
const moons=[
  {name:'弯月',icon:'☾',light:.35,reach:9,damage:1},
  {name:'半月',icon:'◐',light:.65,reach:9,damage:2},
  {name:'满月',icon:'●',light:1,reach:9,damage:3},
];
export function tideModel(state){
  const moon=moons[Math.max(0,Math.min(2,state.round-1))];
  const high=state.phase==='high';
  const progress=high?Math.max(0,Math.min(1,(TIDE_TIMING.night-state.time)/TIDE_TIMING.night)):0;
  const wave=high?Math.sin(progress*Math.PI):0;
  const dusk=Math.max(0,Math.min(1,(TIDE_TIMING.dusk-state.time)/TIDE_TIMING.dusk));
  const dawn=state.round>1?Math.max(0,Math.min(1,1-(TIDE_TIMING.day-state.time)/TIDE_TIMING.dawn)):0;
  return {...moon,wave,edge:-.62+wave*(moon.reach+.12),night:high?1:Math.max(dusk,dawn)};
}
