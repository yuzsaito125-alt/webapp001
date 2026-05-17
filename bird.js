// bird.js — 鳥アニメーション
// 鳥さん１: 3D風イラスト（立体感あり）
// 鳥さん２: 2Dかわいい小鳥（パタパタ）

// ================================================================
// 鳥さん１ — 3D風イラスト（立体感強化版）
// ================================================================
export function createBird1(THREE) {
  const group = new THREE.Group();

  const C_BODY   = 0x1155cc;  // 本体ブルー
  const C_BELLY  = 0x3388ff;  // お腹（明るめ）
  const C_WING   = 0x0d3fa8;  // 翼（暗め）
  const C_WING_H = 0x55aaff;  // 翼ハイライト
  const C_BEAK   = 0xffcc44;  // くちばし（黄）
  const C_EYE    = 0xffffff;  // 目白
  const C_PUPIL  = 0x001133;  // 瞳
  const C_LINE   = 0x88ccff;  // アウトライン

  const lineMat  = new THREE.LineBasicMaterial({ color: C_LINE, linewidth: 1.2 });

  function mesh(shape, color, z = 0) {
    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const m   = new THREE.Mesh(geo, mat);
    m.position.z = z;
    group.add(m);
  }
  function outline(shape, z = 0.001) {
    const pts = shape.getPoints(40);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const m   = new THREE.Line(geo, lineMat);
    m.position.z = z;
    group.add(m);
  }
  function circle2D(cx, cy, rx, ry = rx) {
    const s = new THREE.Shape();
    s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
    return s;
  }

  // ---- 翼グループ（羽ばたき用）----
  const leftWing  = new THREE.Group();
  const rightWing = new THREE.Group();

  function makeWing(flip) {
    const f = flip ? -1 : 1;
    const wg = new THREE.Group();

    // 翼メイン（大きめ、丸みあり）
    const wingMain = new THREE.Shape();
    wingMain.moveTo(0, 0);
    wingMain.bezierCurveTo( 0.1*f,  0.5*f,  0.5*f,  0.9*f,  0.8*f,  1.1*f);
    wingMain.bezierCurveTo( 0.6*f,  1.3*f,  0.2*f,  1.4*f, -0.1*f,  1.2*f);
    wingMain.bezierCurveTo(-0.3*f,  1.0*f, -0.4*f,  0.6*f, -0.2*f,  0.2*f);
    wingMain.lineTo(0, 0);

    const wGeo = new THREE.ShapeGeometry(wingMain);
    const wMat = new THREE.MeshBasicMaterial({ color: C_WING, side: THREE.DoubleSide });
    wg.add(new THREE.Mesh(wGeo, wMat));

    // 翼ハイライト（上面の明るい部分）
    const wingHL = new THREE.Shape();
    wingHL.moveTo(0, 0.1*f);
    wingHL.bezierCurveTo( 0.05*f, 0.4*f,  0.3*f,  0.7*f,  0.5*f,  0.85*f);
    wingHL.bezierCurveTo( 0.3*f,  0.9*f,  0.1*f,  0.75*f, -0.05*f, 0.4*f);
    wingHL.lineTo(0, 0.1*f);

    const hlGeo = new THREE.ShapeGeometry(wingHL);
    const hlMat = new THREE.MeshBasicMaterial({ color: C_WING_H, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    const hlMesh = new THREE.Mesh(hlGeo, hlMat);
    hlMesh.position.z = 0.002;
    wg.add(hlMesh);

    // 羽根の線（風切り羽）
    const featherMat = new THREE.LineBasicMaterial({ color: C_LINE, linewidth: 1.0 });
    const feathers = [
      [[0, 0], [0.8*f, 1.1*f]],
      [[0, 0], [0.5*f, 1.3*f]],
      [[0, 0], [0.1*f, 1.35*f]],
      [[0, 0], [-0.1*f, 1.2*f]],
    ];
    feathers.forEach(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(a[0], a[1], 0.003),
        new THREE.Vector3(b[0], b[1], 0.003),
      ]);
      wg.add(new THREE.Line(geo, featherMat));
    });

    // アウトライン
    const wOutline = wingMain.getPoints(40);
    const wOutGeo  = new THREE.BufferGeometry().setFromPoints(wOutline);
    const wOutLine = new THREE.Line(wOutGeo, lineMat);
    wOutLine.position.z = 0.004;
    wg.add(wOutLine);

    return wg;
  }

  leftWing.add(makeWing(false));
  rightWing.add(makeWing(true));
  leftWing.position.set(-0.15, -0.05, -0.01);
  rightWing.position.set(-0.15, -0.05, -0.01);
  group.add(leftWing);
  group.add(rightWing);

  // ---- 胴体（お腹側が明るい立体感）----
  const bodyShape = new THREE.Shape();
  bodyShape.absellipse(0, 0, 0.42, 0.30, 0, Math.PI * 2, false, 0);
  mesh(bodyShape, C_BODY, 0);

  // お腹ハイライト（下側が明るい）
  const bellyShape = new THREE.Shape();
  bellyShape.absellipse(0.05, -0.06, 0.28, 0.18, 0, Math.PI * 2, false, 0);
  const bellyGeo = new THREE.ShapeGeometry(bellyShape);
  const bellyMat = new THREE.MeshBasicMaterial({ color: C_BELLY, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
  const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
  bellyMesh.position.z = 0.001;
  group.add(bellyMesh);

  outline(bodyShape, 0.005);

  // ---- 頭 ----
  const headShape = new THREE.Shape();
  headShape.absellipse(0.38, 0.18, 0.22, 0.20, 0, Math.PI * 2, false, 0);
  mesh(headShape, C_BODY, 0);

  // 頭のハイライト（上側）
  const headHL = new THREE.Shape();
  headHL.absellipse(0.40, 0.24, 0.12, 0.10, 0, Math.PI * 2, false, 0);
  const headHLGeo = new THREE.ShapeGeometry(headHL);
  const headHLMat = new THREE.MeshBasicMaterial({ color: C_BELLY, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
  const headHLMesh = new THREE.Mesh(headHLGeo, headHLMat);
  headHLMesh.position.z = 0.001;
  group.add(headHLMesh);

  outline(headShape, 0.005);

  // ---- くちばし ----
  const beakShape = new THREE.Shape();
  beakShape.moveTo(0.60, 0.20);
  beakShape.lineTo(0.82, 0.18);
  beakShape.lineTo(0.60, 0.12);
  beakShape.lineTo(0.60, 0.20);
  mesh(beakShape, C_BEAK, 0.006);
  outline(beakShape, 0.007);

  // ---- 目（白目）----
  const eyeWhite = circle2D(0.44, 0.22, 0.07, 0.07);
  mesh(eyeWhite, C_EYE, 0.008);
  // 瞳
  const pupil = circle2D(0.46, 0.21, 0.035, 0.035);
  mesh(pupil, C_PUPIL, 0.009);
  // 目のハイライト
  const eyeHL = circle2D(0.48, 0.23, 0.015, 0.015);
  mesh(eyeHL, C_EYE, 0.010);

  // ---- 尾羽 ----
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.38, 0.05);
  tailShape.bezierCurveTo(-0.55, 0.18, -0.72, 0.22, -0.80, 0.15);
  tailShape.bezierCurveTo(-0.72, 0.05, -0.60, -0.05, -0.55, -0.12);
  tailShape.bezierCurveTo(-0.65, -0.18, -0.72, -0.20, -0.75, -0.15);
  tailShape.bezierCurveTo(-0.60, -0.08, -0.45, -0.02, -0.38, -0.05);
  tailShape.lineTo(-0.38, 0.05);
  mesh(tailShape, C_WING, -0.001);
  outline(tailShape, 0.002);

  return { group, leftWing, rightWing };
}

// ================================================================
// 鳥さん２ — 2Dかわいい小鳥（目キョロキョロ＋むっと速く走り回る）
// ================================================================
export function createBird2(THREE) {
  const group = new THREE.Group();

  const C_BODY  = 0x2299ff;
  const C_WING  = 0x1166dd;
  const C_BELLY = 0x88ddff;
  const C_BEAK  = 0xffdd44;
  const C_EYE   = 0xffffff;
  const C_PUPIL = 0x001144;
  const C_CHEEK = 0xff99bb;
  const C_LINE  = 0xaaddff;
  const C_LEG   = 0xffdd44;

  const lineMat = new THREE.LineBasicMaterial({ color: C_LINE, linewidth: 1.0 });

  function mesh(shape, color, z = 0) {
    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const m   = new THREE.Mesh(geo, mat);
    m.position.z = z;
    group.add(m);
    return m;
  }
  function addLine(pts, color, z = 0.001) {
    const geo = new THREE.BufferGeometry().setFromPoints(
      pts.map(p => new THREE.Vector3(p[0], p[1], z))
    );
    group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color })));
  }
  function circle2D(cx, cy, rx, ry = rx) {
    const s = new THREE.Shape();
    s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
    return s;
  }

  // ---- 胴体（まんまる、少し横長）----
  const bodyShape = circle2D(0, 0, 0.40, 0.33);
  mesh(bodyShape, C_BODY, 0);
  const bellyShape = circle2D(0.05, -0.05, 0.24, 0.19);
  const bellyM = new THREE.Mesh(
    new THREE.ShapeGeometry(bellyShape),
    new THREE.MeshBasicMaterial({ color: C_BELLY, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  bellyM.position.z = 0.001;
  group.add(bellyM);
  const bPts = bodyShape.getPoints(40);
  const bLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(bPts), lineMat);
  bLine.position.z = 0.002;
  group.add(bLine);

  // ---- 翼（たたんだ状態、体の横にぴったり）----
  const wingShape = new THREE.Shape();
  wingShape.moveTo(-0.18, 0.10);
  wingShape.bezierCurveTo(-0.38, 0.22, -0.44, 0.05, -0.40, -0.10);
  wingShape.bezierCurveTo(-0.36, -0.22, -0.20, -0.24, -0.10, -0.18);
  wingShape.bezierCurveTo(-0.05, -0.10,  0.00, -0.02, -0.18,  0.10);
  mesh(wingShape, C_WING, -0.001);
  const wPts = wingShape.getPoints(30);
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wPts), lineMat));

  // ---- 頭（大きめ）----
  const headShape = circle2D(0.28, 0.24, 0.27, 0.26);
  mesh(headShape, C_BODY, 0.002);
  const hPts = headShape.getPoints(40);
  const hLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(hPts), lineMat);
  hLine.position.z = 0.003;
  group.add(hLine);

  // ---- つむじ ----
  const tuftShape = new THREE.Shape();
  tuftShape.moveTo(0.26, 0.48);
  tuftShape.bezierCurveTo(0.20, 0.64, 0.28, 0.74, 0.30, 0.70);
  tuftShape.bezierCurveTo(0.36, 0.74, 0.40, 0.62, 0.34, 0.48);
  tuftShape.lineTo(0.26, 0.48);
  mesh(tuftShape, C_BODY, 0.003);
  const tPts = tuftShape.getPoints(20);
  const tLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(tPts), lineMat);
  tLine.position.z = 0.004;
  group.add(tLine);

  // ---- くちばし（小さく前向き）----
  const beakShape = new THREE.Shape();
  beakShape.moveTo(0.54, 0.26);
  beakShape.bezierCurveTo(0.66, 0.28, 0.70, 0.23, 0.66, 0.19);
  beakShape.bezierCurveTo(0.62, 0.15, 0.54, 0.17, 0.54, 0.22);
  beakShape.lineTo(0.54, 0.26);
  mesh(beakShape, C_BEAK, 0.008);
  const bkPts = beakShape.getPoints(20);
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bkPts),
    new THREE.LineBasicMaterial({ color: 0xcc8800 })));

  // ---- 目（白目）----
  const eyeWhite = circle2D(0.34, 0.28, 0.095, 0.095);
  mesh(eyeWhite, C_EYE, 0.010);

  // 瞳（キョロキョロ用 — Meshとして保持）
  const pupilShape = circle2D(0, 0, 0.052, 0.052);
  const pupilGeo   = new THREE.ShapeGeometry(pupilShape);
  const pupilMat   = new THREE.MeshBasicMaterial({ color: C_PUPIL, side: THREE.DoubleSide });
  const pupilMesh  = new THREE.Mesh(pupilGeo, pupilMat);
  pupilMesh.position.set(0.36, 0.27, 0.011);
  group.add(pupilMesh);

  // 目のハイライト
  const eyeHL = circle2D(0, 0, 0.020, 0.020);
  const eyeHLGeo = new THREE.ShapeGeometry(eyeHL);
  const eyeHLMat = new THREE.MeshBasicMaterial({ color: C_EYE, side: THREE.DoubleSide });
  const eyeHLMesh = new THREE.Mesh(eyeHLGeo, eyeHLMat);
  eyeHLMesh.position.set(0.375, 0.285, 0.012);
  group.add(eyeHLMesh);

  // まつ毛
  addLine([[0.28, 0.37], [0.26, 0.43]], C_LINE, 0.013);
  addLine([[0.34, 0.38], [0.33, 0.44]], C_LINE, 0.013);
  addLine([[0.40, 0.37], [0.41, 0.43]], C_LINE, 0.013);

  // ---- ほっぺ ----
  const cheekShape = circle2D(0.26, 0.17, 0.07, 0.05);
  const cheekM = new THREE.Mesh(
    new THREE.ShapeGeometry(cheekShape),
    new THREE.MeshBasicMaterial({ color: C_CHEEK, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
  );
  cheekM.position.z = 0.013;
  group.add(cheekM);

  // ---- 尾羽 ----
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.34, 0.06);
  tailShape.bezierCurveTo(-0.50, 0.16, -0.62, 0.12, -0.64, 0.03);
  tailShape.bezierCurveTo(-0.62, -0.09, -0.48, -0.13, -0.34, -0.07);
  tailShape.lineTo(-0.34, 0.06);
  mesh(tailShape, C_WING, -0.001);
  const tailPts = tailShape.getPoints(30);
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tailPts), lineMat));

  // ---- 足（走り用：2本、交互に動く）----
  const legL = new THREE.Group();
  const legR = new THREE.Group();

  function makeLeg(group) {
    const footMat = new THREE.LineBasicMaterial({ color: C_LEG, linewidth: 1.5 });
    // 脚
    const legGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0,     0,     0),
      new THREE.Vector3(0.04, -0.18,  0),
    ]);
    group.add(new THREE.Line(legGeo, footMat));
    // 指3本
    [[-0.07, -0.07], [0.01, -0.09], [0.08, -0.06]].forEach(([dx, dy]) => {
      const fGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0.04, -0.18, 0),
        new THREE.Vector3(0.04 + dx, -0.18 + dy, 0),
      ]);
      group.add(new THREE.Line(fGeo, footMat));
    });
  }

  makeLeg(legL);
  makeLeg(legR);
  legL.position.set( 0.08, -0.30, 0.005);
  legR.position.set(-0.06, -0.30, 0.005);
  group.add(legL);
  group.add(legR);

  return { group, leftWing: null, rightWing: null, pupilMesh, eyeHLMesh, legL, legR };
}

