/* Escena Three.js: foto real de Doom con parallax suave (la imagen se desplaza entera, sin deformarse),
   humo/aura en los bordes (shader) y partículas. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Timer, Color, LinearFilter, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Scene, ShaderMaterial, TextureLoader, Vector2, WebGLRenderer } from 'three';
import { gsap } from 'gsap';
import heroImg from './assets/img/hero.webp';

export const DoomScene = (() => {
  const S = {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const frag = `
    precision highp float;
    uniform sampler2D uTex;
    uniform float uTime, uIntensity, uAspect, uImgAspect, uReveal, uScroll, uShift;
    uniform vec3 uColor, uDeep;
    uniform vec2 uMouse;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
    void main(){
      // encuadre tipo "cover" + zoom para tener margen de parallax
      vec2 s = uAspect > uImgAspect ? vec2(1., uImgAspect/uAspect) : vec2(uAspect/uImgAspect, 1.);
      float zoom = 1.12 + (1. - uReveal) * .25 + uScroll * .18;
      vec2 uv = (vUv - .5) * s / zoom + .5 + vec2(uShift, uScroll * .03);
      // parallax rígido: toda la foto se mueve un poco con el cursor, sin deformar
      uv += uMouse * vec2(-.012, -.008);
      vec3 photo = texture2D(uTex, clamp(uv, .001, .999)).rgb;
      float lum = dot(photo, vec3(.299,.587,.114));
      photo = mix(photo, lum * uColor * 1.7, .08);         // tinte leve según bando
      photo *= .9 * uReveal;

      // humo en los bordes
      vec2 p = (vUv - .5) * vec2(uAspect, 1.);
      float t = uTime;
      vec2 q = vec2(fbm(p*2.2 + vec2(0., -t*.06)), fbm(p*2.2 + vec2(5.2,1.3) - t*.04));
      float smoke = fbm(p*2.6 + q*1.8 + vec2(t*.02, -t*.08) + uMouse*.15);
      float edge = smoothstep(.3, 1., length(p * vec2(.7, 1.1)));
      vec3 col = mix(photo, uDeep * .35, edge * .55);
      col += uColor * pow(smoke * edge * 1.35, 2.3) * uIntensity;
      col *= 1. - smoothstep(.6, 1.3, length(p));
      gl_FragColor = vec4(col, 1.);
    }`;

  function init(canvas) {
    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.autoClear = false;
    S.renderer = renderer;

    const loader = new TextureLoader();
    // Si abres index.html con doble clic (file://) WebGL no puede leer las imágenes:
    // mostramos la foto como fondo normal y recomendamos usar un servidor local.
    const fail = () => { canvas.style.display = 'none'; document.body.classList.add('no-gl-img'); console.info('Sirve la carpeta con "npx serve ." para ver el parallax 3D.'); };
    const tex = loader.load(heroImg, undefined, undefined, fail); tex.minFilter = LinearFilter;

    S.bgScene = new Scene(); S.bgCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    S.u = {
      uTex: { value: tex },
      uTime: { value: 0 }, uIntensity: { value: .5 }, uAspect: { value: 1 }, uImgAspect: { value: 2560 / 1174 },
      uReveal: { value: 0 }, uScroll: { value: 0 }, uShift: { value: 0 },
      uColor: { value: new Color('#3ddc84') }, uDeep: { value: new Color('#0f3d22') },
      uMouse: { value: new Vector2() }
    };
    S.bgScene.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      uniforms: S.u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthWrite: false
    })));

    // partículas (brasas mágicas)
    const scene = new Scene(); S.scene = scene;
    S.cam = new PerspectiveCamera(35, 1, .1, 100); S.cam.position.z = 8;
    const N = 420, pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = (Math.random() - .5) * 9; pos[i * 3 + 2] = (Math.random() - .5) * 6; spd[i] = .15 + Math.random() * .5; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3));
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sg = sc.getContext('2d');
    const rg = sg.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.3, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    sg.fillStyle = rg; sg.fillRect(0, 0, 64, 64);
    S.pMat = new PointsMaterial({ size: .06, map: new CanvasTexture(sc), transparent: true, opacity: .75, blending: AdditiveBlending, depthWrite: false, color: 0x3ddc84 });
    S.points = new Points(g, S.pMat); S.spd = spd; scene.add(S.points);

    S.mouse = new Vector2(); S.look = new Vector2(); S.burst = 0; S.intensity = .5;
    S.touch = matchMedia('(hover: none)').matches;
    addEventListener('pointermove', e => S.mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)));
    addEventListener('resize', resize); resize();
    S.clock = new Timer(); S.clock.connect?.(document);
    loop();
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    S.renderer.setSize(w, h, false);
    S.cam.aspect = w / h; S.cam.updateProjectionMatrix();
    S.u.uAspect.value = w / h;
    // en escritorio corremos la foto para que Doom (≈48% del ancho) quede a la derecha del texto,
    // sin pasarnos del borde de la imagen
    const a = w / h, ia = S.u.uImgAspect.value;
    const half = .5 * (a > ia ? 1 : a / ia) / 1.12;
    S.u.uShift.value = w > 760 ? -Math.min(.2, .5 - half - .015) : 0;
  }

  const auto = { x: 0, y: 0 };
  function loop() {
    requestAnimationFrame(loop);
    S.clock.update(); const dt = Math.min(S.clock.getDelta(), .05);
    const t = (S.u.uTime.value += reduce ? 0 : dt);
    S.burst *= .97;
    if (!reduce) {
      // sin mouse (móvil) hacemos un vaivén suave
      if (S.touch) { auto.x = Math.sin(t * .4) * .6; auto.y = Math.cos(t * .3) * .3; S.look.lerp(auto, .05); }
      else S.look.lerp(S.mouse, .05);
    }
    S.u.uMouse.value.copy(S.look);
    S.u.uIntensity.value = S.intensity + S.burst * 1.4;
    const a = S.points.geometry.attributes.position;
    for (let i = 0; i < S.spd.length; i++) {
      let y = a.getY(i) + S.spd[i] * dt * (1 + S.burst * 6);
      if (y > 4.6) y = -4.6;
      a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * .002);
    }
    a.needsUpdate = true;
    S.renderer.clear();
    S.renderer.render(S.bgScene, S.bgCam);
    S.renderer.render(S.scene, S.cam);
  }

  return {
    init,
    setAccent(hex, deep) {
      if (!S.u) return;
      const c = new Color(hex), d = new Color(deep);
      gsap.to(S.u.uColor.value, { r: c.r, g: c.g, b: c.b, duration: 1.2 });
      gsap.to(S.u.uDeep.value, { r: d.r, g: d.g, b: d.b, duration: 1.2 });
      gsap.to(S.pMat.color, { r: c.r, g: c.g, b: c.b, duration: 1.2 });
    },
    reveal() {
      if (!S.u) return;
      gsap.to(S.u.uReveal, { value: 1, duration: reduce ? 0 : 2.8, ease: 'expo.out' });
      gsap.to(S, { intensity: 1, duration: reduce ? 0 : 2 });
      S.burst = 1;
    },
    burst() { if (S.u) S.burst = 1; },
    setScroll(p) { if (S.u) S.u.uScroll.value = p; }
  };
})();
