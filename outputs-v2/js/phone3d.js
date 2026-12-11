/* 3D 폰 데모: 스크롤에 따라 폰이 돌아서고, 화면에서 실제 사용 영상이 재생된다.
   폰을 누르면 정면에 멈추고 화면 자리에 진짜 웹앱이 열린다. 폰 밖을 누르면 영상으로 돌아간다.
   아이폰 모델(assets/3d/iphone.glb)은 라이선스 확인 전이라 저장소에 올리지 않는다.
   파일이 없으면 코드로 만든 일반 스마트폰으로 대신한다. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const MODEL_URL = 'assets/3d/iphone.glb';
const { clamp } = PF;
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, f) => a + (b - a) * f;

/* 화면 메시에 평면 UV를 다시 깔아 영상이 화면을 꽉 채우게 한다 (iphoneviewer와 같은 방식) */
const planarUV = geometry => {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - min.x) / (max.x - min.x);
    uv[i * 2 + 1] = (pos.getY(i) - min.y) / (max.y - min.y);
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
};
const screenMaterial = texture => new THREE.MeshPhysicalMaterial({
  color: 0x000000, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 1,
  roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, toneMapped: false,
});

/* 모델 파일이 없을 때 쓰는 일반 스마트폰 (둥근 몸체 + 둥근 화면) */
const genericPhone = texture => {
  const group = new THREE.Group();
  const W = 0.78, H = 1.66, D = 0.08;
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(W, H, D, 6, 0.11),
    new THREE.MeshPhysicalMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.6, clearcoat: 0.6 }),
  );
  const sw = W - 0.06, sh = H - 0.06, r = 0.085;
  const shape = new THREE.Shape();
  shape.moveTo(-sw / 2 + r, -sh / 2);
  shape.lineTo(sw / 2 - r, -sh / 2); shape.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + r);
  shape.lineTo(sw / 2, sh / 2 - r); shape.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - r, sh / 2);
  shape.lineTo(-sw / 2 + r, sh / 2); shape.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - r);
  shape.lineTo(-sw / 2, -sh / 2 + r); shape.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + r, -sh / 2);
  const screenGeo = new THREE.ShapeGeometry(shape, 12);
  planarUV(screenGeo);
  const screen = new THREE.Mesh(screenGeo, screenMaterial(texture));
  screen.position.z = D / 2 + 0.001;
  screen.name = 'Front_Screen';
  /* 화면 위쪽의 알약 모양 카메라 자리 */
  const iw = 0.17, ih = 0.048;
  const pill = new THREE.Shape();
  pill.absarc(-iw / 2 + ih / 2, 0, ih / 2, Math.PI / 2, Math.PI * 1.5, false);
  pill.absarc(iw / 2 - ih / 2, 0, ih / 2, -Math.PI / 2, Math.PI / 2, false);
  const island = new THREE.Mesh(new THREE.ShapeGeometry(pill, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  island.position.set(0, sh / 2 - 0.055, D / 2 + 0.002);
  group.add(body, screen, island);
  return group;
};

/* 모델은 한 번만 내려받고, 프로젝트마다 복제해서 화면만 바꿔 끼운다 */
let gltfPromise = null;
const loadModel = async texture => {
  try {
    gltfPromise ||= (async () => {
      const head = await fetch(MODEL_URL, { method: 'HEAD' });
      if (!head.ok) throw new Error('no model');
      const gltf = await new GLTFLoader().loadAsync(MODEL_URL);
      gltf.scene.traverse(o => { if (o.isMesh && o.name === 'Front_Screen') planarUV(o.geometry); });
      return gltf;
    })();
    const model = (await gltfPromise).scene.clone(true);
    let screen = null;
    model.traverse(o => {
      if (!o.isMesh || o.name !== 'Front_Screen') return;
      o.material = screenMaterial(texture);
      screen = o;
    });
    if (!screen) throw new Error('no screen mesh');
    return model;
  } catch {
    return genericPhone(texture);
  }
};

/* 영상이 없는 프로젝트는 기존 목업 이미지(make_mockup.py: 테두리 32px·위아래 26px)에서 화면만 잘라 쓴다 */
const SCREEN_W = 780, SCREEN_H = 1688;
const imageTexture = src => {
  const c = document.createElement('canvas');
  c.width = SCREEN_W; c.height = SCREEN_H;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  img.onload = () => {
    const g = c.getContext('2d');
    const sx = 32, sy = 26, sw = img.width - 64, sh = img.height - 52;
    const h = Math.min(SCREEN_H, sh * SCREEN_W / sw);
    g.drawImage(img, sx, sy, sw, h * sw / SCREEN_W, 0, 0, SCREEN_W, h);
    /* 화면이 짧은 캡처는 아래를 마지막 줄 색으로 채운다 */
    if (h < SCREEN_H) {
      const [r, gr, b] = g.getImageData(SCREEN_W / 2, h - 2, 1, 1).data;
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(0, h - 1, SCREEN_W, SCREEN_H - h + 1);
    }
    texture.needsUpdate = true;
  };
  img.src = src;
  return texture;
};

const webgl = (() => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
})();

