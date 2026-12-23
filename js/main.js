(() => {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  gsap.registerPlugin(ScrollTrigger);
  if (!still && window.Lenis) {
    const l = new Lenis({ autoRaf: false, anchors: true });
    l.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => l.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (!still)
    gsap.fromTo(
      ".medal",
      { rotation: 5 },
      {
        rotation: -4,
        ease: "none",
        scrollTrigger: { trigger: ".win", start: "top bottom", end: "bottom top", scrub: 1.2 },
      },
    );
  document
    .querySelectorAll(".menu a")
    .forEach((a) => a.addEventListener("click", () => (a.closest("details").open = false)));

  function sculpture() {
    const V = (x, y, z) => new THREE.Vector3(x, y, z),
      R = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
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
    const warm = studio("#8a6a35", [
      ["#fff1d6", 7, 8, 4, -6, 8, 4],
      ["#ffd591", 4, 3, 10, 9, 2, 3],
      ["#fff", 3, 12, 2, 0, 2, 9],
      ["#3a2408", 1, 14, 6, 0, -8, 0],
    ]);
    const sun = new THREE.DirectionalLight("#fff0dc", 1.75);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, far: 40 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 5;
    S.add(sun, sun.target);
    // opening of the human HBB coding sequence, painted on both strands (second strand is its complement)
    const SEQ = "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGC",
      CMP = { A: "T", T: "A", G: "C", C: "G" };
    const RAD = 1.75,
      PIT = 6.4,
      LEN = 6 * PIT,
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
    function strand(k) {
      const n = 1100,
        m = 24,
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
          U.push(cf >= -0.001 ? (i / n) * 3 : 0.0005, cf >= -0.001 ? 0.5 + v : 0.97);
        }
        if (i % 5 == 0)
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
      for (const e of E) {
        const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e), 900, 0.042, 8), gold);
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
    const st = { p: 0 },
      side = [2.45, -2.5, 2.5, -2.5, 2.5, 2.4],
      tilt = [0.36, 0.26, -0.22, 0.3, -0.2, -0.3],
      dist = [13, 14, 12.4, 13.6, 12.6, 12.6],
      mix = (a, p) => {
        const i = Math.min(a.length - 2, Math.floor(p)),
          f = p - i,
          s = f * f * (3 - 2 * f);
        return a[i] + (a[i + 1] - a[i]) * s;
      };
    let W, H;
    const size = () => {
      W = innerWidth;
      H = innerHeight;
      R.setSize(W, H, false);
      C.aspect = W / H;
      C.updateProjectionMatrix();
    };
    size();
    addEventListener("resize", size);
    const open = [...document.querySelectorAll(".hero,.ch,.end")];
    function draw(t) {
      if (
        !open.some((e) => {
          const b = e.getBoundingClientRect();
          return b.top < H && b.bottom > 0;
        })
      )
        return;
      const p = (st.p += (target() - st.p) * (still ? 1 : 0.14)),
        m = W < 860,
        y = -p * 4.6;
      G.rotation.y = 0.9 + p * 1.1 + (still ? 0 : t * 0.0001);
      const x = m ? 0 : mix(side, p) * Math.min(1, C.aspect / 1.6);
      C.position.set(-x, y + (m ? -2.2 : 0), mix(dist, p) * (m ? 1.25 : 1));
      C.rotation.z = mix(tilt, p);
      sun.position.set(-x - 6, y + 7, 7);
      sun.target.position.set(0, y, 0);
      R.render(S, C);
    }
    // Each open section owns one pose of the sculpture. Blend between the two nearest the screen centre.
    const target = () => {
      const y = open.map((e) => {
        const b = e.getBoundingClientRect();
        return b.top + b.height / 2 - H / 2;
      });
      if (y[0] >= 0) return 0;
      for (let i = 1; i < y.length; i++) if (y[i] >= 0) return i - y[i] / (y[i] - y[i - 1]);
      return y.length - 1;
    };
    // Lower the resolution once or twice if this device cannot keep up
    let slow = 0,
      ratio = Math.min(devicePixelRatio, 1.75);
    const pace = (dt) => {
      slow = dt > 34 && dt < 400 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 50 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.7);
        R.setPixelRatio(ratio);
        size();
        slow = 0;
      }
    };
    document.fonts.load("74px Marcellus").finally(() => {
      strand(0);
      strand(1);
      gsap.ticker.add((t, dt) => {
        draw(t * 1000);
        pace(dt);
      });
    });
  }
  try {
    sculpture();
  } catch (e) {
    document.body.classList.add("no3d");
  }
})();