// ================================================================
// BirdAnimator — 鳥さん１（飛ぶ）
// ================================================================
export class BirdAnimator {
  constructor(birdObj, screenW, screenH) {
    this.group     = birdObj.group;
    this.leftWing  = birdObj.leftWing;
    this.rightWing = birdObj.rightWing;
    this.flapAngle = Math.random() * Math.PI * 2;
    this.flapSpeed = 0.07 + Math.random() * 0.05;
    this.time = 0;
    this.reset(screenW, screenH);
  }

  reset(screenW, screenH) {
    this.screenW = screenW;
    this.screenH = screenH;
    this.pattern = Math.floor(Math.random() * 3);

    const edge = Math.floor(Math.random() * 4);
    switch (edge) {
      case 0:
        this.group.position.set(-screenW * 0.9, (Math.random() - 0.5) * screenH * 0.8, 0);
        this.vx =  0.04 + Math.random() * 0.03;
        this.vy = (Math.random() - 0.5) * 0.015;
        this.group.scale.x = 1;
        break;
      case 1:
        this.group.position.set( screenW * 0.9, (Math.random() - 0.5) * screenH * 0.8, 0);
        this.vx = -(0.04 + Math.random() * 0.03);
        this.vy = (Math.random() - 0.5) * 0.015;
        this.group.scale.x = -1;
        break;
      case 2:
        this.group.position.set((Math.random() - 0.5) * screenW * 0.8, screenH * 0.7, 0);
        this.vx = (Math.random() - 0.5) * 0.03;
        this.vy = -(0.03 + Math.random() * 0.02);
        this.group.scale.x = this.vx >= 0 ? 1 : -1;
        break;
      case 3:
        this.group.position.set((Math.random() - 0.5) * screenW * 0.8, -screenH * 0.7, 0);
        this.vx = (Math.random() - 0.5) * 0.03;
        this.vy =  0.03 + Math.random() * 0.02;
        this.group.scale.x = this.vx >= 0 ? 1 : -1;
        break;
    }
    this.vz = (Math.random() - 0.5) * 0.005;
    this.time = 0;
    this.lifeTime = 180 + Math.random() * 280;
  }

