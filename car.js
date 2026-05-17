// car.js — Toyota MR2 (ZZW30) ワイヤーフレーム
// CatmullRomCurve3 で曲線ボディラインを表現
// 座標系: X=左右(右+), Y=上下(上+), Z=前後(前+)
// 全長4.0 → Z: -2.0(リヤ) 〜 +2.0(フロント)
// 全幅1.775 → X: ±0.888
// 全高1.236 → Y: 0(地面) 〜 1.24

export function createCar(THREE) {
  const group = new THREE.Group();
  const mat    = new THREE.LineBasicMaterial({ color: 0x44aaff, linewidth: 1.5 });
  const matSub = new THREE.LineBasicMaterial({ color: 0x2277cc, linewidth: 1.0 });

  // ---- ユーティリティ ----

  // CatmullRomCurve3 で滑らかな曲線ライン
  function curve(pts, m = mat, seg = 60) {
    const v3 = pts.map(p => new THREE.Vector3(...p));
    const c  = new THREE.CatmullRomCurve3(v3);
    const geo = new THREE.BufferGeometry().setFromPoints(c.getPoints(seg));
    group.add(new THREE.Line(geo, m));
  }

  // 直線（短い接続線など）
  function line(pts, m = mat) {
    const geo = new THREE.BufferGeometry().setFromPoints(
      pts.map(p => new THREE.Vector3(...p))
    );
    group.add(new THREE.Line(geo, m));
  }

  // 円 / 楕円
  function circle(cx, cy, cz, rx, ry, axis = 'z', seg = 24, m = mat) {
    const pts = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      if (axis === 'x') pts.push(new THREE.Vector3(cx, cy + ry * Math.sin(a), cz + rx * Math.cos(a)));
      if (axis === 'y') pts.push(new THREE.Vector3(cx + rx * Math.cos(a), cy, cz + ry * Math.sin(a)));
      if (axis === 'z') pts.push(new THREE.Vector3(cx + rx * Math.cos(a), cy + ry * Math.sin(a), cz));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(geo, m));
  }

  // 左右対称に curve を追加
  function curveSymX(pts, m = mat, seg = 60) {
    curve(pts, m, seg);
    curve(pts.map(([x, y, z]) => [-x, y, z]), m, seg);
  }
  function lineSymX(pts, m = mat) {
    line(pts, m);
    line(pts.map(([x, y, z]) => [-x, y, z]), m);
  }

  // ================================================================
  // 寸法定数（3面図から読み取り）
  // ================================================================
  const W   = 0.888;  // 半幅（全幅1775mm）
  const WF  = 0.82;   // フロントフェンダー外端
  const WR  = 0.85;   // リヤフェンダー外端（リヤが少し広い）
  const WC  = 0.62;   // キャビン半幅
  const WI  = 0.70;   // フード面の半幅

  // Y（高さ）
  const Y0  = 0.00;   // 地面
  const Y_UB= 0.10;   // アンダーボディ
  const Y_SP= 0.28;   // サイドシル上端
  const Y_FH= 0.52;   // フロントフード面
  const Y_DT= 0.62;   // ドアトップ / フェンダートップ
  const Y_WB= 0.80;   // ウィンドウ下端（ベルトライン）
  const Y_RP= 1.18;   // ルーフ最高点
  const Y_RH= 1.10;   // ルーフ肩

  // Z（前後）
  const ZF  =  2.00;  // フロント最前端
  const ZF_B=  1.85;  // フロントバンパー後端
  const ZF_H=  1.55;  // フロントフード前端（バンパー上）
  const ZF_W=  1.20;  // フロントフード後端 / Aピラー下
  const ZA_B=  0.85;  // Aピラー下端
  const ZA_T=  0.55;  // Aピラー上端（ウィンドウ前上角）
  const ZC  =  0.05;  // キャビン中央
  const ZC_T= -0.40;  // ルーフ後端
  const ZC_B= -0.65;  // Cピラー下端
  const ZR_H= -0.90;  // リヤフード前端
  const ZR_E= -1.30;  // リヤフード後端（エンジンフード最高点）
  const ZR_B= -1.72;  // リヤバンパー前端
  const ZR  = -2.00;  // リヤ最後端

  // タイヤ
  const TR  = 0.315;  // タイヤ半径
  const TW  = 0.16;   // タイヤ幅（半分）
  const TX  = W + 0.04;
  const TFZ =  1.22;  // 前輪Z
  const TRZ = -1.22;  // 後輪Z
  const TY  = TR;     // タイヤ中心Y

  // ================================================================
  // 1. サイドアウトライン（左右）— メインシルエット
  // ================================================================
  function sideOutline(x) {
    // ---- フロントバンパー〜ノーズ（丸みのある低いノーズ）----
    curve([
      [x,  Y0,      ZF],
      [x,  Y0+0.08, ZF+0.05],   // バンパー下角
      [x,  Y_UB,    ZF_B],
      [x,  Y_SP,    ZF_B+0.05],
      [x,  Y_FH,    ZF_H],      // フード面へ立ち上がり
      [x,  Y_FH+0.04, ZF_W],    // フード後端（わずかに盛り上がる）
    ], mat, 40);

    // ---- Aピラー（前傾した流れるライン）----
    curve([
      [x,  Y_FH+0.04, ZF_W],
      [x,  Y_WB,      ZA_B],    // ウィンドウ下端
      [x,  Y_RH,      ZA_T],    // ルーフ肩
      [x,  Y_RP,      ZA_T-0.1],// ルーフ頂点付近
    ], mat, 30);

    // ---- ルーフ（短くフラット）----
    curve([
      [x,  Y_RP,   ZA_T-0.1],
      [x,  Y_RP,   ZC],
      [x,  Y_RP,   ZC_T+0.05],
    ], mat, 20);

    // ---- Cピラー〜リヤデッキ ----
    curve([
      [x,  Y_RP,   ZC_T+0.05],
      [x,  Y_RH,   ZC_T],
      [x,  Y_WB,   ZC_B],       // ウィンドウ下端リヤ
      [x,  Y_DT,   ZR_H],       // リヤフード前端
    ], mat, 30);

    // ---- リヤフード（エンジンフード、盛り上がる）----
    curve([
      [x,  Y_DT,      ZR_H],
      [x,  Y_DT+0.12, ZR_H-0.2],
      [x,  Y_DT+0.15, ZR_E],    // エンジンフード最高点
      [x,  Y_DT+0.08, ZR_E-0.2],
      [x,  Y_DT,      ZR_B],
    ], mat, 40);

    // ---- リヤバンパー ----
    curve([
      [x,  Y_DT,   ZR_B],
      [x,  Y_SP,   ZR_B-0.05],
      [x,  Y_UB,   ZR],
      [x,  Y0+0.05,ZR-0.02],
      [x,  Y0,     ZR],
    ], mat, 30);

    // ---- アンダーライン（サイドシル）----
    curve([
      [x,  Y0,     ZF],
      [x,  Y_UB,   ZF_B],
      [x,  Y_SP,   ZF_B+0.1],
      [x,  Y_SP,   ZC],         // サイドシル（ほぼ水平）
      [x,  Y_SP,   ZR_B-0.1],
      [x,  Y_UB,   ZR],
      [x,  Y0,     ZR],
    ], matSub, 50);
  }

  sideOutline( W);
  sideOutline(-W);

  // ================================================================
  // 2. フロントフード上面（トップビュー）
  // ================================================================
  // フード中央稜線（わずかに盛り上がる）
  curve([
    [0, Y_FH+0.06, ZF_H],
    [0, Y_FH+0.08, ZF_W-0.2],
    [0, Y_FH+0.04, ZF_W],
  ], matSub, 20);

  // フード左右エッジ（絞り込まれる形状）
  curveSymX([
    [WF*0.95, Y_FH,      ZF_H],
    [WF*0.80, Y_FH+0.02, ZF_W-0.3],
    [WI*0.90, Y_FH+0.04, ZF_W],
  ], matSub, 20);

  // フード横断面（前後2本）
  curve([
    [-WF*0.95, Y_FH,      ZF_H],
    [ 0,       Y_FH+0.06, ZF_H],
    [ WF*0.95, Y_FH,      ZF_H],
  ], matSub, 20);
  curve([
    [-WI*0.90, Y_FH+0.04, ZF_W],
    [ 0,       Y_FH+0.08, ZF_W],
    [ WI*0.90, Y_FH+0.04, ZF_W],
  ], matSub, 20);

  // ================================================================
  // 3. リヤフード上面
  // ================================================================
  curve([
    [0, Y_DT+0.05, ZR_H],
    [0, Y_DT+0.18, ZR_E],
    [0, Y_DT+0.10, ZR_B],
  ], matSub, 20);

  curveSymX([
    [WI*0.75, Y_DT+0.02, ZR_H],
    [WI*0.70, Y_DT+0.12, ZR_E],
    [WI*0.65, Y_DT+0.05, ZR_B],
  ], matSub, 20);

  // リヤフード横断面
  curve([
    [-WI*0.75, Y_DT+0.02, ZR_H],
    [ 0,       Y_DT+0.05, ZR_H],
    [ WI*0.75, Y_DT+0.02, ZR_H],
  ], matSub, 20);
  curve([
    [-WI*0.65, Y_DT+0.05, ZR_B],
    [ 0,       Y_DT+0.10, ZR_B],
    [ WI*0.65, Y_DT+0.05, ZR_B],
  ], matSub, 20);

  // ================================================================
  // 4. フロントフェイス
  // ================================================================
  // バンパー外形（丸みのある台形）
  curve([
    [ W*0.90,  Y0,      ZF],
    [ W*0.95,  Y0+0.10, ZF],
    [ W*0.88,  Y_SP,    ZF],
    [ W*0.60,  Y_FH,    ZF],
    [ 0,       Y_FH+0.04, ZF],
    [-W*0.60,  Y_FH,    ZF],
    [-W*0.88,  Y_SP,    ZF],
    [-W*0.95,  Y0+0.10, ZF],
    [-W*0.90,  Y0,      ZF],
  ], mat, 60);

  // ヘッドライト（スラント：上端がZF、下端がZF+0.18 — 後ろに傾く）
  // 楕円を傾けるため、パラメトリックに描画
  function slantedEllipse(cx, cy, cz, rx, ry, slantZ, seg, m) {
    const pts = [];
    for (let i = 0; i <= seg; i++) {
      const a  = (i / seg) * Math.PI * 2;
      const ex = cx + rx * Math.cos(a);
      const ey = cy + ry * Math.sin(a);
      // 上に行くほど後ろへ（sinが正 = 上半分）
      const ez = cz + slantZ * (Math.sin(a) * 0.5 + 0.5);
      pts.push(new THREE.Vector3(ex, ey, ez));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(geo, m));
  }
  // 外周（小さめ、スラント）
  slantedEllipse( 0.50, Y_SP+0.16, ZF, 0.17, 0.14, 0.22, 28, mat);
  slantedEllipse(-0.50, Y_SP+0.16, ZF, 0.17, 0.14, 0.22, 28, mat);
  // プロジェクター内円（同じスラント）
  slantedEllipse( 0.50, Y_SP+0.16, ZF+0.06, 0.08, 0.07, 0.14, 20, matSub);
  slantedEllipse(-0.50, Y_SP+0.16, ZF+0.06, 0.08, 0.07, 0.14, 20, matSub);

  // ボンネット前端ライン（ヘッドライト上端からノーズへ、強くスラント）
  // ヘッドライト上端 → フード面へ鋭く前傾
  curveSymX([
    [ W*0.60,  Y_FH,      ZF],          // バンパー上端
    [ WF*0.75, Y_FH+0.04, ZF+0.15],     // ヘッドライト上を通過
    [ WI*0.85, Y_FH+0.06, ZF_H],        // フード前端
  ], matSub, 20);

  // V字インテーク（フロントグリル）
  curve([
    [ 0.28, Y_SP+0.05, ZF],
    [ 0.02, Y_SP-0.12, ZF],
    [ 0,    Y_SP-0.15, ZF],
  ], mat, 10);
  curve([
    [-0.28, Y_SP+0.05, ZF],
    [-0.02, Y_SP-0.12, ZF],
    [ 0,    Y_SP-0.15, ZF],
  ], mat, 10);

  // バンパー下部ライン
  line([[-W*0.85, Y0+0.04, ZF], [W*0.85, Y0+0.04, ZF]], matSub);
  // ナンバープレート
  line([[-0.20, Y0+0.06, ZF], [ 0.20, Y0+0.06, ZF]], matSub);
  line([[-0.20, Y0+0.18, ZF], [ 0.20, Y0+0.18, ZF]], matSub);
  lineSymX([[-0.20, Y0+0.06, ZF], [-0.20, Y0+0.18, ZF]], matSub);
  // フォグランプ
  circle( 0.68, Y0+0.10, ZF, 0.07, 0.06, 'z', 14, matSub);
  circle(-0.68, Y0+0.10, ZF, 0.07, 0.06, 'z', 14, matSub);

  // ================================================================
  // 5. リヤフェイス
  // ================================================================
  // バンパー外形
  curve([
    [ W*0.90,  Y0,      ZR],
    [ W*0.95,  Y0+0.10, ZR],
    [ W*0.88,  Y_SP,    ZR],
    [ W*0.70,  Y_DT,    ZR],
    [ 0,       Y_DT+0.05, ZR],
    [-W*0.70,  Y_DT,    ZR],
    [-W*0.88,  Y_SP,    ZR],
    [-W*0.95,  Y0+0.10, ZR],
    [-W*0.90,  Y0,      ZR],
  ], mat, 60);

  // テールライト（横長、丸みあり）
  curveSymX([
    [ 0.28, Y_DT-0.02, ZR],
    [ 0.55, Y_DT+0.02, ZR],
    [ W*0.82, Y_DT-0.02, ZR],
  ], mat, 20);
  curveSymX([
    [ 0.28, Y_DT-0.18, ZR],
    [ 0.55, Y_DT-0.14, ZR],
    [ W*0.82, Y_DT-0.18, ZR],
  ], matSub, 20);
  lineSymX([[ 0.28, Y_DT-0.02, ZR], [ 0.28, Y_DT-0.18, ZR]], matSub);
  lineSymX([[ W*0.82, Y_DT-0.02, ZR], [ W*0.82, Y_DT-0.18, ZR]], matSub);

  // エンジングリル（ルーバー）
  for (let i = 0; i < 5; i++) {
    const lz = ZR + 0.06 + i * 0.07;
    curve([
      [-0.38, Y_DT+0.12, lz],
      [ 0,    Y_DT+0.16, lz],
      [ 0.38, Y_DT+0.12, lz],
    ], matSub, 10);
  }

  // ================================================================
  // 6. フロントウィンドウ
  // ================================================================
  // ウィンドウ下端（ベルトライン）
  curve([
    [-WC*0.88, Y_WB,      ZA_B],
    [ 0,       Y_WB+0.02, ZA_B+0.05],
    [ WC*0.88, Y_WB,      ZA_B],
  ], matSub, 20);
  // ウィンドウ上端（ルーフ側、絞り込まれる）
  curve([
    [-WC*0.58, Y_RP-0.02, ZA_T-0.08],
    [ 0,       Y_RP,      ZA_T-0.12],
    [ WC*0.58, Y_RP-0.02, ZA_T-0.08],
  ], matSub, 20);
  // サイドウィンドウ縦ライン（Aピラー側・Bピラー側）— 上に向かって内側に絞る
  curveSymX([
    [ WC*0.88, Y_WB,      ZA_B],
    [ WC*0.75, Y_RH,      ZA_T-0.02],
    [ WC*0.58, Y_RP-0.02, ZA_T-0.08],
  ], matSub, 20);

  // ================================================================
  // 7. リヤウィンドウ
  // ================================================================
  curve([
    [-WC*0.80, Y_WB,      ZC_B],
    [ 0,       Y_WB+0.02, ZC_B-0.05],
    [ WC*0.80, Y_WB,      ZC_B],
  ], matSub, 20);
  curve([
    [-WC*0.55, Y_RP-0.02, ZC_T+0.08],
    [ 0,       Y_RP,      ZC_T+0.05],
    [ WC*0.55, Y_RP-0.02, ZC_T+0.08],
  ], matSub, 20);
  // リヤウィンドウ縦ライン（上に向かって絞る）
  curveSymX([
    [ WC*0.80, Y_WB,      ZC_B],
    [ WC*0.68, Y_RH,      ZC_T+0.10],
    [ WC*0.55, Y_RP-0.02, ZC_T+0.08],
  ], matSub, 20);

  // ================================================================
  // 8. ドア・キャビン
  // ================================================================
  // ドアパネルライン（ベルトライン）
  curveSymX([
    [ WC, Y_WB,      ZA_B],
    [ WC, Y_WB-0.02, ZC],
    [ WC, Y_WB,      ZC_B],
  ], matSub, 20);

  // ドア下端ライン
  curveSymX([
    [ WC, Y_SP+0.05, ZA_B+0.1],
    [ WC, Y_SP,      ZC],
    [ WC, Y_SP+0.05, ZC_B-0.1],
  ], matSub, 20);

  // ドアハンドル
  lineSymX([
    [WC+0.01, Y_WB-0.12, ZC-0.15],
    [WC+0.01, Y_WB-0.12, ZC+0.18],
  ], matSub);

  // サイドミラー
  curveSymX([
    [W*0.82, Y_WB+0.05, ZA_B+0.25],
    [W*0.84, Y_WB+0.14, ZA_B+0.22],
    [W*0.84, Y_WB+0.14, ZA_B+0.42],
    [W*0.82, Y_WB+0.05, ZA_B+0.40],
    [W*0.82, Y_WB+0.05, ZA_B+0.25],
  ], mat, 20);

  // ================================================================
  // フェンダーライン（前後）
  // ================================================================
  // フロントフェンダー（タイヤアーチ上からAピラー下へ流れるライン）
  curveSymX([
    [ W*0.96, Y_DT-0.05, ZF_H+0.05],   // バンパー上端コーナー
    [ W*0.98, Y_DT,      ZF_W+0.15],   // フェンダー最高点（タイヤアーチ上）
    [ W*0.92, Y_DT+0.02, ZF_W-0.10],   // アーチ後端
    [ WC,     Y_DT,      ZA_B+0.05],   // Aピラー付け根へ
  ], mat, 30);

  // リヤフェンダー（タイヤアーチ上からCピラー下へ）
  curveSymX([
    [ WC,     Y_DT,      ZC_B-0.05],   // Cピラー付け根
    [ W*0.92, Y_DT+0.02, ZR_H+0.10],   // アーチ前端
    [ W*0.98, Y_DT,      ZR_H-0.15],   // フェンダー最高点
    [ W*0.96, Y_DT-0.05, ZR_B-0.05],   // バンパー上端コーナー
  ], mat, 30);

  // ================================================================
  // 9. タイヤ（4輪）
  // ================================================================
  function addWheel(zPos) {
    // タイヤ外周（左右）
    circle( TX, TY, zPos, TR, TR, 'x', 28, mat);
    circle(-TX, TY, zPos, TR, TR, 'x', 28, mat);
    // リム内側
    circle( TX - TW*1.8, TY, zPos, TR*0.88, TR*0.88, 'x', 24, matSub);
    circle(-TX + TW*1.8, TY, zPos, TR*0.88, TR*0.88, 'x', 24, matSub);
    // 5スポーク
    for (let i = 0; i < 5; i++) {
      const a  = (i / 5) * Math.PI * 2;
      const sy = TY + TR * 0.82 * Math.sin(a);
      const sz = zPos + TR * 0.82 * Math.cos(a);
      // スポーク（少し幅を持たせる）
      const a2 = a + 0.12;
      const sy2 = TY + TR * 0.82 * Math.sin(a2);
      const sz2 = zPos + TR * 0.82 * Math.cos(a2);
      line([[TX, TY, zPos], [TX, sy, sz]], matSub);
      line([[TX, TY, zPos], [TX, sy2, sz2]], matSub);
      line([[-TX, TY, zPos], [-TX, sy, sz]], matSub);
      line([[-TX, TY, zPos], [-TX, sy2, sz2]], matSub);
    }
    // ハブ
    circle( TX, TY, zPos, 0.055, 0.055, 'x', 12, matSub);
    circle(-TX, TY, zPos, 0.055, 0.055, 'x', 12, matSub);
    // タイヤ幅（上下サイドウォール）
    lineSymX([[TX, TY+TR, zPos-TW], [TX, TY+TR, zPos+TW]], matSub);
    lineSymX([[TX, TY-TR, zPos-TW], [TX, TY-TR, zPos+TW]], matSub);
    // フェンダーアーチ（タイヤ上部の曲線）
    const archR = TR + 0.06;
    for (const sx of [W, -W]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * 0.15 + (Math.PI * 0.70) * (i / 20);
        pts.push(new THREE.Vector3(sx, TY + archR * Math.sin(a), zPos + archR * Math.cos(a)));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.Line(geo, mat));
    }
  }
  addWheel(TFZ);
  addWheel(TRZ);

  // ================================================================
  // 10. フロアライン（アンダーボディ底面）
  // ================================================================
  curve([
    [-WI*0.85, Y_UB, ZF_B],
    [ 0,       Y_UB-0.02, ZC],
    [ WI*0.85, Y_UB, ZF_B],
  ], matSub, 20);
  line([[-WI*0.85, Y_UB, ZF_B], [-WI*0.85, Y_UB, ZR_B]], matSub);
  line([[ WI*0.85, Y_UB, ZF_B], [ WI*0.85, Y_UB, ZR_B]], matSub);

  // ================================================================
  // 11. ヘッドライト発光メッシュ（パッシング用）
  // ================================================================
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xaaddff, transparent: true, opacity: 0, side: THREE.DoubleSide,
  });
  const flashMeshes = [];
  [-0.50, 0.50].forEach(cx => {
    const shape = new THREE.Shape();
    shape.absellipse(cx, Y_SP + 0.16, 0.17, 0.14, 0, Math.PI * 2, false, 0);
    const geo  = new THREE.ShapeGeometry(shape);
    const mesh = new THREE.Mesh(geo, flashMat.clone());
    mesh.position.z = ZF + 0.01;
    group.add(mesh);
    flashMeshes.push(mesh);
  });

  return { group, flashMeshes };
}

