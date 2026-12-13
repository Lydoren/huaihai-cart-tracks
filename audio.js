// 《淮海车辙》原声音景。每句八拍，D 宫五声，音级 0 为 D3，5 为 D4。
(() => {
  'use strict';

  // 低音、拨弦应答、箫。各声部以 [起拍, 音级, 时值] 记谱。
  const bars = {
    a: [0, [[1,3],[2.5,6],[4,5],[6.5,3]], [[.5,8,1.3],[2,9,.48],[2.5,8,.48],[3,7,1.8],[5,6,.86],[6,5,1.6]]],
    b: [3, [[1.5,7],[3,6],[4,1],[5,3],[6,6]], [[0,3,1.2],[1.5,5,.5],[2,6,2],[4.5,7,.86],[5.5,6,.5],[6,5,1.4]]],
    c: [4, [[1,7],[2.5,9],[4,3],[5.5,6]], [[.5,7,1.3],[2,8,.44],[2.5,9,.45],[3,10,1.6],[5,9,1],[6,8,1.6]]],
    d: [0, [[1,3],[2,5],[4,0],[5,3],[7,8]], [[0,7,1.4],[1.5,6,.42],[2,3,.82],[3,5,2.75]]],
    e: [4, [[1,7],[1.5,8],[2,9],[3.5,7],[4,3],[5,6],[6,5]], []],
    f: [3, [[.5,6],[2,8],[4,0],[4.5,3],[5,5],[6.5,6]], []],
    g: [1, [[1,3],[2,6],[4,3],[5.5,5]], [[.5,6,1.8],[3,5,.82],[4,3,2.7]]],
    h: [4, [[2,7],[3,6],[4,2],[6,5]], [[1,4,.87],[2,5,1.5],[4.5,7,.4],[5,6,.85],[6,4,1.65]]],
    i: [0, [[1.5,3],[3,5],[5,8]], []],
    j: [4, [[1,7],[2.5,8],[4,0],[5,3]], [[.5,9,1.1],[2,8,.93],[3,7,.85],[4,5,3.4]]]
  };
  // 速度、风声、乐句顺序。下划线留一整句给环境声。
  const score = {
    cover: [64, .51, 'abcd_if_'],
    load: [79, .38, 'efaid_e_'],
    out: [80, .83, 'abefcd_fea_d'],
    station: [57, .28, 'i_gih_i_'],
    back: [62, .60, 'hgi_ebhdi_g_'],
    end: [66, .42, 'acjd_i_aij__']
  };

  let ctx, master, room, noise, air, gravel;
  let location = 'cover', muted = false, paused = false, interval = 0, sleeping = 0;
  let speed = 0, rough = 0, stepTime = 0, steps = 0, roll = 0, next = 0, bar = 0;
  const events = [];
  const hz = n => 146.8324 * 2 ** (([0,2,4,7,9][n % 5] + 12 * Math.floor(n / 5)) / 12);
  const vary = (a, b) => a + Math.random() * (b - a);
  const clamp = n => Math.min(1, Math.max(0, +n || 0));
  const gain = (level, to) => {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(to);
    return g;
  };

  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context();
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14;
    limit.knee.value = 12;
    limit.ratio.value = 5;
    limit.connect(ctx.destination);
    master = gain(0, limit);

    // 生成一段双声道短混响，模拟院墙与空旷田野的反射。
    const rate = ctx.sampleRate;
    const impulse = ctx.createBuffer(2, Math.floor(rate * 1.6), rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = Math.floor(rate * .036); i < data.length; ++i) {
        data[i] = vary(-1, 1) * (1 - i / data.length) ** 3.5;
      }
    }
    const echo = ctx.createConvolver();
    echo.buffer = impulse;
    echo.connect(master);
    room = gain(.25, echo);

    noise = ctx.createBuffer(1, rate * 4, rate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = vary(-1, 1);
    air = gain(0, master);
    gravel = gain(0, master);
    const wind = hiss(0, 0, 250, .63, air);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = .104;
    lfo.connect(gain(109, wind.frequency));
    lfo.start();
    hiss(0, 0, 670, .92, gain(.24, air));
    hiss(0, 0, 145, 1.1, gravel);
    ctx.onstatechange = syncClock;
    setScene(location, true);
  }

  // 零时长仅用于常驻风声和车轮底噪。一次性声源全部按包络终点停止。
  function hiss(t, length, freq, q, to) {
    const s = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    s.buffer = noise;
    s.loop = true;
    s.connect(filter).connect(to);
    s.start(t, vary(0, 4));
    if (length) s.stop(t + length);
    return filter;
  }

  function envelope(t, duration, level, attack, pan = 0, wet = false) {
    const out = ctx.createStereoPanner();
    out.pan.value = pan;
    out.connect(master);
    if (wet) out.connect(room);
    const amp = gain(0, out);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + duration);
    return amp;
  }

  function tone(t, duration, f, end, to) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    osc.connect(to);
    osc.start(t);
    osc.stop(t + duration);
    return osc;
  }

  function pluck(t, n, volume) {
    const f = hz(n);
    const length = n < 5 ? 3.7 : 2.4;
    const amp = envelope(t, length, volume, .01, -.22, true);
    tone(t, length, f, f * .999, amp);
    tone(t, length, f * 2.003, f * 2, gain(.33, amp));
    tone(t, .82, f * 3.006, f * 3.003, envelope(t, .82, volume * .15, .005, -.22));
    hiss(t, .12, f * 4, .72, envelope(t, .12, volume * .44, .004, -.22));
  }

  function flute(t, n, len) {
    const f = hz(n);
    const volume = vary(.045, .062) * (n > 7 ? .82 : 1);
    const attack = Math.min(.16, len * .44);
    const amp = envelope(t, len + .24, volume, attack, .18, true);
    amp.gain.linearRampToValueAtTime(volume * .68, t + len * .86);
    const pipe = tone(t, len + .24, f, f, amp);
    pipe.detune.setValueAtTime(vary(-54, -13), t);
    pipe.detune.linearRampToValueAtTime(0, t + attack);
    const vibrato = tone(t, len + .24, 4.6, 5.2, gain(5, pipe.detune));
    const overtone = tone(t, len + .24, f * 2, f * 2, gain(.1, amp));
    vibrato.connect(gain(5, overtone.detune));
    hiss(t, len + .24, f * 2.6, .74, gain(.33, amp));
  }

  function queueBar() {
    const [tempo, , sequence] = score[location];
    const beat = 60 / tempo;
    const notes = bars[sequence[bar++ % sequence.length]];
    if (notes) {
      const [bass, part, melody] = notes;
      events.push([next, bass, 0, .082]);
      for (const [i, n] of part) events.push([next + beat * i, n, 0, vary(.038, .059)]);
      for (const [i, n, duration] of melody) events.push([next + beat * i, n, beat * duration]);
      events.sort((a, b) => a[0] - b[0]);
    }
    next += 8 * beat;
  }

  function burst(t, d, f, level, pan = 0) {
    hiss(t, d, f, .82, envelope(t, d, level, Math.min(.047, d * .15), pan));
  }
  function knock(t, f, level, d = .23) {
    const amp = envelope(t, d, level, .004);
    tone(t, d, f, f * .61, amp);
    tone(t, d, f * 2.71, f * 2.5, gain(.27, amp));
    burst(t, d * .6, f * 4, level);
  }
  function walk(t) {
    const side = steps++ % 2 ? -.29 : .28;
    const weight = (.4 + .6 * roll) * vary(.88, 1.1);
    burst(t, .24, 220, weight * .44, side);
    burst(t + .028, .34, vary(750, 1510), weight * .114, side);
    if (steps % 3 === 1) {
      const d = vary(.24, .41);
      const f = vary(302, 395);
      const amp = envelope(t, d, weight * .023, .052, .08);
      tone(t, d, f, f * .67, amp);
      tone(t, d, f * 1.98, f * 1.35, gain(.35, amp));
      hiss(t, d, f * 1.1, 7, gain(2, amp));
    }
    if (rough > .18) knock(t + .077, vary(96, 142), weight * rough * .076);
    stepTime = t + vary(.94, 1.06) / (.69 + 1.71 * roll);
  }

  function tick() {
    const now = ctx.currentTime;
    if (next < now - .25) next = now + .05;
    if (next < now + .12) queueBar();
    while (events.length && events[0][0] < now + .12) {
      const [t, n, d, volume] = events.shift();
      if (t < now - .09) continue;
      if (d) flute(Math.max(t, now), n, d);
      else pluck(Math.max(t, now), n, volume);
    }
    roll += (speed - roll) * .33;
    gravel.gain.setTargetAtTime(roll * (.16 + .26 * rough), now, .08);
    if (roll > .055 && stepTime < now + .08) walk(Math.max(now, stepTime));
  }

  function setScene(name, force = false) {
    if (!Object.hasOwn(score, name) || (!force && name === location)) return;
    location = name;
    bar = roll = stepTime = steps = speed = rough = events.length = 0;
    if (!ctx) return;
    const now = ctx.currentTime;
    next = now + .34;
    gravel.gain.setTargetAtTime(0, now, .07);
    air.gain.setTargetAtTime(.139 * score[name][1], now, .95);
  }

  const effects = {
    tap(t) { knock(t, 415, .051, .107); },
    bag(t) { burst(t, .48, 560, .34); knock(t + .11, 98, .16, .46); burst(t + .16, .29, 1150, .105); },
    plank(t) { knock(t, 195, .136); knock(t + .13, 131, .158, .38); burst(t + .17, .51, 309, .21); },
    stamp(t) { burst(t, .15, 1300, .145); knock(t + .06, 155, .18, .35); },
    bump(t) { knock(t, 99, .119, .34); burst(t + .05, .42, 316, .36); },
    cloth(t) { burst(t, .85, 854, .174, -.22); burst(t + .26, .77, 544, .26, .19); },
    arrive(t) { pluck(t, 3, .081); pluck(t + .21, 6, .055); pluck(t + .61, 5, .092); }
  };
  const last = {};
  function fx(name) {
    if (!ctx || paused || muted || !Object.hasOwn(effects, name)) return;
    const now = ctx.currentTime;
    if (now - last[name] < (name === 'tap' ? .046 : .14)) return;
    last[name] = now;
    effects[name](now);
  }

  function syncClock() {
    if (!paused && !muted && ctx.state === 'running') {
      if (!interval) interval = setInterval(tick, 58);
    } else {
      clearInterval(interval);
      interval = 0;
    }
  }

  function sync() {
    if (!ctx) return;
    const off = muted || paused;
    clearTimeout(sleeping);
    master.gain.setTargetAtTime(off ? 0 : .82, ctx.currentTime, off ? .018 : .065);
    if (off) sleeping = setTimeout(() => ctx.suspend().catch(() => {}), 135);
    else if (ctx.state !== 'running') ctx.resume().catch(() => {});
    syncClock();
  }

  window.sound = {
    unlock() {
      try {
        if (!ctx) init();
        if (ctx && !muted && !paused && ctx.state !== 'running') sync();
        else if (ctx && !interval) sync();
      } catch { /* 音频不可用时保留无声游玩。 */ }
    },
    scene: name => setScene(name),
    drive(v, r) { speed = clamp(v); rough = clamp(r); },
    fx,
    mute(value) { if (muted !== !!value) { muted = !!value; sync(); } },
    pause(value) { if (paused !== !!value) { paused = !!value; sync(); } }
  };
})();
