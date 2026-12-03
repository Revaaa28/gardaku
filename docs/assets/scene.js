/* GARDAKU hero scene — a vault dial, a gold limit ring, flowing token particles.
   Loop story: calm flow -> surge over the limit -> freeze -> sweep to the cold vault -> reset.
   Pauses when off-screen. Falls back to a static logo panel if WebGL is unavailable. */
(function () {
  var canvas = document.getElementById('scene');
  var captionEl = document.getElementById('stageCaption');
  var fallbackEl = document.getElementById('stageFallback');

  function showFallback() {
    if (canvas) canvas.style.display = 'none';
    if (fallbackEl) fallbackEl.style.display = 'block';
    if (captionEl) captionEl.textContent = 'Set a limit once. GARDAKU guards the rest.';
  }

  if (typeof THREE === 'undefined') { showFallback(); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { showFallback(); return; }
  if (!renderer) { showFallback(); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 2, 0.1, 100);
  camera.position.set(0, 0.6, 9.2);
  camera.lookAt(0.4, 0, 0);

  /* ---------- lights ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  var key = new THREE.DirectionalLight(0xffffff, 0.95);
  key.position.set(3, 5, 6);
  scene.add(key);
  var goldLight = new THREE.PointLight(0xE0A81C, 0.9, 20);
  goldLight.position.set(-1.7, 0.3, 3);
  scene.add(goldLight);

  var PETROL = new THREE.Color(0x185A77);
  var PETROL_DARK = new THREE.Color(0x0B2230);
  var ICE = new THREE.Color(0xCFE9F6);
  var GOLD = 0xE0A81C;

  /* ---------- the vault dial ---------- */
  var dial = new THREE.Group();
  dial.position.set(-1.7, 0.35, 0);
  scene.add(dial);

  var dialMat = new THREE.MeshStandardMaterial({ color: PETROL.clone(), metalness: 0.55, roughness: 0.35 });
  var dialRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.30, 24, 72), dialMat);
  dial.add(dialRing);

  var plateMat = new THREE.MeshStandardMaterial({ color: PETROL_DARK.clone(), metalness: 0.3, roughness: 0.6 });
  var plate = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.18, 48), plateMat);
  plate.rotation.x = Math.PI / 2;
  plate.position.z = -0.08;
  dial.add(plate);

  // gold tick marks on the dial face
  var tickMat = new THREE.MeshBasicMaterial({ color: GOLD });
  for (var i = 0; i < 12; i++) {
    var a = (i / 12) * Math.PI * 2;
    var tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, i % 3 === 0 ? 0.22 : 0.12, 0.05), tickMat);
    tick.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.31);
    tick.rotation.z = a + Math.PI / 2;
    dial.add(tick);
  }

  // needle (pivot at centre)
  var needleGroup = new THREE.Group();
  needleGroup.position.z = 0.30;
  dial.add(needleGroup);
  var needleGeo = new THREE.BoxGeometry(0.10, 1.18, 0.08);
  needleGeo.translate(0, 0.46, 0);
  var needle = new THREE.Mesh(needleGeo, new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.8, roughness: 0.3, emissive: 0x6b4e00 }));
  needleGroup.add(needle);
  var hub = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), needle.material);
  hub.position.z = 0.30;
  dial.add(hub);

  /* ---------- the limit ring ---------- */
  var ringMat = new THREE.MeshStandardMaterial({ color: GOLD, emissive: 0xE0A81C, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.4 });
  var limitRing = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.035, 12, 100), ringMat);
  limitRing.position.copy(dial.position);
  scene.add(limitRing);

  /* ---------- the cold vault ---------- */
  var vault = new THREE.Group();
  vault.position.set(3.6, -1.2, 0);
  scene.add(vault);
  var vaultMat = new THREE.MeshStandardMaterial({ color: PETROL.clone(), metalness: 0.5, roughness: 0.4 });
  var vaultBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), vaultMat);
  vault.add(vaultBox);
  var edgeMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.65 });
  var vaultEdges = new THREE.LineSegments(new THREE.EdgesGeometry(vaultBox.geometry), edgeMat);
  vault.add(vaultEdges);
  var vaultTop = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), needle.material);
  vaultTop.position.y = 0.58;
  vault.add(vaultTop);

  /* ---------- flowing token particles ---------- */
  function makePoints(n, size, color, opacity) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    var mat = new THREE.PointsMaterial({
      color: color, size: size, transparent: true, opacity: opacity,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    var pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    return pts;
  }

  var FLOW_N = 240;
  var flow = makePoints(FLOW_N, 0.095, GOLD, 0.9);
  var flowSeeds = [];
  for (var j = 0; j < FLOW_N; j++) {
    flowSeeds.push({ s: Math.random(), ly: (Math.random() - 0.5) * 1.1, lz: (Math.random() - 0.5) * 0.9, ph: Math.random() * 6.28 });
  }

  var SWEEP_N = 90;
  var sweep = makePoints(SWEEP_N, 0.13, 0xFFD964, 0.0);
  var SWEEP_P0 = new THREE.Vector3(-1.3, 0.55, 0.3);
  var SWEEP_P1 = new THREE.Vector3(1.1, 2.6, 0);
  var SWEEP_P2 = new THREE.Vector3(3.6, -0.55, 0);
  function bezier(out, p0, p1, p2, t) {
    var u = 1 - t;
    out.set(
      u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z
    );
  }

  /* ---------- the loop ---------- */
  var LOOP = 14;
  var CAPTIONS = [
    [4.5, 'Coins move in and out. Small moves are fine.'],
    [6.5, 'A thief pulls out 500 GTT — way over the limit of 100!'],
    [9.0, 'GARDAKU fires. The vault freezes itself.'],
    [12.5, 'What is left — 450 GTT — flies to the safe cold address.'],
    [14.01, 'The vault stays locked. The money is safe.']
  ];
  var lastCaption = '';
  function setCaption(txt) {
    if (txt !== lastCaption && captionEl) { captionEl.textContent = txt; lastCaption = txt; }
  }
  function phaseAt(t) {
    if (t < 4.5) return 'calm';
    if (t < 6.5) return 'surge';
    if (t < 9.0) return 'freeze';
    if (t < 12.5) return 'sweep';
    return 'reset';
  }
  function frostAt(t, phase) {
    if (phase === 'freeze') return Math.min(1, (t - 6.5) / 1.0);
    if (phase === 'sweep') return 1;
    if (phase === 'reset') return Math.max(0, 1 - (t - 12.5) / 1.3);
    return 0;
  }

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect >= 1.6 ? 9.2 : camera.aspect >= 1.15 ? 11.2 : 13.5;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  var flowT = 0;
  var needleAngle = -0.5;
  var tmpColor = new THREE.Color();
  var tmpV = new THREE.Vector3();

  function renderFrame(elapsed) {
    var t = elapsed % LOOP;
    var phase = phaseAt(t);
    for (var c = 0; c < CAPTIONS.length; c++) {
      if (t < CAPTIONS[c][0]) { setCaption(CAPTIONS[c][1]); break; }
    }

    /* flow speed by phase */
    var speed = phase === 'calm' ? 1 : phase === 'surge' ? 2.6 : phase === 'freeze' ? 0 : phase === 'sweep' ? 0.3 : 0.7;
    flowT += 0.016 * speed;
    var pos = flow.geometry.attributes.position.array;
    for (var k = 0; k < FLOW_N; k++) {
      var sd = flowSeeds[k];
      var x = -6.8 + ((sd.s * 13.6 + flowT * 1.35) % 13.6);
      pos[k * 3] = x;
      pos[k * 3 + 1] = -0.55 + Math.sin(x * 0.55 + sd.ph) * 0.32 + sd.ly * 0.55;
      pos[k * 3 + 2] = sd.lz;
    }
    flow.geometry.attributes.position.needsUpdate = true;
    flow.material.size = phase === 'surge' ? 0.15 : 0.095;
    flow.material.opacity = phase === 'freeze' ? 0.45 : 0.9;

    /* frost */
    var f = frostAt(t, phase);
    tmpColor.copy(PETROL).lerp(ICE, f);
    dialMat.color.copy(tmpColor);
    dialMat.emissive = dialMat.emissive || new THREE.Color();
    dialMat.emissive.copy(ICE).multiplyScalar(f * 0.18);
    tmpColor.copy(PETROL_DARK).lerp(ICE, f * 0.55);
    plateMat.color.copy(tmpColor);

    /* dial + needle motion */
    dial.rotation.z += phase === 'calm' ? 0.0009 : 0;
    if (phase === 'surge') {
      dial.position.x = -1.7 + Math.sin(elapsed * 55) * 0.02;
      dial.position.y = 0.35 + Math.cos(elapsed * 47) * 0.02;
    } else {
      dial.position.x = -1.7; dial.position.y = 0.35;
    }
    var target = phase === 'calm' ? -0.55 + Math.sin(elapsed * 0.6) * 0.4
      : phase === 'surge' ? 1.2
      : 1.2;
    if (phase === 'calm') needleAngle += (target - needleAngle) * 0.05;
    else needleAngle += (target - needleAngle) * 0.12;
    needleGroup.rotation.z = -needleAngle;

    /* limit ring */
    ringMat.emissiveIntensity = phase === 'surge' ? 1.7 + Math.sin(elapsed * 26) * 0.8
      : phase === 'freeze' || phase === 'sweep' ? 1.1
      : 0.55 + Math.sin(elapsed * 2) * 0.15;
    limitRing.rotation.z -= 0.0016;

    /* sweep stream */
    var sp = sweep.geometry.attributes.position.array;
    if (phase === 'sweep') {
      var gp = (t - 9.0) / 3.5;
      sweep.material.opacity = 0.95;
      for (var m = 0; m < SWEEP_N; m++) {
        var off = (m / SWEEP_N) * 0.55;
        var p = Math.max(0, Math.min(1, gp * 1.55 - off));
        bezier(tmpV, SWEEP_P0, SWEEP_P1, SWEEP_P2, p);
        sp[m * 3] = tmpV.x; sp[m * 3 + 1] = tmpV.y; sp[m * 3 + 2] = tmpV.z;
      }
      edgeMat.opacity = 0.65 + 0.35 * Math.sin(gp * Math.PI);
    } else {
      sweep.material.opacity = 0;
      edgeMat.opacity = 0.65;
    }
    sweep.geometry.attributes.position.needsUpdate = true;

    /* cold vault idle motion */
    vault.position.y = -1.2 + Math.sin(elapsed * 0.9) * 0.07;
    vault.rotation.y = Math.sin(elapsed * 0.4) * 0.25;

    renderer.render(scene, camera);
  }

  if (reduced) {
    setCaption('Set a limit once. GARDAKU guards the rest.');
    renderFrame(1.2);
    return;
  }

  /* run only while the stage is on screen */
  var running = true, raf = null, start = null;
  function loop(ts) {
    if (!running) { raf = null; return; }
    if (start === null) start = ts;
    renderFrame((ts - start) / 1000);
    raf = requestAnimationFrame(loop);
  }
  function play() {
    if (raf === null && running) { start = null; raf = requestAnimationFrame(loop); }
  }
  function stop() {
    running = false;
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { running = true; play(); }
        else { stop(); }
      });
    }, { threshold: 0.05 }).observe(document.getElementById('stage'));
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stop(); }
    else { running = true; play(); }
  });
  play();
})();