// ================================================================
// CarAnimator — MR2をスマホ画面上でランダムに走らせる
// ================================================================
export class CarAnimator {
  constructor(carObj, screenW, screenH) {
    this.car         = carObj.group;
    this.flashMeshes = carObj.flashMeshes;
    this.screenW = screenW;
    this.screenH = screenH;
    // パッシング状態
    this.flashTimer    = 0;
    this.flashInterval = 200 + Math.floor(Math.random() * 400);
    this.flashSeq      = [];
    this.flashSeqIdx   = -1;
    this.flashSeqTimer = 0;
    this.reset(screenW, screenH);
  }

  reset(screenW, screenH) {
    this.screenW = screenW;
    this.screenH = screenH;

    const side  = Math.floor(Math.random() * 4);
    const speed = 0.035 + Math.random() * 0.045;

    this.car.rotation.set(0, 0, 0);
    this.vx = 0; this.vy = 0; this.vz = 0;

    const tilt = (Math.random() - 0.5) * 0.12;

    switch (side) {
      case 0: // 左→右
        this.car.position.set(-screenW * 0.85, (Math.random() - 0.5) * screenH * 0.5, 0);
        this.vx = speed;
        this.car.rotation.y = -Math.PI * 0.5 + tilt;
        this.car.rotation.z =  tilt * 0.3;
        break;
      case 1: // 右→左
        this.car.position.set( screenW * 0.85, (Math.random() - 0.5) * screenH * 0.5, 0);
        this.vx = -speed;
        this.car.rotation.y =  Math.PI * 0.5 + tilt;
        this.car.rotation.z = -tilt * 0.3;
        break;
      case 2: // 奥から手前（フロントが見える）
        this.car.position.set((Math.random() - 0.5) * screenW * 0.5, -0.3, -28);
        this.vz = speed * 2.2;
        this.car.rotation.y = 0;
        break;
      case 3: // 斜め横切り
        this.car.position.set(-screenW * 0.85, (Math.random() - 0.5) * screenH * 0.4, 0);
        this.vx = speed;
        this.vy = (Math.random() - 0.5) * speed * 0.4;
        this.car.rotation.y = -Math.PI * 0.38;
        break;
    }

    this.side   = side;
    this.active = true;
    this._setFlashOff();
  }