  update() {
    this.time++;
    this.flapAngle += this.flapSpeed;
    const flap = Math.sin(this.flapAngle) * 0.65;
    if (this.leftWing)  this.leftWing.rotation.z  =  flap;
    if (this.rightWing) this.rightWing.rotation.z = -flap;

    switch (this.pattern) {
      case 0:
        this.group.position.x += this.vx;
        this.group.position.y += this.vy;
        break;
      case 1:
        this.group.position.x += this.vx;
        this.group.position.y += this.vy + Math.sin(this.time * 0.06) * 0.018;
        this.group.rotation.z  = Math.sin(this.time * 0.06) * 0.12;
        break;
      case 2: {
        this.group.position.x += this.vx + Math.cos(this.time * 0.025) * 0.02;
        this.group.position.y += this.vy + Math.sin(this.time * 0.025) * 0.02;
        this.group.rotation.z  = Math.sin(this.time * 0.025) * 0.18;
        const dx = this.vx + Math.cos(this.time * 0.025) * 0.02;
        this.group.scale.x = dx >= 0 ? Math.abs(this.group.scale.x) : -Math.abs(this.group.scale.x);
        break;
      }
    }
    this.group.position.z += this.vz;

    if (
      this.time > this.lifeTime ||
      Math.abs(this.group.position.x) > this.screenW * 1.2 ||
      Math.abs(this.group.position.y) > this.screenH * 1.2
    ) {
      this.reset(this.screenW, this.screenH);
    }
  }
}

