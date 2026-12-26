// 《假装没看见》 A01–A04。只观察玩家指令与 Live.state，不接管战场或 DOM。
window.ChipGameFX = (() => {
  'use strict';
  const cooldown = { fire:.11, launch:.16, cash:.48, orbit:.22, block:.12, hit:.14 };
  function snapshot(x) {
    return {
      plans:x.plans, seconds:x.seconds, result:x.result, building:!!x.construction,
      launched:x.launched, sats:x.sats, landed:x.landed, earned:x.earned, returned:x.returned,
      wake:x.wake, held:x.grab?.held ? x.grab.touch : null,
      thrown:x.throws, sweeps:x.sweeps, swept:x.swept, blocks:x.blocks, hits:x.hits,
      damage:x.damage, destroyed:x.destroyed, shielded:x.shielded,
      gunShots:x.gunShots,cooldowns:x.gunShots==null?x.cooldowns.slice():null
    };
  }

  // button 为空时只处理键盘移动。自动聚焦和刷新不会调用这里。
  function feedback(button, a, b) {
    if (!button) {
      if (a.slot !== b.slot || a.focus !== b.focus) return 'select';
      return null;
    }
    const d = button.dataset;
    if (d.replay !== undefined || button.matches('.start')) return null;
    if (button.matches('.shade')) return a.page !== b.page ? 'back' : null;
    if (d.move) return a.slot !== b.slot ? 'select' : 'error';
    if (d.to === 'locked' || d.to === 'work') return 'error';
    if (d.to === 'range') return 'select';
    if (d.to === 'start' || d.to === 'battle') return 'back';
    if (d.to) return a.page === b.page ? 'error' : 'confirm';
    if (d.skip || d.upgrade) {
      if (b.claims <= a.claims) return 'error';
      return d.skip ? 'back' : b.cash > a.cash ? 'cash' : 'upgrade';
    }
    if (d.confirm || d.toggle) {
      if (b.page !== 'battle') return 'error';
      return d.confirm === 'build' ? 'start' : 'confirm';
    }
    if (d.music !== undefined) return 'confirm';
    return 'select';
  }

  function create(fx = window.ChipFX.create()) {
    let prev;
    const last = new Map();
    function reset(x) {
      fx.stop();
      last.clear();
      prev = snapshot(x);
    }
    function sync(x) {
      if (!prev || prev.plans !== x.plans || x.seconds < prev.seconds) {
        reset(x);
        return;
      }
      const a = prev;
      prev = snapshot(x);
      if (x.result) {
        if (!a.result) fx.stop();
        return;  // 结算交给 A05，避免最后一枚登月音与胜负短句重叠。
      }
      const now = x.seconds;
      if (now <= a.seconds) return;
      let count = 0;
      function emit(id) {
        if (count >= 2 || now - (last.get(id) ?? -Infinity) + 1e-7 < (cooldown[id] ?? .09)) return;
        last.set(id, now);
        count++;
        fx.play(id);
      }

      // A destroyed gun loses its cooldown in the very step it fires.
      // Count actual launches, including several simulation steps per render.
      const fired=x.gunShots!=null?x.gunShots>a.gunShots:x.cooldowns.some((v,i)=>v>a.cooldowns[i]+1e-7);
      if(fired&&x.destroyed>a.destroyed){
        for(const id of ['destroy','fire']){
          last.set(id,now);
          fx.play(id,true);
        }
        return;
      }
      // 按重要性分配同帧的两个位置。实际掉血才响受击，空地与工地免损。
      if (x.destroyed > a.destroyed) emit('destroy');
      else if (x.damage > a.damage) emit('hit');
      else if (x.shielded > a.shielded) emit('shield');
      if (a.wake == null && x.wake != null) emit('wake');
      if (x.earned > a.earned) emit('research');
      if (x.landed > a.landed) emit('land');
      if (a.building && !x.construction) emit('build');

      // 横扫同时计入 swept、blocks 和 throws，单发截击亦计入 blocks 和 throws。
      // 用差值扣除这些回弹，剩下的才是手里投出的物体，三枚流星合并一次。
      const blocked = x.blocks - a.blocks;
      const held = prev.held != null && prev.held !== a.held;
      if (x.sweeps > a.sweeps) emit('sweep');
      if (blocked > x.swept - a.swept) emit('swat');
      if (x.throws - a.thrown > blocked) {
        const style = x.cast?.style;
        emit(style === 'meteor' ? 'meteor' : style === 'pitch' ? 'fast' : 'throw');
      }
      if (held) emit('grab');
      if (x.hits > a.hits) emit('block');
      if (x.launched > a.launched) emit('launch');
      // 同一帧可同时有一颗卫星被抓走、另一颗入轨。
      if (x.sats + Number(held && x.grab.sat) > a.sats) emit('orbit');
      if (fired) emit('fire');
      if (x.earned === a.earned &&
          (Math.floor(now/15) > Math.floor(a.seconds/15) || x.returned > a.returned)) emit('cash');
    }
    function input(button, before, after) {
      const id = feedback(button, before, after);
      if (id) fx.play(id);
    }
    return { reset, sync, input, unlock:() => fx.unlock(), stop:() => fx.stop() };
  }

  return Object.freeze({ create });
})();