  _startFlash() {
    const count = 2 + Math.floor(Math.random() * 2); // 2〜3回
    this.flashSeq = [];
    for (let i = 0; i < count; i++) {
      this.flashSeq.push({ on: true,  dur: 4 });
      this.flashSeq.push({ on: false, dur: 5 });
    }
    this.flashSeqIdx   = 0;
    this.flashSeqTimer = this.flashSeq[0].dur;
    this._setFlashOn();
  }

  _setFlashOn() {
    if (!this.flashMeshes) return;
    this.flashMeshes.forEach(m => { m.material.opacity = 0.92; });
  }
  _setFlashOff() {
    if (!this.flashMeshes) return;
    this.flashMeshes.forEach(m => { m.material.opacity = 0; });
  }

  _updateFlash() {
    if (this.flashSeqIdx >= 0 && this.flashSeqIdx < this.flashSeq.length) {
      this.flashSeqTimer--;
      if (this.flashSeqTimer <= 0) {
        this.flashSeqIdx++;
        if (this.flashSeqIdx >= this.flashSeq.length) {
          this.flashSeqIdx = -1;
          this._setFlashOff();
          this.flashInterval = 180 + Math.floor(Math.random() * 350);
          this.flashTimer    = 0;
        } else {
          const step = this.flashSeq[this.flashSeqIdx];
          this.flashSeqTimer = step.dur;
          step.on ? this._setFlashOn() : this._setFlashOff();
        }
      }
      return;
    }
    this.flashTimer++;
    if (this.flashTimer >= this.flashInterval) {
      this.flashTimer = 0;
      this._startFlash();
    }
  }

  update() {
    if (!this.active) return;
    this.car.position.x += this.vx;
    this.car.position.y += this.vy;
    this.car.position.z += this.vz;

    this._updateFlash();

    const p = this.car.position;
    if (
      Math.abs(p.x) > this.screenW * 1.3 ||
      p.z > 12 || p.z < -38
    ) {
      this.reset(this.screenW, this.screenH);
    }
  }
}