/* 3D 엔진(WebGL)은 하나만 만들어, 지금 보이는 슬라이드로 캔버스를 옮겨 쓴다.
   폰마다 엔진을 따로 두면 슬라이드에 처음 도착할 때마다 셰이더를 새로 만들어 스크롤이 1초씩 멈췄다 (12-11 측정) */
let shared = null;
const engine = () => {
  if (shared) return shared;
  const canvas = PF.el('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  shared = { canvas, renderer, env, owner: null, w: 0, h: 0 };
  return shared;
};
/* 도착 전에 미리 데워 두기: 브라우저가 한가할 때 한 장면씩 셰이더·텍스처를 GPU에 올린다 */
const warmQueue = [];
const idle = window.requestIdleCallback || (fn => setTimeout(fn, 200));
const warmNext = () => {
  const job = warmQueue.shift();
  if (!job) return;
  job();
  if (warmQueue.length) idle(warmNext);
};
const warm = job => { warmQueue.push(job); if (warmQueue.length === 1) idle(warmNext); };

const mount = async slide => {
  const key = slide.dataset.key;
  const p = PF.projects[key];
  const demo = p.demo || {};
  const visual = slide.querySelector('.slide-visual');
  const index = PF.order.indexOf(key);

  /* 3D가 안 되는 환경에서는 평면 목업을 그대로 두고, 실제 앱이 있으면 '직접 써 보기' 버튼으로 새 창(모바일 폭)을 연다 */
  if (!webgl || PF.reduced) {
    if (!demo.url) return;
    const tryBtn = PF.el('button', 'try-btn', '직접 써 보기');
    tryBtn.type = 'button';
    tryBtn.setAttribute('aria-label', `${p.title} 실제 웹앱 직접 써 보기`);
    slide.querySelector('.slide-actions').prepend(tryBtn);
    tryBtn.addEventListener('click', () => window.open(demo.url, `${key}-demo`, 'popup,width=400,height=860'));
    return;
  }

  slide.classList.add('has-3d');
  const stage = PF.el('div', 'phone3d');
  const live = PF.el('div', 'phone3d-live');
  const frame = PF.el('iframe');
  frame.title = `${p.title} 실제 웹앱 (데모 데이터)`;
  /* 앱이 처음부터 폰 크기로 그려지게 한다 (기본 300×150으로 열리면 지도가 뜨지 않는다) */
  Object.assign(frame.style, { width: '390px', height: '844px' });
  live.append(frame);
  stage.append(live);
  visual.append(stage);

  /* 화면: 사용 영상이 있으면 영상, 없으면 대표 캡처 한 장 */
  let video = null, texture;
  if (demo.video) {
    video = PF.el('video');
    Object.assign(video, { src: `assets/${demo.video}`, muted: true, loop: true, playsInline: true, preload: 'auto' });
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else {
    const shot = p.images[demo.screen ?? PF.theme[key]?.front ?? 0] || p.images[0];
    texture = imageTexture(`assets/${shot[0]}`);
  }
  const play = () => { if (video) video.play().catch(() => {}); };
  const pause = () => { if (video) video.pause(); };

  const gl = engine();
  const { renderer, canvas } = gl;
  const scene = new THREE.Scene();
  scene.environment = gl.env;
  scene.environmentIntensity = 0.9;
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2); keyLight.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(0, 3, -5);
  scene.add(keyLight, rim, new THREE.AmbientLight(0xffffff, 0.2));
  const camera = new THREE.PerspectiveCamera(30, 1, 0.001, 100);

  const model = await loadModel(texture);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  model.position.sub(box.getCenter(new THREE.Vector3()));
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);
  let screenMesh = null;
  model.traverse(o => { if (o.name === 'Front_Screen') screenMesh = o; });

  let width = 0, height = 0, distance = 1;
  const resize = () => {
    width = stage.clientWidth; height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    /* 폰 높이가 화면 높이의 약 95%를 차지하도록 거리 계산 */
    const fitH = size.y / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / 0.95;
    const fitW = size.x / 2 / Math.tan(Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect)) / 0.8;
    distance = Math.max(fitH, fitW);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  warm(() => { if (width) renderer.compile(scene, camera); renderer.initTexture(texture); });

  /* 상태: 스크롤 진행도, 마우스 기울기, 직접 써 보기 */
  let trying = false, settled = 0, pointerX = 0, pointerY = 0;
  let rotY = -1.1, rotX = 0.3, posY = -0.6, zoom = 1.25, before = performance.now();
  visual.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = visual.getBoundingClientRect();
    pointerX = (e.clientX - r.left) / r.width - 0.5;
    pointerY = (e.clientY - r.top) / r.height - 0.5;
  });
  visual.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; stage.classList.remove('on-phone'); });

  /* 마우스·손가락이 폰 위에 있는지 (3D 모델에 광선을 쏴서 확인) */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const onPhone = e => {
    const r = stage.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(pivot, true).length > 0;
  };
  visual.addEventListener('pointermove', e => { if (!trying) stage.classList.toggle('on-phone', onPhone(e)); });

  /* 화면 메시의 네 모서리를 화면 좌표로 옮겨, 실제 웹앱을 정확히 그 자리에 겹친다 */
  const corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const placeLive = () => {
    if (!screenMesh) return;
    screenMesh.geometry.computeBoundingBox();
    const { min, max } = screenMesh.geometry.boundingBox;
    corners[0].set(min.x, min.y, max.z); corners[1].set(max.x, min.y, max.z);
    corners[2].set(min.x, max.y, max.z); corners[3].set(max.x, max.y, max.z);
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    corners.forEach(c => {
      const v = c.clone().applyMatrix4(screenMesh.matrixWorld).project(camera);
      const x = (v.x + 1) / 2 * width, y = (1 - v.y) / 2 * height;
      l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y);
    });
    const w = r - l, h = b - t;
    /* 앱은 390px 폭 기준이라, 그 크기로 띄우고 화면 크기에 맞게 줄인다 */
    const scale = w / 390;
    Object.assign(live.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${w * 0.11}px` });
    Object.assign(frame.style, { width: '390px', height: `${h / scale}px`, transform: `scale(${scale})` });
  };

  const setTrying = on => {
    trying = on;
    settled = 0;
    stage.classList.toggle('is-trying', on);
    slide.classList.toggle('is-trying', on);
    if (on) {
      frame.src = demo.url; /* 열 때마다 표지(시작 화면)부터 */
      pause();
    } else {
      live.classList.remove('show');
      if (slide.classList.contains('is-active')) play();
    }
  };
  /* 실제 앱이 있는 프로젝트만: 폰을 누르면 체험 시작, 체험 중 폰 밖을 누르면 영상으로. 상세 창으로 넘어가지 않게 막는다.
     실제 앱이 없으면 예전처럼 눌렀을 때 상세 창이 열린다 */
  /* 폰 바깥(빈 공간·별자리 선·고리)을 눌렀을 때는 아무 일도 일어나지 않게 한다. 상세 창은 '자세히 보기' 버튼으로 */
  visual.addEventListener('click', e => {
    if (trying) { e.stopImmediatePropagation(); setTrying(false); return; }
    if (!onPhone(e)) { e.stopImmediatePropagation(); return; }
    if (demo.url) { e.stopImmediatePropagation(); stage.classList.remove('on-phone'); setTrying(true); }
  }, true);

  let wasActive = false;
  const tick = now => {
    requestAnimationFrame(tick);
    const active = slide.classList.contains('is-active');
    if (active !== wasActive) {
      wasActive = active;
      if (active) { if (!trying) play(); }
      else { pause(); if (trying) setTrying(false); }
    }
    if (!active || !width) return;
    /* 공용 캔버스를 이 슬라이드로 가져오고 크기를 맞춘다 */
    if (gl.owner !== slide) { gl.owner = slide; stage.prepend(canvas); }
    if (gl.w !== width || gl.h !== height) { gl.w = width; gl.h = height; renderer.setSize(width, height, false); }
    const dt = Math.min(now - before, 100) / 1000;
    before = now;
    const follow = 1 - Math.pow(0.0015, dt); /* 프레임 속도와 무관하게 부드럽게 따라가기 */

    /* 이 프로젝트 구간 안에서의 스크롤 진행도 (0 도착 → 1 다음 별로 떠남) */
    const pr = PF.progress && PF.progress.index === index ? PF.progress.t : 0.6;
    const arrive = ease(clamp((pr - 0.3) / 0.3));
    const stay = clamp((pr - 0.6) / 0.35);
    let ty, tx, tp, tz;
    if (trying) {
      ty = 0; tx = 0; tp = 0; tz = 1;
    } else {
      /* 도착하며 옆으로 누워 있던 폰이 정면 쪽으로 돌아서고, 머무는 동안 천천히 반대쪽으로 돈다 */
      ty = lerp(-1.25, -0.32, arrive) + stay * 0.55 + pointerX * 0.5;
      tx = lerp(0.35, 0.06, arrive) - pointerY * 0.25;
      tp = lerp(-0.55, 0, arrive) + Math.sin(now / 1600) * 0.015;
      tz = lerp(1.35, 1, arrive);
    }
    rotY = lerp(rotY, ty, follow); rotX = lerp(rotX, tx, follow);
    posY = lerp(posY, tp, follow); zoom = lerp(zoom, tz, follow);
    pivot.rotation.set(rotX, rotY, 0);
    pivot.position.set(0, posY * size.y, 0);
    camera.position.set(0, 0, distance * zoom);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    /* 정면에 거의 멈췄을 때 실제 웹앱을 화면 자리에 띄운다 */
    if (trying) {
      const still = Math.abs(rotY) + Math.abs(rotX) + Math.abs(posY) + Math.abs(zoom - 1) < 0.01;
      settled = still ? settled + 1 : 0;
      if (settled > 3) { placeLive(); live.classList.add('show'); }
    }
  };
  requestAnimationFrame(tick);
};

document.querySelectorAll('.slide[data-key]').forEach(slide => {
  /* 가로형 데스크톱 화면(암 지원 알리미)은 폰이 아니라 평면 그대로 둔다 */
  const key = slide.dataset.key;
  if (PF.projects[key] && !PF.theme[key]?.wide) mount(slide);
});