// ================================================================
// Bird2Animator — 鳥さん２（走り回る＋目キョロキョロ）
// ================================================================
export class Bird2Animator {
  constructor(birdObj, screenW, screenH) {
    this.group      = birdObj.group;
    this.pupilMesh  = birdObj.pupilMesh;
    this.eyeHLMesh  = birdObj.eyeHLMesh;
    this.legL       = birdObj.legL;
    this.legR       = birdObj.legR;
    this.time       = 0;
    this.eyeTimer   = 0;
    this.eyeTarget  = { x: 0, y: 0 };  // 瞳の目標オフセット
    this.eyeCurrent = { x: 0, y: 0 };  // 現在の瞳オフセット
    this.reset(screenW, screenH);
  }

  reset(screenW, screenH) {
    this.screenW = screenW;
    this.screenH = screenH;

    // むっと速いスピード
    const speed = 0.10 + Math.random() * 0.08;
    const angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed * 0.5; // 縦は少し抑える

    // 画面内のランダムな位置からスタート（または画面外）
    const startEdge = Math.random() < 0.5;
    if (startEdge) {
      const edge = Math.floor(Math.random() * 4);
      switch (edge) {
        case 0: this.group.position.set(-screenW * 0.9, (Math.random()-0.5)*screenH*0.7, 0); this.vx =  Math.abs(this.vx); break;
        case 1: this.group.position.set( screenW * 0.9, (Math.random()-0.5)*screenH*0.7, 0); this.vx = -Math.abs(this.vx); break;
        case 2: this.group.position.set((Math.random()-0.5)*screenW*0.7,  screenH*0.6, 0); this.vy = -Math.abs(this.vy); break;
        case 3: this.group.position.set((Math.random()-0.5)*screenW*0.7, -screenH*0.6, 0); this.vy =  Math.abs(this.vy); break;
      }
    } else {
      this.group.position.set(
        (Math.random() - 0.5) * screenW * 0.8,
        (Math.random() - 0.5) * screenH * 0.6,
        0
      );
    }

    // 向き（進行方向に合わせる）
    this.group.scale.x = this.vx >= 0 ? 1 : -1;
    this.group.rotation.z = 0;

    this.time = 0;
    this.lifeTime = 120 + Math.random() * 180;

    // 方向転換タイマー
    this.turnTimer    = 40 + Math.floor(Math.random() * 60);
    this.turnInterval = 40 + Math.floor(Math.random() * 60);
  }

