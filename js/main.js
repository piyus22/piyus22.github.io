(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("gl");
  const open = [...document.querySelectorAll(".hero, .ch, .end")];
  const texts = open.map((e) => (e.matches(".ch") ? e.querySelector(".t") : null));
  const win = document.querySelector(".win"),
    medal = document.querySelector(".medal");
  const ease = (v) => ((v = Math.min(1, Math.max(0, v))), v * v * (3 - 2 * v));
  const mix = (a, p) => {
    const i = Math.min(a.length - 2, Math.floor(p));
    return a[i] + (a[i + 1] - a[i]) * (p - i);
  };
  // A phone held sideways keeps its words on the left and the helix on the right, whatever its width.
  const sideways = matchMedia("(orientation: landscape) and (max-height: 500px) and (pointer: coarse)");
  const small = () => W <= 860 || sideways.matches;
  const upright = () => W <= 860 && !sideways.matches;
  const rest = (ms = 0) => new Promise((r) => setTimeout(r, ms));

  // Page positions are measured once and again only when the layout changes, never while scrolling.
  let W = 0,
    H = 0,
    mid = [],
    box = [],
    medalBox = [0, 1],
    band = 1,
    resizeCanvas = () => {};
  function measure() {
    const w = innerWidth,
      h = canvas.clientHeight,
      y = scrollY;
    box = open.map((e) => {
      const b = e.getBoundingClientRect();
      return [b.top + y, b.bottom + y];
    });
    mid = box.map(([a, b]) => (a + b) / 2);
    const m = win.getBoundingClientRect();
    medalBox = [m.top + y, m.height];
    const above = parseFloat(getComputedStyle(open[0]).paddingTop);
    if (w !== W || h !== H || above !== band) {
      band = above;
      W = w;
      H = h;
      resizeCanvas();
    }
    // A short opening on a phone still starts from the pose in the still image.
    if (upright()) mid[0] = Math.max(mid[0], innerHeight / 2);
  }
  new ResizeObserver(measure).observe(document.body);
  addEventListener("resize", measure);
  sideways.addEventListener("change", () => resizeCanvas());
  measure();
  // A link straight to a section lands before the fonts have settled the layout, so line it up once more.
  const at = location.hash && document.getElementById(location.hash.slice(1));
  if (at && performance.getEntriesByType("navigation")[0]?.type === "navigate")
    Promise.all([document.fonts.ready, new Promise((r) => addEventListener("load", r))]).then(() => {
      if (Math.abs(at.getBoundingClientRect().top) < 100) at.scrollIntoView({ behavior: "instant" });
    });

  // Each open section owns one pose. The helix crosses the page in the gap between two sections,
  // while the text on one side has faded and the text on the other has not appeared yet.
  function place(y) {
    const c = y + innerHeight / 2;
    let i = 1;
    while (i < mid.length - 1 && mid[i] < c) i++;
    const f = Math.min(1, Math.max(0, (c - mid[i - 1]) / (mid[i] - mid[i - 1])));
    const fades = !small();
    texts.forEach((t, k) => {
      if (!t) return;
      let o = 1;
      if (fades && k === i - 1 && texts[i]) o = 1 - ease((f - 0.2) / 0.16);
      if (fades && k === i && texts[i - 1]) o = ease((f - 0.64) / 0.16);
      o = o.toFixed(3);
      if (t.dataset.o !== o) t.style.opacity = t.dataset.o = o;
    });
    return [i - 1 + f, i - 1 + ease((f - 0.24) / 0.52)];
  }

  // The launch video loads only when someone asks for it, and the helix rests while it plays.
  const film = document.querySelector(".film"),
    video = film.querySelector("video");
  let play = null; // the button that opened the video
  function load(at) {
    const { wide, tall: portrait } = play.dataset,
      tall = !!portrait && matchMedia("(max-width: 860px) and (orientation: portrait)").matches,
      src = tall ? portrait : wide;
    film.classList.toggle("tall", tall);
    if (video.getAttribute("src") === src) return;
    video.src = src;
    if (at) video.addEventListener("loadedmetadata", () => (video.currentTime = at), { once: true });
  }
  document.querySelectorAll(".play").forEach((b) =>
    b.addEventListener("click", () => {
      play = b;
      film.setAttribute("aria-label", b.dataset.film);
      load(0);
      film.showModal();
      video.play().catch(() => {});
    }),
  );
  // Turning the phone swaps to the version that fits and carries on from the same moment.
  sideways.addEventListener("change", () => {
    if (!film.open) return;
    const playing = !video.paused;
    load(video.currentTime);
    if (playing) video.play().catch(() => {});
    // The page behind is laid out again, so keep the reader's place for when the video closes.
    const back = () => play.scrollIntoView({ block: "center", behavior: "instant" });
    back();
    setTimeout(back, 400);
  });
  film.querySelector("button").addEventListener("click", () => film.close());
  film.addEventListener("click", (e) => e.target === film && film.close());
  film.addEventListener("close", () => video.pause());

  // On phones the menu follows along: hidden while reading down, back on the first scroll up.
  const nav = document.querySelector("nav"),
    menu = document.querySelector(".menu");
  let turn = scrollY;
  function follow(y) {
    if (!small()) return;
    if (menu.open || y < 60) {
      turn = y;
      nav.classList.remove("away");
    } else if (nav.classList.contains("away") ? y > turn : y < turn) turn = y;
    else if (Math.abs(y - turn) > 12) {
      nav.classList.toggle("away", y > turn);
      turn = y;
    }
  }
  document.addEventListener("click", (e) => {
    if (menu.open && (e.target === menu || !menu.contains(e.target))) menu.open = false;
  });

  // A quick click is over before the eye catches it, so the button stays down for a moment and then springs back.
  let since = 0;
  document.addEventListener("pointerdown", () => (since = performance.now()), { passive: true });
  document.addEventListener("click", (e) => {
    const key = e.target.closest("a, button, summary");
    if (!key || !e.detail) return; // Enter and Space act at once, without the show
    navigator.vibrate?.(8);
    key.classList.add("down");
    setTimeout(() => key.classList.remove("down"), Math.max(30, 150 - (performance.now() - since)));
  });

  // Copies the address for people without a mail app. The icon turns into a tick, and screen readers hear it.
  const copy = document.querySelector(".mail button"),
    said = document.querySelector(".said");
  let tick;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector(".mail b").textContent);
      copy.classList.add("ok");
      said.textContent = "Email address copied";
      clearTimeout(tick);
      tick = setTimeout(() => {
        copy.classList.remove("ok");
        said.textContent = "";
      }, 2000);
    } catch {
      location.href = document.querySelector(".mail a").href;
    }
  });

  // One loop drives everything. Easing depends on elapsed time, so it feels the same at 60 and 120 Hz.
  let last = 0,
    seen = false,
    swing = null,
    draw = null;
  function loop(now) {
    const dt = Math.min(64, now - last),
      y = scrollY,
      k = still ? 1 : 1 - Math.exp(-dt / 90);
    last = now;
    const pose = place(y);
    follow(y);
    if (!still && y + innerHeight > medalBox[0] - 100 && y < medalBox[0] + medalBox[1]) {
      const to =
        4.5 - 9 * Math.min(1, Math.max(0, (y + innerHeight - medalBox[0]) / (medalBox[1] + innerHeight)));
      swing = swing === null ? to : swing + (to - swing) * (1 - Math.exp(-dt / 220));
      medal.style.transform = `rotate(${swing.toFixed(3)}deg)`;
    }
    // Coming back into view, the helix is already in place instead of swinging over from where it was last seen.
    const on = box.some(([a, b]) => a < y + H && b > y);
    if (draw && !film.open && on) draw(pose, seen ? k : 1, dt);
    seen = on;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  document
    .querySelectorAll(".menu a")
    .forEach((a) => a.addEventListener("click", () => (a.closest("details").open = false)));

  // The sculpture is built in small steps so the page stays responsive, and is shown only once it is ready.
  async function sculpture() {
    const font = document.fonts.load("74px Marcellus");
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const R = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    R.debug.checkShaderErrors = false; // lets the browser compile shaders in the background
    R.outputEncoding = THREE.sRGBEncoding;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.08;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.setClearColor(0xc3d3ca, 1);
    const S = new THREE.Scene(),
      C = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const studio = (bg, P) => {
      const e = new THREE.Scene();
      e.background = new THREE.Color(bg);
      for (const [c, i, w, h, x, y, z] of P) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        e.add(m);
      }
      return new THREE.PMREMGenerator(R).fromScene(e, 0.03).texture;
    };
    S.environment = studio("#8fa79b", [
      ["#fff", 7, 9, 5, -6, 8, 5],
      ["#ffe9d6", 3, 2, 12, 10, 1, 3],
      ["#fff", 4, 1.2, 12, -9, 0, 5],
      ["#17302a", 0.6, 14, 5, 0, -9, 0],
    ]);
    await rest();
    const warm = studio("#8a6a35", [
      ["#fff1d6", 7, 8, 4, -6, 8, 4],
      ["#ffd591", 4, 3, 10, 9, 2, 3],
      ["#fff", 3, 12, 2, 0, 2, 9],
      ["#3a2408", 1, 14, 6, 0, -8, 0],
    ]);
    await rest();
    const sun = new THREE.DirectionalLight("#fff0dc", 1.75);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, far: 40 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    S.add(sun, sun.target);
    // opening of the human HBB coding sequence, painted on both strands (second strand is its complement)
    const SEQ = "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGC",
      CMP = { A: "T", T: "A", G: "C", C: "G" };
    const RAD = 1.75,
      PIT = 6.4,
      LEN = 7 * PIT,
      TOP = 6,
      G = new THREE.Group();
    S.add(G);
    const ang = (y, k) => (y / PIT) * Math.PI * 2 + k * 2.4;
    function paint(k) {
      const c = document.createElement("canvas");
      c.width = 4096;
      c.height = 128;
      const x = c.getContext("2d");
      x.fillStyle = "#f7f4ec";
      x.fillRect(0, 0, 4096, 128);
      x.fillStyle = "#1d3f94";
      x.font = "400 74px Marcellus, Georgia, serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      for (let i = 0; i < 45; i++) {
        const b = SEQ[i];
        x.save();
        x.translate(((i + 0.5) * 4096) / 45, 66);
        x.fillText(k ? CMP[b] : b, 0, 0);
        x.restore();
      }
      x.fillRect(0, 17, 4096, 2.5);
      x.fillRect(0, 109, 4096, 2.5);
      const t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding;
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = R.capabilities.getMaxAnisotropy();
      return t;
    }
    const gold = new THREE.MeshStandardMaterial({
      color: "#c57d1c",
      metalness: 1,
      roughness: 0.24,
      envMap: warm,
      envMapIntensity: 1.1,
    });
    const parts = []; // geometry, segments along the helix, indices per segment
    function strand(k) {
      const n = 980,
        m = 18,
        P = [],
        U = [],
        I = [],
        E = [[], []];
      for (let i = 0; i <= n; i++) {
        const y = TOP - (LEN * i) / n,
          a = ang(y, k),
          c = Math.cos(a),
          s = Math.sin(a),
          T = V(-s * RAD, PIT / (2 * Math.PI), c * RAD).normalize(),
          N = V(c, 0, s),
          B = T.clone().cross(N).normalize();
        for (let j = 0; j <= m; j++) {
          const f = (j / m) * Math.PI * 2,
            cf = Math.cos(f),
            sf = Math.sin(f),
            u = Math.sign(cf) * Math.abs(cf) ** 0.8 * 0.1,
            v = Math.sign(sf) * Math.abs(sf) ** 0.8 * 0.5;
          P.push(c * RAD + N.x * u + B.x * v, y + B.y * v, s * RAD + N.z * u + B.z * v);
          U.push(cf >= -0.001 ? (i / n) * 3.5 : 0.0005, cf >= -0.001 ? 0.5 + v : 0.97);
        }
        if (i % 4 == 0)
          [0.5, -0.5].forEach((q, z) => E[z].push(V(c * RAD + B.x * q, y + B.y * q, s * RAD + B.z * q)));
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const a = i * (m + 1) + j,
            b = a + 1,
            d = m + 1;
          I.push(a, a + d, b, b, a + d, b + d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeVertexNormals();
      const M = new THREE.Mesh(
        g,
        new THREE.MeshPhysicalMaterial({
          map: paint(k),
          roughness: 0.28,
          clearcoat: 1,
          clearcoatRoughness: 0.07,
          envMapIntensity: 0.62,
          side: 2,
        }),
      );
      M.castShadow = M.receiveShadow = true;
      G.add(M);
      parts.push([g, n, m * 6]);
      for (const e of E) {
        const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e), 888, 0.042, 8), gold);
        parts.push([t.geometry, 888, 8 * 6]);
        t.castShadow = true;
        G.add(t);
      }
    }
    const step = PIT / 10.5,
      N = Math.floor(LEN / step);
    const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 20), gold, N),
      o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const y = TOP - i * step,
        a = ang(y, 0),
        b = ang(y, 1),
        A = V(Math.cos(a) * RAD, y, Math.sin(a) * RAD),
        B = V(Math.cos(b) * RAD, y, Math.sin(b) * RAD);
      o.position.copy(A).add(B).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
      o.scale.set(1, A.distanceTo(B), 1);
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
    }
    inst.castShadow = inst.receiveShadow = true;
    G.add(inst);

    await font;
    await rest();
    strand(0);
    await rest();
    strand(1);
    await rest();

    const side = [2.45, -2.5, 2.5, -2.5, 2.5, -2.5, 2.4],
      tilt = [0.36, 0.26, -0.22, 0.3, -0.2, 0.28, -0.3],
      dist = [13, 14, 12.6, 13.6, 12.6, 13.6, 12.6];
    const right = [2.45, 3.1, 3.1, 3.1, 3.1, 3.1, 2.7];
    let ratio = Math.min(devicePixelRatio, small() ? 2 : 1.6),
      p = null,
      q = 0,
      time = 0,
      roll = 0,
      lying = null;
    resizeCanvas = () => {
      R.setPixelRatio(ratio);
      R.setSize(W, H, false);
      C.aspect = W / H;
      C.zoom = !upright() ? Math.min(1, C.aspect / 1.6) : 1;
      C.updateProjectionMatrix();
      lying = null;
      if (!upright()) canvas.classList.remove("lying");
      if (p !== null && draw) draw([p, q], 1, 0);
    };
    // On a phone the opening has only a band above the name, so there the helix lies on its side and fits it whole.
    // t is 1 in the opening and 0 from the first project on; the turn between them happens behind the About section.
    const lieDown = (t, y) => {
      canvas.classList.toggle("lying", t > 0.5);
      if (t === 0 && lying === 0) return;
      lying = t;
      const to = (a, b) => a + (b - a) * t;
      // Scrolling slides it along its own length, as it does in the other sections.
      const slide = Math.min(band, p * (mid[1] - mid[0])) / (band * 0.158) / 2;
      C.position.set(0, to(C.position.y, y - 13 - slide), to(C.position.z, 17));
      sun.position.set(to(-6, 7), y + to(7, -9 - slide), 7);
      sun.target.position.y = y - (13 + slide) * t;
      C.rotation.z = to(C.rotation.z, -1.44);
      // One unit of helix is always the same share of the band, so the still image fits every phone.
      C.zoom = to(1, (17 * Math.tan(Math.PI / 12) * 2 * band * 0.158) / H);
      C.updateProjectionMatrix();
      C.projectionMatrix.elements[9] = -to(0, 1 - (2 * band * 0.51) / H);
      C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
    };
    const render = (pose, k, dt) => {
      p = p === null ? pose[0] : p + (pose[0] - p) * k;
      q = p === null ? pose[1] : q + (pose[1] - q) * k;
      if (!still && canvas.dataset.live) time += dt;
      // Lying down it is drawn smaller, so it turns faster there to cross the screen at the same pace as elsewhere.
      if (!still && canvas.dataset.live && upright())
        roll += dt * 0.0003 * Math.max(0, 1 - q) * (time / (time + 2500));
      const phone = upright(),
        y = -p * 4.6,
        x = phone ? 0 : mix(sideways.matches ? right : side, q);
      G.rotation.y = 0.9 + p * 1.1 + ((time * time) / (time + 2500)) * 0.0001 + roll;
      C.position.set(-x, y + (phone ? -2.2 : 0), mix(dist, q) * (phone ? 1.25 : 1));
      C.rotation.z = mix(tilt, q);
      sun.position.set(-x - 6, y + 7, 7);
      sun.target.position.set(0, y, 0);
      if (phone) lieDown(1 - Math.min(1, q), y);
      // Draw only the stretch of helix near the screen.
      const flat = phone ? Math.max(0, 1 - q) : 0,
        reach = 10 + 9 * flat,
        at = TOP - y + 13 * flat;
      for (const [geo, segments, size] of parts) {
        const from = Math.max(0, Math.floor(((at - reach) / LEN) * segments)),
          to = Math.min(segments, Math.ceil(((at + reach) / LEN) * segments));
        geo.setDrawRange(from * size, (to - from) * size);
      }
      R.render(S, C);
    };
    resizeCanvas();
    const first = place(scrollY);
    p = first[0];
    q = first[1];
    R.compile(S, C);
    await rest();
    render(first, 1, 0);
    // Pick the sharpness this device can hold before anyone sees the canvas, so it never changes on screen.
    const frames = [];
    for (let i = 0, t = performance.now(); i < 10; i++) {
      await new Promise(requestAnimationFrame);
      render(place(scrollY), 1, 0);
      const n = performance.now();
      if (i > 2) frames.push(n - t);
      t = n;
    }
    frames.sort((a, b) => a - b);
    // Low Power Mode holds iPhones at 30 frames a second, which says nothing about their speed.
    if (frames[3] > (small() ? 38 : 22)) {
      ratio = Math.max(0.8, ratio * (frames[3] > 34 ? 0.55 : 0.75));
    }
    draw = render;
    resizeCanvas();
    document.body.classList.add("ready");
    canvas.dataset.live = 1;
    setTimeout(() => document.getElementById("poster").remove(), 900);
  }
  // Phones can drop the drawing surface while the browser is in the background. Start fresh when it comes back.
  canvas.addEventListener("webglcontextrestored", () => small() && location.reload());
  const start = () =>
    sculpture().catch(() => {
      draw = null;
      document.body.classList.remove("ready");
    });
  // Let the page and the still image paint first.
  requestAnimationFrame(() => setTimeout(start, 30));
})();
