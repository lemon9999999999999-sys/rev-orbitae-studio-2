(function () {
  var C = CFG.scene, cv = document.getElementById('gl');
  var ok = true, R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false }); } catch (e) { ok = false; }
  window.SCN = { dark: 0, target: 0, ok: ok };
  if (!ok) { cv.style.background = '#fff'; return; }

  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
  var cW = new THREE.Color(C.bg[0]), cD = new THREE.Color(C.bg[1]), cur = new THREE.Color(C.bg[0]);
  var fogU = { value: cur };

  function mat(col, k) {
    return new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(col) }, uFog: fogU, uK: { value: k || 1 } },
      vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform vec3 uC;uniform vec3 uFog;uniform float uK;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN),v=normalize(vV);float fr=pow(1.-max(dot(n,v),0.),2.4);float li=n.y*.5+.5;vec3 L=normalize(vec3(.5,.8,.6));float sp=pow(max(dot(reflect(-L,n),v),0.),48.);vec3 c=uC*(.5+.62*li)+fr*.38*mix(uC,vec3(1.),.6)+sp*.85;float d=length(vV);float f=smoothstep(10.,58.,d);gl_FragColor=vec4(mix(c,uFog,f*uK),1.);}'
    });
  }

  var geos = [new THREE.SphereGeometry(1, 40, 28), new THREE.TorusGeometry(1, .38, 24, 56), new THREE.IcosahedronGeometry(1, 1), new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.ConeGeometry(.9, 1.7, 36), new THREE.TorusKnotGeometry(.8, .26, 120, 16)];
  var items = [], i, g = new THREE.Group();
  scene.add(g);

  for (i = 0; i < C.rings; i++) {
    var rg = new THREE.Mesh(new THREE.TorusGeometry(9 + (i % 3) * .5, i % 4 === 0 ? .1 : .035, 8, 120), mat(i % 4 === 0 ? 0x4f6bff : 0xaab3d0));
    rg.position.z = -i * (C.tunnelLength / C.rings) - 6;
    rg.rotation.z = i * .4;
    g.add(rg);
  }
  for (i = 0; i < C.objects; i++) {
    var m = new THREE.Mesh(geos[i % geos.length], mat(C.palette[i % C.palette.length]));
    var a = Math.random() * 6.283, r = 3 + Math.random() * 4.5, s = .4 + Math.random() * .9;
    m.position.set(Math.cos(a) * r, Math.sin(a) * r * .75, -10 - (i / C.objects) * (C.tunnelLength - 14));
    m.scale.setScalar(s);
    m.userData = { sx: Math.random() * .6 - .3, sy: Math.random() * .6 - .3, ph: Math.random() * 6, by: m.position.y };
    g.add(m); items.push(m);
  }
  var hero = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, .42, 220, 28, 2, 3), mat(0x4f6bff));
  g.add(hero);

  var mx = 0, my = 0, smx = 0, smy = 0, sp = 0, W = 1, H = 1;
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function size() {
    W = innerWidth; H = innerHeight;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    R.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    var narrow = W < 820;
    hero.position.set(narrow ? 0 : 3.4, narrow ? -2.2 : .2, -10);
    hero.scale.setScalar(narrow ? .9 : 1.5);
  }
  addEventListener('resize', size); size();

  var t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    var t = (now - t0) / 1000;
    var max = Math.max(1, document.documentElement.scrollHeight - H);
    var tg = Math.min(1, Math.max(0, scrollY / max));
    sp += (tg - sp) * .055;
    smx += (mx - smx) * .05; smy += (my - smy) * .05;
    cam.position.set(smx * 1.8, -smy * 1.2, -sp * C.tunnelLength + 4);
    cam.rotation.z = Math.sin(sp * 9) * .12;
    cam.lookAt(smx * 1.2, -smy * .8, cam.position.z - 12);
    hero.rotation.x = t * .35; hero.rotation.y = t * .5;
    hero.position.y += (Math.sin(t) * .25 - hero.position.y + (W < 820 ? -2.2 : .2)) * .03;
    for (var k = 0; k < items.length; k++) {
      var o = items[k], d = o.userData;
      o.rotation.x += d.sx * .01; o.rotation.y += d.sy * .01;
      o.position.y = d.by + Math.sin(t * .8 + d.ph) * .35;
    }
    SCN.dark += (SCN.target - SCN.dark) * .06;
    cur.copy(cW).lerp(cD, SCN.dark);
    R.setClearColor(cur, 1);
    cv.style.background = '#' + cur.getHexString();
    SCN.progress = sp;
    R.render(scene, cam);
  })(t0);
})();