  update() {
    this.time++;

    // ---- 方向転換（ランダムに急カーブ）----
    this.turnTimer--;
    if (this.turnTimer <= 0) {
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const newAngle = Math.random() * Math.PI * 2;
      this.vx = Math.cos(newAngle) * speed;
      this.vy = Math.sin(newAngle) * speed * 0.5;
      this.group.scale.x = this.vx >= 0 ? 1 : -1;
      this.turnTimer = this.turnInterval;
      // 方向転換時に少し体を傾ける
      this.group.rotation.z = this.vy * 1.5;
    }

    // 移動
    this.group.position.x += this.vx;
    this.group.position.y += this.vy;

    // 体の傾きを徐々に戻す
    this.group.rotation.z *= 0.92;

    // ---- 足の動き（交互にパタパタ）----
    const legSwing = Math.sin(this.time * 0.45) * 0.18;
    if (this.legL) this.legL.rotation.z =  legSwing;
    if (this.legR) this.legR.rotation.z = -legSwing;

    // ---- 目キョロキョロ ----
    this.eyeTimer--;
    if (this.eyeTimer <= 0) {
      // 新しい視線方向をランダムに決める
      this.eyeTarget.x = (Math.random() - 0.5) * 0.04;
      this.eyeTarget.y = (Math.random() - 0.5) * 0.03;
      this.eyeTimer = 15 + Math.floor(Math.random() * 25);
    }
    // 瞳を目標に向かってなめらかに動かす
    this.eyeCurrent.x += (this.eyeTarget.x - this.eyeCurrent.x) * 0.18;
    this.eyeCurrent.y += (this.eyeTarget.y - this.eyeCurrent.y) * 0.18;

    if (this.pupilMesh) {
      this.pupilMesh.position.x  = 0.34 + this.eyeCurrent.x;
      this.pupilMesh.position.y  = 0.27 + this.eyeCurrent.y;
    }
    if (this.eyeHLMesh) {
      this.eyeHLMesh.position.x  = 0.355 + this.eyeCurrent.x;
      this.eyeHLMesh.position.y  = 0.285 + this.eyeCurrent.y;
    }

    // 画面外 or 寿命でリセット
    if (
      this.time > this.lifeTime ||
      Math.abs(this.group.position.x) > this.screenW * 1.3 ||
      Math.abs(this.group.position.y) > this.screenH * 1.3
    ) {
      this.reset(this.screenW, this.screenH);
    }
  }
}
