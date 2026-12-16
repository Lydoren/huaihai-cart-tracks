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
    j: [4, [[1,7],[2.5,8],[4,0],[5,3]], [[.5,9,1.1],[2,8,.93],[3,7,.85],[4,5,3.4]]],
    k: [0, [[1,5],[2.5,6],[3,7],[5,3],[6.5,5]], [[.5,3,1.65],[3.5,4,1.3],[5,5,2.4]]],
    l: [3, [[1,6],[1.5,8],[3,6],[5.5,5],[6,3]], []],
    m: [4, [[.75,7],[1.5,8],[2,9],[3,7],[4,1],[5.5,6],[6,3],[7,5]], []],
    n: [0, [[.5,3],[1,5],[2.5,8],[4,5],[6,0]], [[0,8,1.4],[1.5,7,.51],[2,6,.9],[3,5,3.6]]]
  };
  // 速度、风声、乐句顺序、乐音强度、灯火强度。下划线留一整句给环境声。
  const score = {
    cover:    [64, .51, 'abcd_if_', 1, 0],
    prologue: [60, .30, 'k_i_l_g_', .78, .36],
    map:      [68, .15, 'li_e_i__', .63, .9],
    load:     [79, .42, 'efaid_e_', .81, 0],
    out:      [80, .81, 'abefcd_fea_d', .84, 0],
    work:     [82, .55, 'ml_fe_m_', .64, 0],
    station:  [57, .23, 'i_gih_i_', .71, .62],
    back:     [62, .59, 'hgi_ebhdi_g_', .74, 0],
    rescue:   [60, .10, 'ji_k__i_', .81, 1],
    end:      [66, .42, 'acjn', .95, 0]
  };

  let ctx, master, room, noise, dry, wet, wind, snow, gravel;
  let location = 'cover', muted = false, paused = false, interval = 0, sleeping = 0;
  let speed = 0, rough = 0, roll = 0, storm = 0, chill = 0;
  let distance = null, travelled = 0, foot = 0, axle = 0;
  let next = 0, bar = 0, lastTick = 0, atmosphere = 0, accent = 0;
  const events = [];
  const waves = {}, voices = new Set();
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

    // 一次性合成院墙的早期反射。短尾音在各场景间共用，避免反复创建卷积器。
    const rate = ctx.sampleRate;
    const impulse = ctx.createBuffer(2, Math.floor(rate * .48), rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let tail = 0;
      for (let i = Math.floor(rate * .018); i < data.length; ++i) {
        tail = .64 * tail + .36 * vary(-1, 1);
        data[i] = tail * (1 - i / data.length) ** 3.5;
      }
      for (const delay of [.024, .047, .081]) {
        data[Math.floor(rate * delay * (ch ? 1.13 : 1))] += .17 / delay;
      }
    }
    room = ctx.createConvolver();
    room.buffer = impulse;
    room.connect(master);

    // 谐波表只计算一次。每个音符只需要一个声源。
    const wave = (...p) => ctx.createPeriodicWave(new Float32Array(p.length), new Float32Array(p),
      { disableNormalization: true });
    waves.string = wave(0, 1, .31, .12, .045, 0, .016);
    waves.pipe = wave(0, 1, .115, .062, .012);
    waves.wood = wave(0, 1, .08, .21, 0, .052);
    waves.wheel = wave(0, 1, .36, .2, .08, .02);

    noise = ctx.createBuffer(1, rate * 4, rate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = vary(-1, 1);
    wind = bed(215, .82);
    snow = bed(620, 1.17);
    gravel = bed(145, 1.1);
    ctx.onstatechange = syncClock;
    setScene(location, true);
  }

  function stopAfter(source, end) {
    voices.add(source);
    source.onended = () => voices.delete(source);
    source.stop(end);
  }

  // 零时长只用于常驻风声和车轮底噪。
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
    if (length) stopAfter(s, t + length);
    return filter;
  }

  function bed(f, q) {
    const out = ctx.createStereoPanner();
    out.connect(master);
    const volume = gain(0, out);
    const filter = hiss(0, 0, f, q, volume);
    return (t, v, freq, pan, fade) => {
      volume.gain.setTargetAtTime(v, t, fade);
      filter.frequency.setTargetAtTime(freq, t, fade);
      out.pan.setTargetAtTime(pan, t, fade);
    };
  }

  function envelope(t, duration, level, attack, pan = 0, reflect = false) {
    const out = ctx.createStereoPanner();
    out.pan.value = pan;
    out.connect(dry);
    if (reflect) out.connect(wet);
    const amp = gain(0, out);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + duration);
    return amp;
  }

  function tone(t, duration, f, end, to, wave) {
    const osc = ctx.createOscillator();
    if (wave) osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    osc.connect(to);
    osc.start(t);
    stopAfter(osc, t + duration);
    return osc;
  }

  function pluck(t, n, volume, pan = -.22, length = n < 5 ? 3.7 : 2.4) {
    const f = hz(n);
    const amp = envelope(t, length, volume, .009, pan, true);
    const string = tone(t, length, f * 1.008, f * .999, amp, waves.string);
    string.frequency.exponentialRampToValueAtTime(f, t + .064);
    hiss(t, .12, f * 4, .72, envelope(t, .12, volume * .33, .004, pan));
  }

  function flute(t, n, len) {
    const f = hz(n);
    const volume = vary(.045, .062) * (n > 7 ? .82 : 1) * score[location][3];
    const attack = Math.min(.16, len * .44);
    const amp = envelope(t, len + .24, volume, attack, .18, true);
    amp.gain.linearRampToValueAtTime(volume * .68, t + len * .86);
    const pipe = tone(t, len + .24, f, f, amp, waves.pipe);
    pipe.detune.setValueAtTime(vary(-54, -13), t);
    pipe.detune.linearRampToValueAtTime(0, t + attack);
    if (len > .6) tone(t, len + .24, 4.6, 5.2, gain(5, pipe.detune));
    hiss(t, len + .24, f * 2.6, .74, gain(.33, amp));
  }

  function queueBar() {
    const [tempo, , sequence, level] = score[location];
    if (location === 'end' && bar === sequence.length) {
      next = Infinity;
      return;
    }
    const beat = 60 / tempo;
    const notes = bars[sequence[bar++ % sequence.length]];
    if (notes) {
      const [bass, part, melody] = notes;
      events.push([next, bass, 0, .082 * level]);
      for (const [i, n] of part) events.push([next + beat * i, n, 0, vary(.038, .059) * level]);
      for (const [i, n, duration] of melody) events.push([next + beat * i, n, beat * duration]);
      events.sort((a, b) => a[0] - b[0]);
    }
    next += 8 * beat;
  }

  function burst(t, d, f, level, pan = 0) {
    hiss(t, d, f, .82, envelope(t, d, level, Math.min(.047, d * .15), pan));
  }
  function knock(t, f, level, d = .23, pan = 0) {
    tone(t, d, f, f * .61, envelope(t, d, level, .004, pan, true), waves.wood);
    burst(t, d * .6, f * 4, level, pan);
  }

  function creak(t, level, pan) {
    const d = vary(.27, .48);
    const f = vary(280, 365);
    const amp = envelope(t, d, level, .051, pan, true);
    const wheel = tone(t, d, f, f * .68, amp, waves.wheel);
    wheel.frequency.linearRampToValueAtTime(f * 1.12, t + d * .19);
    hiss(t, d, f, 4.5, gain(2.4, amp));
  }

  // 人物每步 88，车轮半径 53，路面比例 1.12。按走过的距离触发，不追补卡帧漏掉的声音。
  function walk(t, dt) {
    const back = location === 'back';
    const side = back ? 1 : -1;
    roll += (speed - roll) * .49;
    gravel(t, roll * (.118 + .18 * rough), 129 + 42 * roll + 74 * rough, -.08 * side, .066);
    if (!speed) return;
    travelled = distance ?? (travelled + dt * speed * (back ? 185 : 212));
    const moved = travelled / 1.12;
    const stride = Math.floor((moved + 8) / 88);
    const rotation = Math.floor((moved + 173) / (Math.PI * 106));
    if (stride !== foot) {
      foot = stride;
      const pan = .15 * side + (foot % 2 ? -.12 : .12);
      const weight = (.44 + .56 * speed) * vary(.91, 1.09);
      burst(t, .24, 217, weight * .43, pan);
      burst(t + .027, .37, vary(790, 1230), weight * (.088 + chill * .048), pan);
      if (rough > .16) {
        knock(t + .069, vary(102, 146), weight * rough * .078, .24, -.12 * side);
        burst(t + .13, .16, 1160, rough * .072, -.09 * side);
      }
    }
    if (rotation !== axle) {
      axle = rotation;
      creak(t, (back ? .014 : .019) * (.59 + .41 * speed), -.08 * side);
    }
  }

  function crackle(t, level) {
    const pan = location === 'map' ? -.4 : .43;
    burst(t, .27, vary(556, 810), .068 * level, pan);
    burst(t + .018, .074, vary(1260, 2530), .037 * level, pan);
    if (Math.random() > .5) burst(t + .13, .266, 371, .094 * level, pan);
  }

  function ambience(t) {
    const [, air, , , lamp] = score[location];
    // 两股不同时相的风横穿左右声道。屋内高频被门窗挡住。
    chill += (storm - chill) * .21;
    const drift = Math.sin(t * .83);
    const gust = .69 + .22 * Math.sin(t * .51) + .14 * Math.sin(t * 1.22);
    const cold = air * (1 + .59 * chill);
    wind(t, .153 * cold * gust + lamp * .021, 194 + 59 * drift + 130 * chill,
      .47 * Math.sin(t * .29), .38);
    snow(t, .042 * cold * (1.35 - .76 * gust) * (1 + chill),
      576 + 212 * drift + 453 * chill, -.55 * Math.sin(t * .40), .25);
    atmosphere = t + .16;
    if (t < accent) return;
    if (lamp) {
      crackle(t, lamp);
      accent = t + vary(.41, 2.24);
    } else if (location === 'end') {
      // 最后一声琴音落尽，另一辆木车从远处经过。
      if (next === Infinity) {
        creak(t, .010, -.54);
        creak(t + 1.86, .007, .03);
        creak(t + 3.77, .004, .57);
        accent = Infinity;
      }
    } else {
      if (location === 'work') knock(t, 163, .028, .39, -.63);
      else if (location === 'cover' || location === 'out' || location === 'load') creak(t, .007, .64);
      else burst(t, 1.25, 420, .058 + chill * .053, -.59);
      accent = t + vary(6.6, 13);
    }
  }

  function tick() {
    const now = ctx.currentTime;
    const dt = Math.min(now - lastTick, .16);
    lastTick = now;
    if (next < now - .25) next = now + .05;
    if (next < now + .12) queueBar();
    while (events.length && events[0][0] < now + .12) {
      const [t, n, d, volume] = events.shift();
      if (t < now - .09) continue;
      if (d) flute(Math.max(t, now), n, d);
      else pluck(Math.max(t, now), n, volume);
    }
    if (now >= atmosphere) ambience(now);
    if (speed || roll > .001) walk(now, dt);
  }

  function setScene(name, force = false) {
    if (!Object.hasOwn(score, name) || (!force && name === location)) return;
    location = name;
    bar = roll = speed = rough = foot = axle = travelled = events.length = 0;
    distance = null;
    if (!force) storm = chill = 0;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (dry) {
      // 一并淡出旧场景已排程、尚未发声的音符和音效。
      dry.gain.setTargetAtTime(0, now, .018);
      wet.gain.setTargetAtTime(0, now, .018);
      for (const source of voices) source.stop(now + .11);
      voices.clear();
    }
    dry = gain(1, master);
    wet = gain(score[name][4] ? .36 : .23, room);
    lastTick = atmosphere = now;
    accent = now + (score[name][4] ? .27 : 3.8);
    next = now + .34;
    gravel(now, 0, 140, 0, .04);
    ambience(now);
  }

  const effects = {
    tap(t) { knock(t, 415, .051, .107); },
    bag(t) { burst(t, .48, 560, .34); knock(t + .11, 98, .16, .46); burst(t + .16, .29, 1150, .105); },
    plank(t) { knock(t, 195, .136); knock(t + .13, 131, .158, .38); burst(t + .17, .51, 309, .21); },
    stamp(t) { burst(t, .15, 1300, .145); knock(t + .06, 155, .18, .35); },
    bump(t) { knock(t, 99, .119, .34); burst(t + .05, .42, 316, .36); },
    cloth(t) { burst(t, .85, 854, .174, -.22); burst(t + .26, .77, 544, .26, .19); },
    arrive(t) { pluck(t, 3, .073); pluck(t + .17, 6, .052); pluck(t + .47, 5, .083); },
    correct(t) { pluck(t, 5, .061, -.12, 1.08); pluck(t + .13, 8, .047, .14, 1.63); },
    wrong(t) { knock(t, 238, .063, .27); knock(t + .155, 157, .061, .34); },
    rope(t) {
      const fibre = hiss(t, .59, 405, 1.35, envelope(t, .59, .183, .17, -.09));
      fibre.frequency.exponentialRampToValueAtTime(1180, t + .29);
      tone(t + .108, .38, 149, 319, envelope(t + .108, .38, .029, .114, .08), waves.wheel);
      knock(t + .294, 176, .074, .24, .12);
    },
    lantern(t) {
      knock(t, 259, .035, .15, -.15);
      tone(t + .04, 1.32, 878, 879, envelope(t + .04, 1.32, .021, .009, .11, true));
      tone(t + .05, .71, 1413, 1412, envelope(t + .05, .71, .009, .007, .11));
      crackle(t + .29, 1.24);
    },
    turn(t) {
      burst(t, .64, 354, .196, -.37);
      burst(t + .134, .7, 856, .12, .09);
      burst(t + .27, .59, 426, .175, .39);
    }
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
    drive(v, r, d) {
      speed = clamp(v);
      rough = clamp(r);
      distance = Number.isFinite(d) ? d : null;
    },
    weather(value) { storm = clamp(value); },
    fx,
    mute(value) { if (muted !== !!value) { muted = !!value; sync(); } },
    pause(value) { if (paused !== !!value) { paused = !!value; sync(); } }
  };
})();
