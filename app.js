if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(+r || 0, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
// Kampong Ayer 3D map. World units are metres; x = east, z = south, y = up.
{
  const $ = (i) => document.getElementById(i),
    T = window.THREE,
    stored = (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    // true when the browser kept it
    store = (k, v) => {
      try {
        localStorage.setItem(k, v);
        return true;
      } catch (e) {
        return false;
      }
    };
  // a file that never arrived should say so, instead of blaming the graphics card or loading for ever
  if (!T || typeof MAP == 'undefined') {
    $('load').textContent = 'Part of the game didn’t download. Check your connection, then refresh the page.';
    throw new Error('Not loaded: ' + (T ? 'map-data.js' : 'three.min.js'));
  }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const M = MAP.M,
    W = MAP.W * M,
    D = MAP.H * M,
    OX = MAP.OX ?? MAP.W / 2,
    OY = MAP.OY ?? MAP.H / 2; // OX,OY: the map pixel at the world origin
  const BX0 = -OX * M,
    BX1 = (MAP.W - OX) * M,
    BZ0 = -OY * M,
    BZ1 = (MAP.H - OY) * M; // world edges
  const X = (px) => (px - OX) * M,
    Z = (py) => (py - OY) * M,
    DECK = 3.2;
  const rnd = (
    (s) => () =>
      (s = (s * 16807) % 2147483647) / 2147483647
  )(77);

  // Places: px,py are map pixels; view = [distance, heading, tilt]
  const P = [
    {
      n: 'Cultural and Tourism Gallery',
      x: 1381,
      y: 1082,
      h: 30,
      v: [170, 0.5, 1.05],
      t: 'Start here. The gallery is built like a grand Kampong Ayer house and tells the story of the village, its crafts and its customs. Climb the observation tower for a view over the rooftops.',
      s: 'Opened in 2009. Directly across the river from the city waterfront.',
    },
    {
      n: 'Omar ‘Ali Saifuddien Mosque',
      x: 885,
      y: 598,
      h: 62,
      v: [165, 0.12, 1.3],
      t: 'White walls, a gold dome and a stone royal barge in the lagoon make this Brunei’s best-known landmark. Look for the pointed arches, the open gallery by the lagoon steps and the main minaret, about 52 m tall.',
      s: 'Completed in 1958 and named after the 28th Sultan of Brunei.',
    },
    {
      n: 'Saleha Bridge',
      x: 1908,
      y: 1808,
      h: 160,
      v: [760, 0.35, 1.2],
      t: 'The Raja Isteri Pengiran Anak Hajah Saleha Bridge links the city with Sungai Kebun by road. Its cables fan out from a single tower topped with a dome.',
      s: 'One tower, 157 m high. Officially opened in October 2017.',
    },
    {
      n: 'City waterfront',
      x: 1212,
      y: 848,
      h: 20,
      v: [150, 0.42, 1.2, 0.2],
      t: 'Dermaga Diraja, the Royal Wharf. Ships once unloaded here; now it is a wide riverside square with cafes under white sails and strings of lights. Water taxis leave from the jetty for the village across the river.',
      s: 'Opened as a public waterfront in May 2011. The gold column marks where the Mercu Dirgahayu 60 monument stands; it is a simple marker, not a copy of the sculpture.',
    },
    {
      n: 'Old Custom House',
      x: 1238,
      y: 829,
      h: 18,
      v: [92, 0.06, 1.3, 0.1],
      t: 'This long cream building was the Royal Customs and Excise office. Since 2022 it has been the Brunei Energy Hub, a museum and gallery. Look for the glass-block walls and the bronze canopies over the river entrance.',
      s: 'Completed in the 1950s; opened as the Brunei Energy Hub on 23 October 2022.',
    },
    {
      n: 'Jeti 3, Kampong Lurong Sikuna',
      x: 1303,
      y: 1061,
      h: 11,
      v: [34, 2.65, 1.36, 0.05],
      t: 'Numbered jetties like this one are the front doors of the village. Water taxis nose up to the wide steps, and benches under the tiled roof keep waiting passengers dry.',
      s: 'Drawn from photos of Jeti 1, 3, 6 and 7. Some jetties elsewhere in the village have estimated positions.',
    },
    {
      n: 'Yayasan complex',
      x: 1030,
      y: 785,
      h: 38,
      v: [230, 0.35, 1.14],
      t: 'Two long wings with stacked slate roofs, shops inside and an open court between them that lines up with the golden dome of the mosque.',
      s: 'Off Jalan McArthur, a short walk from the jetty.',
    },
    {
      n: 'Fire station',
      x: 1299,
      y: 1465,
      h: 20,
      v: [150, 0.4, 1],
      t: 'Fire is a constant worry in a village of mostly wooden houses, so the village has its own fire service near the water.',
      s: 'Faulty wiring is a common cause of fires here.',
    },
    {
      n: 'Police station',
      x: 1417,
      y: 1407,
      h: 18,
      v: [150, -0.5, 1],
      t: 'Kampong Ayer works like a town: its police station, schools and mosques stand among the houses, linked by walkways.',
      s: '',
    },
    {
      n: 'Al-Muhtadee Billah Mosque',
      x: 1354,
      y: 1474,
      h: 34,
      v: [95, 2.75, 1.3],
      t: 'The village mosque at Sungai Kebun, with a star-shaped white roof and a gold dome cut like petals. Wide steps lead down to the water for people who come by boat.',
      s: 'Colours as photographed in 2021. It was turquoise before.',
    },
    {
      n: 'Tamoi mosque',
      x: 290,
      y: 1215,
      h: 46,
      v: [150, 0.9, 1.22],
      t: 'Masjid Duli Pengiran Muda Mahkota Pengiran Muda Haji Al-Muhtadee Billah stands on the shore, with walkways leading from it into Mukim Tamoi.',
      s: '',
    },
    {
      n: 'Royal Mausoleum',
      x: 375,
      y: 958,
      h: 26,
      v: [190, 0.3, 1],
      t: 'The Kubah Makam Di-Raja is the burial place of several Sultans of Brunei, including Sultan Omar ‘Ali Saifuddien III.',
      s: '',
    },
    {
      n: 'Boat maker',
      x: 1494,
      y: 1418,
      h: 14,
      v: [120, 0.8, 1],
      t: 'Boat building is one of the village’s traditional crafts. Whole villages here were named after their trades, such as Pandai Besi, the blacksmiths.',
      s: 'Location as marked on OpenStreetMap.',
    },
    {
      n: 'Arts and Handicraft Centre',
      x: 1888,
      y: 1016,
      h: 24,
      v: [230, -0.8, 1.05],
      t: 'Traditional Bruneian crafts are kept alive here, including weaving, wood carving and silversmithing.',
      s: '',
    },
    {
      n: 'Awang Semaun Secondary School',
      x: 870,
      y: 1700,
      h: 16,
      v: [300, 0.2, 1],
      t: 'The secondary school serving families from the water village, on the shore behind Burong Pingai Ayer.',
      s: '',
    },
    {
      n: 'Eco Corridor park',
      x: 732,
      y: 665,
      h: 18,
      v: [150, -0.75, 1.12],
      t: 'Taman Mahkota Jubli Emas, first called Eco-Corridor Park. A raised ring walk circles the garden and runs out to a footbridge under a white sail. In the evening people jog, rent pedal carts, fly kites and pose in the giant picture frame.',
      s: '12 hectares by Sungai Kedayan, opened on 22 October 2017.',
    },
    {
      n: 'Domed jetty, Jalan Residency',
      x: 1697.4,
      y: 944,
      h: 13,
      v: [44, 1.2, 1.4],
      t: 'An open pavilion with eight pointed arches under an olive-gold dome, on the riverside path where people jog and cycle past bougainvillea.',
      s: 'Modelled from a photo taken on the path. Its exact spot on the path and the steps to the river are estimates.',
    },
    {
      n: 'Below the Saleha Bridge',
      x: 1955,
      y: 1812,
      h: 12,
      v: [130, -0.95, 1.2],
      t: 'The meeting point for morning and evening runs: park the car, warm up in the shade of the deck, then follow the path up the river or round the foot of the tower. Boats to Temburong leave from the jetty next door.',
      s: '',
    },
    { n: 'Pulau Sibungor', x: 2290, y: 2700, h: 14, v: [480, 0.3, 1.05], t: 'A low mangrove island downstream of the village.', s: '' },
    {
      n: 'Kampong Bolkiah',
      x: 2540,
      y: 3720,
      h: 14,
      v: [720, 0.45, 1.0],
      t: 'Two planned water villages facing each other across the channel: Bolkiah A on the west side and Bolkiah B on the east. Straight walkways run between rows of matching stilt houses.',
      s: 'Built in 1993–94 as public housing. 2,143 people lived here in 2016.',
    },
  ];
  // Population by mukim, 2021 (Wikipedia, Kampong Ayer)
  const A = [
    ['Burong Pingai Ayer', 760, 1330, 1459],
    ['Peramu', 1330, 1250, 1151],
    ['Saba', 1660, 1300, 827],
    ['Sungai Kebun', 1590, 2060, 4282],
    ['Sungai Kedayan', 690, 500, 241],
    ['Tamoi', 470, 1220, 942],
  ];

  // ---------- light and lens: kit shared by every material
  // The picture is drawn in high dynamic range to an off-screen target, then finished in one pass (see "finish" below).
  let POST = (() => {
    try {
      const g = document.createElement('canvas').getContext('webgl2'),
        ok = !!g && !!g.getExtension('EXT_color_buffer_float');
      g?.getExtension('WEBGL_lose_context')?.loseContext();
      return ok;
    } catch (e) {
      return false;
    }
  })();
  let gl;
  try {
    gl = new T.WebGLRenderer({ canvas: $('gl'), antialias: !POST, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    $('load').textContent = 'This browser can’t show 3D graphics. Try Chrome, Edge or Safari with hardware acceleration on.';
    throw e;
  }
  let VW = window.innerWidth,
    VH = window.innerHeight; // the size of the picture, kept up to date by size()
  const small = Math.min(VW, VH) < 600;
  // graphics built into a processor or phone get a lighter version of the same look
  let weak = small,
    feeble = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2; // starts with the lightest picture
  try {
    const x = gl.getContext(),
      e = x.getExtension('WEBGL_debug_renderer_info'),
      n = e ? x.getParameter(e.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|basic render|llvmpipe|softpipe/i.test(n)) feeble = true; // no graphics chip at all: the processor draws
    weak =
      feeble ||
      small ||
      (/intel|iris|mali|adreno|powervr|swiftshader|basic render|llvmpipe|radeon\(tm\) (graphics|vega)/i.test(n) && !/\barc\b/i.test(n));
  } catch (e) {}
  // sun shadows: a light four-sample edge on simple devices; otherwise the edge gets softer the further away the thing casting it is
  {
    const C = T.ShaderChunk,
      a = C.shadowmap_pars_fragment,
      i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),
      j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
    if (i > 0 && j > i)
      C.shadowmap_pars_fragment =
        a.slice(0, i) +
        `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
  vec2 texelSize=vec2(1.)/shadowMapSize,uv=shadowCoord.xy;
  if(shadowRadius<.0001){vec2 f=fract(uv*shadowMapSize+.5);uv-=f*texelSize;
   shadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(texelSize.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,texelSize.y),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);
  }else{float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,bs=0.,bn=0.,sr=max(shadowRadius*.006,texelSize.x*2.);
   for(int i=0;i<6;i++){float f=(float(i)+.5)/6.,a=an+float(i)*2.3999632,z=unpackRGBAToDepth(texture2D(shadowMap,uv+vec2(cos(a),sin(a))*sqrt(f)*sr));if(z<shadowCoord.z){bs+=z;bn+=1.;}}
   if(bn>0.){float w=clamp((shadowCoord.z-bs/bn)*shadowRadius,texelSize.x*1.15,texelSize.x*9.);shadow=0.;
    for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=an+float(i)*2.3999632;shadow+=texture2DCompare(shadowMap,uv+vec2(cos(a),sin(a))*sqrt(f)*w,shadowCoord.z);}shadow/=12.;}}
  ` +
        a.slice(j);
    if (weak)
      C.lights_fragment_maps = C.lights_fragment_maps.replace(
        'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',
        'if(material.roughness>.55)radiance+=iblIrradiance*.31831;else radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);',
      );
    // PLAIN: for devices that can hardly keep up, see plain(). Light falls on everything as before, only the shine is estimated.
    // On wood, tin and concrete that is hard to see, and it is the dearest part of the picture
    C.lights_fragment_maps =
      '#ifndef PLAIN\n' +
      C.lights_fragment_maps +
      '\n#else\n' +
      C.lights_fragment_maps.replace(/radiance \+= getIBLRadiance\([^;]*;|if\(material\.roughness>\.55\)[^;]*;else[^;]*;/g, '') +
      '\n#endif';
    C.lights_physical_pars_fragment = C.lights_physical_pars_fragment
      .replace(/(reflectedLight\.directSpecular \+= irradiance \* BRDF_GGX\( directLight\.direction[^;]*;)/, '\n#ifndef PLAIN\n$1\n#endif\n')
      .replace(
        /(vec3 singleScattering = vec3\( 0\.0 \);)/,
        `
#ifdef PLAIN
 reflectedLight.indirectDiffuse+=material.diffuseColor*irradiance*RECIPROCAL_PI;reflectedLight.indirectSpecular+=material.specularColor*irradiance*RECIPROCAL_PI*.8;return;
#endif
$1`,
      );
  }
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate = false;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.info.autoReset = false;
  const sc = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 2, 14000);
  sc.fog = new T.Fog(0xffffff, 900, 7200);
  gl.setClearColor(0, 0);
  const hemi = new T.HemisphereLight(0xffffff, 0x4d5340, 1),
    sun = new T.DirectionalLight(0xffffff, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(weak ? 1536 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.9;
  sc.add(hemi, sun, sun.target);

  // ---------- helpers
  const O = new T.Object3D(),
    box = new T.BoxGeometry(1, 1, 1),
    mat = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const flat = T.BufferGeometry;
  function tex(w, h, f, o = {}) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = weak ? 2 : 4;
    if (!o.data) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  // Tiling cloud noise, worked out once: r and g are two soft patterns, b is fine grain. Used for weathering, silt, gusts and mist.
  const nzT = (() => {
      const n = 256,
        d = new Uint8Array(n * n * 4),
        V = (p, s, o) => {
          // a pattern of p by p chance values, worked out once: they are looked up three million times
          const e = new Float64Array(p * p);
          for (let j = 0, k = 0; j < p; j++)
            for (let i = 0; i < p; i++, k++) {
              const q = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
              e[k] = q - Math.floor(q);
            }
          const h = (i, j) => e[(((j % p) + p) % p) * p + (((i % p) + p) % p)];
          return (x, y) => {
            const i = Math.floor(x),
              j = Math.floor(y);
            let u = x - i,
              v = y - j;
            u = u * u * (3 - 2 * u);
            v = v * v * (3 - 2 * v);
            return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
          };
        },
        L = [4, 8, 16, 32, 64, 128].map((p, i) => [p, V(p, i + 1), V(p, i + 11)]);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let a = 0,
            b = 0,
            w = 0.5;
          for (let k = 0; k < 5; k++) {
            const [p, f, g] = L[k];
            a += w * f((x / n) * p, (y / n) * p);
            b += w * g((x / n) * p, (y / n) * p);
            w *= 0.5;
          }
          const i = (y * n + x) * 4;
          d[i] = Math.min(255, Math.max(0, (a - 0.485) * 1.75 + 0.5) * 255);
          d[i + 1] = Math.min(255, Math.max(0, (b - 0.485) * 1.75 + 0.5) * 255);
          d[i + 2] = (L[5][1]((x / n) * 128, (y / n) * 128) * 0.6 + L[4][2]((x / n) * 64, (y / n) * 64) * 0.4) * 255;
          d[i + 3] = 255;
        }
      const t = new T.DataTexture(d, n, n);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.generateMipmaps = true;
      t.needsUpdate = true;
      return t;
    })(),
    nzU = { value: nzT };
  // Read a painted texture and make its matching normal map (bumps and grooves) and roughness map (what is shiny, what is dull).
  // h: height from colour, q: roughness from colour, both 0..1. The roughness map multiplies the material's own roughness.
  const reliefs = new Map();
  function relief(m, { s = 1, h = (r, g, b, l) => l, q = (r, g, b, l) => 1.1 - 0.35 * l, max = small ? 384 : weak ? 512 : 1024 } = {}) {
    const src = m.map.image,
      K = src;
    let e = reliefs.get(K);
    if (!e) {
      const k = Math.min(1, max / Math.max(src.width, src.height)),
        w = Math.max(8, Math.round(src.width * k)),
        n = Math.max(8, Math.round(src.height * k)),
        c = document.createElement('canvas');
      c.width = w;
      c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(src, 0, 0, w, n);
      const im = x.getImageData(0, 0, w, n),
        d = im.data,
        H = new Float32Array(w * n),
        R = x.createImageData(w, n);
      for (let j = 0, i = 0; j < n; j++)
        for (let u = 0; u < w; u++, i++) {
          const r = d[i * 4] / 255,
            g = d[i * 4 + 1] / 255,
            b = d[i * 4 + 2] / 255,
            l = 0.3 * r + 0.59 * g + 0.11 * b;
          H[i] = h(r, g, b, l, u / w, j / n);
          const v = Math.min(1, Math.max(0.02, q(r, g, b, l, u / w, j / n))) * 255;
          R.data[i * 4] = R.data[i * 4 + 1] = R.data[i * 4 + 2] = v;
          R.data[i * 4 + 3] = 255;
        }
      const N = x.createImageData(w, n);
      for (let j = 0, i = 0; j < n; j++)
        for (let u = 0; u < w; u++, i++) {
          const A = j * w,
            l = H[A + ((u + w - 1) % w)],
            r = H[A + ((u + 1) % w)],
            t = H[((j + n - 1) % n) * w + u],
            o = H[((j + 1) % n) * w + u];
          let nx = (l - r) * 3 * s,
            ny = (o - t) * 3 * s;
          const f = 1 / Math.sqrt(nx * nx + ny * ny + 1);
          N.data[i * 4] = 127.5 + nx * f * 127.5;
          N.data[i * 4 + 1] = 127.5 + ny * f * 127.5;
          N.data[i * 4 + 2] = 127.5 + f * 127.5;
          N.data[i * 4 + 3] = 255;
        }
      const mk = (D) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = n;
        c.getContext('2d').putImageData(D, 0, 0);
        const t = new T.CanvasTexture(c);
        t.wrapS = m.map.wrapS;
        t.wrapT = m.map.wrapT;
        t.repeat.copy(m.map.repeat);
        t.offset.copy(m.map.offset);
        t.anisotropy = m.map.anisotropy;
        return t;
      };
      reliefs.set(K, (e = [mk(N), mk(R)]));
    }
    m.bumpMap = null;
    m.normalMap = e[0];
    m.roughnessMap = e[1];
    return m;
  }
  // Subsurface scattering: sunlight that enters leaves or cloth on the far side and comes out, tinted, on yours.
  const DIRL =
    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  function thin(m, { tint = [1.1, 1.25, 0.45], k = 0.6, sheet = 0, key = 'leaf' } = {}) {
    const was = m.onBeforeCompile,
      wk = m.customProgramCacheKey?.call(m) || '';
    m.onBeforeCompile = (s, g) => {
      was.call(m, s, g);
      let c = T.ShaderChunk.lights_fragment_begin,
        i = c.indexOf('directionalLight = directionalLights[ i ];'),
        j = c.indexOf(DIRL, i);
      c =
        c.slice(0, j) +
        DIRL +
        `
		{vec3 sL=directLight.direction;float sv=pow(saturate(dot(geometryViewDir,-normalize(sL+geometryNormal*.42))),3.),sb=saturate(dot(-geometryNormal,sL));
		 vec3 sc0=mix(directionalLight.color*.38,directLight.color,.62);reflectedLight.directDiffuse+=sc0*diffuseColor.rgb*vec3(${tint.map((v) => v.toFixed(3)).join()})*${k.toFixed(3)}*(sv*1.25+sb*${sheet.toFixed(2)});}` +
        c.slice(j + DIRL.length);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', c);
    };
    m.customProgramCacheKey = () => 'sss' + key + wk;
    return m;
  }
  const far2 = [],
    nearBy = [],
    hideInMirror = [],
    tiny = [],
    small_ = []; // little things: hidden from far away, and left out of reflections
  // how thick a set of long thin things is: posts, rails and planks vanish into less than a pixel far away
  const tnV = new T.Vector3(),
    tnM = new T.Matrix4();
  function thinness(i, g) {
    if (!g.boundingBox) g.computeBoundingBox();
    const s = g.boundingBox.getSize(new T.Vector3());
    let w = 0;
    for (let k = 0; k < i.count; k += Math.max(1, i.count >> 3)) {
      i.getMatrixAt(k, tnM);
      const e = [0, 1, 2].map((a) => tnV.setFromMatrixColumn(tnM, a).length() * s.getComponent(a)).sort((a, b) => a - b);
      w = Math.max(w, e[1]);
    }
    return w;
  }
  function inst(g, m, n, f, o = {}) {
    const tri = (g.index ? g.index.count : g.attributes.position.count) / 3,
      c = new T.Color(),
      set = [],
      tile = new Map(),
      dyn = o.dyn || (!o.near && n * tri < 16000),
      TS = small && o.near && tri > 70 ? 200 : tri > 300 && n > 40 ? 260 : o.near || n * tri > 300000 ? 480 : n * tri > 60000 ? 760 : 1200;
    for (let k = 0; k < n; k++) {
      O.position.set(0, 0, 0);
      O.rotation.set(0, 0, 0);
      O.scale.set(1, 1, 1);
      const col = f(k, O);
      O.updateMatrix();
      const id = dyn ? 0 : Math.round(O.position.x / TS) * 100 + Math.round(O.position.z / TS);
      let l = tile.get(id);
      if (!l) tile.set(id, (l = []));
      l.push([O.matrix.clone(), col]);
    }
    for (const l of tile.values()) {
      const i = new T.InstancedMesh(g, m, l.length);
      l.forEach(([x, col], k) => {
        i.setMatrixAt(k, x);
        if (col != null) i.setColorAt(k, c.set(col));
      });
      i.castShadow = o.cast !== false;
      i.receiveShadow = true;
      if (dyn) i.frustumCulled = false;
      else i.computeBoundingSphere();
      i.full = l.length;
      sc.add(i);
      set.push(i);
      const w = o.near || dyn || tri > 32 ? 1e9 : thinness(i, g);
      if (w < 0.5) {
        i.tn = 1;
        nearBy.push([i, Math.max(130, w * (small ? 1700 : 2600))]);
      }
      if (o.near) {
        nearBy.push([i, small && tri > 300 ? Math.min(o.near, 190) : o.near]);
        if (!o.mir) hideInMirror.push(i);
      } else if (o.cast === false && !o.keep && !o.dyn) {
        tiny.push(i);
        if (!o.mir) small_.push(i);
      }
    }
    return o.dyn ? set[0] : set;
  }
  const add = (g, m, x, y, z, p = sc) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  function prism(hip) {
    // ridge runs along x; unit footprint, unit height
    const r = hip ? 0.28 : 0.5,
      v = [
        [-0.5, 0, -0.5],
        [0.5, 0, -0.5],
        [0.5, 0, 0.5],
        [-0.5, 0, 0.5],
        [-r, 1, 0],
        [r, 1, 0],
      ],
      f = [
        [3, 2, 5],
        [3, 5, 4],
        [1, 0, 4],
        [1, 4, 5],
        [0, 3, 4],
        [2, 1, 5],
      ],
      a = [];
    const uv = [];
    f.forEach((q) =>
      q.forEach((i) => {
        a.push(...v[i]);
        uv.push(v[i][0] + 0.5, v[i][1] ? 0.5 : v[i][2] + 0.5);
      }),
    );
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }
  // Repeat a texture by real size on instanced shapes. kind: 'roof' (u along ridge) or 'wall' (bays of 3.5 m, 4 bays a tile)
  function sized(m, kind, bay = 3.5) {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
 #ifdef USE_INSTANCING
 vec3 sc3=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float hs=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);vec2 k;vec2 off=vec2(hs*7.,floor(hs*13.)/4.);
 ${kind == 'roof' ? 'k=vec2(sc3.x/6.,sc3.z/12.);' : `float len=abs(normal.x)>.5?sc3.z:sc3.x;k=vec2(max(1.,floor(len/${bay.toFixed(2)}+.5))/4.,${bay < 4 ? 'sc3.y>5.?2.:1.' : 'max(1.,floor(sc3.y/3.4+.5))'});off=vec2(floor(hs*4.)/4.,0.);`}
 #ifdef USE_MAP
 vMapUv=uv*k+off;
 #endif
 #ifdef USE_EMISSIVEMAP
 vEmissiveMapUv=uv*k+off;
 #endif
 #ifdef USE_NORMALMAP
 vNormalMapUv=uv*k+off;
 #endif
 #ifdef USE_ROUGHNESSMAP
 vRoughnessMapUv=uv*k+off;
 #endif
 #endif`,
        )
        .replace('#include <common>', '#include <common>\nvarying vec3 vWw;')
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
 {vec4 w=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 vWw=(modelMatrix*w).xyz;}`,
        );
      s.uniforms.nz = nzU;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D nz;varying vec3 vWw;')
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
 ${weak ? 'vec4 wn=texture2D(nz,vWw.xz*.045+vWw.y*.031);float wa=wn.r,wb=wn.g;' : 'float wa=texture2D(nz,vWw.xz*.019+vWw.y*.031).r,wb=texture2D(nz,vec2(vWw.x+vWw.z,vWw.y*.4)*.09).g;'}
 ${kind == 'roof' ? 'diffuseColor.rgb*=mix(vec3(.8,.79,.76),vec3(1.12),wa)*(.9+.2*wb);' : 'float wl=smoothstep(3.4,.2,vWw.y-3.1);diffuseColor.rgb*=mix(vec3(1.05),mix(vec3(.62,.6,.5),vec3(1.),wb),wl*.75+.12)*(.92+.16*wa);'}`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
 ${kind == 'roof' ? 'roughnessFactor=clamp(roughnessFactor*(.8+.5*wb),.08,1.);' : ''}`,
        );
    };
    m.customProgramCacheKey = () => kind + bay;
    return m;
  }
  const noise = (g, w, h, n, c, s) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = c[(rnd() * c.length) | 0];
      const z = s * (0.3 + rnd());
      g.globalAlpha = 0.05 + rnd() * 0.14;
      g.fillRect(rnd() * w, rnd() * h, z, z * (0.5 + rnd() * 2));
    }
    g.globalAlpha = 1;
  };
  // parts: [geometry, colour, x, y, z, sx, sy, sz, rx, ry, rz]
  // The corners of a shape as plain lists, one entry per triangle corner. Shared shapes (boxes, balls, posts) are worked out once.
  const flatOf = new WeakMap(),
    cornersOf = (g) => {
      let f = flatOf.get(g);
      if (f) return f;
      const P = g.attributes.position.array,
        N = g.attributes.normal.array,
        I = g.index?.array;
      if (!I) return { p: P, n: N };
      f = { p: new Float32Array(I.length * 3), n: new Float32Array(I.length * 3) };
      for (let i = 0; i < I.length; i++) {
        const a = I[i] * 3,
          b = i * 3;
        f.p[b] = P[a];
        f.p[b + 1] = P[a + 1];
        f.p[b + 2] = P[a + 2];
        f.n[b] = N[a];
        f.n[b + 1] = N[a + 1];
        f.n[b + 2] = N[a + 2];
      }
      flatOf.set(g, f);
      return f;
    };
  const fuC = new T.Color(),
    fuO = new T.Object3D(),
    fuN = new T.Matrix3();
  function fuse(ps) {
    let L = 0;
    const F = ps.map((q) => {
        const f = cornersOf(q[0]);
        L += f.p.length;
        return f;
      }),
      p = new Float32Array(L),
      n = new Float32Array(L),
      k = new Float32Array(L);
    let b = 0;
    ps.forEach(([, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0], j) => {
      const { p: P, n: N } = F[j],
        m = P.length,
        o = fuO;
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.rotation.set(rx, ry, rz);
      o.updateMatrix();
      const e = o.matrix.elements,
        q = fuN.getNormalMatrix(o.matrix).elements;
      fuC.set(col);
      const { r, g, b: u } = fuC;
      for (let i = 0; i < m; i += 3, b += 3) {
        const X = P[i],
          Y = P[i + 1],
          Z = P[i + 2],
          A = N[i],
          B = N[i + 1],
          C = N[i + 2];
        p[b] = e[0] * X + e[4] * Y + e[8] * Z + e[12];
        p[b + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13];
        p[b + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
        const nx = q[0] * A + q[3] * B + q[6] * C,
          ny = q[1] * A + q[4] * B + q[7] * C,
          nz = q[2] * A + q[5] * B + q[8] * C,
          l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        n[b] = nx / l;
        n[b + 1] = ny / l;
        n[b + 2] = nz / l;
        k[b] = r;
        k[b + 1] = g;
        k[b + 2] = u;
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(n, 3));
    g.setAttribute('color', new T.BufferAttribute(k, 3));
    return g;
  }
  const ball = new T.SphereGeometry(1, 10, 8),
    pill = (r, l) => new T.CapsuleGeometry(r, l, 3, 8),
    painted = (o = {}) => mat(0xffffff, { vertexColors: true, ...o });
  const lit = []; // materials whose glow follows the night
  const glow = (m, k) => (lit.push([m, k]), m);

  // ---------- ground
  const img = (s) =>
    new Promise((r, j) => {
      const i = new Image();
      i.onload = () => r(i);
      i.onerror = j;
      i.src = s;
    });
  let hts;
  const hAt = (px, py) => {
    const x = Math.min(MAP.GW - 1, Math.max(0, Math.round((px / MAP.W) * MAP.GW - 0.5))),
      y = Math.min(MAP.GH - 1, Math.max(0, Math.round((py / MAP.H) * MAP.GH - 0.5)));
    return hts[y * MAP.GW + x];
  };
  function ground(hi, gi) {
    const c = document.createElement('canvas'),
      w = (c.width = MAP.GW),
      h = (c.height = MAP.GH),
      g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(hi, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    hts = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      hts[i] = d[i * 4] / 4 - 6;
      if (hts[i] > 2.3 && hts[i] < 4) {
        const x = (((i % w) + 0.5) / w) * MAP.W,
          y = ((((i / w) | 0) + 0.5) / h) * MAP.H;
        if ((x > 640 && x < 960 && y > 400 && y < 940 && inPark(x, y)) || (x > 1600 && distTo(PROM, x, y) < 12)) hts[i] = 2.2;
      }
      if (hts[i] < 2.6) {
        const x = (((i % w) + 0.5) / w) * MAP.W,
          y = ((((i / w) | 0) + 0.5) / h) * MAP.H;
        if (
          x > 1590 &&
          y > 850 &&
          y < 1960 &&
          (distTo(ROADW, x, y) < 9 || (distTo(PROM, x, y) > 3 && distTo(PROM, x, y) + distTo(ROADW, x, y) < 24))
        )
          hts[i] = 2.65;
      }
      if (hts[i] > -3) {
        const x = (((i % w) + 0.5) / w) * MAP.W,
          y = ((((i / w) | 0) + 0.5) / h) * MAP.H;
        if (
          x > 1640 &&
          y > 880 &&
          y < 1755 &&
          distTo(PROM, x, y) > 1 &&
          distTo(PROM, x, y) < 16 &&
          distTo(ROADW, x, y) > distTo(PROM, x, y) + 16
        )
          hts[i] = -3;
      }
    }
    const geo = new T.PlaneGeometry(W, D, w - 1, h - 1);
    geo.rotateX(-Math.PI / 2);
    geo.translate((BX0 + BX1) / 2, 0, (BZ0 + BZ1) / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < w * h; i++) p.setY(i, hts[i]);
    geo.computeVertexNormals();
    const t = new T.Texture(gi);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = weak ? 2 : 8;
    t.needsUpdate = true;
    const gm = new T.MeshStandardMaterial({ map: t, color: 0xa9a592, roughness: 1 });
    gm.onBeforeCompile = (s) => {
      s.uniforms.gr = { value: grassT };
      s.uniforms.nz = nzU;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vG;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D gr,nz;varying vec2 vG;')
        .replace(
          '#include <normal_fragment_maps>',
          '{vec2 gn=(texture2D(nz,vG*.19).rg-.5)*.7*gk+(texture2D(nz,vG*.012).rg-.5)*.35;normal=normalize(normal+(viewMatrix*vec4(gn.x,0.,gn.y,0.)).xyz);}',
        )
        .replace(
          '#include <map_fragment>',
          '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(.84,.86,.78),vec3(1.12,1.1,1.04),texture2D(nz,vG*.0043).r)*(.9+.2*texture2D(nz,vG*.021).g);float gk=smoothstep(900.,60.,length(vViewPosition));diffuseColor.rgb*=mix(vec3(1.),(texture2D(gr,vG/5.).rgb*.9+.36)*(texture2D(gr,vG/47.+.3).g*.7+.5),gk);',
        );
    };
    const n = 48,
      A = geo.attributes,
      U = geo.index.array;
    for (let y0 = 0; y0 < h - 1; y0 += n)
      for (let x0 = 0; x0 < w - 1; x0 += n) {
        const y1 = Math.min(h - 1, y0 + n),
          x1 = Math.min(w - 1, x0 + n),
          ix = new Uint32Array((y1 - y0) * (x1 - x0) * 6);
        let c = 0,
          lo = 1e9,
          hi = -1e9;
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const i = y * w + x,
              a = hts[i],
              b = hts[i + 1],
              e = hts[i + w],
              f = hts[i + w + 1],
              t = Math.max(a, b, e, f);
            if (t < -2) continue;
            if (t > hi) hi = t;
            lo = Math.min(lo, a, b, e, f);
            const k = (y * (w - 1) + x) * 6;
            for (let q = 0; q < 6; q++) ix[c++] = U[k + q];
          }
        if (!c) continue;
        const g = new T.BufferGeometry();
        for (const a in A) g.setAttribute(a, A[a]);
        g.setIndex(new T.BufferAttribute(ix.slice(0, c), 1));
        g.boundingBox = new T.Box3(new T.Vector3(p.getX(x0), lo, p.getZ(y0 * w)), new T.Vector3(p.getX(x1), hi, p.getZ(y1 * w)));
        g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere());
        const m = new T.Mesh(g, gm);
        m.receiveShadow = true;
        m.matrixAutoUpdate = false;
        sc.add(m);
      }
    // beyond the map: the river runs on and the hills fade into haze (invented, for the horizon)
    const ax = (lo, hi, far) => {
      const o = [];
      for (let i = 26; i > 0; i--) o.push(lo - far * Math.pow(i / 26, 1.7));
      for (let i = 0; i <= 60; i++) o.push(lo + ((hi - lo) * i) / 60);
      for (let i = 1; i <= 26; i++) o.push(hi + far * Math.pow(i / 26, 1.7));
      return o;
    };
    const gx = ax(BX0 + 6, BX1 - 6, 6500),
      gz = ax(BZ0 + 6, BZ1 - 6, 6500),
      nx = gx.length,
      nz = gz.length,
      v = [],
      ix = [],
      hum = (x, z) =>
        0.5 +
        0.22 * Math.sin(x * 0.0021 + 1.3) * Math.cos(z * 0.0017) +
        0.16 * Math.sin(x * 0.0047 + z * 0.0039) +
        0.1 * Math.sin(z * 0.011 - x * 0.008);
    for (const z of gz)
      for (const x of gx) {
        const out = Math.max(BX0 - x, x - BX1, BZ0 - z, z - BZ1, 0),
          e = hAt(x / M + OX, z / M + OY);
        v.push(x, e > 0.9 ? e + Math.min(150, out * 0.07) * hum(x, z) + (out ? 3 : -0.6) : Math.min(e, -1.5), z);
      }
    for (let j = 0; j < nz - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        if (i >= 26 && i < 86 && j >= 26 && j < 86) continue;
        const k = j * nx + i;
        ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
      }
    const og = new flat();
    og.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    const ou = [];
    for (let i = 0; i < v.length; i += 3) ou.push(v[i] / 160, v[i + 2] / 160);
    og.setAttribute('uv', new T.Float32BufferAttribute(ou, 2));
    og.setIndex(ix);
    og.computeVertexNormals();
    const can = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#2f4a2b';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        const x = rnd() * w,
          y = rnd() * h,
          r = 3 + rnd() * 7,
          c = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        c.addColorStop(0, ['#5f8048', '#4c6f3c', '#6b8a52'][(rnd() * 3) | 0]);
        c.addColorStop(1, '#1f351f00');
        g.fillStyle = c;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    });
    sc.add(new T.Mesh(og, new T.MeshStandardMaterial({ map: can, color: 0xc9c4b4, roughness: 1 })));
  }
  // ---------- sky dome
  const sky = new T.Mesh(
    new T.SphereGeometry(11000, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        top: { value: new T.Color() },
        low: { value: new T.Color() },
        glow: { value: new T.Color() },
        sd: { value: new T.Vector3() },
        t: { value: 0 },
        nt: { value: 0 },
        dim: { value: 1 },
        hd: { value: POST ? 1 : 0 },
        disc: { value: 1 },
        cv: { value: 0 }, // clouds: 0 as painted, 1 all over
      },
      // as far away as can be, so that its clouds are only worked out where nothing stands in front
      vertexShader:
        'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
      fragmentShader: `varying vec3 d;uniform vec3 top,low,glow,sd;uniform float t,nt,dim,cv;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float b(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
 uniform float hd,disc;
 // undo the film curve, so the sky keeps its colours but its clouds and sun can be far brighter than white
 vec3 unfilm(vec3 c){c=clamp(mat3(0.64304,0.05927,0.00596,0.31119,0.93144,0.06393,0.04578,0.00929,0.93012)*min(c,vec3(.93)),0.,.95);vec3 A=1.-.983729*c,B=.0245786-.432951*c,C=-.238081*c;vec3 v=(-B+sqrt(B*B-4.*A*C))/(2.*A);return max(mat3(1.76474,-0.14703,-0.03634,-0.67578,1.16025,-0.16244,-0.08896,-0.01322,1.19877)*v*.6,0.);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.55,y),.75));float s=max(dot(v,sd),0.);c+=glow*(pow(s,9.)*.22+pow(s,900.)*3.*(1.-hd))*(1.-nt);
 vec2 p=v.xz/(y+.16)*1.15+t*.004;float m=b(p),k=smoothstep(.47-cv*.42,.74-cv*.4,m)*smoothstep(.015-cv*.03,.2-cv*.17,y),sh=b(p+sd.xz*.16);vec3 cl=mix(vec3(1.),low*.62,clamp((sh-.35)*1.5,0.,.85));cl=mix(cl*(glow*.35+.68)*(1.-cv*.42),top*1.7+.01,nt);c=mix(c,cl,k*.88);
 c+=nt*step(.9975,h(floor(v.xz/(y+.3)*190.)))*(1.-k)*.6*smoothstep(.05,.3,y);if(hd>.5){c=unfilm(c);float up=smoothstep(-.02,.03,v.y);c+=glow*(smoothstep(.99985,.99992,s)*34.*disc+pow(s,900.)*(.4+1.8*disc)+pow(s,140.)*.55+pow(s,24.)*.22)*up*(1.-.8*k)*(1.-nt);if(disc<.01)c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.68);}gl_FragColor=vec4(c*dim,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = 9; // after everything solid
  sky.frustumCulled = false;
  sc.add(sky);
  // ---------- river: silty brown, mirrors the village when detail is high
  const ripple = (() => {
    const w = 512,
      q = (2 * Math.PI) / w,
      wv = [];
    for (let i = 0; i < 34; i++) {
      const a = 1.2 + (rnd() - 0.5) * 2.1,
        f = 3 + Math.pow(rnd(), 1.5) * 34;
      wv.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), rnd() * 6.28, 1 / Math.pow(f, 0.95)]);
    }
    const X = new Float32Array(w * w),
      Y = new Float32Array(w * w);
    for (const [a, b, p, m] of wv) {
      const ga = (m * 2 * Math.sin(q * a) * 330) / 128,
        gb = (m * 2 * Math.sin(q * b) * 330) / 128;
      const ct = Float32Array.from({ length: w }, (_, k) => Math.cos(q * k + p));
      for (let y = 0; y < w; y++)
        for (let x = 0, i = y * w, k = b * y; x < w; x++, i++, k += a) {
          const c = ct[k & 511];
          X[i] -= ga * c;
          Y[i] -= gb * c;
        }
    }
    // stored with fine steps: with only 256 levels, the slopes show up as contour lines on calm water
    const fine = POST,
      d = fine ? new Uint16Array(w * w * 4) : new Uint8Array(w * w * 4),
      one = T.DataUtils.toHalfFloat(1),
      h = T.DataUtils.toHalfFloat;
    for (let i = 0; i < w * w; i++) {
      const x = Math.max(-1, Math.min(1, X[i])),
        y = Math.max(-1, Math.min(1, Y[i]));
      if (fine) {
        d[i * 4] = h(x * 0.5 + 0.5);
        d[i * 4 + 1] = h(y * 0.5 + 0.5);
        d[i * 4 + 2] = d[i * 4 + 3] = one;
      } else {
        d[i * 4] = 128 + x * 127;
        d[i * 4 + 1] = 128 + y * 127;
        d[i * 4 + 2] = d[i * 4 + 3] = 255;
      }
    }
    const t = new T.DataTexture(d, w, w, T.RGBAFormat, fine ? T.HalfFloatType : T.UnsignedByteType);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.magFilter = T.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = weak ? 4 : 8;
    t.needsUpdate = true;
    return t;
  })();
  const WS = 15000;
  ripple.repeat.set(WS / 38, WS / 38);
  const rt = new T.WebGLRenderTarget(64, 64, {
      type:
        gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float')
          ? T.HalfFloatType
          : T.UnsignedByteType,
    }),
    mU = { tR: { value: rt.texture }, mR: { value: new T.Matrix4() }, on: { value: 0 } };
  // ---------- moving water: the same waves for the picture (shader) and for the boat that floats on them
  const WV = { t: 0, A: 0, sw: 0, x: 0, z: 0, r: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 9, 0)), i: 0 },
    wvU = { wA: { value: 0 }, wT: { value: 0 }, wC: { value: new T.Vector2() }, wR: { value: WV.r } };
  const WVG = `uniform float wA,wT;uniform vec2 wC;uniform vec4 wR[5];
float wv(vec2 p){float y=(.42*sin(.55*(p.x*.8+p.y*.6)+1.35*wT)+.3*sin(.83*(p.y*.87-p.x*.5)+1.8*wT+1.)+.2*sin(1.31*(p.x*.97-p.y*.24)+2.5*wT+2.))*wA*smoothstep(190.,60.,distance(p,wC));
 for(int i=0;i<5;i++){vec4 r=wR[i];if(r.w>.01){float d=distance(p,r.xy)-r.z*5.;y+=r.w*exp(-r.z*1.1-d*d*.22)*cos(d*1.5);}}return y;}`;
  const waveH = (x, z) => {
    const t = WV.t,
      e = Math.min(1, Math.max(0, (190 - Math.hypot(x - WV.x, z - WV.z)) / 130));
    let y =
      (0.42 * Math.sin(0.55 * (x * 0.8 + z * 0.6) + 1.35 * t) +
        0.3 * Math.sin(0.83 * (z * 0.87 - x * 0.5) + 1.8 * t + 1) +
        0.2 * Math.sin(1.31 * (x * 0.97 - z * 0.24) + 2.5 * t + 2)) *
      WV.A *
      e *
      e *
      (3 - 2 * e);
    for (const r of WV.r)
      if (r.w > 0.01) {
        const d = Math.hypot(x - r.x, z - r.y) - r.z * 5;
        y += r.w * Math.exp(-r.z * 1.1 - d * d * 0.22) * Math.cos(d * 1.5);
      }
    return y;
  };
  const ringAt = (x, z, s) => {
    WV.r[(WV.i = (WV.i + 1) % 5)].set(x, z, 0, s);
  }; // a splash that spreads out in a ring
  function waves(dt) {
    WV.t += dt;
    WV.sw = Math.max(0, WV.sw - dt);
    const T0 = !G.on ? 0 : (G.tour ? 0.11 : G.side < 9 ? 0.17 : 0.32) * (1 + Math.min(1, WV.sw) * 1.15) * (calm ? 0.4 : 1);
    WV.A += (T0 - WV.A) * Math.min(1, dt * 1.3);
    WV.x = V.x;
    WV.z = V.z;
    for (const r of WV.r) {
      r.z += dt;
      if (r.z > 4.5) r.w = 0;
    }
    wvU.wA.value = WV.A;
    wvU.wT.value = WV.t;
    wvU.wC.value.set(V.x, V.z);
    river.position.set(V.x, 0, V.z);
  }
  // flat things that lie on the water ride the waves too
  const wavy = (m) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, wvU);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WVG).replace(
        '#include <project_vertex>',
        `vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 wq=modelMatrix*wq;wq.y+=wv(wq.xz);vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`,
      );
    };
    m.customProgramCacheKey = () => 'wavy';
    return m;
  };
  const rm = new T.MeshStandardMaterial({
    color: 0x7d6c4e,
    normalMap: ripple,
    normalScale: new T.Vector2(0.55, 0.55),
    roughness: 0.17,
    metalness: 0,
  });
  const rT = { value: 0 };
  rm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mU, wvU, { nz: nzU, rT, skL: sky.material.uniforms.low, skT: sky.material.uniforms.top });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 mR;varying vec4 vR;varying vec2 vQ;varying float vH;\n' + WVG)
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
 vec2 wq=(modelMatrix*vec4(position,1.)).xz;vNormalMapUv=(normalMapTransform*vec3(wq.x/${WS.toFixed(1)}+.5,.5-wq.y/${WS.toFixed(1)},1.)).xy;`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `float wy=wv(wq);vec3 objectNormal=normalize(vec3(wy-wv(wq+vec2(.35,0.)),.35,wy-wv(wq+vec2(0.,.35))));`,
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.y+=wy;vH=wy;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvR=mR*modelMatrix*vec4(transformed,1.);vQ=(modelMatrix*vec4(transformed,1.)).xz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D tR,nz;uniform float on,rT;uniform vec3 skL,skT;varying vec4 vR;varying vec2 vQ;varying float vH;',
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
 // three sizes of ripple turned against each other so the pattern never repeats, with patches of breeze and streaks of silt
 #ifdef EASY
 // the same river with half the look-ups, see plain()
 float ds=length(vViewPosition),ga=texture2D(nz,vQ*.0013+vec2(rT*.0011,0.)).r,gust=smoothstep(.36,.66,ga);
 vec2 nu=vNormalMapUv,rp=((texture2D(normalMap,nu).xy-.5)*1.9*mix(1.,.3,smoothstep(90.,700.,ds))+(texture2D(normalMap,mat2(.8,-.6,.6,.8)*nu*.29+.37).xy-.5)*1.8*mix(1.,.45,smoothstep(500.,2200.,ds)))*mix(.5,1.2,gust);
 normal=normalize(tbn*vec3(rp*.62*mix(1.,.4,smoothstep(250.,2400.,ds)),1.));roughnessFactor=mix(.1,.26,gust)+.14*smoothstep(150.,2600.,ds);
 diffuseColor.rgb*=mix(vec3(.8,.85,.84),vec3(1.16,1.1,1.),ga);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.78,.7),smoothstep(.3,.62,vH)*.35);
 #else
 float ds=length(vViewPosition),ga=texture2D(nz,vQ*.0013+vec2(rT*.0011,0.)).r,gb=texture2D(nz,vQ*.0067-vec2(0.,rT*.0024)).g,gust=smoothstep(.3,.72,ga*.6+gb*.4);
 vec2 nu=vNormalMapUv,rp=((texture2D(normalMap,nu).xy-.5)*1.5*mix(1.,.3,smoothstep(90.,700.,ds))+(texture2D(normalMap,mat2(.8,-.6,.6,.8)*nu*.29+.37).xy-.5)*1.6*mix(1.,.45,smoothstep(500.,2200.,ds))${weak ? '' : '+(texture2D(normalMap,mat2(.28,.96,-.96,.28)*nu*.061+.11).xy-.5)*1.1*smoothstep(200.,1200.,ds)'}+(texture2D(normalMap,mat2(.6,.8,-.8,.6)*nu*3.3+rT*.021).xy-.5)*.85*smoothstep(110.,14.,ds))*mix(.5,1.2,gust);
 normal=normalize(tbn*vec3(rp*.62*mix(1.,.4,smoothstep(250.,2400.,ds)),1.));roughnessFactor=mix(.1,.26,gust)+.14*smoothstep(150.,2600.,ds);
 diffuseColor.rgb*=mix(vec3(.8,.85,.84),vec3(1.16,1.1,1.),texture2D(nz,vQ*.0031+gb*.05).r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.78,.7),smoothstep(.24,.62,vH)*smoothstep(.45,.8,texture2D(nz,vQ*.09+rT*.02).r)*.75);
 #endif`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{rp*=smoothstep(2600.,60.,ds);
 vec3 vd=normalize(vViewPosition),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float ct=max(dot(vd,normalize(up+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.55)),0.),F=.05+.8*pow(1.-ct,3.2);
 vec3 rc;if(on>.5){vec2 ru=vR.xy/vR.w;rc=(texture2D(tR,ru+rp*vec2(.028,.075)).rgb*1.3+texture2D(tR,ru+rp*vec2(.02,.12)).rgb*.7)*.5;}
 else{float sy=dot(reflect(-vd,normalize(up+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.4)),up);rc=mix(skL,skT,pow(smoothstep(0.,.55,max(sy,0.)),.75))*.92;} // no mirror at this level: reflect the sky's own colours
 outgoingLight=mix(outgoingLight,rc*vec3(.96,.94,.9),F);
 // light through the silty water, strongest when you look towards a low sun
 #if NUM_DIR_LIGHTS>0
 float sw=pow(max(dot(vd,-normalize(directionalLights[0].direction+normal*.5)),0.),4.);outgoingLight+=directionalLights[0].color*vec3(.075,.054,.026)*sw*(.5+gust);
 #endif
 }
 #include <opaque_fragment>`,
      );
  };
  const river = new T.Mesh(
    (() => {
      const n = weak ? 88 : 128,
        R = [0];
      for (let i = 1; i <= 42; i++) R.push(i * 0.78);
      while (R[R.length - 1] < 9500) R.push(R[R.length - 1] * 1.085 + 0.2);
      const p = [],
        q = [];
      for (const r of R)
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          p.push(Math.cos(a) * r, 0, Math.sin(a) * r);
        }
      for (let j = 0; j < R.length - 1; j++)
        for (let i = 0; i < n; i++) {
          const a = j * n + i,
            b = j * n + ((i + 1) % n),
            c = a + n,
            d = b + n;
          if (j) q.push(a, b, c);
          q.push(b, d, c);
        }
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute(
        'normal',
        new T.Float32BufferAttribute(
          p.map((_, i) => (i % 3 == 1 ? 1 : 0)),
          3,
        ),
      );
      g.setIndex(q);
      return g;
    })(),
    rm,
  );
  river.frustumCulled = false;
  river.renderOrder = 8; // after the houses and walkways, so that water behind them is never worked out
  river.receiveShadow = true;
  sc.add(river);
  const mc = new T.PerspectiveCamera(),
    cp = new T.Plane(),
    cv4 = new T.Vector4(),
    q4 = new T.Vector4(),
    dv = new T.Vector3();
  function mirror() {
    const p = cam.position;
    cam.getWorldDirection(dv);
    mc.position.set(p.x, -p.y, p.z);
    mc.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    mc.up.y *= -1;
    mc.lookAt(p.x + dv.x, -(p.y + dv.y), p.z + dv.z);
    mc.far = cam.far;
    mc.updateMatrixWorld();
    mc.projectionMatrix.copy(cam.projectionMatrix);
    mU.mR.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(mc.projectionMatrix)
      .multiply(mc.matrixWorldInverse);
    cp.set(dv.set(0, 1, 0), 0).applyMatrix4(mc.matrixWorldInverse);
    cv4.set(cp.normal.x, cp.normal.y, cp.normal.z, cp.constant);
    const e = mc.projectionMatrix.elements;
    q4.set((Math.sign(cv4.x) + e[8]) / e[0], (Math.sign(cv4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cv4.multiplyScalar(2 / cv4.dot(q4));
    e[2] = cv4.x;
    e[6] = cv4.y;
    e[10] = cv4.z + 1 - 0.003;
    e[14] = cv4.w;
    const wasS = small_.map((o) => o.visible);
    small_.forEach((o) => (o.visible = false));
    LITE.mirror(1);
    river.visible = false;
    const was = hideInMirror.map((o) => o.visible);
    hideInMirror.forEach((o) => (o.visible = false));
    sky.position.copy(mc.position);
    const sh = gl.shadowMap.needsUpdate;
    gl.shadowMap.needsUpdate = false;
    sky.material.uniforms.disc.value = 0.06;
    gl.setRenderTarget(rt);
    gl.clear();
    gl.render(sc, mc);
    gl.setRenderTarget(null);
    sky.material.uniforms.disc.value = 1;
    gl.shadowMap.needsUpdate = sh;
    small_.forEach((o, i) => (o.visible = wasS[i]));
    LITE.mirror(0);
    river.visible = true;
    hideInMirror.forEach((o, i) => (o.visible = was[i]));
    sky.position.copy(p);
  }

  // ---------- village houses
  const near = (h, list, r) => list.some(([x, y]) => Math.hypot(h[0] - x, h[1] - y) < r);
  function village() {
    const H = MAP.houses.filter(
        (h) =>
          !near(
            h,
            [
              [1116, 854],
              [1246, 856],
              [1099, 864],
              [1170, 860],
              [1051, 894],
            ],
            4,
          ) &&
          !near(
            h,
            [
              [1381, 1082],
              [1354, 1480],
            ],
            20,
          ) &&
          hAt(h[0], h[1]) < 2.4,
      ),
      n = H.length;
    // colours taken by eye from photographs of the village: faded tin roofs, painted or bare plank walls
    const roofs = [
        '#c3ccd1',
        '#b4bdc0',
        '#a8afb0',
        '#9c4a42',
        '#8a3f3b',
        '#7d3a3d',
        '#b0655a',
        '#6f94b8',
        '#86a9c4',
        '#cdc4ab',
        '#8fae9c',
        '#75604f',
        '#a9a49a',
        '#bcc7cd',
      ],
      walls = [
        '#efe6d0',
        '#e6dcc2',
        '#d9cfb6',
        '#a8927a',
        '#8c7862',
        '#9fc3cf',
        '#b9d2d6',
        '#b7cfae',
        '#7fb9b4',
        '#e3c48f',
        '#c99b5e',
        '#d8a79a',
        '#f3eee2',
        '#cfd3cc',
      ];
    H.forEach((h) => {
      const a = h[2] * h[3] * M * M;
      h.new = h[2] == 12 && h[3] == 10;
      h.lv = h.new ? 6.4 : a > 900 ? 6.6 : rnd() < 0.22 ? 6 : 3.3;
      h.rf = h.new ? 3.4 : Math.min(5, h[3] * M * 0.2) * (rnd() * 0.3 + 0.85);
      h.a = (-h[4] * Math.PI) / 180;
      h.L = h[2] * M;
      h.B = h[3] * M;
      h.s = rnd() < 0.5 ? 1 : -1;
      h.v = 0;
    });
    houseAt = H;
    const at = houseXY;
    // a veranda goes on the side with more room, and only if a boat can still get past
    const HG = new Map(),
      hk = (i, j) => i * 8192 + j,
      none = [];
    H.forEach((k) => {
      const x = X(k[0]),
        z = Z(k[1]),
        r = Math.hypot(k.L, k.B) / 2 + 4.6;
      for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++)
        for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++) {
          const q = hk(i, j);
          (HG.get(q) || HG.set(q, []).get(q)).push(k);
        }
    }); // each house listed in every 20 m square it could reach
    const nearH = (x, z) => HG.get(hk(Math.floor(x / 20), Math.floor(z / 20))) || none;
    const inside = (x, z, me) =>
      nearH(x, z).some((k) => {
        if (k === me) return false;
        const dx = x - X(k[0]),
          dz = z - Z(k[1]),
          c = Math.cos(k.a),
          s = Math.sin(k.a),
          u = dx * c - dz * s,
          v = dx * s + dz * c,
          e = k.v ? 3.4 : 0;
        return Math.abs(u) < k.L / 2 + 0.6 && v < k.B / 2 + 0.6 + (k.s > 0 ? e : 0) && v > -k.B / 2 - 0.6 - (k.s < 0 ? e : 0);
      });
    const room = (h, s) => {
      let m = 13;
      for (const u of [-0.42, 0, 0.42])
        for (let d = 1; d < m; d += 1)
          if (inside(...at(h, u * h.L, s * (h.B / 2 + d)), h)) {
            m = d;
            break;
          }
      return m;
    };
    H.forEach((h) => {
      if (h.new || h.B <= 6) return;
      const p = room(h, 1),
        q = room(h, -1);
      h.s = p > q ? 1 : -1;
      h.v = Math.max(p, q) >= 9 && rnd() < 0.82;
    });
    const win = [
      [14, 78, 84, 1],
      [142, 60, 0, 1],
      [270, 86, 78, 1],
      [404, 60, 100, 0],
    ];
    const day = tex(512, 160, (g, w, h) => {
      g.fillStyle = '#f4f1ea';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 9) {
        g.fillStyle = '#0000001f';
        g.fillRect(0, y, w, 1.5);
        g.fillStyle = '#ffffff55';
        g.fillRect(0, y + 2, w, 1);
      }
      g.fillStyle = '#6b4a3a38';
      g.fillRect(0, 112, w, 48);
      for (let i = 0; i < 330; i++) {
        g.fillStyle = ['#5c4a38', '#4a463c', '#8a7a66', '#fff'][i % 4];
        g.globalAlpha = 0.03 + rnd() * 0.1;
        g.fillRect(rnd() * w, ((rnd() * 18) | 0) * 9 + 1.5, 14 + rnd() * 90, 7.5);
      }
      for (let i = 0; i < 60; i++) {
        g.fillStyle = '#3d352b';
        g.globalAlpha = 0.05 + rnd() * 0.08;
        g.fillRect(rnd() * w, rnd() * 60 + 60, 1 + rnd() * 2.5, 20 + rnd() * 60);
      }
      g.globalAlpha = 1;
      const gr = g.createLinearGradient(0, 105, 0, h);
      gr.addColorStop(0, '#3a2d2000');
      gr.addColorStop(1, '#3a2d2066');
      g.fillStyle = gr;
      g.fillRect(0, 105, w, 55);
      for (const [x, ww, , k] of win) {
        if ((k && ww != 60) || x == 404) {
          g.fillStyle = '#f6f2e6';
          g.fillRect(x - 5, 33, ww + 10, 62);
          g.fillStyle = '#1d2a2e';
          g.fillRect(x, 38, ww, 52);
          g.fillStyle = '#5f7b84';
          g.fillRect(x + 3, 41, ww * 0.28, 16);
          g.fillStyle = '#ece6d6';
          for (let i = 1; i < (ww > 70 ? 3 : 2); i++) g.fillRect(x + (ww * i) / (ww > 70 ? 3 : 2) - 1.5, 38, 3, 52);
          g.fillRect(x, 58, ww, 2);
        } else {
          g.fillStyle = '#5b3d2c';
          g.fillRect(x, 36, 46, 124);
          g.fillStyle = '#3a271d';
          g.fillRect(x + 5, 44, 15, 50);
          g.fillRect(x + 26, 44, 15, 50);
        }
      }
    });
    const ng = tex(512, 160, (g, w, h) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      [
        [14, 78, '#ffc671'],
        [270, 86, '#f3ead0'],
        [404, 60, '#ffb45a'],
      ].forEach(([x, ww, c]) => {
        g.fillStyle = c;
        g.fillRect(x + 3, 41, ww - 6, 46);
      });
    });
    const tin = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#f2f2ef';
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12.8) {
        const q = g.createLinearGradient(x, 0, x + 12.8, 0);
        q.addColorStop(0, '#00000040');
        q.addColorStop(0.35, '#ffffff70');
        q.addColorStop(1, '#00000040');
        g.fillStyle = q;
        g.fillRect(x, 0, 12.9, h);
      }
      for (let i = 0; i < 46; i++) {
        const x = ((rnd() * 40) | 0) * 12.8,
          y = rnd() * h,
          l = 30 + rnd() * 130;
        const q = g.createLinearGradient(0, y, 0, y + l);
        q.addColorStop(0, '#8a4a2400');
        q.addColorStop(0.3, ['#8a4a24a0', '#a0603080', '#6f3b2290'][(rnd() * 3) | 0]);
        q.addColorStop(1, '#8a4a2400');
        g.fillStyle = q;
        g.fillRect(x, y, 12.8 * ((1 + rnd() * 3) | 0), l);
      }
      for (let i = 0; i < 9; i++) {
        g.fillStyle = ['#ffffff38', '#00000022', '#7a4a3030'][i % 3];
        g.fillRect(((rnd() * 9) | 0) * 51.2, ((rnd() * 4) | 0) * 128, 51.2 * ((1 + rnd() * 2) | 0), 128);
      }
      for (const y of [0, 128, 256, 384]) {
        g.fillStyle = '#0003';
        g.fillRect(0, y, w, 2);
      }
      noise(g, w, h, 300, ['#4a4038', '#fff', '#7a5a44'], 22);
    });
    const place = (h, o, u = 0, v = 0) => {
      const p = at(h, u, v);
      o.position.set(p[0], 0, p[1]);
      o.rotation.y = h.a;
    };
    const glass = (r, g, b, l) => b > r + 0.02 && l < 0.5,
      wm = sized(
        relief(
          glow(new T.MeshStandardMaterial({ map: day, emissiveMap: ng, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.95 }), 1.1),
          { s: 0.9, q: (r, g, b, l) => (glass(r, g, b, l) ? 0.08 : 1.02 - 0.2 * l) },
        ),
        'wall',
      );
    inst(box, wm, n, (k, o) => {
      const h = H[k];
      place(h, o);
      o.position.y = DECK + h.lv / 2;
      o.scale.set(h.L * 0.9, h.lv, h.B * 0.84);
      return h.new ? '#f4efe0' : walls[(rnd() * walls.length) | 0];
    });
    const tm = sized(
      relief(mat(0xffffff, { map: tin, roughness: 0.95, metalness: 0.22, side: T.DoubleSide }), {
        s: 1.15,
        max: 512,
        h: (r, g, b, l, x) => 0.42 * Math.cos(x * 40 * 6.2832) + l * 0.35,
        q: (r, g, b, l) => Math.min(1, 0.4 + Math.max(0, r - b - 0.02) * 3.2 + (1 - l) * 0.25),
      }),
      'roof',
    );
    inst(prism(0), tm, n, (k, o) => {
      const h = H[k];
      place(h, o);
      o.position.y = DECK + h.lv - 0.1;
      o.scale.set(h.L * 1.03, h.rf, h.B * 1.06);
      return (h.col = h.new ? ['#6f5f58', '#7d6a60'][k % 2] : roofs[(rnd() * roofs.length) | 0]);
    });
    inst(
      box,
      mat(0xd9d2c2),
      n * 2,
      (k, o) => {
        const h = H[k >> 1],
          s = k % 2 ? 1 : -1;
        place(h, o, 0, s * h.B * 0.53);
        o.position.y = DECK + h.lv - 0.14;
        o.scale.set(h.L * 1.03, 0.22, 0.12);
      },
      { cast: false },
    );
    const plank = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#a08e78';
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        g.fillStyle = ['#b09e88', '#8f7d68', '#a7957f', '#9a8871'][(rnd() * 4) | 0];
        g.fillRect(x, 0, 15, h);
        g.fillStyle = '#3b2f24';
        g.fillRect(x + 15, 0, 1, h);
      }
      noise(g, w, h, 260, ['#fff', '#4a3b2c'], 12);
    });
    decking = sized(relief(mat(0xffffff, { map: plank, roughness: 1 }), { s: 1.1, q: (r, g, b, l) => 1.05 - 0.55 * l * l }), 'roof');
    inst(box, decking, n, (k, o) => {
      const h = H[k];
      place(h, o);
      o.position.y = DECK - 0.2;
      o.scale.set(h.L + 1.4, 0.4, h.B + 1.8);
      return '#cfc2ae';
    });
    // verandas: lean-to roof, posts, rail, washing line
    const V = H.filter((h) => h.v),
      dp = 3.2;
    inst(box, decking, V.length, (k, o) => {
      const h = V[k];
      place(h, o, 0, h.s * (h.B / 2 + dp / 2 + 0.3));
      o.position.y = DECK - 0.18;
      o.scale.set(h.L * 0.95, 0.36, dp + 1);
      return '#cfc2ae';
    });
    inst(box, tm, V.length, (k, o) => {
      const h = V[k];
      place(h, o, 0, h.s * (h.B / 2 + dp / 2 - 0.1));
      o.position.y = DECK + 2.75;
      o.rotation.set(0, h.a, 0);
      o.rotation.order = 'YXZ';
      o.rotation.x = h.s * 0.17;
      o.scale.set(h.L * 0.97, 0.1, dp + 1);
      return rnd() < 0.5 ? h.col : roofs[(rnd() * roofs.length) | 0];
    });
    O.rotation.order = 'XYZ';
    const pp = [],
      rl = [],
      cl = [];
    V.forEach((h) => {
      const v = h.s * (h.B / 2 + dp + 0.1),
        m = Math.max(2, Math.round(h.L / 4));
      for (let i = 0; i <= m; i++) pp.push([...at(h, -h.L * 0.46 + (h.L * 0.92 * i) / m, v), h]);
      rl.push([h, v]);
      if (rnd() < 0.4) for (let i = 0; i < 4 + rnd() * 4; i++) cl.push([h, -h.L * 0.3 + i * 0.95, v - h.s * 0.5]);
    });
    const pale = mat(0xe4dccb);
    inst(
      box,
      pale,
      pp.length,
      (k, o) => {
        o.position.set(pp[k][0], DECK + 1.2, pp[k][1]);
        o.scale.set(0.16, 2.5, 0.16);
      },
      { cast: false },
    );
    for (const y of [0.5, 0.95])
      inst(
        box,
        pale,
        rl.length,
        (k, o) => {
          const [h, v] = rl[k];
          place(h, o, 0, v);
          o.position.y = DECK + y;
          o.scale.set(h.L * 0.92, 0.09, 0.07);
        },
        { cast: false },
      );
    const wash = ['#d94f42', '#f2f0ea', '#3d6fa8', '#f1c24b', '#7a4f8f', '#4f9a7c', '#e59ab0'];
    inst(
      box,
      thin(mat(0xffffff, { side: T.DoubleSide }), { tint: [1, 1, 1], k: 0.5, sheet: 0.8, key: 'cloth' }),
      cl.length,
      (k, o) => {
        const [h, u, v] = cl[k];
        place(h, o, u, v);
        o.position.y = DECK + 1.75;
        o.scale.set(0.75, 0.95, 0.05);
        return wash[(rnd() * wash.length) | 0];
      },
      { cast: false },
    );
    // stilts, dark where the tide reaches
    const S = [];
    H.forEach((h) => {
      const nx = Math.max(3, Math.min(9, Math.round(h.L / 2.6))),
        e = h.v ? dp + 0.2 : 0,
        nz = h.B > 7 ? 4 : 3;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++)
          S.push(at(h, (-0.5 + i / (nx - 1)) * (h.L - 0.6), (-0.5 + j / (nz - 1)) * (h.B + e - 0.5) + (h.s * e) / 2));
    });
    const pole = new T.CylinderGeometry(0.19, 0.23, 6, 5, 1, true);
    LITE.low(
      inst(
        pole,
        mat(0x7f6c59, { roughness: 1 }),
        S.length,
        (k, o) => {
          o.position.set(S[k][0], 0.05, S[k][1]);
          o.rotation.set((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.05);
        },
        small ? { cast: false, near: 620, mir: 1 } : { cast: false, keep: 1 },
      ),
      new T.CylinderGeometry(0.23, 0.23, 6, 3, 1, true),
      110,
    );
    inst(
      new T.CylinderGeometry(0.24, 0.28, 1.2, 5, 1, true),
      mat(0x463c30, { roughness: 1 }),
      S.length,
      (k, o) => {
        o.position.set(S[k][0], 0.35, S[k][1]);
      },
      { cast: false, near: small ? 200 : 320 },
    );
    // water tanks, dishes and steps down to the river
    const K = H.filter(() => rnd() < 0.5);
    inst(cyl(0.75, 0.75, 1.7, 10), mat(0xffffff), K.length, (k, o) => {
      const h = K[k],
        p = at(h, h.L * 0.42, -h.s * (h.B * 0.5 + 0.1));
      o.position.set(p[0], DECK + 0.85, p[1]);
      return ['#2f6fb0', '#23486e', '#d6d3c8', '#3b3f40'][(rnd() * 4) | 0];
    });
    const Q = H.filter(() => rnd() < 0.4);
    inst(
      new T.SphereGeometry(0.75, 10, 5, 0, 6.3, 0, 1),
      mat(0xdfe2e2, { side: T.DoubleSide }),
      Q.length,
      (k, o) => {
        const h = Q[k],
          p = at(h, -h.L * 0.4, h.s * h.B * 0.36);
        o.position.set(p[0], DECK + h.lv + 1.5, p[1]);
        o.rotation.set(-2.2, 0.6, 0);
      },
      { cast: false },
    );
    inst(
      box,
      mat(0x7b6a55),
      V.length,
      (k, o) => {
        const h = V[k];
        place(h, o, h.L * 0.3, h.s * (h.B / 2 + dp + 2));
        o.position.y = 1.5;
        o.rotation.order = 'YXZ';
        o.rotation.x = h.s * 0.75;
        o.scale.set(1.2, 0.16, 4.6);
      },
      { cast: false },
    );
    O.rotation.order = 'XYZ';
    // timber gable ends, as on most of the older houses
    const gg = new flat();
    gg.setAttribute(
      'position',
      new T.Float32BufferAttribute([0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0, -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0], 3),
    );
    gg.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 3, 0, 1.5, 1, 0, 0, 3, 0, 1.5, 1], 2));
    gg.computeVertexNormals();
    inst(
      gg,
      relief(mat(0xffffff, { map: plank, roughness: 1 }), { s: 1.1, q: (r, g, b, l) => 1.05 - 0.55 * l * l }),
      n,
      (k, o) => {
        const h = H[k];
        place(h, o);
        o.position.y = DECK + h.lv - 0.05;
        o.scale.set(h.L * 1.03 + 0.14, h.rf * 0.92, h.B * 0.97);
        return h.new ? '#f1ead8' : ['#b99a76', '#8f7760', '#d9cbb0', '#a5846a', '#c4b49a'][(rnd() * 5) | 0];
      },
      { cast: false },
    );
    const AC = H.filter(() => rnd() < 0.38);
    inst(
      box,
      mat(0xe9ebe8),
      AC.length,
      (k, o) => {
        const h = AC[k];
        place(h, o, h.L * 0.25, -h.s * (h.B * 0.42 + 0.2));
        o.position.y = DECK + 2.1;
        o.scale.set(0.85, 0.55, 0.36);
      },
      { cast: false },
    );
    // a dark beam along each long side, holding up the floor
    inst(
      box,
      mat(0x4a3d31),
      n * 2,
      (k, o) => {
        const h = H[k >> 1],
          s = k % 2 ? 1 : -1;
        place(h, o, 0, s * (h.B / 2 + 0.45));
        o.position.y = DECK - 0.62;
        o.scale.set(h.L + 1, 0.42, 0.3);
      },
      { cast: false },
    );
    // the national flag on veranda corners
    const FL = V.filter(() => rnd() < 0.2),
      ft = (flagT = tex(256, 128, (g, w, h) => {
        g.fillStyle = '#f7d117';
        g.fillRect(0, 0, w, h);
        const b = (y0, y1, c) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(0, y0);
          g.lineTo(w, y0 + h * 0.52);
          g.lineTo(w, y1 + h * 0.52);
          g.lineTo(0, y1);
          g.fill();
        };
        b(0, h * 0.26, '#fff');
        b(h * 0.26, h * 0.48, '#111');
        g.fillStyle = '#c8102e';
        g.fillRect(w / 2 - 2, h * 0.2, 4, h * 0.62);
        g.lineWidth = 7;
        g.strokeStyle = '#c8102e';
        g.beginPath();
        g.arc(w / 2, h * 0.48, h * 0.22, 0.25, Math.PI - 0.25);
        g.stroke();
        g.beginPath();
        g.moveTo(w / 2 - 18, h * 0.34);
        g.quadraticCurveTo(w / 2, h * 0.16, w / 2 + 18, h * 0.34);
        g.fill();
      }));
    const fg = new T.PlaneGeometry(2, 1, 8, 1);
    fg.translate(1, 0, 0);
    {
      const p = fg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        p.setZ(i, Math.sin(p.getX(i) * 3.4) * 0.13 * p.getX(i));
        p.setY(i, p.getY(i) - p.getX(i) * 0.07);
      }
      fg.computeVertexNormals();
    }
    inst(
      fg,
      thin(mat(0xffffff, { map: ft, side: T.DoubleSide, roughness: 0.9 }), { tint: [1, 1, 1], k: 0.55, sheet: 0.9, key: 'cloth' }),
      FL.length,
      (k, o) => {
        const p = at(FL[k], -FL[k].L * 0.46, FL[k].s * (FL[k].B / 2 + dp + 0.1));
        o.position.set(p[0], DECK + 4.75, p[1]);
        o.rotation.y = 0.5 + rnd() * 0.35;
      },
      { cast: false, keep: 1 },
    );
    inst(
      cyl(0.05, 0.06, 5.4, 5),
      mat(0xe8e6df),
      FL.length,
      (k, o) => {
        const p = at(FL[k], -FL[k].L * 0.46, FL[k].s * (FL[k].B / 2 + dp + 0.1));
        o.position.set(p[0], DECK + 2.7, p[1]);
      },
      { cast: false },
    );
    // pots of bougainvillea and orchids along the rails
    const ico = small ? new T.OctahedronGeometry(1, 0) : new T.IcosahedronGeometry(1, 0),
      pot = (c) => {
        const l = [
          [cyl(0.24, 0.17, 0.36, 8), '#a5583a', 0, 0.18, 0],
          [ico, '#4d7a3a', 0, 0.62, 0, 0.42, 0.36, 0.42],
          [ico, '#5f8c45', 0.22, 0.5, 0.12, 0.28, 0.26, 0.28],
        ];
        for (let i = 0; i < (small ? 5 : 9); i++) {
          const q = i * 2.4;
          l.push([ico, c, Math.cos(q) * 0.36, 0.5 + (i % 4) * 0.14, Math.sin(q) * 0.36, 0.13]);
        }
        return fuse(l);
      };
    for (const c of ['#d22f7c', '#f2e9f5', '#e8742c']) {
      const l = [];
      V.forEach((h) => {
        if (rnd() < 0.36) for (let i = 0; i < 2 + rnd() * 4; i++) l.push([h, (rnd() - 0.5) * h.L * 0.86]);
      });
      const oc = new T.OctahedronGeometry(1, 0);
      LITE.low(
        inst(
          pot(c),
          painted({ roughness: 1 }),
          l.length,
          (k, o) => {
            const [h, u] = l[k];
            place(h, o, u, h.s * (h.B / 2 + dp - 0.25));
            o.position.y = DECK;
            o.rotation.y = rnd() * 6;
            const z = 0.85 + rnd() * 0.7;
            o.scale.set(z, z, z);
          },
          { cast: false, near: small ? 170 : 420 },
        ),
        fuse([
          [cyl(0.24, 0.17, 0.36, 4, 1, true), '#a5583a', 0, 0.18, 0],
          [oc, '#527f3f', 0.05, 0.6, 0.03, 0.46, 0.38, 0.46],
          [oc, c, -0.05, 0.62, 0.02, 0.36, 0.3, 0.4],
        ]),
        45,
      );
    }
    // fishing nets hung from the floor beams to dry
    const nt = tex(128, 128, (g, w) => {
        g.strokeStyle = '#fff';
        g.lineWidth = 2.4;
        for (let i = -w; i < w * 2; i += 12) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + w, w);
          g.moveTo(i + w, 0);
          g.lineTo(i, w);
          g.stroke();
        }
      }),
      NT = H.filter(() => rnd() < 0.13);
    inst(
      new T.PlaneGeometry(1, 1),
      mat(0xffffff, { map: nt, alphaTest: 0.35, side: T.DoubleSide }),
      NT.length,
      (k, o) => {
        const h = NT[k];
        place(h, o, (rnd() - 0.5) * h.L * 0.5, -h.s * (h.B / 2 + 0.65));
        o.position.y = DECK - 1.35;
        o.scale.set(2.6 + rnd() * 2, 1.9, 1);
        return ['#4f8f7a', '#4a7fa8', '#d8d2c0'][k % 3];
      },
      { cast: false },
    );
    // someone with a line in the water
    const AN = V.filter(() => rnd() < 0.07),
      ang = fuse([
        [pill(0.2, 0.45), '#3d6fa8', 0, 0.62, 0],
        [ball, '#9a6a48', 0, 1.16, 0, 0.17],
        [ball, '#e8e2d2', 0, 1.24, 0, 0.19, 0.11, 0.19],
        [pill(0.09, 0.42), '#2d3338', -0.11, 0.28, 0.3, 1, 1, 1, 1.25],
        [pill(0.09, 0.42), '#2d3338', 0.11, 0.28, 0.3, 1, 1, 1, 1.25],
        [pill(0.06, 0.4), '#9a6a48', 0.2, 0.78, 0.24, 1, 1, 1, 1.2],
        [cyl(0.02, 0.03, 3.4, 4), '#5a4630', 0.22, 1.5, 1.75, 1, 1, 1, 1.1],
        [box, '#e9e9e2', 0.22, -0.75, 3.25, 0.025, 6, 0.025],
      ]);
    inst(ang, painted(), AN.length, (k, o) => {
      const h = AN[k];
      place(h, o, h.L * 0.12, h.s * (h.B / 2 + dp + 0.3));
      o.position.y = DECK;
      if (h.s < 0) o.rotation.y += Math.PI;
    });
    catSpots = V.filter(() => rnd() < 0.12).map((h) => [
      ...at(h, (rnd() - 0.5) * h.L * 0.6, h.s * (h.B / 2 + 1 + rnd() * 1.6)),
      DECK + 0.02,
    ]);
    // boats tied up beside the houses
    moor = V.filter(() => rnd() < 0.5)
      .map((h) => [...at(h, -h.L * 0.1, h.s * (h.B / 2 + dp + 1.9)), h.a + (rnd() < 0.5 ? Math.PI : 0) + (rnd() - 0.5) * 0.2])
      .filter((p) => hAt(p[0] / M + OX, p[1] / M + OY) < -0.5);
  }
  const houseXY = (h, u, v) => [X(h[0]) + u * Math.cos(h.a) + v * Math.sin(h.a), Z(h[1]) - u * Math.sin(h.a) + v * Math.cos(h.a)];
  let flagT,
    moor = [],
    decking,
    houseAt = [],
    catSpots = [];
  // ---------- water map: how much room a boat has at every point, in quarter pixels
  const NV = {};
  function navgrid() {
    const w = (NV.w = MAP.W),
      h = (NV.h = MAP.H),
      c = (NV.c = new Uint8Array(w * h).fill(255)),
      gw = MAP.GW,
      gh = MAP.GH;
    const xi = new Int32Array(w),
      xf = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      const p = (x / w) * (gw - 1);
      xi[x] = Math.min(gw - 2, p | 0);
      xf[x] = p - xi[x];
    }
    for (let y = 0; y < h; y++) {
      const p = (y / h) * (gh - 1),
        j = Math.min(gh - 2, p | 0),
        f = p - j,
        A = j * gw,
        B = A + gw,
        o = y * w;
      for (let x = 0; x < w;) {
        const i = xi[x],
          a = hts[A + i],
          b = hts[A + i + 1],
          e = hts[B + i],
          g = hts[B + i + 1];
        if (a <= -0.9 && b <= -0.9 && e <= -0.9 && g <= -0.9) while (x < w && xi[x] == i) x++;
        else if (a > -0.9 && b > -0.9 && e > -0.9 && g > -0.9) while (x < w && xi[x] == i) c[o + x++] = 0;
        else
          for (; x < w && xi[x] == i; x++) {
            const k = xf[x];
            if ((a * (1 - k) + b * k) * (1 - f) + (e * (1 - k) + g * k) * f > -0.9) c[o + x] = 0;
          }
      }
    }
    const rect = (x, z, a, L, B, v = 0) => {
      const C = Math.cos(a),
        S = Math.sin(a),
        R = Math.hypot(L, B) / 2 + Math.abs(v) + 1,
        x0 = Math.max(0, ((x - R) / M + OX) | 0),
        x1 = Math.min(w - 1, ((x + R) / M + OX) | 0),
        y0 = Math.max(0, ((z - R) / M + OY) | 0),
        y1 = Math.min(h - 1, ((z + R) / M + OY) | 0);
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) {
          const dx = X(i) - x,
            dz = Z(j) - z,
            u = dx * C - dz * S,
            q = dx * S + dz * C - v;
          if (Math.abs(u) < L / 2 && Math.abs(q) < B / 2) c[j * w + i] = 0;
        }
    };
    houseAt.forEach((q) => rect(X(q[0]), Z(q[1]), q.a, q.L + 1.4, q.B + 1.8 + (q.v ? 3.4 : 0), q.v ? q.s * 1.7 : 0));
    rect(X(1381), Z(1082), 0.18, 46, 44);
    rect(X(1354) - 8.8, Z(1481) + 9.1, 2.69, 54, 58);
    rect(X(1354), Z(1481), 2.69, 56, 11.4, 15.7);
    rect(X(867), Z(667), 0, 48, 14);
    for (const [l, o, b] of [
      [line(PROM, 5), 1.2, 12],
      [line(RIVERWALK, 5), 0.6, 6],
    ])
      for (const p of l) rect(p.x, p.z, yaw(p), 6, b, o);
    rect(X(1241), Z(839.6), 0, 231, 54.6);
    rect(X(1357), Z(854), 0, 46, 17.4);
    rect(X(1358), Z(826.5), 0, 90, 34);
    rect(X(1136), Z(845), 0, 52, 16);
    rect(X(1165) + 4, Z(865.5) + 6, 0, 18.6, 12);
    rect(X(1106.6), Z(859.8), 0.588, 40, 26);
    rect(X(1050), Z(896.5), 0.588, 41, 27);
    rect(X(1082), Z(881), 0.588, 26, 24);
    for (const x of [1389, 1401, 1413, 1425, 1437]) rect(X(x), Z(854.7), 0, 1.4, 3.6);
    rect(X(KIOSK[0]), Z(KIOSK[1]), -0.466, 12, 12);
    rect(X(KIOSK[0]), Z(KIOSK[1]), -0.466, 8, 10, 9.5);
    rect(X(1942) - 11.1, Z(1691), 0, 24.2, 18);
    rect(X(757) + 1.8, Z(796), 0.1, 13.6, 5);
    for (const l of [
      [
        [698.5, 691],
        [678.5, 698],
        [648.5, 709],
        [621, 727],
        [602, 741.8],
      ],
      [
        [698.5, 691],
        [685, 711.8],
        [658.5, 729],
        [636, 732],
        [606, 743.8],
      ],
    ]) {
      const q = line(l, 3.2);
      for (let i = 6; i < q.length - 3; i += 7) {
        const p = q[i],
          c = [p.x / M + OX, p.z / M + OY];
        if (
          distTo(
            [
              [590, 420],
              [640, 600],
              [680, 760],
            ],
            ...c,
          ) > 7 &&
          hAt(...c) < 1
        )
          rect(p.x, p.z, yaw(p), 2, 5.4);
      }
    }
    {
      const [a, b] = q18(333, 590);
      rect(X(a), Z(b), 0, 12.5, 12.5);
    }
    for (let i = 0; i < 16; i++) rect(X(1908), Z(1803.5), (i * Math.PI) / 16, 78, 15);
    rect(X(1925), Z(1803.5), 0, 42, 78);
    {
      const p = [X(1520), Z(1756)],
        q = [X(2085), Z(1822)],
        L = Math.hypot(q[0] - p[0], q[1] - p[1]),
        an = -Math.atan2(q[1] - p[1], q[0] - p[0]);
      for (let i = 1; i < 40; i += 3) {
        const s = (L * i) / 40;
        if (Math.abs(s - 465) > 44) rect(p[0] + Math.cos(an) * s, p[1] - Math.sin(an) * s, an, 4, 15);
      }
    }
    shelterAt.forEach((e) => {
      const R = (x, L, B) => {
        const q = jw(e, x, 0);
        rect(q[0], q[1], e.b, L, B);
      };
      if (e.k == 1) {
        R(0, 7.6, 8.4);
        R((e.x + 3.4) / 2, e.x - 3, 4.6);
      } else if (e.k == 2) {
        R(0.4, 3.4, 3.6);
        R(5, 9, 2.4);
        R(11.4, 7.2, 5.8);
      } else if (!e.k) {
        R(0, 4, 4);
        R(3.3, 3.6, 2.2);
      }
    });
    STOPS.forEach((s) => s.land || s[5] || rect(X(s[1]), Z(s[2]), 0, 5.6, 5.2));
    SHOPS.forEach(([x, y, a]) => rect(X(x) + Math.cos(a) * 0.6, Z(y) - Math.sin(a) * 0.6, a, 14.6, 12.4));
    for (let x = 0; x < w; x++) c[x] = c[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) c[y * w] = c[y * w + w - 1] = 0;
    let b, k; // written out rather than with Math.min: this runs over 13 million points at every start
    for (let y = 1; y < h - 1; y++)
      for (let i = y * w + 1, e = y * w + w - 1; i < e; i++)
        if ((b = c[i])) {
          if ((k = c[i - 1] + 4) < b) b = k;
          if ((k = c[i - w] + 4) < b) b = k;
          if ((k = c[i - w - 1] + 6) < b) b = k;
          if ((k = c[i - w + 1] + 6) < b) b = k;
          c[i] = b;
        }
    for (let y = h - 2; y > 0; y--)
      for (let i = y * w + w - 2, e = y * w; i > e; i--)
        if ((b = c[i])) {
          if ((k = c[i + 1] + 4) < b) b = k;
          if ((k = c[i + w] + 4) < b) b = k;
          if ((k = c[i + w + 1] + 6) < b) b = k;
          if ((k = c[i + w - 1] + 6) < b) b = k;
          c[i] = b;
        }
    // 4 px cells for finding the way; each remembers its roomiest point
    const cw = (NV.cw = w >> 2),
      ch = (NV.ch = h >> 2),
      n = cw * ch,
      at = (NV.at = new Int32Array(n)),
      v = (NV.v = new Uint8Array(n));
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        let b = 0,
          k = 0;
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const q = (y * 4 + j) * w + x * 4 + i;
            if (c[q] >= b) {
              b = c[q];
              k = q;
            }
          }
        at[y * cw + x] = k;
        v[y * cw + x] = b < 7 || x < 3 || y < 3 || x > cw - 4 || y > ch - 4 ? 0 : b;
      }
    NV.s = new Uint8Array(n);
    NV.d = new Int32Array(n);
    NV.len = new Float32Array(n);
    NV.nb = [1, -1, cw, -cw, cw + 1, cw - 1, 1 - cw, -1 - cw];
    flood([[X(1250) + 20, Z(893) + 14]]);
    for (let i = 0; i < n; i++) if (NV.d[i] >= 1e9) v[i] = 0;
  }
  const room = (x, z) => {
    const i = (x / M + OX) | 0,
      j = (z / M + OY) | 0;
    return i < 0 || j < 0 || i >= NV.w || j >= NV.h ? 0 : (NV.c[j * NV.w + i] * M) / 4;
  };
  const cellXY = (k) => {
    const q = NV.at[k];
    return [X(q % NV.w), Z((q / NV.w) | 0)];
  };
  function cell(x, z, R = 9) {
    const i = ((x / M + OX) / 4) | 0,
      j = ((z / M + OY) / 4) | 0;
    for (let r = 0; r < R; r++) {
      let best = -1,
        bd = 1e9;
      for (let v = -r; v <= r; v++)
        for (let u = -r; u <= r; u++) {
          if (Math.max(Math.abs(u), Math.abs(v)) != r) continue;
          const a = i + u,
            b = j + v;
          if (a < 0 || b < 0 || a >= NV.cw || b >= NV.ch || !NV.v[b * NV.cw + a]) continue;
          const q = u * u + v * v;
          if (q < bd) {
            bd = q;
            best = b * NV.cw + a;
          }
        }
      if (best >= 0) return best;
    }
    return -1;
  }
  // travel time over water from a set of points (units of 0.04 s), slower where it is tight; len holds metres
  const pace = (v) => (v > 47 ? 4 : v > 23 ? 7 : v > 12 ? 11 : 17);
  function flood(list) {
    const { d, len, v, nb, c, at, w, s: src } = NV;
    let id = -1;
    d.fill(1e9);
    const B = Array.from({ length: 32 }, () => []);
    let left = 0;
    for (const [x, z] of list) {
      const k = cell(x, z, 20);
      id++;
      if (k >= 0 && d[k]) {
        d[k] = 0;
        src[k] = id;
        len[k] = 0;
        B[0].push(k);
        left++;
      }
    }
    for (let q = 0; left; q++) {
      const b = B[q & 31];
      for (let h = 0; h < b.length; h++) {
        const k = b[h];
        left--;
        if (d[k] != q) continue;
        const p = at[k];
        for (let i = 0; i < 8; i++) {
          const m = k + nb[i];
          if (!v[m]) continue;
          const s = pace(v[m]),
            e = q + (i < 4 ? s : (s * 1.42 + 0.5) | 0);
          if (d[m] <= e) continue;
          const r = at[m],
            mx = ((p % w) + (r % w)) >> 1,
            my = (((p / w) | 0) + ((r / w) | 0)) >> 1;
          if (c[my * w + mx] < 5) continue;
          d[m] = e;
          src[m] = src[k];
          len[m] = len[k] + (i < 4 ? 4 : 5.66) * M;
          B[e & 31].push(m);
          left++;
        }
      }
      b.length = 0;
    }
  }
  // something new on the water after the map was measured: a w by h half-box in map pixels at x, z
  function blockAt(x, z, a, b) {
    const { w, c, cw, at, v } = NV,
      px = x / M + OX,
      py = z / M + OY,
      R = 16;
    for (let j = (py - R) | 0; j <= py + R; j++)
      for (let i = (px - R) | 0; i <= px + R; i++) {
        if (i < 1 || j < 1 || i >= w - 1 || j >= NV.h - 1) continue;
        const d = (Math.hypot(Math.max(0, Math.abs(i - px) - a), Math.max(0, Math.abs(j - py) - b)) * 4) | 0,
          k = j * w + i;
        if (d < c[k]) c[k] = d;
      }
    for (let y = ((py - R) >> 2) - 1; y <= ((py + R) >> 2) + 1; y++)
      for (let x = ((px - R) >> 2) - 1; x <= ((px + R) >> 2) + 1; x++) {
        if (x < 3 || y < 3 || x > cw - 4 || y > NV.ch - 4 || !v[y * cw + x]) continue;
        let e = 0,
          k = 0;
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const q = (y * 4 + j) * w + x * 4 + i;
            if (c[q] >= e) {
              e = c[q];
              k = q;
            }
          }
        at[y * cw + x] = k;
        v[y * cw + x] = e < 7 ? 0 : e;
      }
  }
  // ---------- walkways, lamps, people
  const lampPos = [];
  let walkers = [],
    wk;
  const humps = [],
    HUMP = 1.55;
  const lift0 = (x, z) => {
    for (const h of humps) {
      const dx = x - h.x,
        dz = z - h.z;
      if (Math.abs(dx) > 10 || Math.abs(dz) > 10) continue;
      const u = Math.abs(dx * h.ux + dz * h.uz),
        v = Math.abs(dz * h.ux - dx * h.uz);
      if (v < 2.2 && u < 8.5) return u < 3.5 ? HUMP : (HUMP * (8.5 - u)) / 5;
    }
    return 0;
  };
  function walks() {
    const seg = [],
      pole = [],
      pier = [],
      pipe = [],
      hyd = [],
      cats = catSpots.slice(),
      roofed = [],
      lines = MAP.paths.map((p) => p.map((q) => [X(q[0]), Z(q[1])]));
    const top = (a, b) => Math.max(DECK, hAt((a[0] + b[0]) / 2 / M + OX, (a[1] + b[1]) / 2 / M + OY) + 0.4);
    lines.forEach((l, li) => {
      let run = 0;
      const piped = li % 9 < 4 ? (li % 2 ? 1 : -1) : 0;
      for (let i = 1; i < l.length; i++) {
        const [a, b] = [l[i - 1], l[i]],
          d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d < 0.5) continue;
        const ux = (b[0] - a[0]) / d,
          uz = (b[1] - a[1]) / d,
          y = top(a, b),
          P = (s) => [a[0] + ux * s, a[1] + uz * s],
          cut = [];
        if (y == DECK && d > 20)
          for (let s = 10; s <= d - 10; s += 1.5) {
            const k = room(...P(s));
            if (k >= 3.4 && k <= 15) {
              const e = cut[cut.length - 1];
              if (e && s - e[0] < 64) {
                if (k > e[1]) {
                  e[0] = s;
                  e[1] = k;
                }
              } else cut.push([s, k]);
            }
          }
        let s0 = 0;
        const put = (s1, s2, y1, y2) => {
          const q = [P(s1), P(s2), s2 - s1, y1, y2, ux, uz];
          seg.push(q);
          if (piped) pipe.push([q, piped]);
          return q;
        };
        for (const [s] of cut) {
          if (s - 8.5 > s0) put(s0, s - 8.5, y, y);
          put(s - 8.5, s - 3.5, y, y + HUMP).rail = 1;
          put(s - 3.5, s + 3.5, y + HUMP, y + HUMP).rail = 1;
          put(s + 3.5, s + 8.5, y + HUMP, y).rail = 1;
          s0 = s + 8.5;
          const m = P(s);
          humps.push({ x: m[0], z: m[1], ux, uz });
          for (const e of [-3.5, 3.5]) for (const v of [-1.15, 1.15]) pier.push([m[0] + ux * e - uz * v, m[1] + uz * e + ux * v]);
        }
        const last = put(s0, d, y, y);
        if (d > 5 && Math.hypot((a[0] + b[0]) / 2 - X(1381), (a[1] + b[1]) / 2 - Z(1082)) < 115 && !cut.length) roofed.push(last);
        for (let s = 9 - (run % 9); s < d; s += 9) {
          if (cut.some((c) => Math.abs(c[0] - s) < 9)) continue;
          const [x, z] = P(s),
            n = ((run + s) / 9) | 0;
          pole.push([x - uz * 1.1, z + ux * 1.1], [x + uz * 1.1, z - ux * 1.1, x, z, ux, uz]);
          if (n % 4 == 0) lampPos.push(x - uz * 1.35, DECK + 5.2, z + ux * 1.35);
          if (n % 17 == 8 && y == DECK) hyd.push([x + uz * 0.95, z - ux * 0.95]);
          if (n % 13 == 5 && y == DECK) cats.push([x + uz * (rnd() * 1.4 - 0.7), z - ux * (rnd() * 1.4 - 0.7), DECK + 0.16]);
        }
        run += d;
      }
    });
    LIFE.ground.walkways(seg);
    const put = (q, o, v = 0, h = 0) => {
      const [a, b, d, y1, y2, ux, uz] = q;
      o.position.set((a[0] + b[0]) / 2 - uz * v, (y1 + y2) / 2 + h, (a[1] + b[1]) / 2 + ux * v);
      o.rotation.order = 'YXZ';
      o.rotation.set(0, -Math.atan2(uz, ux), Math.atan2(y2 - y1, d));
      return Math.hypot(d, y2 - y1);
    };
    inst(box, decking, seg.length, (k, o) => {
      const l = put(seg[k], o);
      o.scale.set(l + (seg[k].rail ? 0.25 : 1.2), 0.3, 2.5);
      return '#d8ccb8';
    });
    const rs = LIFE.ground.rails(seg.filter((s, i) => s.rail || i % 5 < 2)), // [piece, side]
      pale = mat(0xd9d1c0);
    for (const h of [0.55, 1])
      inst(
        box,
        pale,
        rs.length,
        (k, o) => {
          const l = put(rs[k][0], o, rs[k][1] * 1.2, h);
          o.scale.set(l, 0.08, 0.08);
        },
        small && h < 1 ? { cast: false, mir: 1, near: 300 } : { cast: false, mir: 1 },
      );
    const rp = [];
    rs.forEach(([q, s]) => {
      const m = Math.max(1, Math.round(q[2] / 2.5));
      for (let i = 0; i <= m; i++)
        rp.push([
          q[0][0] + (q[5] * q[2] * i) / m - q[6] * 1.2 * s,
          q[3] + ((q[4] - q[3]) * i) / m + 0.55,
          q[0][1] + (q[6] * q[2] * i) / m + q[5] * 1.2 * s,
        ]);
    });
    inst(
      box,
      pale,
      rp.length,
      (k, o) => {
        o.position.set(...rp[k]);
        o.scale.set(0.1, 1, 0.1);
      },
      small ? { cast: false, near: 260 } : { cast: false },
    );
    const pw = new T.CylinderGeometry(0.17, 0.17, 1, 7).rotateZ(Math.PI / 2);
    inst(
      pw,
      mat(0x4a93bd, { roughness: 0.5 }),
      pipe.length,
      (k, o) => {
        const [q, s] = pipe[k],
          l = put(q, o, s * 1.48, -0.2);
        o.scale.set(l + 0.3, 1, 1);
      },
      { cast: false, mir: 1 },
    );
    O.rotation.order = 'XYZ';
    LITE.low(
      inst(
        new T.CylinderGeometry(0.24, 0.26, 6, 6, 1, true),
        mat(0x6f675c),
        pole.length,
        (k, o) => {
          o.position.set(pole[k][0], -0.1, pole[k][1]);
        },
        small ? { cast: false, near: 620, mir: 1 } : { cast: false, keep: 1 },
      ),
      new T.CylinderGeometry(0.24, 0.26, 6, 3, 1, true),
      110,
    );
    inst(
      new T.CylinderGeometry(0.3, 0.33, 1.3, 6),
      mat(0x483e32, { roughness: 1 }),
      pole.length,
      (k, o) => {
        o.position.set(pole[k][0], 0.35, pole[k][1]);
      },
      { cast: false, near: small ? 200 : 320 },
    );
    const cb = pole.filter((p) => p.length > 2);
    inst(
      box,
      mat(0x5b4d3e),
      cb.length,
      (k, o) => {
        const p = cb[k];
        o.position.set(p[2], DECK - 0.34, p[3]);
        o.rotation.y = -Math.atan2(p[5], p[4]);
        o.scale.set(0.3, 0.34, 2.9);
      },
      { cast: false },
    );
    inst(cyl(0.36, 0.4, 7.4, 8), mat(0x857a6b, { roughness: 1 }), pier.length, (k, o) => {
      o.position.set(pier[k][0], DECK + HUMP - 3.85, pier[k][1]);
    });
    inst(
      fuse([
        [cyl(0.15, 0.19, 0.95, 8), '#c9241c', 0, 0.48, 0],
        [ball, '#d8b13a', 0, 0.98, 0, 0.19, 0.14, 0.19],
        [cyl(0.08, 0.08, 0.5, 6), '#c9241c', 0, 0.74, 0, 1, 1, 1, Math.PI / 2],
      ]),
      painted({ roughness: 0.5 }),
      hyd.length,
      (k, o) => {
        o.position.set(hyd[k][0], DECK + 0.15, hyd[k][1]);
        o.rotation.y = rnd() * 6;
      },
      { cast: false },
    );
    const cone = new T.ConeGeometry(1, 1, 4),
      cat = fuse([
        [pill(0.12, 0.24), '#fff', 0, 0.13, 0, 1, 1, 1, 0, 0, Math.PI / 2],
        [ball, '#fff', 0.27, 0.25, 0, 0.11],
        [cone, '#fff', 0.28, 0.37, 0.06, 0.04, 0.08, 0.04],
        [cone, '#fff', 0.28, 0.37, -0.06, 0.04, 0.08, 0.04],
        [pill(0.03, 0.34), '#ddd', -0.34, 0.16, 0.08, 1, 1, 1, 0, 0.5, 1.3],
      ]);
    inst(
      cat,
      painted(),
      cats.length,
      (k, o) => {
        o.position.set(cats[k][0], cats[k][2], cats[k][1]);
        o.rotation.y = rnd() * 6.3;
        o.scale.set(1.35, 1.35, 1.35);
        return ['#d98a3d', '#6f6a64', '#f1ece2', '#2c2a29', '#c9a77c'][(rnd() * 5) | 0];
      },
      { cast: false, near: small ? 130 : 360 },
    );
    // covered walkway by the gallery
    inst(box, mat(0x59656a, { roughness: 0.6 }), roofed.length, (k, o) => {
      const l = put(roofed[k], o, 0, 2.95);
      o.scale.set(l + 1, 0.14, 3.4);
    });
    O.rotation.order = 'XYZ';
    const rq = [];
    roofed.forEach((q) => {
      const m = Math.max(1, Math.round(q[2] / 4.5));
      for (let i = 0; i <= m; i++)
        for (const s of [-1, 1])
          rq.push([q[0][0] + (q[5] * q[2] * i) / m - q[6] * 1.25 * s, q[0][1] + (q[6] * q[2] * i) / m + q[5] * 1.25 * s]);
    });
    inst(
      box,
      mat(0x59656a),
      rq.length,
      (k, o) => {
        o.position.set(rq[k][0], DECK + 1.5, rq[k][1]);
        o.scale.set(0.13, 3, 0.13);
      },
      { cast: false },
    );
    inst(
      box,
      mat(0x4b5654),
      lampPos.length / 3,
      (k, o) => {
        o.position.set(lampPos[k * 3], DECK + 2.6, lampPos[k * 3 + 2]);
        o.scale.set(0.2, 9.4, 0.2);
      },
      { cast: false },
    );
    wires();
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(lampPos, 3));
    const dot = tex(64, 64, (c) => {
      const r = c.createRadialGradient(32, 32, 1, 32, 32, 32);
      r.addColorStop(0, '#fff6d8');
      r.addColorStop(0.18, '#ffd27acc');
      r.addColorStop(1, '#ffb04000');
      c.fillStyle = r;
      c.fillRect(0, 0, 64, 64);
    });
    lamps = new T.Points(
      g,
      new T.PointsMaterial({ map: dot, size: 15, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }),
    );
    sc.add(lamps);

    const long = lines
      .map((l) => {
        const c = [0];
        for (let i = 1; i < l.length; i++) c.push(c[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
        return { l, c, d: c[c.length - 1] };
      })
      .filter((q) => q.d > 50 && q.l.every((p) => hAt(p[0] / M + OX, p[1] / M + OY) < 2));
    walkers = Array.from({ length: 150 }, (_, i) => ({
      q: long[(rnd() * long.length) | 0],
      s: rnd() * 900,
      v: 0.9 + rnd() * 0.7,
      o: rnd() * 1.2 - 0.6,
      w: i % 2,
      k: i >> 1,
      j: 0,
    }));
    // clothes take the tint, faces and hair do not; women in baju kurung and tudung, men in shirts
    const cs = ['#d8412f', '#f2c14e', '#2f6690', '#f4f1ea', '#3a7d44', '#8a5aa5', '#e58fb0', '#f08a5d', '#4fa3a5', '#31404a'];
    const man = [
      fuse([
        [pill(0.21, 0.5), '#fff', 0, 1.12, 0, 1, 1, 0.8],
        [pill(0.065, 0.46), '#fff', 0, 1.12, 0.27, 1, 1, 1, 0.12],
        [pill(0.065, 0.46), '#fff', 0, 1.12, -0.27, 1, 1, 1, -0.12],
      ]),
      fuse([
        [ball, '#9a6a48', 0, 1.64, 0, 0.145, 0.17, 0.145],
        [ball, '#1d1a18', -0.02, 1.71, 0, 0.155, 0.13, 0.155],
        [pill(0.085, 0.6), '#3a3f46', 0, 0.42, 0.1],
        [pill(0.085, 0.6), '#3a3f46', 0, 0.42, -0.1],
      ]),
    ];
    const lady = [
      fuse([
        [cyl(0.2, 0.33, 1.15, 10), '#fff', 0, 0.72, 0],
        [ball, '#fff', -0.02, 1.6, 0, 0.18, 0.2, 0.175],
        [cyl(0.17, 0.27, 0.36, 9), '#fff', 0, 1.36, 0],
        [pill(0.06, 0.42), '#fff', 0, 1.02, 0.27, 1, 1, 1, 0.2],
        [pill(0.06, 0.42), '#fff', 0, 1.02, -0.27, 1, 1, 1, -0.2],
      ]),
      fuse([
        [ball, '#a87550', 0.075, 1.6, 0, 0.13, 0.155, 0.125],
        [box, '#2c2a29', 0.06, 0.07, 0.09, 0.24, 0.12, 0.1],
        [box, '#2c2a29', 0.06, 0.07, -0.09, 0.24, 0.12, 0.1],
      ]),
    ];
    folk = [man, lady];
    wk = [man, lady].map(([c, s], w) => [
      inst(c, mat(0xffffff, { vertexColors: true }), 75, (k) => cs[(k * 7 + w * 3) % cs.length], { cast: false, dyn: 1 }),
      inst(s, painted(), 75, () => null, { cast: false, dyn: 1 }),
    ]);
  }
  let wTurn = 0;
  function moveWalkers(dt, t) {
    let any = !dt,
      n = (wTurn = (wTurn + 1) % 8);
    for (const p of walkers) {
      p.s += p.v * dt;
      p.j = Math.max(0, p.j - dt);
      if (dt && (n = (n + 1) % 8) && p.x != null && (p.x - cam.position.x) ** 2 + (p.z - cam.position.z) ** 2 > 4e4) continue;
      any = true;
      const [x, z, , a] = at(p.q, p.s);
      p.x = x;
      p.z = z;
      const ox = -Math.sin(a) * p.o,
        oz = Math.cos(a) * p.o;
      p.wx = x + ox;
      p.wz = z + oz;
      O.position.set(
        x + ox,
        DECK + 0.16 + lift0(x, z) + Math.abs(Math.sin(t * 5 + p.k)) * 0.05 + (p.j > 0 ? Math.abs(Math.sin(p.j * 9)) * 0.4 : 0),
        z + oz,
      );
      O.rotation.set(0, -a, 0);
      O.scale.set(1, 1, 1);
      O.updateMatrix();
      for (const m of wk[p.w]) m.setMatrixAt(p.k, O.matrix);
    }
    if (any) for (const g of wk) for (const m of g) m.instanceMatrix.needsUpdate = true;
  }
  let lamps;
  function wires() {
    // sagging power lines between neighbouring poles
    const v = [],
      n = lampPos.length / 3,
      y = DECK + 7;
    for (let i = 1; i < n; i++) {
      const a = [lampPos[i * 3 - 3], lampPos[i * 3 - 1]],
        b = [lampPos[i * 3], lampPos[i * 3 + 2]],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d > 44) continue;
      for (const h of [0, 0.5])
        for (let s = 0; s < 6; s++)
          for (const t of [s / 6, (s + 1) / 6]) v.push(a[0] + (b[0] - a[0]) * t, y + h - 4 * t * (1 - t) * 0.9, a[1] + (b[1] - a[1]) * t);
    }
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    sc.add((cable = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x2a2c2c, transparent: true, opacity: 0.7 }))));
  }
  let cable;
  function findShelters(lines) {
    // roofed landings where a jetty ends in open water
    const all = lines.flat(),
      E = shelterAt;
    for (const l of lines)
      for (const [p, q] of [
        [l[0], l[1]],
        [l[l.length - 1], l[l.length - 2]],
      ]) {
        const m = [p[0] / M + OX, p[1] / M + OY];
        if (
          hAt(...m) < -1 &&
          m[0] > 20 &&
          m[1] < MAP.H - 20 &&
          all.filter((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 9).length < 2 &&
          !near(m, MAP.houses, 15) &&
          !near(
            m,
            E.map((e) => e.m),
            30,
          )
        )
          E.push({ m, p, a: -Math.atan2(p[1] - q[1], p[0] - q[0]) });
      }
  }
  const shelterAt = [];
  const decking2 = mat(0x9a8a76),
    post = mat(0xe0d6c2),
    pileM = mat(0x4f473d);
  function at(q, s) {
    s = ((s % (2 * q.d)) + 2 * q.d) % (2 * q.d);
    const back = s > q.d;
    if (back) s = 2 * q.d - s;
    let i = 1;
    while (i < q.c.length - 1 && q.c[i] < s) i++;
    const t = (s - q.c[i - 1]) / (q.c[i] - q.c[i - 1] || 1),
      a = q.l[i - 1],
      b = q.l[i],
      e = back ? -1 : 1;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, back, Math.atan2((b[1] - a[1]) * e, (b[0] - a[0]) * e)];
  }

  // ---------- city and trees
  function city() {
    const C = MAP.city.filter(
        (h) =>
          !near(h, REDO, 3) &&
          !near(
            h,
            [
              [885, 590],
              [870, 540],
            ],
            75,
          ) &&
          !(h[0] > 1880 && inRes(h[0], h[1]) && h[0] < 1960) &&
          !near(
            h,
            [
              [290, 1215],
              [380, 955],
            ],
            45,
          ) &&
          h[2] > 4 &&
          h[3] > 4,
      ),
      n = C.length;
    C.forEach((h) => {
      const a = h[2] * h[3],
        cx = h[0] > 960 && h[0] < 1420 && h[1] > 380 && h[1] < 830;
      h.ht = cx ? 11 + rnd() * 14 : a > 900 ? 9 + rnd() * 7 : 4.5 + rnd() * 3.5;
      h.y = Math.max(1.8, hAt(h[0], h[1]));
    });
    const f = tex(128, 128, (g, w, h) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#6f8589';
      for (let y = 10; y < h; y += 30) for (let x = 6; x < w; x += 16) g.fillRect(x, y, 10, 14);
    });
    const e = tex(128, 128, (g, w, h) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      for (let y = 10; y < h; y += 30)
        for (let x = 6; x < w; x += 16)
          if ((x * 7 + y * 3) % 5 < 2) {
            g.fillStyle = '#ffd08a';
            g.fillRect(x, y, 10, 14);
          }
    });
    const cs = ['#cfcabd', '#c2bcae', '#b3b8b7', '#cbbfaa', '#aca79b', '#d9d5ca'];
    const side = sized(
        glow(new T.MeshStandardMaterial({ map: f, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.9 }), 0.9),
        'wall',
        7,
      ),
      top = mat(0xb9b6ac);
    inst(box, [side, side, top, top, side, side], n, (k, o) => {
      const h = C[k];
      o.position.set(X(h[0]), h.y + h.ht / 2 - 1, Z(h[1]));
      o.rotation.y = (-h[4] * Math.PI) / 180;
      o.scale.set(h[2] * M * 0.94, h.ht + 2, h[3] * M * 0.94);
      return cs[(rnd() * cs.length) | 0];
    });
    const L = C.filter((h) => h.ht < 9);
    inst(prism(1), mat(0xffffff), L.length, (k, o) => {
      const h = L[k];
      o.position.set(X(h[0]), h.y + h.ht, Z(h[1]));
      o.rotation.y = (-h[4] * Math.PI) / 180;
      o.scale.set(h[2] * M * 1.02, Math.min(5, h[3] * M * 0.28), h[3] * M * 1.04);
      return ['#a65a44', '#8b4a3a', '#7d8a8a', '#b57a55'][(rnd() * 4) | 0];
    });
    // trees: three leafy lobes each; shuffled so that a lower detail can draw fewer
    const t = MAP.trees,
      all = [];
    const zone = (x, y) =>
      (x > 930 && x < 1620 && y > 700 && y < 935 && (inCity(x, y) || near([x, y], REDO, 42))) ||
      (x > 640 && x < 960 && y > 430 && y < 940 && inPark(x, y)) ||
      (x > 1425 && y > 815 && inRes(x, y)) ||
      near([x, y], [[885, 590]], 72) ||
      near([x, y], [[290, 1215]], 36) ||
      near([x, y], [[853, 764]], 14);
    for (let i = 0; i < t.length; i += 3) if (!zone(t[i], t[i + 1])) all.push([t[i], t[i + 1], t[i + 2]]);
    for (let i = 0; i < 900; i++) {
      const x = rnd() * MAP.W,
        y = rnd() * MAP.H,
        e = hAt(x, y);
      if (
        e > 1.6 &&
        e < 4 &&
        !near([x, y], MAP.city, 17) &&
        !near([x, y], [[885, 590]], 70) &&
        clear(x, y) &&
        !zone(x, y) &&
        !(x > 700 && x < 960 && y > 690 && y < 935)
      )
        all.push([x, y, 2]);
    }
    for (let i = all.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      [all[i], all[j]] = [all[j], all[i]];
    }
    const N = all.length,
      pa = [],
      na = [],
      ca = [],
      ua = [],
      I = new T.IcosahedronGeometry(1, 1).toNonIndexed(),
      ip = I.attributes.position;
    for (const [lx, ly, lz, s] of [
      [0, 0.12, 0, 0.82],
      [0.5, -0.08, 0.3, 0.58],
      [-0.42, -0.05, -0.4, 0.6],
    ])
      for (let i = 0; i < ip.count; i++) {
        const x = ip.getX(i),
          y = ip.getY(i),
          z = ip.getZ(i),
          k = s * (1 + 0.16 * Math.sin(x * 8 + lz * 9) * Math.sin(y * 7 + lx * 5) * Math.cos(z * 9)),
          py = ly + y * k * 0.82;
        pa.push(lx + x * k, py, lz + z * k);
        na.push(x, y * 0.8 + 0.25, z);
        const c = 0.62 + 0.38 * Math.min(1, Math.max(0, (py + 0.55) / 1.2));
        ca.push(c, c, c);
        ua.push(Math.atan2(z, x) * 0.8 + lx, y * 1.3 + lz);
      }
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(pa, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(na, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(ca, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(ua, 2));
    const leaf = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#a4a4a0';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const v = (110 + rnd() * 145) | 0;
        g.fillStyle = `rgba(${v},${v},${(v * 0.9) | 0},.6)`;
        g.beginPath();
        g.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 5, 1.5 + rnd() * 2.5, rnd() * 6, 0, 7);
        g.fill();
      }
    });
    const gs = ['#6f8a4c', '#83a058', '#5d7c48', '#94ac66', '#527044', '#a3b673', '#778f52'];
    const lg = (() => {
      const J = new T.IcosahedronGeometry(1, 0).toNonIndexed(),
        jp = J.attributes.position,
        p = [],
        n = [],
        c = [],
        u = [];
      for (const [lx, ly, lz, s] of [
        [0.04, 0.06, 0, 0.97],
        [0.46, -0.08, 0.28, 0.6],
        [-0.42, -0.05, -0.4, 0.64],
      ])
        for (let i = 0; i < jp.count; i++) {
          const x = jp.getX(i),
            y = jp.getY(i),
            z = jp.getZ(i),
            py = ly + y * s * 0.84;
          p.push(lx + x * s, py, lz + z * s);
          n.push(x, y * 0.8 + 0.25, z);
          const q = 0.62 + 0.38 * Math.min(1, Math.max(0, (py + 0.55) / 1.2));
          c.push(q, q, q);
          u.push(Math.atan2(z, x) * 0.8 + lx, y * 1.3 + lz);
        }
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      return g;
    })();
    leafM = thin(relief(mat(0xffffff, { roughness: 0.95, vertexColors: true, map: leaf }), { s: 1.5, q: (r, g, b, l) => 1.12 - 0.5 * l }));
    trees = inst(g, leafM, N, (k, o) => {
      const [x, y, m] = all[k],
        s = m == 1 ? 4.4 + rnd() * 2.4 : m == 2 ? 2.6 + rnd() * 2 : 8.5 + rnd() * 6;
      o.position.set(X(x), Math.max(0.2, hAt(x, y)) + s * (m == 1 ? 0.42 : 0.62), Z(y));
      o.scale.set(s, s * (0.8 + rnd() * 0.45), s);
      o.rotation.y = rnd() * 6.3;
      return gs[(rnd() * gs.length) | 0];
    });
    const l1 = new flat();
    for (const k in lg.attributes) {
      const a = lg.attributes[k],
        b = a.array.slice(0, 60 * a.itemSize);
      if (k == 'position') for (let i = 0; i < b.length; i++) b[i] *= 1.22;
      l1.setAttribute(k, new T.BufferAttribute(b, a.itemSize));
    }
    trees.forEach((i) => far2.push([i, g, lg, l1]));
    const pl = all.filter((q) => q[2] != 1 && hAt(q[0], q[1]) < 4 && rnd() < 0.3);
    palms(pl);
  }
  let trees, leafM, folk;
  function clear(x, y) {
    return !near(
      [x, y],
      P.map((p) => [p.x, p.y]),
      34,
    );
  }
  function palms(L) {
    inst(
      new T.CylinderGeometry(0.16, 0.28, 9, 5),
      mat(0x8a7a63),
      L.length,
      (k, o) => {
        const q = L[k];
        o.position.set(X(q[0]) + 7, hAt(q[0], q[1]) + 4.4, Z(q[1]) + 5);
        o.rotation.z = (rnd() - 0.5) * 0.14;
      },
      { cast: false },
    );
    const v = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283,
        c = Math.cos(a),
        s = Math.sin(a),
        w = 0.42,
        P = (r, y, o) => [c * r - s * o, y, s * r + c * o];
      const A = P(0, 0, 0),
        B = P(1.7, 0.55, w),
        C = P(1.7, 0.55, -w),
        E = P(3.7, -0.75, 0);
      v.push(...A, ...B, ...C, ...B, ...E, ...C);
    }
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    inst(g, thin(mat(0x5f8041, { side: T.DoubleSide, roughness: 0.6 }), { sheet: 0.7, k: 0.7 }), L.length, (k, o) => {
      const q = L[k];
      o.position.set(X(q[0]) + 7, hAt(q[0], q[1]) + 8.8, Z(q[1]) + 5);
      o.rotation.y = rnd() * 6;
    });
  }
  // ---------- landmarks
  const gold = mat(0xe9b02c, { metalness: 0.55, roughness: 0.28, emissive: 0x8a5a00, emissiveIntensity: 0.12 }),
    white = glow(mat(0xfbf8f0, { emissive: 0xffe2a8 }), 0.34),
    steel = mat(0xe8ebea);
  const cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
  // white stone with fine block joints and a little weathering; needs parts placed in their group's own metres
  const marble = (o = {}, j = 0.1) => {
    const m = painted({ roughness: 0.62, ...o });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vP,vN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vN=normal;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vP,vN;float hq(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 {vec3 n=abs(vN);vec2 p=n.y>.6?vP.xz:n.x>n.z?vP.zy:vP.xy;p/=vec2(1.5,.75);p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p),w=fwidth(p)*1.1+.012;float l=1.-smoothstep(0.,w.x,min(f.x,1.-f.x))*smoothstep(0.,w.y,min(f.y,1.-f.y)),k=smoothstep(.5,.08,max(w.x,w.y));
 diffuseColor.rgb*=1.-${j.toFixed(2)}*l*k-.045*hq(floor(p))*k-.05*smoothstep(.55,1.,hq(floor(vP.xz*1.7+vP.y*.11)))*step(n.y,.5);}`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
 {vec3 n=abs(vN);totalEmissiveRadiance*=mix(1.25,.42,smoothstep(0.,30.,vP.y))*(n.y>.6?.35:n.x>n.z?.72:1.)*vColor.rgb;}`,
        );
    };
    m.customProgramCacheKey = () => 'marble' + j;
    return m;
  };
  const tinted = (m) => {
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;',
      );
    };
    m.customProgramCacheKey = () => 'tint';
    return m;
  };
  const warm = glow(tinted(painted({ roughness: 0.75, emissive: 0xffd59a })), 0.4);
  const mar = glow(marble({ emissive: 0xffdca0 }), 0.3);
  // the great dome is faced with tiny gold tiles: vary each one a little
  const mosaic = gold.clone();
  mosaic.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace(
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
 {vec2 p=vec2(atan(vP.x,vP.z)*length(vP.xz)*2.6,vP.y*2.6);float r=fract(sin(dot(floor(p),vec2(127.1,311.7)))*43758.5453),k=smoothstep(.9,.2,max(fwidth(p.x),fwidth(p.y)));roughnessFactor=clamp(roughnessFactor+(r-.5)*.3*k,.1,1.);diffuseColor.rgb*=1.+(r-.5)*.22*k;}`,
    );
  };
  const golds = [gold, mosaic];
  const glassM = glow(mat(0x1d2f33, { roughness: 0.22, metalness: 0.25, emissive: 0xffd08a }), 0.8),
    glassG = glow(mat(0x35524a, { roughness: 0.3, emissive: 0x86f0a8 }), 0.75),
    dull = painted({ roughness: 0.75 }),
    dullS = painted({ roughness: 0.8, side: T.DoubleSide });
  const lathe = (p, n = 32, q = 3) =>
    new T.LatheGeometry(
      new T.SplineCurve(p.map((a) => new T.Vector2(a[0], a[1]))).getPoints(p.length * q).map((v) => ((v.x = Math.max(0.001, v.x)), v)),
      n,
    );
  const dom = lathe(
      [
        [1, 0],
        [1.07, 0.22],
        [1, 0.52],
        [0.74, 0.86],
        [0.36, 1.1],
        [0.02, 1.22],
      ],
      18,
    ),
    spire = lathe(
      [
        [1, 0],
        [0.95, 0.1],
        [0.62, 0.28],
        [0.36, 0.5],
        [0.2, 0.75],
        [0.06, 1],
      ],
      14,
    );
  function archTo(s, x, y, w, h, k) {
    const r = k ? w * 0.95 : w / 2,
      e = y + h - r;
    s.lineTo(x - w / 2, e);
    if (k) {
      s.quadraticCurveTo(x - w / 2, e + r * 0.55, x, y + h);
      s.quadraticCurveTo(x + w / 2, e + r * 0.55, x + w / 2, e);
    } else s.absarc(x, e, w / 2, Math.PI, 0, true);
    s.lineTo(x + w / 2, y);
  }
  const outline = (w, h, k, y = 0, S = T.Shape) => {
    const s = new S();
    s.moveTo(-w / 2, y);
    archTo(s, 0, y, w, h, k);
    s.lineTo(-w / 2, y);
    return s;
  };
  const memo = {},
    once = (k, f) => (memo[k] ??= f());
  const win = (w, h, k = 1) => once('w' + [w, h, k], () => new T.ShapeGeometry(outline(w, h, k), 4));
  const trim = (w, h, t, d, k = 1) =>
    once('t' + [w, h, t, d, k], () => {
      const s = outline(w + 2 * t, h + 2 * t, k, -t);
      s.holes.push(outline(w, h, k, 0, T.Path));
      return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 });
    });
  const arcade = (n, b, w, h, H, d, k = 1) =>
    once('a' + [n, b, w, h, H, d, k], () => {
      const s = new T.Shape(),
        L = n * b;
      s.moveTo(-L / 2, 0);
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + b * (i + 0.5);
        s.lineTo(x - w / 2, 0);
        archTo(s, x, 0, w, h, k);
      }
      s.lineTo(L / 2, 0);
      s.lineTo(L / 2, H);
      s.lineTo(-L / 2, H);
      return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 });
    });
  const bend = (g0, R) => {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(),
      p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / R,
        r = R + p.getZ(i),
        c = Math.cos(a),
        s = Math.sin(a),
        u = n.getX(i),
        w = n.getZ(i);
      p.setXYZ(i, s * r, p.getY(i), c * r);
      n.setXYZ(i, u * c + w * s, n.getY(i), -u * s + w * c);
    }
    return g;
  };
  const mer = (() => {
    const s = new T.Shape();
    s.moveTo(-0.5, 0);
    s.lineTo(-0.5, 0.5);
    s.quadraticCurveTo(-0.42, 0.78, 0, 1);
    s.quadraticCurveTo(0.42, 0.78, 0.5, 0.5);
    s.lineTo(0.5, 0);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 2 });
    g.translate(0, 0, -0.5);
    return g;
  })();
  // collect parts by material, then draw each material once
  function kit(g) {
    const L = new Map(),
      k = {
        a(m, ...p) {
          let l = L.get(m);
          if (!l) L.set(m, (l = []));
          l.push(p);
          return k;
        },
        // things on a wall: ry turns the wall, d is its distance from cx,cz; u runs along it, o stands out from it
        f:
          (ry, d, cx = 0, cz = 0) =>
          (m, geo, c, u, y, o = 0, sx = 1, sy = 1, sz = 1) =>
            k.a(
              m,
              geo,
              c,
              cx + Math.cos(ry) * u + Math.sin(ry) * (d + o),
              y,
              cz - Math.sin(ry) * u + Math.cos(ry) * (d + o),
              sx,
              sy,
              sz,
              0,
              ry,
              0,
            ),
        b(m, c, x, y, z, w, h, d) {
          return k.a(m, box, c, x, y + h / 2, z, w, h, d);
        },
        cren(m, c, x0, z0, x1, z1, y, st = 1, h = 0.8, t = 0.28) {
          const dx = x1 - x0,
            dz = z1 - z0,
            l = Math.hypot(dx, dz),
            n = Math.max(1, Math.round(l / st)),
            a = -Math.atan2(dz, dx);
          for (let i = 0; i < n; i++) {
            const q = (i + 0.5) / n;
            k.a(m, mer, c, x0 + dx * q, y, z0 + dz * q, (l / n) * 0.74, h, t, 0, a, 0);
          }
          return k;
        },
        ring(m, c, x, z, w, d, y, st, h, t) {
          const a = w / 2,
            b = d / 2;
          k.cren(m, c, x - a, z - b, x + a, z - b, y, st, h, t);
          k.cren(m, c, x - a, z + b, x + a, z + b, y, st, h, t);
          k.cren(m, c, x - a, z - b, x - a, z + b, y, st, h, t);
          return k.cren(m, c, x + a, z - b, x + a, z + b, y, st, h, t);
        },
        end() {
          for (const [m, p] of L) add(fuse(p), m, 0, 0, 0, g);
          return g;
        },
      };
    return k;
  }
  function group(px, py, rot, y) {
    const g = new T.Group();
    g.position.set(X(px), y ?? Math.max(1.6, hAt(px, py)), Z(py));
    g.rotation.y = rot;
    sc.add(g);
    return g;
  }
  const C4 = [0, Math.PI / 2, Math.PI, -Math.PI / 2],
    colG = cyl(1, 1, 1, 8),
    oct = cyl(1, 1, 1, 8).rotateY(Math.PI / 8),
    bar = cyl(1, 1, 1, 5);
  const W1 = '#fffdf8',
    W2 = '#ece6d8',
    W3 = '#d9d2c4';
  function turret(k, x, z, h, w, { y = 0, m = mar, c = W1, c2 = W2, top = gold, tc = '#fff', slit = 1 } = {}) {
    k.b(m, c, x, y, z, w, h, w)
      .b(m, c2, x, y, z, w * 1.22, 1.3, w * 1.22)
      .b(m, c, x, y + h - 0.7, z, w * 1.18, 0.35, w * 1.18)
      .b(m, c2, x, y + h - 0.2, z, w * 1.42, 0.3, w * 1.42);
    if (slit)
      for (const a of C4) {
        const f = k.f(a, w / 2, x, z);
        for (const q of [0.3, 0.52, 0.74]) f(glassM, win(w * 0.2, 1.5), '#fff', 0, y + h * q, 0.03);
        f(m, box, c2, 0, y + h * 0.15, 0.03, w * 0.5, 0.12, 0.08);
      }
    const r = w * 0.56,
      H = w * 0.95,
      t = y + h + 0.1;
    k.a(m, colG, c2, x, t + 0.1, z, r * 1.12, 0.3, r * 1.12);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.39;
      k.a(m, colG, c, x + Math.cos(a) * r * 0.88, t + H / 2, z + Math.sin(a) * r * 0.88, w * 0.055, H, w * 0.055);
    }
    k.a(m, cyl(1, 0.72, 1, 20), c, x, t + H + 0.12, z, w * 1.02, 0.24, w * 1.02);
    k.a(m, colG, c2, x, t + H + 0.34, z, r, 0.22, r);
    k.a(top, dom, tc, x, t + H + 0.42, z, r * 0.98, r * 1.02, r * 0.98);
    k.a(top, spire, tc, x, t + H + 0.42 + r * 1.15, z, 0.1 * w, w * 0.42, 0.1 * w);
  }
  // Omar 'Ali Saifuddien Mosque: long axis towards the qibla, dome over the west end, main minaret to the north-east
  function soas() {
    const g = group(881, 591, -0.29, 3.4),
      k = kit(g);
    // body: prayer hall under the dome, west bay, nave
    k.b(mar, W1, 0, 0, 0, 22.6, 20.5, 26).b(mar, W1, -18, 0, 0, 14, 15.6, 21.5).b(mar, W1, 28.2, 0, 0, 34.4, 17.2, 22);
    for (const [x, z, w, d, y] of [
      [0, 0, 23, 26.4, 20.2],
      [-18, 0, 14.4, 21.9, 15.3],
      [28.2, 0, 34.8, 22.4, 16.9],
    ]) {
      k.b(mar, W2, x, y, z, w, 0.3, d).b(mar, W3, x, y - 1.1, z, w - 0.1, 0.18, d - 0.1);
      k.ring(mar, W1, x, z, w - 0.3, d - 0.3, y + 0.3, 0.95, 0.95);
    }
    for (const x of [-11.8, 11.8]) for (const z of [-13.4, 13.4]) turret(k, x, z, 25, 2.9);
    for (const z of [-10.9, 10.9]) {
      turret(k, -24.8, z, 20.6, 2.5);
      turret(k, 45.2, z, 21.6, 2.7);
    }
    for (const z of [-8, 8]) turret(k, 11.4, z, 21.6, 1.6, { y: 2, slit: 0 });
    // walls: tall pointed windows, the long gallery band, plinth
    for (const s of [0, Math.PI]) {
      const q = s ? -1 : 1,
        n = k.f(s, 11, 28.2, 0),
        w = k.f(s, 10.75, -18, 0),
        c = k.f(s, 13, 0, 0);
      for (let i = 0; i < 7; i++) {
        const u = -13.6 + i * 4.5;
        n(glassM, win(1.7, 5.6), '#fff', u, 1.9, 0.05);
        n(mar, trim(1.7, 5.6, 0.28, 0.3), W2, u, 1.9);
      }
      n(glassM, box, '#fff', 0, 11.9, 0.02, 25, 1.9, 0.1);
      n(mar, arcade(30, 0.83, 0.52, 1.45, 1.95, 0.3, 0), W1, 0, 11, 0.06);
      n(mar, box, W2, 0, 13.2, 0.2, 25.8, 0.4, 0.7);
      n(mar, box, W2, 0, 10.75, 0.2, 25.8, 0.3, 0.7);
      for (let i = 0; i < 26; i++) n(mar, box, W3, -12.5 + i, 10.4, 0.16, 0.28, 0.5, 0.4);
      for (let i = 0; i < 3; i++) {
        w(glassM, win(1.7, 5.6), '#fff', -4 + i * 4, 1.9, 0.05);
        w(mar, trim(1.7, 5.6, 0.28, 0.3), W2, -4 + i * 4, 1.9);
      }
      w(glassM, box, '#fff', 0, 11.2, 0.02, 6.2, 1.7, 0.1);
      w(mar, arcade(7, 0.86, 0.52, 1.35, 1.8, 0.3, 0), W1, 0, 10.4, 0.06);
      w(mar, box, W2, 0, 12.4, 0.2, 6.8, 0.35, 0.6);
      w(mar, box, W2, 0, 10.2, 0.2, 6.8, 0.28, 0.6);
      n(mar, box, W3, 0, 0.6, 0.1, 34.4, 1.2, 0.5);
      w(mar, box, W3, 0, 0.6, 0.1, 14, 1.2, 0.5);
      // porch: three tall pointed arches between two small turrets
      const z = q * 16.4;
      k.b(mar, W2, 0, 11.1, z, 12.4, 2.2, 6.8).b(mar, W1, 0, 0, q * 13.8, 12.2, 11.4, 1.6);
      k.ring(mar, W1, 0, z, 12.2, 6.6, 13.3, 0.9, 0.85);
      const p = k.f(s, 19.1);
      p(mar, arcade(3, 3.9, 2.85, 8.6, 11.2, 0.9), W1, 0, 0, 0);
      p(mar, trim(2.85, 8.6, 0.2, 0.14), W3, 0, 0, 0.9);
      for (const u of [-3.9, 3.9]) p(mar, trim(2.85, 8.6, 0.2, 0.14), W3, u, 0, 0.9);
      for (const a of [Math.PI / 2, -Math.PI / 2]) k.f(a, 5.2, 0, z)(mar, arcade(1, 6, 2.8, 8, 11.2, 0.8), W1, 0, 0, 0);
      c(glassM, box, '#fff', 0, 3.6, 1.5, 9.6, 7.2, 0.2);
      for (const u of [-3.9, 0, 3.9]) {
        c(mar, trim(2.2, 6.6, 0.24, 0.3), W2, u, 0.1, 1.55);
        c(dull, box, '#6a4a2c', u, 2, 1.64, 1.9, 4, 0.1);
      }
      for (const u of [-1.95, 1.95]) {
        p(mar, colG, W1, u, 3, 0.3, 0.34, 6, 0.34);
        p(mar, box, W2, u, 6, 0.3, 0.95, 0.3, 0.95);
        p(mar, box, W2, u, 0.3, 0.3, 1, 0.6, 1);
      }
      for (const u of [-6.5, 6.5]) turret(k, u, q * 19.6, 15, 1.9);
      for (let i = 0; i < 4; i++) k.b(mar, W2, 0, -0.1, q * (20.4 + i * 0.45), 13, 0.48 - i * 0.12, 0.5);
    }
    {
      const e = k.f(Math.PI / 2, 45.4),
        w = k.f(-Math.PI / 2, 25);
      for (let i = -1; i < 2; i++) {
        e(glassM, win(1.7, 5.6), '#fff', i * 5, 1.9, 0.05);
        e(mar, trim(1.7, 5.6, 0.28, 0.3), W2, i * 5, 1.9);
        w(glassM, win(1.7, 5.6), '#fff', i * 5, 1.9, 0.05);
        w(mar, trim(1.7, 5.6, 0.28, 0.3), W2, i * 5, 1.9);
      }
      w(mar, box, W1, 0, 6, 1.4, 7, 12, 2.8);
      w(mar, trim(3, 7, 0.35, 0.3), W2, 0, 1.6, 2.8);
      w(glassM, win(3, 7), '#fff', 0, 1.6, 2.85);
    }
    // stepped octagon, windowed drum, dome, white spire
    k.a(mar, cyl(11, 13.2, 4.4, 8).rotateY(Math.PI / 8), W2, 0, 22.7, 0)
      .a(mar, cyl(10.7, 11.2, 0.7, 48), W1, 0, 25.1, 0)
      .a(mar, cyl(10.2, 10.7, 0.5, 48), W1, 0, 25.7, 0)
      .a(glassG, cyl(9.3, 9.3, 6, 48), '#fff', 0, 28.6, 0);
    k.a(mar, bend(arcade(40, (Math.PI * 19) / 40, 0.98, 4.3, 5.9, 0.5, 1), 9.5), W1, 0, 25.9, 0);
    for (let i = 0; i < 40; i++) {
      const a = ((i + 0.5) * Math.PI) / 20 + Math.PI;
      k.a(mar, box, W2, Math.sin(a) * 10.1, 28.3, Math.cos(a) * 10.1, 0.24, 4.6, 0.24, 0, a, 0);
      const b = a + Math.PI / 40;
      for (const u of [-0.17, 0.17])
        k.a(mar, box, W2, Math.sin(b) * 9.6 + Math.cos(b) * u, 27.8, Math.cos(b) * 9.6 - Math.sin(b) * u, 0.05, 3.6, 0.05, 0, b, 0);
    }
    for (const [r, y, h] of [
      [10.35, 31.6, 0.35],
      [10.6, 31.95, 0.3],
      [10.15, 32.3, 0.5],
    ])
      k.a(mar, cyl(r, r - 0.15, h, 56), W1, 0, y, 0);
    add(
      lathe(
        [
          [9.75, 0],
          [10.2, 1.1],
          [10.4, 2.4],
          [10.3, 3.7],
          [9.85, 5.1],
          [9, 6.5],
          [7.7, 7.8],
          [5.9, 9],
          [3.6, 9.95],
          [1.7, 10.5],
        ],
        72,
        4,
      ),
      mosaic,
      0,
      32.5,
      0,
      g,
    );
    k.a(mar, cyl(1.9, 2.15, 0.5, 20), W1, 0, 42.9, 0).a(mar, cyl(1.55, 1.6, 1, 20), W2, 0, 43.6, 0);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628;
      k.a(glassM, box, '#fff', Math.sin(a) * 1.57, 43.6, Math.cos(a) * 1.57, 0.34, 0.6, 0.1, 0, a, 0);
    }
    k.a(mar, cyl(2.05, 1.7, 0.3, 20), W1, 0, 44.2, 0).a(mar, spire, W1, 0, 44.3, 0, 1.95, 6.4, 1.95);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236;
      k.a(mar, box, W2, Math.sin(a) * 1.55, 44.75, Math.cos(a) * 1.55, 0.1, 0.9, 0.2, 0, a, 0);
    }
    k.a(gold, ball, '#fff', 0, 50.5, 0, 0.3, 0.22, 0.3).a(gold, cyl(0.02, 0.1, 1.5, 6), '#fff', 0, 51.2, 0);
    // main minaret
    {
      const x = 38.4,
        z = -13.6,
        w = 5.2;
      k.b(mar, W1, x, 0, z, w, 37, w)
        .b(mar, W2, x, 0, z, w + 1.2, 2.2, w + 1.2)
        .b(mar, W2, x, 17, z, w + 0.35, 0.4, w + 0.35);
      for (const a of C4) {
        const f = k.f(a, w / 2, x, z);
        for (const y of [6, 13, 20, 27]) (f(glassM, win(0.7, 4.2), '#fff', 0, y, 0.04), f(mar, trim(0.7, 4.2, 0.16, 0.2), W2, 0, y));
        f(mar, star8, W3, 0, 33.4, 0.02, 1.1, 1.1, 1);
        f(glassM, star8, '#fff', 0, 33.4, 0.12, 0.6, 0.6, 1);
        f(mar, arcade(5, 1.2, 0.95, 1.3, 1.8, 0.5), W1, 0, 35.7, 0.1);
        for (const u of [-2.1, -1.05, 0, 1.05, 2.1]) f(mar, box, W2, u, 36.8, 0.45, 0.35, 0.5, 0.9);
      }
      k.b(mar, W1, x, 37.1, z, 7.4, 0.5, 7.4);
      k.ring(mar, W1, x, z, 7.2, 7.2, 37.6, 0.6, 0.85, 0.2);
      k.a(glassG, oct, '#fff', x, 40, z, 1.9, 5, 1.9);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        k.a(mar, arcade(1, 1.72, 1.15, 3.6, 5, 0.35), W1, x + Math.sin(a) * 1.95, 37.6, z + Math.cos(a) * 1.95, 1, 1, 1, 0, a, 0);
      }
      k.a(mar, oct, W2, x, 42.8, z, 2.7, 0.4, 2.7)
        .a(
          gold,
          lathe(
            [
              [2.15, 0],
              [2.95, 0.7],
              [3.1, 1.5],
              [2.7, 2.4],
              [1.8, 3.2],
              [1.1, 3.5],
            ],
            8,
          ).rotateY(Math.PI / 8),
          '#fff',
          x,
          43,
          z,
        )
        .a(mar, spire, W1, x, 46.4, z, 1.35, 4.2, 1.35)
        .a(gold, ball, '#fff', x, 50.6, z, 0.2)
        .a(gold, cyl(0.02, 0.07, 1.2, 5), '#fff', x, 51.2, z);
    }
    // south-east wing: an open arcade on slim columns above the lagoon steps
    k.b(mar, W2, 37, 0, 18.6, 31, 2.7, 14)
      .b(mar, W1, 37, 7.1, 18.6, 31, 2.6, 14)
      .b(mar, W3, 37, 2.7, 17, 27, 4.4, 9)
      .b(mar, W2, 37, 9.6, 18.6, 31.5, 0.3, 14.5);
    k.ring(mar, W1, 37, 18.6, 31.1, 14.1, 9.9, 0.8, 0.8);
    {
      const s = k.f(0, 25.1, 37, 0),
        e = k.f(Math.PI / 2, 52, 0, 18.6);
      s(mar, arcade(16, 1.9, 1.45, 3.5, 4.4, 0.5, 0), W1, 0, 2.7, 0);
      e(mar, arcade(7, 1.95, 1.45, 3.5, 4.4, 0.5, 0), W1, 0, 2.7, 0);
      for (let i = 0; i <= 16; i++) for (const o of [0.1, 0.5]) s(mar, colG, W1, -15.2 + i * 1.9, 4.1, o - 0.1, 0.13, 2.8, 0.13);
      for (let i = 0; i <= 16; i++) s(mar, box, W2, -15.2 + i * 1.9, 5.55, 0.2, 0.6, 0.2, 0.75);
      for (let i = 0; i <= 7; i++) e(mar, colG, W1, -6.8 + i * 1.95, 4.1, 0.2, 0.14, 2.8, 0.14);
      for (let i = 0; i < 15; i++) s(glassM, box, '#fff', -13.4 + i * 1.92, 1.3, 0.42, 0.8, 0.8, 0.1);
      s(mar, box, W2, 0, 8.6, 0.5, 31, 0.14, 0.2);
      for (let i = 0; i < 46; i++) s(mar, box, W3, -15 + i * 0.667, 8.1, 0.48, 0.2, 0.5, 0.2);
    }
    k.end();
    // precinct: paving, marble walk, hedges, steps into the lagoon, rubble wall
    const pave = relief(mat(0xffffff, { map: paverT, roughness: 0.95 }), { s: 1.3, q: (r, g, b, l) => 1.15 - 0.45 * l }),
      q = new T.Mesh(slab(93, 89, 6), pave);
    q.position.set(10.5, 0, -6.5);
    q.receiveShadow = true;
    g.add(q);
    const p = kit(g),
      gr = mat(0x6f9a45, { roughness: 1, map: grassT }),
      hz = '#4d7a33';
    for (const [x, z, w, d] of [
      [-21, -36, 30, 26],
      [26, -36, 44, 26],
      [-24, 30, 18, 10],
    ]) {
      add(slab(w, d, 0.5, 4), gr, x, 0.12, z, g);
      p.b(mar, W3, x, -0.1, z - d / 2, w, 0.28, 0.35)
        .b(mar, W3, x, -0.1, z + d / 2, w, 0.28, 0.35)
        .b(mar, W3, x - w / 2, -0.1, z, 0.35, 0.28, d)
        .b(mar, W3, x + w / 2, -0.1, z, 0.35, 0.28, d);
    }
    const walk = add(slab(8, 29, 0.1, 8), mat(0xffffff, { map: starT, roughness: 0.35 }), 0, 0.1, -35.6, g);
    walk.castShadow = false;
    for (let i = 0; i < 8; i++) p.b(dull, i % 2 ? '#a98b78' : '#b8998a', 30.5, -0.45 * i - 0.45, 38 + i * 0.75, 52, 0.45, 1.5);
    p.b(dull, '#8d8578', -16, -4, 38.2, 40, 4.1, 0.6);
    for (let i = 0; i < 170; i++)
      p.a(
        dull,
        ball,
        ['#9c9384', '#857c6e', '#b0a696', '#7a7264'][i % 4],
        -35.5 + rnd() * 39,
        -3.2 + rnd() * 2.9,
        38.5,
        0.35 + rnd() * 0.3,
        0.22 + rnd() * 0.14,
        0.16,
      );
    for (const s of [-1, 1])
      for (let i = 0; i < 28; i++) p.a(dull, ball, i % 5 == 4 ? '#8e4a4f' : hz, s * 5.4, 0.5, -49.5 + i * 1.02, 0.72, 0.55, 0.62);
    for (let i = 0; i < 34; i++) p.a(dull, ball, i % 6 == 5 ? '#c75b3c' : hz, -35 + i * 1.15, 0.55, 36.8, 0.75, 0.6, 0.7);
    p.end();
    const pl = [];
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) pl.push([s * 8.4, -47 + i * 6, 7 + rnd() * 3]);
    for (const x of [-30, -26, -21, -15, 15, 20]) pl.push([x, 29 + rnd() * 4, 5 + rnd() * 3]);
    for (const [x, z] of [
      [-34, -20],
      [-33, -8],
      [-32, 6],
      [54, -44],
      [54, -34],
      [53, -24],
      [20, -44],
      [32, -46],
      [44, -42],
      [-28, -44],
      [-18, -30],
    ])
      pl.push([x, z, 8 + rnd() * 4]);
    const a = g.rotation.y;
    for (const [x, z, h] of pl)
      palmAt.push([g.position.x + Math.cos(a) * x + Math.sin(a) * z, 3.4, g.position.z - Math.sin(a) * x + Math.cos(a) * z, h]);
    for (const [x, z] of [
      [-7, -20],
      [7, -20],
      [-7, -32],
      [7, -32],
      [-7, -44],
      [7, -44],
      [-10, 36],
      [-24, 36],
      [6, 36],
      [20, 35],
      [36, 35],
      [50, 35],
    ])
      gardenLamps.push([g.position.x + Math.cos(a) * x + Math.sin(a) * z, 3.4, g.position.z - Math.sin(a) * x + Math.cos(a) * z]);
  }
  const star8 = (() => {
    const s = new T.Shape();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        r = i % 2 ? 0.72 : 1;
      s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
    }
    const g = new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false });
    return g;
  })();
  // a flat slab with its top at y 0 and the texture laid in real metres (one tile = t metres)
  function slab(w, d, h, t = 6) {
    const g = new T.BoxGeometry(w, h, d);
    g.translate(0, -h / 2, 0);
    const p = g.attributes.position,
      n = g.attributes.normal,
      u = g.attributes.uv;
    for (let i = 0; i < p.count; i++)
      Math.abs(n.getY(i)) > 0.5 ? u.setXY(i, p.getX(i) / t, p.getZ(i) / t) : u.setXY(i, (p.getX(i) + p.getZ(i)) / t, p.getY(i) / t);
    return g;
  }
  const palmAt = [],
    gardenLamps = [],
    shrubAt = [],
    treeAt = [],
    glowAt = [];
  // the stone barge: carved hull with two upswept ends, three pavilions
  function barge() {
    const g = group(866, 667, -0.22, 0),
      k = kit(g),
      st = [
        [-25, 6.6, 6, 0.22, 0.1],
        [-22, 4.6, 2.4, 1, 0.4],
        [-17.5, 3.1, 0.2, 2.4, 1.1],
        [-11, 2.5, -1, 3.7, 2.3],
        [-4, 2.3, -1, 4.3, 2.9],
        [4, 2.3, -1, 4.3, 2.9],
        [11, 2.6, -1, 3.8, 2.4],
        [17, 3.7, -0.4, 2.6, 1.3],
        [21.5, 6.2, 1.6, 1.4, 0.6],
        [25, 9.4, 5.8, 0.6, 0.25],
        [27, 11.4, 10.6, 0.2, 0.08],
      ];
    const c = st.map((q) => new T.Vector3(q[0], q[1], q[2])),
      w = st.map((q) => new T.Vector3(q[0], q[3], q[4])),
      A = new T.CatmullRomCurve3(c),
      B = new T.CatmullRomCurve3(w),
      N = 48,
      v = [],
      uv = [],
      tri = (a, b, d, ua, ub, ud) => {
        v.push(...a, ...b, ...d);
        uv.push(...ua, ...ub, ...ud);
      };
    const at = (i) => {
      const t = i / N,
        p = A.getPoint(t),
        q = B.getPoint(t);
      return { x: p.x, t: p.y, b: p.z, w: q.y, n: q.z };
    };
    for (let i = 0; i < N; i++) {
      const p = at(i),
        q = at(i + 1),
        u0 = p.x / 9,
        u1 = q.x / 9;
      for (const s of [1, -1]) {
        const a = [p.x, p.t, s * p.w],
          b = [p.x, p.b, s * p.n],
          d = [q.x, q.t, s * q.w],
          e = [q.x, q.b, s * q.n];
        if (s > 0) {
          tri(a, b, d, [u0, 1], [u0, 0], [u1, 1]);
          tri(b, e, d, [u0, 0], [u1, 0], [u1, 1]);
        } else {
          tri(a, d, b, [u0, 1], [u1, 1], [u0, 0]);
          tri(b, d, e, [u0, 0], [u1, 1], [u1, 0]);
        }
      }
      const y = (r) => Math.max(2.05, r.t - 0.55);
      tri([p.x, y(p), -p.w], [p.x, y(p), p.w], [q.x, y(q), -q.w], [0, 0.97], [0, 0.97], [0, 0.97]);
      tri([q.x, y(q), -q.w], [p.x, y(p), p.w], [q.x, y(q), q.w], [0, 0.97], [0, 0.97], [0, 0.97]);
    }
    const h = new flat();
    h.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    h.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    h.computeVertexNormals();
    add(
      h,
      new T.MeshStandardMaterial({
        side: T.DoubleSide,
        roughness: 0.8,
        map: tex(512, 256, (x, w, h) => {
          x.fillStyle = '#c6bd99';
          x.fillRect(0, 0, w, h);
          noise(x, w, h, 500, ['#fff', '#8a8264'], 12);
          x.fillStyle = '#e6dcb4';
          x.fillRect(0, 0, w, 14);
          x.fillStyle = '#46534a';
          x.fillRect(0, 16, w, 3);
          x.strokeStyle = '#33504b';
          x.lineWidth = 5;
          for (let i = 0; i < 16; i++) {
            const c = i * 32 + 16;
            x.beginPath();
            x.arc(c - 8, 40, 9, 0.4, 5.6);
            x.stroke();
            x.beginPath();
            x.arc(c + 8, 46, 7, 3.6, 8.8);
            x.stroke();
          }
          x.fillStyle = '#46534a';
          x.fillRect(0, 64, w, 3);
          x.fillStyle = '#7f5a4c';
          for (let i = 0; i < 32; i++) {
            x.save();
            x.translate(i * 16 + 8, 86);
            x.rotate(0.785);
            x.fillRect(-5, -5, 10, 10);
            x.restore();
          }
          x.fillStyle = '#5f6b51';
          x.globalAlpha = 0.55;
          for (let i = 0; i < 24; i++) x.fillRect((i * w) / 24 + 4, 104, 10, 90);
          x.globalAlpha = 1;
          const q = x.createLinearGradient(0, 190, 0, h);
          q.addColorStop(0, '#6b6a4800');
          q.addColorStop(1, '#5a5a3c');
          x.fillStyle = q;
          x.fillRect(0, 190, w, 66);
        }),
      }),
      0,
      0,
      0,
      g,
    );
    const cr = '#f0e2a4',
      bl = '#3c86b4',
      mint = '#bfe4d6',
      ye = '#e6cf78',
      tl = '#2f6f86';
    for (let i = 0; i < 9; i++)
      k.a(
        warm,
        ball,
        i % 2 ? '#c23a48' : '#a82a38',
        19.6 + i * 0.36,
        5.35 + i * 0.46,
        0,
        0.42,
        0.62 + 0.2 * Math.sin(i * 0.4),
        0.13,
        0,
        0,
        -0.9,
      );
    for (let i = 0; i < 6; i++)
      k.a(warm, ball, i % 2 ? '#c23a48' : '#a82a38', -19.6 - i * 0.36, 4.5 + i * 0.36, 0, 0.34, 0.5, 0.12, 0, 0, 0.9);
    for (const s of [-1, 1])
      for (let i = -9; i <= 9; i++) {
        k.a(warm, box, W1, i * 1.25, 2.75, s * 3.95 * (Math.abs(i) > 6 ? 0.93 : 1), 0.22, 0.95, 0.22);
        if (i < 9) k.a(warm, box, i % 2 ? '#b24d5c' : bl, i * 1.25 + 0.62, 2.75, s * 3.95 * (Math.abs(i) > 6 ? 0.93 : 1), 0.95, 0.5, 0.1);
      }
    for (const s of [-1, 1]) {
      const x = s * 11.6;
      for (const z of [-2.1, 2.1]) for (let i = 0; i < 4; i++) k.a(warm, colG, i % 2 ? bl : cr, x - 3 + i * 2, 3.5, z, 0.12, 3, 0.12);
      for (const r of [0, Math.PI]) k.f(r, 2.1, x, 0)(warm, arcade(5, 1.3, 1, 1.5, 2.1, 0.14, 1), cr, 0, 3.2, -0.07);
      for (const r of [Math.PI / 2, -Math.PI / 2]) k.f(r, 3.25, x, 0)(warm, arcade(3, 1.4, 1.05, 1.5, 2.1, 0.14, 1), cr, 0, 3.2, -0.07);
      k.b(warm, ye, x, 5.2, 0, 8.2, 0.22, 6);
      k.a(warm, prism(1), mint, x, 5.42, 0, 8, 1.6, 5.8).a(warm, prism(0), mint, x, 5.9, 0, 7, 3.9, 3.5);
      for (const e of [-1, 1]) {
        k.a(
          warm,
          once('tri', () => {
            const s = new T.Shape();
            s.moveTo(-0.5, 0);
            s.lineTo(0.5, 0);
            s.lineTo(0, 1);
            const g = new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
            return g;
          }),
          tl,
          x + e * 3.53 - (e < 0 ? 0.06 : 0),
          6,
          0,
          3.1,
          3.6,
          1,
          0,
          Math.PI / 2,
          0,
        );
        for (const z of [-1, 1]) k.a(warm, box, ye, x + e * 3.62, 7.9, z * 0.9, 0.2, 4.5, 0.3, -z * 0.42, 0, 0);
      }
    }
    // central mahligai
    k.b(warm, '#d8d3b0', 0, 2.05, 0, 7.4, 2.5, 7.4).b(warm, '#8f9a80', 0, 4.5, 0, 7.9, 0.25, 7.9);
    for (const a of C4) {
      const f = k.f(a, 3.7);
      for (const u of [-2.4, 0, 2.4]) {
        f(warm, box, u ? ye : bl, u, 3.2, 0.04, 1.7, 1.7, 0.1);
        for (let i = -1; i < 2; i++) if (u) f(warm, box, '#c9b25c', u + i * 0.5, 3.2, 0.1, 0.1, 1.6, 0.06);
      }
      for (const u of [-3.1, -1.2, 1.2, 3.1]) {
        f(warm, colG, '#a08a66', u, 6.4, -0.5, 0.17, 3.6, 0.17);
        f(warm, colG, cr, u, 7.4, -0.5, 0.26, 0.3, 0.26);
      }
      f(warm, arcade(3, 2.2, 1.75, 1.5, 2.5, 0.16, 1), bl, 0, 7.5, -0.6);
      f(warm, box, cr, 0, 8.7, -0.42, 6.6, 0.16, 0.1);
      for (let i = 0; i < 6; i++) f(warm, ball, cr, -2.75 + i * 1.1, 9.25, -0.42, 0.3, 0.22, 0.08);
      f(warm, box, '#33413c', 0, 5.1, -0.4, 6, 0.9, 0.05);
    }
    const sq = (a, b, h) => once('q' + [a, b, h], () => cyl(a * 1.414, b * 1.414, h, 4).rotateY(Math.PI / 4));
    k.b(warm, '#8a5a50', 0, 10, 0, 7.9, 0.6, 7.9)
      .a(warm, sq(2.5, 4.3, 1.9), '#8d9b86', 0, 11.5, 0)
      .b(warm, '#8a5a50', 0, 12.4, 0, 4.7, 0.8, 4.7)
      .a(warm, sq(0.7, 2.6, 1.9), '#8d9b86', 0, 14.1, 0);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2,
        s = Math.sin(a),
        c = Math.cos(a);
      for (const [r, y, z] of [
        [5.7, 10.6, 1],
        [3.5, 13, 0.72],
      ]) {
        k.a(
          warm,
          once('horn', () => new T.TorusGeometry(1, 0.17, 5, 10, 3.6).rotateZ(-2.2)),
          ye,
          s * r,
          y,
          c * r,
          z,
          z,
          z * 1.4,
          0,
          a - Math.PI / 2,
          0,
        );
        k.a(warm, ball, ye, s * (r + 0.9 * z), y + 0.9 * z, c * (r + 0.9 * z), 0.24 * z);
        k.a(gold, colG, '#fff', s * (r - 1.1) * 0.98, y + 0.5, c * (r - 1.1) * 0.98, 0.12, 0.9, 0.12);
      }
    }
    k.a(gold, cyl(0.1, 0.22, 2.4, 8), '#fff', 0, 16.1, 0).a(gold, ball, '#fff', 0, 16.2, 0, 0.4, 0.3, 0.4);
    for (const s of [-1, 1]) k.a(gold, ball, '#fff', s * 0.95, 17.1, 0, 1, 0.2, 0.34, 0, 0, s * 0.35);
    k.a(gold, cyl(0.8, 0.5, 0.22, 12), '#fff', 0, 17.6, 0)
      .a(warm, box, '#f2d34a', 0.35, 18.4, 0, 0.7, 0.4, 0.04)
      .a(gold, cyl(0.04, 0.04, 1.4, 5), '#fff', 0, 18.2, 0);
    k.end();
    // carved stone walkway to the mosque, and the long causeway to the park
    const l = line(
      [
        [874.5, 613],
        [870, 622],
        [865, 634],
        [867, 648],
        [866, 661],
      ],
      2.5,
    );
    walkway(l, 3.2, 2.7);
    walkway(
      line(
        [
          [845, 604],
          [831, 601.2],
          [806, 604.5],
          [783.5, 613.3],
          [764, 626.5],
        ],
        2.5,
      ),
      3.6,
      2.9,
    );
    {
      const b = group(901.5, 684, 0, 0);
      add(
        lathe(
          [
            [7, -0.6],
            [8.6, 0.2],
            [9.4, 1.2],
            [9.1, 1.35],
            [8.2, 0.6],
            [0.1, 0.5],
          ],
          40,
        ),
        mat(0x9b958a),
        0,
        0,
        0,
        b,
      );
    }
  }
  // ---------- surfaces and lines shared by the parks and promenades
  const cloud = (g, w, h, n, c, r) => {
    for (let i = 0; i < n; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        q = r * (0.4 + rnd() * 0.7),
        k = c[(rnd() * c.length) | 0];
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          if (x + dx + q < 0 || x + dx - q > w || y + dy + q < 0 || y + dy - q > h) continue;
          const l = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q);
          l.addColorStop(0, k + '38');
          l.addColorStop(1, k + '00');
          g.fillStyle = l;
          g.fillRect(x + dx - q, y + dy - q, 2 * q, 2 * q);
        }
    }
  };
  const paverT = tex(512, 512, (g, w, h) => {
    const n = 16,
      s = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const r = rnd(),
          v = r < 0.1 ? 176 + rnd() * 10 : r < 0.24 ? 188 + rnd() * 8 : (203 + rnd() * 12) | 0;
        g.fillStyle = `rgb(${v | 0},${(v - 2) | 0},${(v - 7) | 0})`;
        g.fillRect(x * s, y * s, s, s);
        g.fillStyle = '#8a877f44';
        g.fillRect(x * s, y * s, s, 1.4);
        g.fillRect(x * s, y * s, 1.4, s);
      }
    noise(g, w, h, 260, ['#fff', '#5c584f'], 26);
  });
  const starT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#e9e6e0';
    g.fillRect(0, 0, w, h);
    const S = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          q = i % 2 ? r * 0.55 : r;
        g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y + Math.cos(a) * q);
      }
      g.fill();
    };
    S(128, 128, 122, '#6d7072');
    S(128, 128, 70, '#f3f1ec');
    S(128, 128, 34, '#a59a90');
    for (const x of [0, 256]) for (const y of [0, 256]) S(x, y, 58, '#8f9294');
  });
  const grassT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9cdbd';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const v = (150 + rnd() * 105) | 0;
      g.fillStyle = `rgba(${v},${v},${(v * 0.82) | 0},.55)`;
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 2 + rnd() * 4);
    }
    noise(g, w, h, 60, ['#8d9a6a', '#e6e2b8'], 60);
  });
  const tarT = tex(512, 1024, (g, w, h) => {
    g.fillStyle = '#6b6966';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = (70 + rnd() * 80) | 0;
      g.fillStyle = `rgba(${v},${v - 2},${v - 5},.5)`;
      g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
    }
    cloud(g, w, h, 60, ['#4a4845', '#8d8a84'], 120);
    const q = g.createLinearGradient(270, 0, 330, 0);
    q.addColorStop(0, '#3a383600');
    q.addColorStop(0.5, '#3a3836aa');
    q.addColorStop(1, '#3a383600');
    g.fillStyle = q;
    for (let y = 0; y < h; y += 32) g.fillRect(270 + Math.sin((y / h) * Math.PI * 2) * 8, y, 60, 32);
    g.fillStyle = '#b9b6ae';
    for (let i = 0; i < 2; i++)
      (g.fillRect(405, 120 + i * 512, 26, 26), (g.strokeStyle = '#4b4946'), g.strokeRect(405, 120 + i * 512, 26, 26));
  });
  const redT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#9c5238';
    g.fillRect(0, 0, w, h);
    noise(g, w, h, 900, ['#c77a58', '#6e3524', '#b5674a'], 14);
  });
  const roadT = tex(256, 512, (g, w, h) => {
    g.fillStyle = '#77787a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = (90 + rnd() * 70) | 0;
      g.fillStyle = `rgba(${v},${v},${v + 2},.5)`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    cloud(g, w, h, 24, ['#5c5c5e', '#8f8f90'], 80);
    g.fillStyle = '#f1efe6';
    g.fillRect(10, 0, 4, h);
    g.fillRect(w - 14, 0, 4, h);
    for (const x of [85, 168]) g.fillRect(x, 0, 4, h * 0.36);
  });
  const lattT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#4b3524';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8d0bd';
    for (const [x, y] of [
      [64, 64],
      [192, 64],
      [64, 192],
      [192, 192],
      [128, 128],
      [0, 0],
      [256, 0],
      [0, 256],
      [256, 256],
      [128, 0],
      [0, 128],
      [256, 128],
      [128, 256],
    ]) {
      g.lineWidth = 3;
      for (const r of [30, 54]) {
        g.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = (i * Math.PI) / 10,
            q = i % 2 ? r * 0.66 : r;
          g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y + Math.cos(a) * q);
        }
        g.stroke();
      }
      g.beginPath();
      g.arc(x, y, 9, 0, 7);
      g.stroke();
    }
  });
  const muralT = tex(512, 128, (g, w, h) => {
    g.fillStyle = '#c2342f';
    g.fillRect(0, 0, w, h);
    const D = (c, p) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q));
      g.fill();
    };
    for (let i = 0; i < 4; i++) {
      const x = i * 128;
      D('#1f8a57', [
        [x, 128],
        [x + 40, 50],
        [x + 84, 128],
      ]);
      D('#f3efe4', [
        [x + 30, 0],
        [x + 64, 56],
        [x + 98, 0],
      ]);
      D('#23352c', [
        [x + 50, 0],
        [x + 64, 24],
        [x + 78, 0],
      ]);
      D('#f3efe4', [
        [x + 96, 128],
        [x + 128, 70],
        [x + 128, 128],
      ]);
      g.strokeStyle = '#23352c';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, 110);
      g.lineTo(x + 52, 10);
      g.lineTo(x + 128, 112);
      g.stroke();
      g.fillStyle = '#e0b23a';
      g.beginPath();
      g.arc(x + 64, 88, 10, 0, 7);
      g.fill();
    }
  });
  const wallT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#d9d4c8';
    g.fillRect(0, 0, w, h);
    noise(g, w, h, 420, ['#fff', '#8f887a'], 40);
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = '#8c867966';
      g.fillRect(x, 0, 2, h);
    }
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w,
        l = 40 + rnd() * 150,
        q = g.createLinearGradient(0, 0, 0, l);
      q.addColorStop(0, '#5d574a55');
      q.addColorStop(1, '#5d574a00');
      g.fillStyle = q;
      g.fillRect(x, 66, 3 + rnd() * 9, l);
    }
    const q = g.createLinearGradient(0, 170, 0, 262);
    q.addColorStop(0, '#4d523800');
    q.addColorStop(0.75, '#4d5238cc');
    q.addColorStop(1, '#3a3d2c');
    g.fillStyle = q;
    g.fillRect(0, 170, w, 92);
    g.fillStyle = '#3a3d2c';
    g.fillRect(0, 262, w, h);
  });
  const wallM = (c) => relief(mat(c, { map: wallT, roughness: 0.95 }), { s: 0.7 });
  const pavM = relief(mat(0xffffff, { map: paverT, roughness: 0.95 }), { s: 1.3, q: (r, g, b, l) => 1.15 - 0.45 * l }),
    tarM = relief(mat(0xffffff, { map: tarT, roughness: 1 }), { s: 0.8, q: (r, g, b, l) => 1 - 0.3 * l }),
    redM = relief(mat(0xffffff, { map: redT, roughness: 1 }), { s: 0.8 }),
    roadM = relief(mat(0xffffff, { map: roadT, roughness: 1 }), { s: 0.6, q: (r, g, b, l) => 1 - 0.25 * l }),
    conc = mat(0xcdc6b8, { roughness: 0.95 });
  // smooth line through map points, as evenly spaced samples with their direction
  function line(pts, step = 3) {
    const c = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(X(p[0]), p[2] || 0, Z(p[1]))),
      false,
      'centripetal',
    );
    c.arcLengthDivisions = pts.length * 30;
    const L = c.getLength(),
      n = Math.max(2, Math.round(L / step)),
      o = [];
    for (let i = 0; i <= n; i++) {
      const p = c.getPointAt(i / n),
        t = c.getTangentAt(i / n),
        d = Math.hypot(t.x, t.z) || 1;
      o.push({ x: p.x, y: p.y, z: p.z, ux: t.x / d, uz: t.z / d, s: (L * i) / n });
    }
    o.L = L;
    o.st = L / n;
    return o;
  }
  const off = (p, o) => [p.x - p.uz * o, p.z + p.ux * o],
    yaw = (p) => -Math.atan2(p.uz, p.ux),
    onLine = (l, s) => {
      s = Math.min(l.L - 0.01, Math.max(0, s));
      const i = Math.min(l.length - 2, (s / l.st) | 0),
        t = s / l.st - i,
        a = l[i],
        b = l[i + 1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
        ux: a.ux + (b.ux - a.ux) * t,
        uz: a.uz + (b.uz - a.uz) * t,
      };
    };
  // paved strip between two offsets from a line; y: height or function; th: depth of its side walls; tu,tv: metres per texture tile
  function ribbon(l, a, b, y, m, { th = 0.4, tu = 6, tv = 6, ends = 0, wall, vis } = {}) {
    const v = [],
      uv = [],
      sv = [],
      su = [],
      Y = typeof y == 'function' ? y : () => y,
      q = (T0, U0, ...p) => {
        for (const i of [0, 1, 2, 2, 1, 3]) {
          T0.push(...p[i]);
        }
      };
    for (let i = 0; i < l.length - 1; i++) {
      if (vis && !vis(l[i], i)) continue;
      const p = l[i],
        n = l[i + 1],
        A = off(p, a),
        B = off(p, b),
        C = off(n, a),
        E = off(n, b),
        y0 = Y(p, i),
        y1 = Y(n, i + 1);
      q(v, 0, [A[0], y0, A[1]], [B[0], y0, B[1]], [C[0], y1, C[1]], [E[0], y1, E[1]]);
      const u0 = 0,
        u1 = (b - a) / tu,
        s0 = p.s / tv,
        s1 = n.s / tv;
      uv.push(u0, s0, u1, s0, u0, s1, u0, s1, u1, s0, u1, s1);
      const d0 = y0 - th,
        d1 = y1 - th,
        V = (y) => (y + 4) / 8;
      su.push(
        (s0 * tv) / 8,
        V(y0),
        (s0 * tv) / 8,
        V(d0),
        (s1 * tv) / 8,
        V(y1),
        (s1 * tv) / 8,
        V(y1),
        (s0 * tv) / 8,
        V(d0),
        (s1 * tv) / 8,
        V(d1),
        (s1 * tv) / 8,
        V(y1),
        (s1 * tv) / 8,
        V(d1),
        (s0 * tv) / 8,
        V(y0),
        (s0 * tv) / 8,
        V(y0),
        (s1 * tv) / 8,
        V(d1),
        (s0 * tv) / 8,
        V(d0),
      );
      q(sv, 0, [B[0], y0, B[1]], [B[0], d0, B[1]], [E[0], y1, E[1]], [E[0], d1, E[1]]);
      q(sv, 0, [C[0], y1, C[1]], [C[0], d1, C[1]], [A[0], y0, A[1]], [A[0], d0, A[1]]);
    }
    const G = (v, uv) => {
        const g = new flat();
        g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
        if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.computeVertexNormals();
        return g;
      },
      t = add(G(v, uv), m, 0, 0, 0);
    t.castShadow = false;
    if (th) add(G(sv, su), wall || conc, 0, 0, 0);
    return t;
  }
  const barAt = [],
    spread = (g, m, l, o = {}) => {
      if (!l.length) return;
      const r = inst(
        g,
        m,
        l.length,
        (k, O) => {
          const q = l[k];
          O.rotation.order = 'YXZ';
          O.position.set(q[0], q[1], q[2]);
          O.rotation.set(0, q[3] || 0, q[6] || 0);
          const s = q[4] ?? 1;
          Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s);
          return q[5];
        },
        { cast: false, near: o.cast ? 950 : 560, ...o },
      );
      O.rotation.order = 'XYZ';
      return r;
    };
  const barTo = (a, b, h, w, c) => {
    const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    barAt.push([
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      -Math.atan2(b[2] - a[2], b[0] - a[0]),
      [Math.hypot(d, b[1] - a[1]) + 0.04, h, w],
      c,
      Math.atan2(b[1] - a[1], d),
    ]);
  };
  function rails(l, o, y, H = 1.1, c = '#dfe3e3', n = 3, skip) {
    const Y = typeof y == 'function' ? y : () => y;
    for (let i = 0; i < l.length; i++) {
      if (skip && skip(l[i], i)) continue;
      const p = l[i],
        A = off(p, o),
        a = Y(p, i);
      barAt.push([A[0], a + H / 2, A[1], yaw(p), [0.07, H, 0.07], c]);
      if (i < l.length - 1 && !(skip && skip(l[i + 1], i + 1))) {
        const q = l[i + 1],
          B = off(q, o),
          b = Y(q, i + 1);
        for (let k = 1; k <= n; k++)
          barTo([A[0], a + (H * k) / n, A[1]], [B[0], b + (H * k) / n, B[1]], k == n ? 0.09 : 0.045, k == n ? 0.09 : 0.045, c);
      }
    }
  }
  // white stone walkway with balusters, on piers in the lagoon
  function walkway(l, w, y) {
    ribbon(l, -w / 2, w / 2, y, pavM, { th: 0.45, tu: 3, tv: 3 });
    const g = new T.Group();
    sc.add(g);
    const k = kit(g);
    for (let i = 0; i < l.length; i++)
      for (const s of [-1, 1]) {
        const p = l[i],
          A = off(p, (s * w) / 2),
          a = yaw(p);
        k.a(dull, box, W1, A[0], y + 0.55, A[1], 0.3, 1.25, 0.3, 0, a, 0).a(dull, ball, W1, A[0], y + 1.25, A[1], 0.2, 0.16, 0.2);
        if (i % 2 == 0) k.a(dull, cyl(0.32, 0.4, 5, 8), '#b7b09f', A[0], y - 2.6, A[1]);
        if (i < l.length - 1) {
          const q = l[i + 1],
            B = off(q, (s * w) / 2),
            m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
            L = Math.hypot(B[0] - A[0], B[1] - A[1]),
            b = -Math.atan2(B[1] - A[1], B[0] - A[0]);
          k.a(dull, box, W1, m[0], y + 1, m[1], L, 0.14, 0.22, 0, b, 0)
            .a(dull, box, W1, m[0], y + 0.18, m[1], L, 0.16, 0.22, 0, b, 0)
            .a(dull, box, '#4f8f86', m[0], y + 0.58, m[1], L - 0.5, 0.5, 0.06, 0, b, 0);
        }
        if (s > 0 && i % 5 == 2) gardenLamps.push([A[0], y, A[1]]);
      }
    k.end();
  }

  // ---------- Eco Corridor park: Taman Mahkota Jubli Emas
  const q18 = (x, y) => [806 + (x - 640) / 2, 649.5 + (y - 452.5) / 2]; // read off OpenStreetMap at zoom 18
  const BLVD = [
    [640, 205],
    [590, 245],
    [553, 300],
    [540, 365],
    [546, 430],
    [570, 490],
    [607, 536],
    [680, 585],
    [740, 618],
    [800, 652],
  ].map((p) => q18(...p));
  const RIVERWALK = [
    [420, 62],
    [436, 120],
    [449, 180],
    [451, 240],
    [446, 320],
    [436, 365],
    [404, 420],
    [392, 470],
    [398, 515],
    [424, 556],
    [462, 586],
    [494, 618],
    [520, 664],
    [548, 724],
    [592, 788],
  ]
    .map((p) => q18(...p))
    .concat([
      [812, 852],
      [847, 888.6],
      [882, 905.6],
      [927, 920.6],
      [994.7, 930],
      [1029.7, 908],
    ]);
  const RING = [729.5, 662.8]; // centre of the garden
  const inPark = (x, y) => {
    const q = (u, v, a, b) => ((x - u) / a) ** 2 + ((y - v) / b) ** 2 < 1;
    return q(...RING, 47, 58) || distTo(BLVD, x, y) < 11 || distTo(RIVERWALK, x, y) < 7;
  };
  const pathBox = new WeakMap();
  const distTo = (l, x, y) => {
    let b = pathBox.get(l);
    if (!b)
      pathBox.set(
        l,
        (b = [
          Math.min(...l.map((p) => p[0])) - 60,
          Math.min(...l.map((p) => p[1])) - 60,
          Math.max(...l.map((p) => p[0])) + 60,
          Math.max(...l.map((p) => p[1])) + 60,
        ]),
      );
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return 1e3;
    let m = 1e9;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = l[i - 1],
        dx = l[i][0] - a,
        dy = l[i][1] - b,
        k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
      m = Math.min(m, Math.hypot(a + dx * k - x, b + dy * k - y));
    }
    return m;
  };
  const park = {};
  function ecoPark() {
    const bl = line(BLVD, 4),
      rw = line(RIVERWALK, 4);
    park.bl = bl;
    park.rw = rw;
    ribbon(bl, -8.5, 8.5, 2.95, pavM, { th: 6, wall: wallM(0xfffaf0) });
    ribbon(bl, -9, -8.4, 3.35, conc, { th: 0.6, vis: (p, i) => i > 2 });
    rails(bl, -8.7, 3.35, 0.75, '#e8ecec', 2, (p, i) => i < 2 || i > bl.length - 9);
    ribbon(rw, -2.4, 2.4, 2.72, tarM, { th: 0.4, tu: 10, tv: 20 });
    ribbon(rw, 2.4, 3.4, 2.8, conc, { th: 6, wall: wallM(0xe2dccd) });
    rails(rw, 3.1, 2.8, 1.1, '#cfd6d6', 3);
    ribbon(rw, -3, -2.4, 2.76, redM, { th: 0.3, tu: 3, tv: 3 });
    // garden inside the ring, drawn at 10 cm a pixel
    const gw = 1000,
      gh = 1280,
      ge = new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
    {
      const p = ge.attributes.position,
        u = ge.attributes.uv;
      for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.5 + 0.5, 0.5 - p.getZ(i) * 0.5);
    }
    const px = (x, z) => [(x + 50) * 10, (z + 64) * 10],
      beds = [],
      gr = '#86ab58';
    const gt = tex(gw, gh, (g, w, h) => {
      g.scale(1, 1);
      g.fillStyle = g.createPattern(paverT.image, 'repeat');
      g.save();
      g.scale(0.18, 0.18);
      g.fillRect(0, 0, w / 0.18, h / 0.18);
      g.restore();
      const blob = (pts, c, o) => {
          g.beginPath();
          const n = pts.length,
            m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
            P = pts.map((q) => px(...q));
          g.moveTo(...m(P[n - 1], P[0]));
          for (let i = 0; i < n; i++) g.quadraticCurveTo(...P[i], ...m(P[i], P[(i + 1) % n]));
          g.closePath();
          g.fillStyle = c;
          g.fill();
          if (o) {
            g.strokeStyle = '#f2efe6';
            g.lineWidth = o;
            g.stroke();
          }
        },
        tx = (n, c, s) => {
          g.save();
          g.clip();
          noise(g, w, h, n, c, s);
          g.restore();
        };
      const lawn = (p) => {
          blob(p, gr, 3);
          tx(5200, ['#5f8a3c', '#b3cc7c', '#4f7a35'], 14);
        },
        bed = (p, red) => {
          blob(p, '#5a3f30', 5);
          tx(900, ['#7a5844', '#3f2a20'], 10);
          beds.push([p, red]);
        };
      lawn([
        [-34, -34],
        [-12, -50],
        [12, -48],
        [10, -30],
        [-8, -22],
        [-26, -16],
      ]);
      lawn([
        [-36, -10],
        [-14, -16],
        [4, -10],
        [2, 6],
        [-18, 12],
        [-36, 8],
      ]);
      lawn([
        [8, -24],
        [22, -26],
        [26, -8],
        [34, 10],
        [18, 14],
        [8, 2],
      ]);
      lawn([
        [-28, 20],
        [-4, 16],
        [18, 22],
        [20, 38],
        [-2, 50],
        [-20, 42],
      ]);
      bed(
        [
          [-36, -12],
          [-20, -20],
          [-4, -16],
          [8, -26],
          [12, -22],
          [0, -11],
          [-18, -14],
          [-34, -7],
        ],
        1,
      );
      bed(
        [
          [-34, 12],
          [-16, 16],
          [4, 10],
          [20, 18],
          [32, 14],
          [34, 19],
          [18, 24],
          [2, 16],
          [-16, 21],
          [-32, 18],
        ],
        0,
      );
      bed(
        [
          [-12, -58],
          [8, -57],
          [14, -50],
          [-10, -53],
        ],
        1,
      );
      bed(
        [
          [-18, 46],
          [0, 55],
          [16, 46],
          [19, 50],
          [0, 61],
          [-20, 52],
        ],
        0,
      );
      for (const [x, z, r] of [
        [4, 4, 7.5],
        [-12, 32, 5],
      ]) {
        const [a, b] = px(x, z);
        g.fillStyle = '#cfa58e';
        g.beginPath();
        g.arc(a, b, r * 10, 0, 7);
        g.fill();
        tx(240, ['#e5c3b0', '#a87f6b'], 16);
        g.strokeStyle = '#8f6a58';
        g.lineWidth = 6;
        g.stroke();
      }
      // playground: soft red floor with a green border
      blob(
        [
          [-40, -34],
          [-24, -46],
          [-10, -40],
          [-16, -28],
          [-32, -22],
        ],
        '#23a06a',
      );
      blob(
        [
          [-36, -33],
          [-24, -42],
          [-14, -38],
          [-19, -30],
          [-31, -26],
        ],
        '#7d3b33',
      );
      tx(900, ['#a35347', '#5d2a24'], 7);
      g.fillStyle = '#f5f2ea';
      for (let i = 0; i < 14; i++) {
        const [a, b] = px(-8 + i * 1.5, -4 + Math.sin(i * 0.5) * 3);
        g.save();
        g.translate(a, b);
        g.rotate(0.4 - i * 0.07);
        g.fillRect(-5, -13, 9, 26);
        g.restore();
      }
    });
    const gd = add(ge, mat(0xffffff, { map: gt, roughness: 0.95 }), X(RING[0]), 2.9, Z(RING[1]));
    gd.scale.set(50, 1, 64);
    gd.castShadow = false;
    const gx = X(RING[0]),
      gz = Z(RING[1]),
      G = (x, z) => [gx + x, gz + z],
      east = (x, z) => x > 19 + Math.max(0, (z + 20) * 0.4) || (x / 41) ** 2 + (z / 54) ** 2 > 1;
    // shrubs on the beds, bushes round the planters
    const inside = (p, x, z) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [a, b] = p[i],
          [d, e] = p[j];
        if (b > z != e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c;
      }
      return c;
    };
    for (const [p, r] of beds)
      for (let x = -38; x < 38; x += 1.35)
        for (let z = -60; z < 62; z += 1.35)
          if (inside(p, x, z) && !east(x, z) && rnd() < 0.86)
            shrubAt.push([
              gx + x + rnd() * 0.3,
              3.12,
              gz + z + rnd() * 0.3,
              rnd() * 6,
              [0.5 + rnd() * 0.14, 0.42, 0.5],
              r && rnd() < 0.5 ? '#7c3f45' : ['#5d8a3a', '#74a046', '#4c7734'][(rnd() * 3) | 0],
            ]);
    const g = new T.Group();
    g.position.set(gx, 2.9, gz);
    sc.add(g);
    const k = kit(g),
      co = '#f3efe4',
      oc = '#c08a3e';
    for (const [x, z, r] of [
      [-22, -6, 2.6],
      [-2, -34, 2.4],
      [14, -12, 2.6],
      [10, 32, 2.6],
      [-18, 34, 2.4],
      [24, 6, 2.4],
      [-30, 2, 2.2],
    ]) {
      k.a(dull, cyl(r, r * 0.94, 0.75, 20), co, x, 0.37, z);
      k.a(dull, cyl(r * 0.86, r * 0.86, 0.8, 20), '#4a382b', x, 0.4, z);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        shrubAt.push([gx + x + Math.cos(a) * r * 0.6, 3.75, gz + z + Math.sin(a) * r * 0.6, a, 0.62, '#4f7c36']);
      }
      treeAt.push([gx + x, 3.6, gz + z, 5.2, '#b9c4ab']);
    }
    for (const [x, z] of [
      [-26, -14],
      [-14, -18],
      [2, -15],
      [-30, 14],
      [-8, 17],
      [14, 17],
      [26, 17],
      [-4, -55],
      [8, 52],
      [-12, -30],
      [18, -4],
      [6, 40],
      [-24, 28],
    ]) {
      k.b(dull, co, x, 0, z, 0.95, 1, 0.95).a(dull, ball, '#cbb489', x, 1.45, z, 0.52);
      for (let i = 0; i < 9; i++)
        k.a(
          dull,
          ball,
          '#6f5a3d',
          x + Math.sin(i * 2.4) * 0.46 * Math.cos(i - 4),
          1.45 + (i - 4) * 0.1,
          z + Math.cos(i * 2.4) * 0.46,
          0.09,
        );
    }
    for (const [x, z, r, a, l] of [
      [4, 4, 8.6, 0.3, 1.5],
      [4, 4, 8.6, 3.2, 1.5],
      [-12, 32, 6.2, 1.2, 2],
      [16, 26, 6, 0.2, 1.6],
    ]) {
      const t = (n) => new T.TorusGeometry(r, 0.5, 4, 18, l).rotateZ(a).rotateX(Math.PI / 2);
      k.a(dull, t(), co, x, 0.3, z, 1, 0.85, 1).a(dull, t(), oc, x, 0.62, z, 1.005, 0.16, 1.005);
    }
    for (let i = 0; i < 20; i++) {
      const a = i * 2.39,
        r = Math.sqrt((i + 0.5) / 20),
        x = Math.cos(a) * r * 38,
        z = Math.sin(a) * r * 50;
      if (!east(x, z)) gardenLamps.push([...G(x, z).slice(0, 1), 2.9, gz + z]);
    }
    for (let i = 0; i < 34; i++) {
      const a = i * 2.39 + 1,
        r = 0.25 + 0.72 * Math.sqrt((i + 0.5) / 34),
        x = Math.cos(a) * r * 40,
        z = Math.sin(a) * r * 53;
      if (!east(x, z) && Math.hypot(x + 26, z + 34) > 11 && Math.hypot(x - 4, z - 4) > 9)
        treeAt.push([
          gx + x,
          2.9,
          gz + z,
          2.2 + rnd() * 1.4,
          ['#7d9c4c', '#94ab58', '#8e4f45', '#86a34e', '#a9b867', '#6f8f45', '#7a4640'][i % 7],
        ]);
    }
    // play horses and see-saws
    const horse = (x, z, a, c) => {
      const C = Math.cos(a),
        S = Math.sin(a),
        p = (m, ge, co, u, y, v, ...s) => k.a(m, ge, co, x + C * u + S * v, y, z - S * u + C * v, ...s);
      p(dull, cyl(0.16, 0.2, 0.5, 8), '#2a2d2e', 0, 0.25, 0);
      p(dull, ball, '#f4efe2', 0, 0.85, 0, 0.52, 0.3, 0.2, 0, a, 0);
      p(dull, ball, '#f4efe2', 0.5, 1.25, 0, 0.16, 0.36, 0.13, 0, a, -0.4);
      p(dull, ball, '#f4efe2', 0.68, 1.48, 0, 0.24, 0.13, 0.11, 0, a, -0.4);
      p(dull, ball, c, 0, 1.02, 0, 0.3, 0.14, 0.23, 0, a, 0);
    };
    horse(-30, -33, 0.4, '#2c72b0');
    horse(-26, -38, 1.8, '#2c72b0');
    horse(-20, -36, 3, '#e0b13a');
    horse(-24, -31, 5, '#c7393b');
    for (const [x, z, a] of [
      [-22, -40, 0.3],
      [-28, -29, 1],
    ]) {
      k.a(dull, box, '#e0b13a', x, 0.75, z, 3.4, 0.12, 0.24, 0, a, 0.12).a(dull, cyl(0.12, 0.16, 0.7, 8), '#27306a', x, 0.35, z);
      for (const s of [-1, 1])
        k.a(dull, ball, '#d9432f', x + Math.cos(a) * s * 1.5, 0.9 + s * 0.18, z - Math.sin(a) * s * 1.5, 0.26, 0.12, 0.2);
    }
    k.end();
    // the raised ring walk and footbridge
    const Y0 = 3,
      YB = 6.3,
      ramp = (p, top) =>
        line(
          p.map((q, i) => [...q18(q[0], q[1]), top ? top(i) : q[2]]),
          3.2,
        );
    const N = ramp([
        [528, 374, Y0],
        [490, 377, 3.4],
        [455, 393, 4.1],
        [425, 425, 4.9],
        [410, 465, 5.6],
        [408, 500, 6.1],
        [420, 531, YB],
      ]),
      S = ramp([
        [604, 536, Y0],
        [572, 566, 3.3],
        [530, 578, 3.9],
        [490, 575, 4.7],
        [455, 560, 5.5],
        [432, 541, 6.1],
        [420, 531, YB],
      ]);
    const bN = ramp([
        [420, 531, YB],
        [385, 549, 6.5],
        [326, 571, 6.9],
        [270, 607, 6.6],
        [232, 638, 6.1],
      ]),
      bS = ramp([
        [420, 531, YB],
        [398, 577, 6.5],
        [345, 612, 6.9],
        [300, 618, 6.7],
        [240, 641, 6.1],
      ]);
    park.deck = [bN, bS];
    const wh = mat(0xf2f1ec),
      Y = (p) => p.y,
      ww = mat(0xdfe0dc);
    for (const l of [N, S]) {
      ribbon(l, -3.4, 3.4, Y, pavM, { th: 5, wall: ww });
      rails(l, -3.3, Y, 1.1, '#eef1f1', 4);
      rails(l, 3.3, Y, 1.1, '#eef1f1', 4);
    }
    for (const l of [bN, bS]) {
      ribbon(l, -3.2, 3.2, Y, pavM, { th: 0.9, wall: wh });
      rails(l, -3.1, Y, 1.15, '#eef1f1', 4);
      rails(l, 3.1, Y, 1.15, '#eef1f1', 4);
    }
    // painted wall panels and framed grilles on the garden side of the ring walk
    {
      const mm = mat(0xffffff, { map: muralT }),
        lm = mat(0xffffff, { map: lattT, color: 0x9a9f9c });
      for (const [l, s] of [
        [N, -1],
        [S, 1],
      ])
        for (let i = 4; i < l.length - 3; i++) {
          const p = l[i],
            h = p.y - 3.2;
          if (h < 0.7) continue;
          const A = off(p, s * 3.45),
            m = new T.Mesh(new T.PlaneGeometry(3.1, Math.min(2.4, h)), i % 6 < 4 ? mm : lm),
            a = yaw(p);
          m.position.set(A[0], 3.05 + Math.min(2.4, h) / 2, A[1]);
          m.rotation.y = a + (s > 0 ? 0 : Math.PI);
          m.receiveShadow = true;
          sc.add(m);
        }
    }
    const bg = group(...q18(333, 590), 0, 0),
      b = kit(bg);
    b.a(dull, cyl(9.4, 9.4, 0.9, 32), '#eceae4', 0, 6.42, 0).a(dull, cyl(9.1, 9.1, 0.06, 32), '#c9c5bb', 0, 6.9, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      b.a(dull, cyl(0.75, 0.75, 12, 12), '#5b5850', Math.cos(a) * 5.4, 0, Math.sin(a) * 5.4);
    }
    b.b(dull, '#eceae4', 0, 5.97, 0, 12, 0.9, 21);
    {
      const v = [],
        P = (u, t) => {
          const a = -8 + 16 * u,
            c = -6.5 + 13 * t,
            y = 2.9 + 5.2 * ((1 - u) * (1 - t) + u * t) + 1.1 * (u - 0.5) * (u - 0.5) * 4 * ((1 - u) * (1 - t) + u * t);
          return [a * (1 - 0.16 * Math.sin(t * Math.PI)), y, c * (1 - 0.2 * Math.sin(u * Math.PI))];
        };
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 12; j++) {
          const a = P(i / 12, j / 12),
            c = P((i + 1) / 12, j / 12),
            d = P(i / 12, (j + 1) / 12),
            e = P((i + 1) / 12, (j + 1) / 12);
          v.push(...a, ...d, ...c, ...c, ...d, ...e);
        }
      const s = new flat();
      s.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      s.computeVertexNormals();
      add(s, glow(mat(0xfbfaf4, { side: T.DoubleSide, roughness: 0.7, emissive: 0xfff0c8 }), 0.55), 0, 6.9, 0, bg);
      const strut = (x0, y0, z0, x1, y1, z1) => {
        const a = new T.Vector3(x0, y0, z0),
          c = new T.Vector3(x1, y1, z1),
          m = add(cyl(0.14, 0.14, 1, 7), steel, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, bg);
        m.scale.y = a.distanceTo(c);
        m.quaternion.setFromUnitVectors(uy0, c.sub(a).normalize());
      };
      for (const s of [-1, 1]) {
        strut(-3 * s, 6.9, -5 * s, -8 * s, 16, -6.5 * s);
        strut(4 * s, 6.9, -3 * s, -8 * s, 16, -6.5 * s);
        strut(-3 * s, 6.9, -5 * s, 8 * s, 9.8, -6.5 * s);
        strut(4 * s, 6.9, -5 * s, 8 * s, 9.8, -6.5 * s);
      }
    }
    b.end();
    // piers under the decks, kept clear of the boat route
    park.piers = [];
    for (const l of [bN, bS])
      for (let i = 6; i < l.length - 3; i += 7) {
        const p = l[i],
          c = [p.x / M + OX, p.z / M + OY];
        if (
          distTo(
            [
              [590, 420],
              [640, 600],
              [680, 760],
            ],
            ...c,
          ) > 7 &&
          hAt(...c) < 1
        )
          park.piers.push(p);
      }
    for (const p of park.piers)
      for (const s of [-1.8, 1.8]) {
        const A = off(p, s);
        add(cyl(0.7, 0.75, p.y + 4, 12), mat(0x66625a), A[0], (p.y - 4) / 2 - 0.8, A[1]);
      }
    // steps down at the far bank
    {
      const p = bS[bS.length - 1],
        g = group(0, 0, yaw(p), 0);
      g.position.set(p.x, 0, p.z);
      const t = kit(g);
      for (let i = 0; i < 9; i++) t.b(dull, '#dcd8cd', 1.2 + i * 0.95, 0, -1.2, 1.2, Math.max(0.3, p.y - 0.3 - i * 0.45), 8);
      t.end();
    }
    // lawn: the picture frame, creeper shelters, the welcome wall, stalls, pedal carts, kites
    {
      const f = group(853, 764, 0.12, hAt(853, 764)),
        lm = glow(mat(0xffffff, { map: lattT, roughness: 0.6, emissive: 0xffc878, emissiveMap: lattT }), 0.5),
        fr = mat(0xc3c9cc, { roughness: 0.4, metalness: 0.4 }),
        w = 17,
        h = 12,
        t = 1.6;
      for (const [x, y, a, b] of [
        [0, h - t / 2, w, t],
        [0, t / 2, w, t],
        [-(w - t) / 2, h / 2, t, h],
        [(w - t) / 2, h / 2, t, h],
      ]) {
        add(slabUp(a, b, 1.5), lm, x, y, 0, f);
      }
      for (const [x, y, a, b] of [
        [0, h + 0.08, w + 0.3, 0.16],
        [0, h - t, w - 2 * t, 0.16],
        [0, t, w - 2 * t, 0.16],
        [-w / 2, h / 2, 0.16, h + 0.3],
        [w / 2, h / 2, 0.16, h + 0.3],
        [-(w / 2 - t), h / 2, 0.16, h - 2 * t],
        [w / 2 - t, h / 2, 0.16, h - 2 * t],
      ])
        add(box, fr, x, y, 0, f).scale.set(a, b, 1.7);
      for (const z of [-1.4, 1.4]) add(box, conc, 0, 0.1, z, f).scale.set(w + 1, 0.35, 1.2);
    }
    for (const [x, y, a] of [
      [800, 742, 0.3],
      [826, 792, 1.4],
      [872, 838, 2.2],
    ]) {
      const s = group(x, y, a, hAt(x, y)),
        t = kit(s);
      t.a(dull, cyl(4.6, 4.7, 0.16, 28), '#bfbcb3', 0, 0.1, 0)
        .a(dull, cyl(1.7, 1.7, 0.8, 20), '#d9b9a4', 0, 0.5, 0)
        .a(dull, cyl(1.8, 1.8, 0.12, 20), '#8a3a2a', 0, 0.95, 0)
        .a(dull, cyl(0.6, 0.6, 1.6, 12), '#d9b9a4', 0, 0.9, 0);
      for (let i = 0; i < 4; i++) {
        const q = (i * Math.PI) / 2 + 0.78,
          c = Math.cos(q),
          e = Math.sin(q);
        for (let j = 0; j < 5; j++)
          t.a(
            dull,
            cyl(0.17, 0.2, 1, 8),
            W1,
            c * (3.6 + [0, 0.28, 0.42, 0.4, 0.22][j]),
            0.5 + j * 0.9,
            e * (3.6 + [0, 0.28, 0.42, 0.4, 0.22][j]),
            1,
            1,
            1,
          );
      }
      for (const q of [0.78, 3.9]) {
        for (let i = 0; i < 30; i++)
          t.a(
            dull,
            ball,
            ['#5f9440', '#4b7c33', '#78a84f'][i % 3],
            Math.cos(q + 1.57) * (-3 + (i % 10) * 0.67) + Math.cos(q + 0.78) * 3.4,
            0.7 + rnd() * 3.1 * (0.4 + Math.abs((i % 10) - 4.5) / 6),
            Math.sin(q + 1.57) * (-3 + (i % 10) * 0.67) + Math.sin(q + 0.78) * 3.4,
            0.5,
            0.42,
            0.4,
          );
        t.a(dull, box, '#9a5a3c', Math.cos(q + 0.78) * 3.4, 0.3, Math.sin(q + 0.78) * 3.4, 6.4, 0.6, 0.7, 0, -(q + 1.57), 0);
      }
      for (let i = -4; i <= 4; i++) {
        t.a(dull, box, '#cfd2cf', i * 0.6, 4.35, 0, 0.03, 0.03, 5.4).a(dull, box, '#cfd2cf', 0, 4.35, i * 0.6, 5.4, 0.03, 0.03);
      }
      t.end();
    }
    {
      const s = group(872, 726, -0.62, 2.95),
        t = kit(s);
      t.b(dull, '#b79a86', 0, 0, 0, 17, 0.75, 5.4).b(dull, '#26323c', 0, 0.75, -1.6, 15.4, 0.9, 0.5);
      t.a(glassM, box, '#4f7f88', 0, 0.8, 0.4, 16, 0.04, 4.2);
      for (let i = 0; i < 12; i++) {
        const x = -7.1 + i * 1.29;
        t.b(dull, '#e0a21e', x, 1.6, -1.6, 1, 0.75, 0.8).b(dull, '#e0a21e', x, 5, -1.6, 1, 0.75, 0.8);
        t.a(dull, cyl(0.46, 0.46, 0.85, 14), '#1b1a1c', x, 2.75, -1.6)
          .a(dull, cyl(0.46, 0.46, 0.85, 14), '#b3243c', x, 3.6, -1.6)
          .a(dull, cyl(0.46, 0.46, 0.9, 14), '#f5f3ee', x, 4.5, -1.6);
      }
      t.end();
      const n = new T.Mesh(
        new T.PlaneGeometry(12.6, 1.15),
        mat(0xffffff, {
          map: tex(1024, 94, (g, w, h) => {
            g.fillStyle = '#d9dad6';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#a8202f';
            g.textAlign = 'center';
            g.font = '800 62px "Barlow Semi Condensed",Arial,sans-serif';
            g.fillText('SELAMAT DATANG  •  WELCOME', w / 2, 70);
          }),
        }),
      );
      n.position.set(0, 3.6, -1.1);
      s.add(n);
      for (const x of [-4.5, 0, 4.5])
        add(
          lathe(
            [
              [0.5, 0],
              [0.22, 1],
              [0.3, 2.2],
              [0.12, 3],
            ],
            9,
          ),
          mat(0xeaf4f6, { transparent: true, opacity: 0.75, roughness: 0.2 }),
          x,
          0.8,
          0.6,
          s,
        );
    }
    const tent = [];
    for (let i = 0; i < 9; i++) {
      const p = onLine(bl, bl.L - 34 - i * 6.4),
        A = off(p, 10.6);
      tent.push([A[0], hAt(A[0] / M + OX, A[1] / M + OY), A[1], yaw(p), 1, ['#d8448f', '#3f8fc9', '#e5e1d6', '#d9432f', '#4aa36a'][i % 5]]);
    }
    spread(
      fuse([
        [new T.ConeGeometry(2.35, 1.15, 4, 1).rotateY(Math.PI / 4), '#fff', 0, 3.1, 0],
        [box, '#fff', 0, 2.45, 1.62, 3.3, 0.3, 0.04],
        [box, '#fff', 0, 2.45, -1.62, 3.3, 0.3, 0.04],
        [box, '#fff', 1.62, 2.45, 0, 0.04, 0.3, 3.3],
        [box, '#fff', -1.62, 2.45, 0, 0.04, 0.3, 3.3],
      ]),
      painted(),
      tent,
      { cast: true },
    );
    spread(
      fuse([
        ...[
          [-1.6, -1.6],
          [1.6, -1.6],
          [-1.6, 1.6],
          [1.6, 1.6],
        ].map(([x, z]) => [box, '#b9bcbc', x, 1.3, z, 0.06, 2.6, 0.06]),
        [box, '#7a5a3c', 0, 0.8, 1.1, 2.7, 0.08, 0.8],
        [box, '#d8cbb0', 0, 0.45, 1.1, 2.6, 0.66, 0.04],
        [ball, '#d98a2e', -0.7, 0.95, 1.1, 0.24, 0.16, 0.2],
        [ball, '#4f8a3a', 0, 0.95, 1.1, 0.24, 0.16, 0.2],
        [ball, '#c7392f', 0.7, 0.95, 1.1, 0.24, 0.16, 0.2],
      ]),
      painted(),
      tent.map((t) => [...t.slice(0, 5), '#fff']),
    );
    const cart = [];
    for (let i = 0; i < 9; i++) {
      const p = onLine(bl, bl.L - 28 - i * 3.1),
        A = off(p, -5.8);
      cart.push([A[0], 2.97, A[1], yaw(p) + 1.57, 1, i % 3 == 1 ? '#4a6fb0' : '#fff']);
    }
    park.cartG = cartGeo();
    spread(park.cartG, painted(), cart, { cast: true });
    // boat landing on the river walk
    {
      const j = group(766, 796, 0.1, 0),
        t = kit(j);
      t.a(dull, box, '#c9c3b5', -4.5, 1.9, 0, 9.2, 0.16, 2.6, 0, 0, 0.16)
        .b(dull, '#8c8577', -12, 0.5, 0, 7, 0.5, 5)
        .b(dull, '#5d564b', -12, 0.2, 0, 7.2, 0.32, 5.2);
      for (const z of [-1.3, 1.3]) t.a(dull, box, '#dfe3e3', -4.5, 2.9, z, 9.2, 0.07, 0.07, 0, 0, 0.16);
      for (const x of [-15, -9]) for (const z of [-2.3, 2.3]) t.a(dull, cyl(0.13, 0.13, 4.4, 8), '#eef0ee', x, 2.6, z);
      t.end();
      add(prism(0), mat(0x3f7f6a, { roughness: 0.6 }), -12, 4.7, 0, j).scale.set(8, 1.6, 6);
    }
    // avenue of palms, lawn trees
    for (let i = 3; i < bl.length - 2; i += 2) {
      if (i * 4 > 70 && i * 4 < 205) continue;
      const p = bl[i],
        A = off(p, 10.4);
      if (hAt(A[0] / M + OX, A[1] / M + OY) > 1) palmAt.push([A[0], 2.2, A[1], 6.5 + rnd() * 3]);
    }
    for (let i = 0; i < 60; i++) {
      const x = 745 + rnd() * 215,
        y = 712 + rnd() * 205;
      if (
        hAt(x, y) > 1.9 &&
        distTo(RIVERWALK, x, y) > 6 &&
        distTo(RIVERWALK, x, y) < 26 &&
        !inPark(x, y) &&
        Math.hypot(x - 853, y - 764) > 22
      )
        treeAt.push([X(x), 2.1, Z(y), 2.4 + rnd() * 1.8, ['#7f9a4c', '#93ab5a', '#6b8a44'][i % 3]]);
    }
    for (let i = 0; i < 26; i++) {
      const x = 690 + rnd() * 70,
        y = 440 + rnd() * 120;
      if (hAt(x, y) > 1.9 && !inPark(x, y)) treeAt.push([X(x), 2.1, Z(y), 2.8 + rnd() * 2.2, '#7d9a4b']);
    }
    for (let i = 2; i < rw.length; i += 9) {
      const A = off(rw[i], -3.6);
      gardenLamps.push([A[0], 2.4, A[1]]);
    }
    for (let i = 4; i < bl.length - 1; i += 6) {
      const A = off(bl[i], -7.6);
      gardenLamps.push([A[0], 2.95, A[1]]);
    }
    // families and friends on the grass
    for (let i = 0; i < 54; i++) {
      const a = rnd() * 6.28,
        r = 8 + rnd() * 52,
        x = X(838) + Math.cos(a) * r * 1.1,
        z = Z(800) + Math.sin(a) * r,
        m = [x / M + OX, z / M + OY];
      if (hAt(...m) > 2 && distTo(BLVD, ...m) > 12) folkAt.push([x, hAt(...m) - 0.05, z, rnd() * 6.28]);
    }
    for (let i = 0; i < 26; i++) {
      const p = onLine(bl, 40 + rnd() * (bl.L - 60)),
        A = off(p, (rnd() - 0.5) * 13);
      folkAt.push([A[0], 2.96, A[1], rnd() * 6.28]);
    }
    for (let i = 0; i < 14; i++) {
      const a = rnd() * 6.28,
        r = rnd() * 30,
        x = Math.cos(a) * r * 0.8,
        z = Math.sin(a) * r;
      if (!east(x, z)) folkAt.push([gx + x, 2.92, gz + z, rnd() * 6.28]);
    }
  }
  const uy0 = new T.Vector3(0, 1, 0),
    folkAt = [];
  const slabUp = (w, h, d) => {
    const g = new T.BoxGeometry(w, h, d),
      u = g.attributes.uv,
      p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++)
      u.setXY(i, (Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i)) / 1.6, (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i)) / 1.6);
    return g;
  };
  function cartGeo() {
    const wh = new T.TorusGeometry(0.34, 0.045, 5, 14),
      r = '#d32f2f',
      p = [];
    for (const x of [-0.95, 0.95])
      for (const z of [-0.62, 0.62]) {
        p.push([wh, '#26282a', x, 0.36, z], [box, '#e3b52c', x, 0.36, z, 0.6, 0.03, 0.02], [box, '#e3b52c', x, 0.36, z, 0.02, 0.6, 0.02]);
      }
    p.push(
      [box, r, 0, 0.5, -0.55, 2.2, 0.07, 0.07],
      [box, r, 0, 0.5, 0.55, 2.2, 0.07, 0.07],
      [box, r, -1.05, 0.5, 0, 0.07, 0.07, 1.1],
      [box, r, 1.05, 0.5, 0, 0.07, 0.07, 1.1],
    );
    for (const x of [-0.55, 0.45]) {
      p.push([box, '#23262a', x, 0.82, 0, 0.5, 0.1, 1], [box, '#23262a', x - 0.25, 1.1, 0, 0.08, 0.46, 1]);
    }
    for (const x of [-0.95, 0.8]) for (const z of [-0.56, 0.56]) p.push([box, '#dfe2e2', x, 1.35, z, 0.045, 1.7, 0.045]);
    for (let i = 0; i < 8; i++)
      p.push(
        [box, i % 2 ? '#fff' : '#d8302f', -1.05 + i * 0.3, 2.22 + 0.12 * Math.sin(((i + 0.5) / 8) * Math.PI), 0, 0.3, 0.06, 1.5],
        [box, i % 2 ? '#fff' : '#d8302f', -1.05 + i * 0.3, 2.1, 0.75, 0.3, 0.2, 0.03],
        [box, i % 2 ? '#fff' : '#d8302f', -1.05 + i * 0.3, 2.1, -0.75, 0.3, 0.2, 0.03],
      );
    return fuse(p);
  }
  // ---------- Jalan Residency: the promenade, its domed river pavilion, the parking below the bridge
  const PROM = [
    [1430, 823],
    [1452, 856],
    [1510, 876],
    [1570, 892],
    [1626, 908],
    [1657, 918.4],
    [1684.6, 930],
    [1705.5, 940.5],
    [1732.6, 956.8],
    [1757.6, 977],
    [1786.8, 1003.8],
    [1829, 1045.4],
    [1852.4, 1072.8],
    [1872.5, 1098.9],
    [1895.5, 1126],
    [1915, 1156],
    [1926, 1179.4],
    [1932, 1204],
    [1935.4, 1252.5],
    [1938, 1290],
    [1943.5, 1375],
    [1945, 1450],
    [1945.5, 1550],
    [1945.5, 1680],
    [1944.5, 1790],
    [1943, 1846],
    [1962.7, 1876],
    [1992.7, 1918],
    [2016.6, 1952],
    [2038.8, 1985],
    [2055, 2003],
    [2067, 2008],
    [2081, 1998],
    [2086, 1980],
  ];
  const ROADW = [
    [1600, 878],
    [1626, 886.5],
    [1684.6, 906.7],
    [1726, 939],
    [1757.6, 960],
    [1795, 989],
    [1852.4, 1042.7],
    [1899.4, 1097.6],
    [1917.6, 1119.4],
    [1938.5, 1144],
    [1951.5, 1171.6],
    [1962, 1205.5],
    [1963.5, 1236.8],
    [1958.5, 1325],
    [1963.5, 1425],
    [1965, 1550],
    [1966, 1600],
    [1967.7, 1696],
    [1982.7, 1786],
    [2007.7, 1846],
    [2047.7, 1906],
    [2097.7, 1931],
    [2172.7, 1941],
  ];
  const ROADE = [
    [1943.8, 1048],
    [1942.5, 1076.7],
    [1946.4, 1094],
    [1962, 1127],
    [1975, 1156],
    [1979, 1184.6],
    [1976.4, 1226],
    [1975, 1325],
    [1986, 1445],
    [1979, 1550],
    [1986, 1576],
    [1981, 1671],
    [1997.7, 1771],
    [2022.7, 1846],
    [2047.7, 1886],
    [2097.7, 1918],
    [2172.7, 1929],
  ];
  const KIOSK = [1697.4, 945.3],
    inRes = (x, y) =>
      distTo(PROM, x, y) < 15 || distTo(ROADW, x, y) < 9 || distTo(ROADE, x, y) < 9 || (x > 1935 && x < 2075 && y > 1770 && y < 1965);
  const res = {},
    carAt = [];
  const CARC = [
    '#f4f5f5',
    '#e9ebec',
    '#c9cdd0',
    '#8d9398',
    '#2a2d31',
    '#1d2023',
    '#a3262a',
    '#26456e',
    '#f4f5f5',
    '#b8bcc0',
    '#6d1f22',
    '#d8b04a',
  ];
  function carGeo() {
    const s = new T.Shape();
    [
      [-2.1, 0.32],
      [-2.15, 0.75],
      [-1.95, 0.92],
      [-1.35, 0.97],
      [-0.75, 1.42],
      [0.55, 1.45],
      [1.15, 1],
      [1.95, 0.86],
      [2.14, 0.62],
      [2.12, 0.32],
    ].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p));
    const b = new T.ExtrudeGeometry(s, {
      depth: 1.5,
      bevelEnabled: true,
      bevelSize: 0.07,
      bevelThickness: 0.09,
      bevelSegments: 1,
    }).translate(0, 0, -0.75);
    const gl = new T.Shape();
    [
      [-1.22, 0.98],
      [-0.72, 1.36],
      [0.5, 1.39],
      [0.98, 1],
    ].forEach((p, i) => gl[i ? 'lineTo' : 'moveTo'](...p));
    const q = new T.ExtrudeGeometry(gl, { depth: 1.72, bevelEnabled: false }).translate(0, 0, -0.86),
      dk = '#12181c',
      w = cyl(0.33, 0.33, 0.22, 10).rotateX(Math.PI / 2);
    return fuse([
      [b, '#fff'],
      [q, dk],
      [box, '#12181c', 0.86, 1.2, 0, 0.05, 0.5, 1.36, 0, 0, 0.86],
      [box, '#12181c', -1.08, 1.2, 0, 0.05, 0.5, 1.36, 0, 0, -0.86],
      ...[
        [-1.3, 0.8],
        [1.35, 0.8],
        [-1.3, -0.8],
        [1.35, -0.8],
      ].map(([x, z]) => [w, '#151617', x, 0.33, z]),
      ...[
        [-1.3, 0.92],
        [1.35, 0.92],
        [-1.3, -0.92],
        [1.35, -0.92],
      ].map(([x, z]) => [cyl(0.19, 0.19, 0.02, 8).rotateX(Math.PI / 2), '#aeb3b7', x, 0.33, z]),
      [box, '#fff6dc', 2.14, 0.66, 0.55, 0.1, 0.14, 0.34],
      [box, '#fff6dc', 2.14, 0.66, -0.55, 0.1, 0.14, 0.34],
      [box, '#b3171c', -2.16, 0.78, 0.56, 0.08, 0.16, 0.3],
      [box, '#b3171c', -2.16, 0.78, -0.56, 0.08, 0.16, 0.3],
      [box, '#23272a', 2.17, 0.42, 0, 0.06, 0.14, 1.2],
    ]);
  }
  function kiosk(g, R, domeM, domeC, wall, o = {}) {
    // eight arches under a ribbed dome
    const k = kit(g),
      H = R * 1.02,
      b = R * 0.766,
      m = o.m || dull,
      ap = R * 0.924;
    k.a(m, oct, '#b9b2a2', 0, 0.12, 0, R * 1.2, 0.28, R * 1.2).a(m, oct, '#cdc6b6', 0, 0.32, 0, R * 1.1, 0.2, R * 1.1);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        f = k.f(a, ap - 0.36);
      f(m, arcade(1, b, b * 0.66, H * 0.76, H, 0.36), wall, 0, 0.42);
      f(m, trim(b * 0.66, H * 0.76, 0.12, 0.1), o.c2 || '#e9e2cf', 0, 0.42, 0.36);
      f(m, box, o.c2 || '#e9e2cf', 0, H * 0.93 + 0.42, 0.4, b * 0.96, 0.16, 0.1);
      const c = a + Math.PI / 8;
      k.a(m, colG, o.c2 || '#e9e2cf', Math.sin(c) * R * 0.97, H / 2 + 0.42, Math.cos(c) * R * 0.97, 0.2, H, 0.2).a(
        m,
        box,
        wall,
        Math.sin(c) * R * 0.97,
        0.75,
        Math.cos(c) * R * 0.97,
        0.62,
        0.7,
        0.62,
        0,
        c,
        0,
      );
      if (o.rail && i != o.open) f(m, box, '#cfc8b8', 0, 0.95, 0.1, b * 0.66, 0.1, 0.1);
    }
    k.a(m, oct, wall, 0, H + 0.52, 0, R * 1.13, 0.24, R * 1.13)
      .a(m, oct, o.c2 || '#e9e2cf', 0, H + 0.72, 0, R * 1.22, 0.18, R * 1.22)
      .a(m, cyl(R * 0.97, R * 1.02, 0.7, 40), wall, 0, H + 1.1, 0);
    const D = R * 0.98,
      y = H + 1.42,
      prof = [
        [0.97, 0],
        [1.02, 0.2],
        [1, 0.42],
        [0.88, 0.68],
        [0.66, 0.87],
        [0.38, 0.98],
        [0.1, 1.04],
        [0.01, 1.06],
      ].map((a) => [a[0] * D, a[1] * D * 0.94]);
    const dg = lathe(prof, 64, 3);
    {
      const p = dg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = Math.atan2(x, z),
          f = 1 + 0.018 * Math.pow(Math.abs(Math.cos(a * 8)), 6);
        p.setX(i, x * f);
        p.setZ(i, z * f);
      }
      dg.computeVertexNormals();
    }
    k.a(domeM, dg, domeC, 0, y, 0)
      .a(domeM, cyl(R * 0.12, R * 0.16, 0.3, 14), domeC, 0, y + D * 1.0, 0)
      .a(domeM, ball, domeC, 0, y + D * 1.0 + 0.4, 0, 0.24, 0.2, 0.24)
      .a(domeM, ball, domeC, 0, y + D * 1 + 0.8, 0, 0.14)
      .a(domeM, cyl(0.02, 0.08, 1.7, 6), domeC, 0, y + D + 1.6, 0);
    k.end();
    return y + D;
  }
  function residency() {
    const pl = (res.l = line(PROM, 4)),
      gap = (p) => {
        const x = p.x / M + OX,
          y = p.z / M + OY;
        return (
          Math.hypot(x - 1845, y - 1070.3) < 2.6 ||
          Math.hypot(x - KIOSK[0], y - KIOSK[1]) < 10 ||
          (x > 1930 && x < 1950 && (Math.abs(y - 1691) < 7 || (y > 1772 && y < 1837)))
        );
      };
    const py = 2.95,
      hh = (p) => hAt(p.x / M + OX, p.z / M + OY);
    ribbon(pl, -4.6, 6.6, py, tarM, { th: 7, tu: 11.2, tv: 22, wall: wallM(0xd6cfc0) });
    ribbon(pl, -7.4, -4.6, py + 0.03, redM, { th: 1, tu: 3, tv: 3 });
    ribbon(pl, -8, -7.4, py + 0.62, mat(0xd8d4c8), { th: 3, wall: mat(0xcfcabd), vis: (p, i) => i % 38 < 36 });
    // road beside it
    for (const [l, w] of [
      [ROADW, 9.6],
      [ROADE, 9.6],
    ]) {
      const r = line(l, 6),
        s = r.map(hh),
        Y = (p, i) => {
          let a = 0,
            n = 0;
          for (let k = -4; k <= 4; k++) {
            const v = s[i + k];
            if (v != null) {
              a += v;
              n++;
            }
          }
          return Math.max(2.35, a / n) + 0.28;
        };
      res[l == ROADW ? 'w' : 'e'] = r;
      r.forEach((p, i) => (p.y = Y(p, i)));
      ribbon(r, -w / 2, w / 2, (p) => p.y, roadM, { th: 0.7, tu: w, tv: 12 });
      for (const o of [-w / 2 - 0.15, w / 2 + 0.15])
        for (let i = 0; i < r.length - 1; i++)
          for (let j = 0; j < 3; j++) {
            const p = onLine(r, (i + j / 3) * r.st),
              A = off(p, o);
            kerbAt.push([A[0], p.y + 0.06, A[1], yaw(p), [r.st / 3 + 0.02, 0.3, 0.3], (i * 3 + j) % 2 ? '#f2f1ea' : '#23262a']);
          }
    }
    // river edge: pillars with cream panels, curved steel rails, planters of bougainvillea
    const pil = [],
      seg = [],
      bush = [],
      lampB = [],
      n = Math.floor(pl.L / 4.7);
    for (let i = 0; i < n; i++) {
      const a = onLine(pl, i * 4.7),
        b = onLine(pl, i * 4.7 + 2.35);
      if (!gap(a)) {
        const A = off(a, 6.1);
        pil.push([A[0], py, A[1], yaw(a)]);
        if (i % 9 == 4) lampB.push([A[0], py + 1.62, A[1], yaw(a)]);
        else if (i % 9 == 0 || i % 9 == 7) gardenLamps.push([...((q) => [q[0], py, q[1]])(off(a, 4.9))]);
      }
      if (!gap(b) && !gap(a) && !gap(onLine(pl, i * 4.7 + 4.7))) {
        const A = off(b, 6.1);
        seg.push([A[0], py, A[1], yaw(b)]);
        if (i % 7 != 5)
          bush.push([
            A[0],
            py + 0.42,
            A[1],
            yaw(b) + (i % 2 ? Math.PI : 0),
            [1, 0.85 + rnd() * 0.35, 1],
            ['#fff', '#fff3f3', '#f4ffe9'][i % 3],
          ]);
      }
    }
    const dg = '#55565a',
      cp = '#ddd6c4',
      cm = '#e8dfc6';
    spread(
      fuse([
        [box, dg, 0, 0.75, 0, 0.92, 1.5, 0.92],
        [box, cp, 0, 1.56, 0, 1.16, 0.14, 1.16],
        [box, '#c9c2b0', 0, 1.45, 0, 1.02, 0.1, 1.02],
        ...[
          [0, 0.47, 0],
          [0, -0.47, 0],
          [0.47, 0, 1],
          [-0.47, 0, 1],
        ].map(([x, z, t]) => [box, cm, x, 0.72, z, t ? 0.04 : 0.5, 1.02, t ? 0.5 : 0.04]),
      ]),
      painted(),
      pil,
      { cast: true, mir: 1 },
    );
    {
      const rib = new T.TubeGeometry(
          new T.CatmullRomCurve3(
            [
              [0, 1.16, -0.3],
              [0, 1.13, 0.1],
              [0, 0.86, 0.5],
              [0, 0.42, 0.66],
            ].map((p) => new T.Vector3(...p)),
          ),
          7,
          0.035,
          4,
        ),
        P = [
          [box, dg, 0, 0.2, 0, 3.8, 0.46, 0.86],
          [box, '#45464a', 0, 0.45, -0.4, 3.8, 0.1, 0.1],
          [box, '#45464a', 0, 0.45, 0.4, 3.8, 0.1, 0.1],
          [box, '#4a3829', 0, 0.4, 0, 3.7, 0.1, 0.7],
        ],
        st = '#cfd5d7';
      for (const x of [-1.5, -0.5, 0.5, 1.5]) P.push([rib, st, x, 0, 0]);
      P.push(
        [bar.clone().rotateZ(Math.PI / 2), st, 0, 1.17, -0.3, 3.8, 0.055, 0.055],
        [bar.clone().rotateZ(Math.PI / 2), st, 0, 0.88, 0.48, 3.8, 0.025, 0.025],
        [bar.clone().rotateZ(Math.PI / 2), st, 0, 0.62, 0.62, 3.8, 0.025, 0.025],
      );
      for (const x of [-1, 0, 1]) P.push([bar, st, x, 0.8, -0.3, 0.028, 0.75, 0.028]);
      spread(fuse(P), painted({ roughness: 0.45, metalness: 0.15 }), seg, { mir: 1 });
    }
    {
      const I = new T.IcosahedronGeometry(1, 0),
        P = [],
        r = (
          (s) => () =>
            (s = (s * 16807) % 2147483647) / 2147483647
        )(9);
      for (let i = 0; i < 11; i++)
        P.push([
          I,
          ['#4d7f35', '#5f9440', '#3f6c2c'][i % 3],
          -1.7 + i * 0.34,
          0.25 + r() * 0.16,
          (r() - 0.5) * 0.4,
          0.34,
          0.26 + r() * 0.12,
          0.34,
          r() * 3,
          r() * 3,
          0,
        ]);
      const O1 = new T.OctahedronGeometry(1, 0);
      for (let i = 0; i < 26; i++)
        P.push([
          O1,
          ['#e0457b', '#f06a9a', '#d8344f', '#ff8fb3', '#c92d63'][i % 5],
          -1.75 + r() * 3.5,
          0.36 + r() * 0.34,
          (r() - 0.5) * 0.85,
          0.09,
          0.07,
          0.09,
          r() * 3,
          r() * 3,
          0,
        ]);
      spread(fuse(P), painted({ roughness: 1 }), bush);
    }
    // tall ornate lamps on the pillars
    spread(
      fuse([
        [oct, '#4a4d52', 0, 0.4, 0, 0.36, 0.8, 0.36],
        [oct, '#4a4d52', 0, 0.9, 0, 0.27, 0.5, 0.27],
        [ball, '#5a5d63', 0, 1.35, 0, 0.24, 0.2, 0.24],
        [cyl(0.09, 0.16, 6.4, 10), '#4a4d52', 0, 4.5, 0],
        [cyl(0.2, 0.2, 0.1, 10), '#6a6d73', 0, 4.2, 0],
        [cyl(0.17, 0.1, 0.3, 10), '#5a5d63', 0, 7.75, 0],
      ]),
      painted({ roughness: 0.6 }),
      lampB,
    );
    spread(
      fuse([
        [cyl(0.5, 0.16, 0.62, 12), '#fff', 0, 8.2, 0],
        [cyl(0.56, 0.56, 0.06, 12), '#777', 0, 8.54, 0],
      ]),
      lampM,
      lampB,
    );
    for (const p of lampB) glowAt.push(p[0], p[1] + 8.25, p[2]);
    // the domed pavilion
    {
      const p = KIOSK,
        a = yaw(onLine(pl, nearS(pl, p))),
        g = group(p[0], p[1], a, py);
      kiosk(g, 4.3, glow(tinted(painted({ roughness: 0.5, metalness: 0.35, emissive: 0xffe0a0 })), 0.3), '#9b9a62', '#d6cdb6', {
        m: glow(tinted(painted({ roughness: 0.8, emissive: 0xffcf8a })), 0.4),
        c2: '#eae3d0',
        rail: 1,
        open: 4,
      });
      res.kg = g;
      const k = kit(g);
      k.b(dull, '#a59e90', 0, -7, 0, 11.4, 6.95, 11.4).b(dull, '#bdb6a6', 0, -0.06, 0, 11.6, 0.12, 11.6);
      for (const s of [-1, 1]) {
        k.a(dull, box, '#cfd5d7', s * 5.4, 1.05, 0, 0.07, 0.07, 10.6).a(dull, box, '#cfd5d7', s * 5.4, 0.6, 0, 0.05, 0.05, 10.6);
        for (let i = -3; i <= 3; i++) k.a(dull, box, '#cfd5d7', s * 5.4, 0.55, i * 1.75, 0.06, 1.1, 0.06);
        k.a(dull, box, '#cfd5d7', s * 3.9, 1.05, 5.4, 3, 0.07, 0.07).a(dull, box, '#cfd5d7', s * 3.9, 0.6, 5.4, 3, 0.05, 0.05);
      }
      for (let i = 0; i < 8; i++) k.b(dull, i % 2 ? '#b4ad9d' : '#c2bbab', 0, -0.42 - i * 0.4, 5.9 + i * 0.5, 4.4, 0.4, 0.62);
      k.a(dull, cyl(1.25, 1.35, 0.45, 20), '#cbbfa4', 0, 0.62, 0).a(dull, cyl(1.35, 1.35, 0.08, 20), '#8a6a48', 0, 0.88, 0);
      planks2(k, 0, 11.6, 7, 4.15, -2.21, ['#9b8a71', '#8c7b63', '#a8977e', '#7f6f59']);
      k.b(dull, '#6d6150', 0, -2.62, 11.6, 7, 0.42, 4.2).b(dull, '#5f564a', 0, -2.75, 11.6, 7.2, 0.25, 4.4);
      for (const x of [-3.2, 3.2])
        for (const z of [9.8, 13.4])
          k.a(dull, cyl(0.16, 0.16, 5.2, 8), '#6b6155', x, -0.9, z).a(dull, cyl(0.18, 0.18, 0.4, 8), '#e8e4d8', x, 1.75, z);
      for (const x of [-2.4, 2.4]) k.a(dull, new T.TorusGeometry(0.42, 0.14, 6, 14), '#23262a', x, -2.35, 13.75);
      k.end();
    }
    underBridge();
  }
  const nearS = (l, p) => {
      const x = X(p[0]),
        z = Z(p[1]);
      let b = 0,
        m = 1e9;
      for (const q of l) {
        const d = Math.hypot(q.x - x, q.z - z);
        if (d < m) {
          m = d;
          b = q.s;
        }
      }
      return b;
    },
    kerbAt = [];
  const lampM = glow(painted({ emissive: 0xffe2a8, roughness: 0.4 }), 1.6);
  function underBridge() {
    // river platform around the tower
    const g = group(1908, 1803.5, 0, 2.89),
      R = 38;
    {
      const s = new T.Shape();
      s.moveTo(41, -R);
      s.lineTo(0, -R);
      s.absarc(0, 0, R, -Math.PI / 2, Math.PI / 2, true);
      s.lineTo(41, R);
      s.lineTo(41, -R);
      const e = new T.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false, curveSegments: 40 }).rotateX(Math.PI / 2),
        u = e.attributes.uv,
        p = e.attributes.position;
      for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 6, p.getZ(i) / 6);
      add(e, [pavM, mat(0xbab3a4)], 0, 0, 0, g);
    }
    const arc = [];
    for (let i = 0; i <= 22; i++) {
      const a = -Math.PI / 2 - (i / 22) * Math.PI;
      arc.push([1908 + (Math.cos(a) * (R - 0.6)) / M, 1803.5 + (Math.sin(a) * (R - 0.6)) / M]);
    }
    const al = line(
      [
        [1940, 1803.5 - (R - 0.6) / M],
        [1925, 1803.5 - (R - 0.6) / M],
        ...arc,
        [1925, 1803.5 + (R - 0.6) / M],
        [1940, 1803.5 + (R - 0.6) / M],
      ],
      3.2,
    );
    rails(al, 0, 2.95, 1.15, '#d7dcdd', 4);
    res.loop = line(
      [
        [1946, 1782],
        [1925, 1778],
        ...arc.filter((_, i) => i % 3 == 0).map(([x, y]) => [1908 + (x - 1908) * 0.84, 1803.5 + (y - 1803.5) * 0.84]),
        [1925, 1829],
        [1946, 1828],
      ],
      3,
    );
    ribbon(res.loop, -1.6, 1.6, 2.99, tarM, { th: 0, tu: 10, tv: 20 });
    for (let i = 3; i < al.length; i += 7)
      gardenLamps.push([al[i].x * 1 + (X(1908) - al[i].x) * 0.03, 2.95, al[i].z + (Z(1803.5) - al[i].z) * 0.03]);
    // arcaded base of the tower
    const ba = -0.116,
      cr = '#e4d9bd',
      c2 = '#f2ead4';
    const b = new T.Group();
    b.rotation.y = ba;
    g.add(b);
    const t = kit(b);
    t.b(mar, cr, 0, 0, 0, 26, 9.2, 17)
      .b(mar, c2, 0, 0, 0, 27, 1.1, 18)
      .b(mar, c2, 0, 9.2, 0, 27.4, 0.5, 18.4)
      .b(mar, c2, 0, 7.5, 0, 26.5, 0.35, 17.5);
    for (const s of [0, Math.PI]) {
      const f = t.f(s, 8.5);
      for (let i = -3; i <= 3; i++) {
        f(glassM, win(2.1, 4.9), '#fff', i * 3.55, 1.3, 0.04);
        f(mar, trim(2.1, 4.9, 0.25, 0.35), c2, i * 3.55, 1.3);
        f(mar, box, c2, (i - 0.5) * 3.55, 4.2, 0.14, 0.5, 6.6, 0.5);
      }
      for (let i = 0; i < 20; i++) f(mar, box, c2, -12.4 + i * 1.3, 8.6, 0.12, 0.5, 0.6, 0.3);
    }
    for (const s of [Math.PI / 2, -Math.PI / 2]) {
      const f = t.f(s, 13);
      for (let i = -1; i <= 1; i++) {
        f(glassM, win(2.1, 4.9), '#fff', i * 4.4, 1.3, 0.04);
        f(mar, trim(2.1, 4.9, 0.25, 0.35), c2, i * 4.4, 1.3);
      }
    }
    t.end();
    // the open ground under the deck, between the river and the road
    const pad = slab(34, 74, 0.6, 6),
      d = new T.Mesh(pad, pavM);
    d.position.set(X(1964), 2.72, Z(1803));
    d.receiveShadow = true;
    sc.add(d);
    // car park: 148 x 44 m, laid along the shore; bays 2.6 m wide
    const A = [X(1955), Z(1841)],
      B = [X(2027), Z(1947)],
      L = 150,
      wd = 45,
      an = -Math.atan2(B[1] - A[1], B[0] - A[0]),
      cx = (X(1955) + X(2027)) / 2 + 14.6,
      cz = (Z(1841) + Z(1947)) / 2 - 9.8,
      rows = [
        [19, -1],
        [8, 1],
        [3, -1],
        [-8, 1],
        [-13, -1],
      ];
    const lt = tex(2048, 614, (q, w, h) => {
      const u = w / L;
      q.fillStyle = '#75736f';
      q.fillRect(0, 0, w, h);
      for (let i = 0; i < 16000; i++) {
        const v = (80 + rnd() * 80) | 0;
        q.fillStyle = `rgba(${v},${v - 2},${v - 5},.45)`;
        q.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
      cloud(q, w, h, 70, ['#4c4a47', '#94918a'], 130);
      q.fillStyle = '#eceadf';
      for (const [v] of rows) for (let i = 0; i <= 54; i++) q.fillRect((i * 2.6 + 4.6) * u, (v + wd / 2 - 2.5) * u, 2.4, 5 * u);
      q.fillStyle = '#f0cf4a';
      for (const v of [13.5, -2.5, -18.6])
        for (let i = 0; i < 9; i++) {
          const x = (12 + i * 16) * u,
            y = (v + wd / 2) * u;
          q.beginPath();
          q.moveTo(x + 30, y);
          q.lineTo(x + 14, y - 9);
          q.lineTo(x + 14, y - 3);
          q.lineTo(x - 16, y - 3);
          q.lineTo(x - 16, y + 3);
          q.lineTo(x + 14, y + 3);
          q.lineTo(x + 14, y + 9);
          q.fill();
        }
    });
    const lot = new T.Group();
    lot.position.set(cx, 2.78, cz);
    lot.rotation.y = an;
    sc.add(lot);
    const lg = new T.BoxGeometry(L, 1.6, wd);
    const lo = add(lg, [conc, conc, mat(0xffffff, { map: lt, roughness: 0.95 }), conc, conc, conc], 0, -0.8, 0, lot);
    lo.castShadow = false;
    const ca = Math.cos(an),
      sa = Math.sin(an),
      lp = (u, v) => [cx + ca * u + sa * v, cz - sa * u + ca * v];
    res.lot = { c: [cx, cz], an, L, wd };
    for (const [v, f] of rows)
      for (let i = 0; i < 54; i++) {
        if (rnd() > (i < 30 ? 0.86 : 0.52)) continue;
        const [x, z] = lp(-L / 2 + 4.6 + 1.3 + i * 2.6, v + (rnd() - 0.5) * 0.35);
        carAt.push([x, 2.8, z, an + ((rnd() < 0.75 ? f : -f) * Math.PI) / 2 + (rnd() - 0.5) * 0.05, 1, CARC[(rnd() * 12) | 0]]);
      }
    for (const v of [5.5, -10.5])
      for (let i = 0; i < 6; i++) {
        const [x, z] = lp(-L / 2 + 12 + i * 25.5, v);
        treeAt.push([x, 2.6, z, 3.4 + rnd(), '#7c9a48']);
        const [a, c] = lp(-L / 2 + 24 + i * 25.5, v);
        highLamp.push([a, 2.7, c, an]);
      }
    // cars beneath the deck and along the service road, food vans, exercise bars, benches
    for (let i = 0; i < 11; i++)
      for (const s of [0, 1])
        if (rnd() < 0.8)
          carAt.push([X(1972) + s * -0.5, 2.74, Z(1777) + i * 2.75 + s * 32, s ? 0.06 : 0.02 + Math.PI, 1, CARC[(rnd() * 12) | 0]]);
    const pl = res.l;
    for (let y = 1262; y < 1765; y += 4.6) {
      if (Math.abs(y - 1691) < 9 || rnd() > 0.74) continue;
      const p = onLine(pl, nearS(pl, [1944, y])),
        o = off(p, -10.6);
      carAt.push([o[0], 2.46, o[1], yaw(p) + (rnd() < 0.9 ? 0 : Math.PI), 1, CARC[(rnd() * 12) | 0]]);
    }
    ribbon(pl, -13.4, -8.2, 2.42, roadM, { th: 0.3, tu: 30, tv: 12, vis: (p) => p.z > Z(1245) && p.z < Z(1776) });
    for (let i = 0; i < 4; i++) {
      const v = group(1957.5, 1780 + i * 11.5, Math.PI / 2, 2.72),
        q = kit(v),
        c = ['#e0533d', '#3f8fb0', '#f2c14e', '#5aa06a'][i];
      q.b(dull, c, 0, 0.5, 0, 4.6, 2.1, 2)
        .b(dull, '#f5f2ea', 0, 2.6, 0, 4.8, 0.14, 2.2)
        .b(dull, '#f5f2ea', 0, 1.3, 1.02, 2.6, 1, 0.06)
        .b(glassM, '#fff', 0, 1.45, 1.06, 2.3, 0.75, 0.04)
        .b(dull, '#fff', 0, 1.25, 1.3, 2.6, 0.08, 0.6);
      q.a(dull, box, c, 0, 2.55, 1.55, 3, 0.06, 1.2, 0.28);
      for (const x of [-1.5, 1.5])
        for (const z of [-0.95, 0.95]) q.a(dull, cyl(0.34, 0.34, 0.24, 10).rotateX(Math.PI / 2), '#191b1c', x, 0.36, z);
      for (let j = 0; j < 3; j++) {
        q.a(dull, cyl(0.45, 0.45, 0.05, 12), '#f4f1e8', -2.2 + j * 2.2, 0.74, 4.2).a(
          dull,
          cyl(0.04, 0.04, 0.72, 6),
          '#888',
          -2.2 + j * 2.2,
          0.37,
          4.2,
        );
        for (const s of [-1, 1])
          q.a(dull, box, j % 2 ? '#3d7fc1' : '#d9432f', -2.2 + j * 2.2 + s * 0.75, 0.42, 4.2, 0.4, 0.06, 0.4).a(
            dull,
            box,
            j % 2 ? '#3d7fc1' : '#d9432f',
            -2.2 + j * 2.2 + s * 0.94,
            0.68,
            4.2,
            0.05,
            0.5,
            0.4,
          );
      }
      q.end();
    }
    {
      const v = group(1946, 1822, 0, 2.95),
        q = kit(v);
      for (let i = 0; i < 4; i++) {
        const z = -4 + i * 3.2;
        for (const s of [-1, 1]) q.a(dull, cyl(0.06, 0.06, 2.5 - i * 0.45, 7), '#2f6fb0', s * 1.1 - 3, 1.25 - i * 0.22, z);
        q.a(dull, cyl(0.04, 0.04, 2.2, 6).rotateZ(Math.PI / 2), '#f2c14e', -3, 2.45 - i * 0.45, z);
      }
      q.end();
    }
    for (let i = 0; i < 22; i++) folkAt.push([X(1951) + rnd() * 9, 2.74, Z(1776) + rnd() * 66, rnd() * 6.28]);
    for (let i = 0; i < 16; i++) {
      const a = rnd() * 3.6 + 1.3,
        r = 20 + rnd() * 15;
      folkAt.push([X(1908) + Math.cos(a) * r, 2.96, Z(1803) + Math.sin(a) * r, a]);
    }
    // Temburong boat jetty: gangway, truss roof, striped posts, pontoon, long boats
    {
      const j = group(1942, 1691, 0, 0),
        q = kit(j),
        bl = '#3f86c4',
        tl = '#1f6e74';
      q.b(dull, '#8c8577', -17, 0.45, 0, 12, 0.5, 7).b(dull, '#3b3f41', -17, 0.2, 0, 12.3, 0.5, 7.3);
      planks2(q, -17, 0, 12, 6.9, 0.94);
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) q.a(dull, new T.TorusGeometry(0.34, 0.13, 6, 14), '#1e2022', -21.6 + i * 3.1, 0.55, s * 3.72);
      for (const x of [-22.4, -17, -11.6])
        for (const s of [-1, 1])
          q.b(dull, '#2b2f31', x, 0.98, s * 3.1, 0.6, 0.12, 0.12).b(dull, '#2b2f31', x, 0.98, s * 3.1, 0.16, 0.2, 0.16);
      for (let i = 0; i < 9; i++) q.a(dull, box, '#a9a394', -0.8 - i * 1.22, 2.95 - i * 0.224, 0, 0.06, 0.05, 2.3, 0, 0, 0.185);
      q.a(dull, box, '#c9c3b5', -5.8, 1.95, 0, 11.6, 0.16, 2.4, 0, 0, 0.185);
      for (const s of [-1, 1]) {
        q.a(dull, box, '#d9dcdb', -5.8, 2.95, s * 1.2, 11.6, 0.06, 0.06, 0, 0, 0.185);
        for (let i = 0; i < 7; i++) q.a(dull, box, '#d9dcdb', -0.6 - i * 1.75, 2.4 + (0.9 - i * 0.32), s * 1.2, 0.05, 1.1, 0.05);
      }
      for (const x of [-22, -17, -12, -6, 0])
        for (const z of [-3.2, 3.2]) {
          q.a(dull, cyl(0.2, 0.2, 5.4, 10), '#22292b', x, 4.3, z);
          for (let i = 0; i < 7; i++) q.a(dull, cyl(0.24, 0.24, 0.34, 10), i % 2 ? '#f4f4ee' : bl, x, 0.7 + i * 0.34, z);
        }
      for (const z of [-3.2, 3.2]) {
        q.a(dull, box, '#22292b', -11, 6.95, z, 23.5, 0.1, 0.1).a(dull, box, '#22292b', -11, 6.1, z, 23.5, 0.1, 0.1);
        for (let i = 0; i < 14; i++) q.a(dull, box, '#22292b', -22 + i * 1.7, 6.5, z, 0.07, 1.15, 0.07, 0, 0, i % 2 ? 0.9 : -0.9);
      }
      for (let i = 0; i < 9; i++) {
        const x = -22.5 + i * 2.9;
        q.b(dull, '#22292b', x, 6.62, 0, 0.1, 0.1, 6.6);
        for (const s of [-1, 1])
          q.a(dull, box, '#22292b', x, 7.1, s * 1.65, 0.09, 0.09, 3.5, s * 0.2).a(
            dull,
            box,
            '#22292b',
            x,
            6.95,
            s * 0.8,
            0.06,
            0.06,
            1.75,
            s * 0.5,
          );
        q.b(dull, '#22292b', x, 6.65, 0, 0.08, 0.8, 0.08);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 32; i++)
          q.a(dull, box, i % 2 ? '#27808a' : '#1a6269', -23.2 + i * 0.79, 7.56, s * 1.92, 0.1, 0.06, 4.28, s * 0.2);
      for (const s of [-1, 1]) q.b(dull, '#16545a', -11, 7.02, s * 4.02, 25, 0.16, 0.1);
      q.b(dull, '#1a6269', -11, 7.86, 0, 25.1, 0.12, 0.5);
      q.a(dull, box, tl, -11, 7.45, -1.9, 25, 0.14, 4.3, -0.2)
        .a(dull, box, tl, -11, 7.45, 1.9, 25, 0.14, 4.3, 0.2)
        .b(dull, '#f5f3ea', 1.2, 5.6, 0, 0.12, 1, 5);
      q.end();
      {
        const m = new T.Mesh(
          new T.PlaneGeometry(4.8, 0.92),
          mat(0xffffff, {
            roughness: 0.6,
            map: tex(768, 148, (c, w, h) => {
              c.fillStyle = '#f6f3e8';
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#1f6e74';
              c.fillRect(0, 0, w, 12);
              c.fillRect(0, h - 12, w, 12);
              c.textAlign = 'center';
              c.fillStyle = '#17494d';
              c.font = '800 56px "Barlow Semi Condensed",Arial,sans-serif';
              c.fillText('TEMBURONG BOAT JETTY', w / 2, 94, w - 50);
            }),
          }),
        );
        m.position.set(1.28, 6.1, 0);
        m.rotation.y = Math.PI / 2;
        j.add(m);
      }
      longBoat(j, -16.5, -5.4, 0.03, '#e2a52b', '#1f4f9a');
      longBoat(j, -17.5, 5.4, Math.PI - 0.04, '#a32a2c', '#2f74b8');
    }
  }
  const highLamp = [];
  function bridge() {
    const a = [X(1520), Z(1756)],
      b = [X(2085), Z(1822)],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      g = new T.Group();
    g.position.set(a[0], 0, a[1]);
    g.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    sc.add(g);
    g.updateMatrixWorld();
    const y = (x) => 6 + 15 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, x / L))), 0.7),
      N = 40,
      k = kit(g),
      tx = Math.hypot(X(1908) - a[0], Z(1801) - a[1]),
      cm = glow(marble({ emissive: 0xffdca0, roughness: 0.9 }, 0.06), 0.42),
      cc = '#c9c0ad',
      c2 = '#b8b0a0',
      c3 = '#d6cebd';
    for (let i = 0; i < N; i++) {
      const x0 = (L * i) / N,
        x1 = (L * (i + 1)) / N,
        r = Math.atan2(y(x1) - y(x0), x1 - x0),
        xm = (x0 + x1) / 2,
        ym = (y(x0) + y(x1)) / 2,
        l = (x1 - x0) / Math.cos(r) + 0.4;
      k.a(dull, box, c2, xm, ym + 0.55, 0, l, 0.6, 25, 0, 0, r)
        .a(dull, box, cc, xm, ym - 0.6, 0, l, 1.9, 15, 0, 0, r)
        .a(dull, box, '#4a4d4d', xm, ym + 0.9, 0, l, 0.14, 21, 0, 0, r)
        .a(dull, box, '#e9e7dc', xm, ym + 0.98, 0, l * 0.5, 0.03, 0.18, 0, 0, r);
      for (const s of [-1, 1])
        k.a(dull, box, c2, xm, ym - 0.15, s * 9.8, l, 0.5, 5.4, s * 0.28, 0, r)
          .a(dull, box, c3, xm, ym + 1.35, s * 12.2, l, 1, 0.35, 0, 0, r)
          .a(dull, box, '#cfd4d4', xm, ym + 2.15, s * 12.2, l, 0.08, 0.08, 0, 0, r);
      if (i % 3 == 1 && Math.abs(x0 - tx) > 44) {
        for (const s of [-4.6, 4.6]) k.a(dull, cyl(1.15, 1.15, y(x0) + 4, 16), cc, x0, y(x0) / 2 - 3.4, s);
        k.a(dull, box, cc, x0, y(x0) - 1.9, 0, 2.8, 1.3, 14);
      }
      if (i % 2 == 0)
        for (const s of [-1, 1]) {
          k.a(dull, cyl(0.09, 0.14, 8, 7), '#6d7276', xm, ym + 5, s * 12.2)
            .a(dull, box, '#6d7276', xm, ym + 9, s * 11.4, 0.12, 0.1, 1.9)
            .a(lampM, box, '#fff', xm, ym + 8.92, s * 10.7, 0.3, 0.1, 0.8);
          const q = g.localToWorld(q1.set(xm, ym + 8.7, s * 10.6));
          glowAt.push(q.x, q.y, q.z);
        }
      if (i % 2)
        for (const s of [-1, 1])
          k.a(dull, box, '#33383b', xm, ym + 2.6, s * 12.7, 0.08, 1.6, 0.08).a(dull, box, '#23282b', xm, ym + 3.6, s * 12.7, 0.5, 0.8, 0.4);
    }
    k.b(mar, '#b5aa94', L + 2, -3, 0, 12, y(L) + 3.1, 25).b(dull, c2, L + 30, -3, 0, 46, y(L) + 1.2, 25);
    // tower: two legs joining into one round shaft, a gallery ring and the gold dome
    const J = 54;
    for (const s of [-1, 1]) {
      const A = new T.Vector3(tx, -4, s * 18.5),
        B = new T.Vector3(tx, J + 3, s * 1.4),
        d = B.clone().sub(A),
        m = add(new T.CylinderGeometry(2.7, 3.3, d.length(), 20), cm0(cm), tx, (A.y + B.y) / 2, (A.z + B.z) / 2, g);
      m.quaternion.setFromUnitVectors(uy0, d.normalize());
    }
    k.a(
      cm,
      lathe(
        [
          [4.1, J - 5],
          [4.35, J],
          [3.9, J + 14],
          [3.45, J + 40],
          [3.3, J + 72],
          [3.5, J + 80],
          [4.3, J + 84.5],
          [5.2, J + 87.5],
        ],
        28,
        4,
      ),
      cc,
      tx,
      0,
      0,
    )
      .a(cm, cyl(5.7, 5.4, 1, 32), c3, tx, J + 88, 0)
      .a(cm, cyl(5.9, 5.9, 0.35, 32), cc, tx, J + 88.7, 0)
      .a(glassM, cyl(3.7, 3.7, 2.6, 24), '#fff', tx, J + 90, 0);
    for (let i = 0; i < 16; i++) {
      const q = (i * Math.PI) / 8;
      k.a(cm, box, c3, tx + Math.sin(q) * 3.75, J + 90, Math.cos(q) * 3.75, 0.36, 2.8, 0.36, 0, q, 0).a(
        dull,
        box,
        '#d7dcdd',
        tx + Math.sin(q) * 5.7,
        J + 89.4,
        Math.cos(q) * 5.7,
        0.08,
        1.1,
        0.08,
      );
    }
    k.a(dull, new T.TorusGeometry(5.7, 0.05, 4, 32).rotateX(Math.PI / 2), '#d7dcdd', tx, J + 89.95, 0).a(
      cm,
      cyl(4.4, 4.1, 0.6, 32),
      c3,
      tx,
      J + 91.6,
      0,
    );
    add(
      lathe(
        [
          [3.7, 0],
          [4.2, 1],
          [4.35, 2],
          [4.1, 3.3],
          [3.2, 4.8],
          [1.8, 6.1],
          [0.6, 7.1],
          [0.12, 7.8],
          [0.01, 8],
        ],
        40,
        4,
      ),
      mosaic,
      tx,
      J + 91.9,
      0,
      g,
    );
    add(cyl(0.04, 0.16, 3, 6), gold, tx, J + 101, 0, g);
    k.end();
    const v = [];
    for (const s of [-1, 1])
      for (let i = 2; i <= 15; i++)
        for (const d of [-1, 1]) {
          const x = tx + d * i * (d < 0 ? 21 : 10.5);
          if (x < 4 || x > L - 4) continue;
          v.push(tx, 72 + i * 4, s * 3.4, x, y(x) + 1.5, s * 11.6);
        }
    const cg = new flat();
    cg.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.add(new T.LineSegments(cg, new T.LineBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.85 })));
  }
  const q1 = new T.Vector3(),
    cm0 = (m) => (m == null ? white : (cm0.m ??= glow(mat(0xc9c0ad, { roughness: 0.9, emissive: 0xffdca0 }), 0.2)));
  // ---------- the mosques of the village
  function muhtadee() {
    // Al-Muhtadee Billah, Sungai Kebun: cream walls, white star roof, scalloped gold dome (as photographed in 2021)
    const g = group(1354, 1481, 2.69, DECK),
      k = kit(g),
      cw = '#f1e2b6',
      pe = '#c98f68',
      wh = '#f7f6f1',
      cm = glow(tinted(painted({ roughness: 0.8, emissive: 0xffdfa0 })), 0.36);
    k.b(dull, '#b9b1a1', 0, -3.6, 0, 33, 3.6, 33).b(dull, '#a9a294', 4, -3.6, -21, 52, 3.5, 40).b(cm, cw, 0, 0, -1, 27, 9, 25);
    for (let i = 0; i < 7; i++)
      carAt.push([
        ...((q) => [q.x, DECK - 0.08, q.z])(new T.Vector3(19, 0, -4 - i * 2.9).applyAxisAngle(uy0, g.rotation.y).add(g.position)),
        g.rotation.y,
        1,
        CARC[(rnd() * 12) | 0],
      ]);
    for (const s of C4) {
      const f = k.f(s, s == 0 ? 11.5 : s == Math.PI ? 13.5 : 13.5, 0, s == 0 ? 0 : s == Math.PI ? 0 : -1);
      for (const u of [-12.8, -8.4, -4.2, 4.2, 8.4, 12.8]) f(cm, box, pe, u, 4.5, 0.08, 0.62, 9, 0.34);
      for (const u of [-6.3, 0, 6.3]) {
        f(glassM, win(2.4, 5.6), '#fff', u, 1.2, 0.05);
        f(cm, trim(2.4, 5.6, 0.24, 0.2), pe, u, 1.2);
      }
      for (const u of [-10.6, 10.6]) {
        f(glassM, win(1.6, 4.2), '#fff', u, 1.6, 0.05);
        f(cm, trim(1.6, 4.2, 0.18, 0.16), wh, u, 1.6);
      }
    }
    // roof: sixteen-point star, eaves dipping at the corners
    {
      const v = [],
        uv = [],
        E = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + Math.PI / 4,
          c = i % 4 == 0,
          m = i % 4 == 2,
          r = c ? 22.5 : m ? 18 : 17.2;
        E.push([Math.sin(a) * r, c ? 7.2 : m ? 10.6 : 8.3, Math.cos(a) * r]);
      }
      const T0 = 6,
        Y = 15.4,
        top = (i) => {
          const a = (i * Math.PI) / 8 + Math.PI / 4;
          return [Math.sin(a) * T0, Y + (i % 2 ? 0.0 : 0.25), Math.cos(a) * T0];
        };
      for (let i = 0; i < 16; i++) {
        const j = (i + 1) % 16,
          a = E[i],
          b = E[j],
          c = top(i),
          d = top(j);
        v.push(...a, ...b, ...c, ...b, ...d, ...c);
        uv.push(i * 4, 0, i * 4 + 4, 0, i * 4 + 1.4, 1, i * 4 + 4, 0, i * 4 + 2.6, 1, i * 4 + 1.4, 1);
        const lo = (p) => [p[0] * 0.97, p[1] - 0.85, p[2] * 0.97];
        v.push(...lo(a), ...lo(b), ...a, ...lo(b), ...b, ...a);
        uv.push(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      }
      const r = new flat();
      r.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      r.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      r.computeVertexNormals();
      add(
        r,
        mat(0xffffff, {
          side: T.DoubleSide,
          roughness: 0.45,
          map: tex(256, 16, (q, w, h) => {
            q.fillStyle = '#f8f8f5';
            q.fillRect(0, 0, w, h);
            for (let x = 0; x < w; x += 32) {
              q.fillStyle = '#b9bdbd';
              q.fillRect(x, 0, 3, h);
              q.fillStyle = '#fff';
              q.fillRect(x + 3, 0, 3, h);
            }
          }),
        }),
        0,
        0,
        0,
        g,
      );
    }
    k.a(cm, cyl(5.4, 6.4, 1.2, 32), wh, 0, 15.4, 0).a(
      glassM,
      lathe(
        [
          [5.9, 0],
          [5.7, 1.6],
          [4.8, 3.4],
          [3, 4.9],
          [0.1, 5.6],
        ],
        32,
        3,
      ),
      '#fff',
      0,
      15.7,
      0,
    );
    {
      const v = [],
        n = 8,
        Q = (t, p) => {
          const a = (t * Math.PI) / 4,
            r = 6.5 * Math.cos(p),
            q = 1 + 0.03 * Math.cos((t - Math.floor(t) - 0.5) * Math.PI * 2) * -1;
          return [Math.sin(a) * r * q, 6.3 * Math.sin(p), Math.cos(a) * r * q];
        },
        lo = (t) => {
          const u = Math.abs(t - Math.floor(t) - 0.5) * 2;
          return 0.46 * Math.sqrt(Math.max(0, 1 - u * u));
        };
      for (let i = 0; i < n * 10; i++)
        for (let j = 0; j < 10; j++) {
          const t0 = i / 10,
            t1 = (i + 1) / 10,
            P = (t, j) => {
              const l = lo(t >= Math.floor(t0) + 1 ? Math.floor(t0) + 0.99999 : t);
              return Q(t, l + ((Math.PI / 2 - l) * j) / 10);
            },
            A = P(t0, j),
            B = P(t1, j),
            C = P(t0, j + 1),
            D = P(t1, j + 1);
          v.push(...A, ...B, ...C, ...B, ...D, ...C);
        }
      const s = new flat();
      s.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      s.computeVertexNormals();
      const m = gold.clone();
      m.side = T.DoubleSide;
      golds.push(m);
      add(s, m, 0, 15.7, 0, g);
    }
    const moon = (x, y, z, s) =>
      k
        .a(gold, new T.TorusGeometry(0.62, 0.1, 6, 18, 4.6).rotateZ(1.9), '#fff', x, y + 1.7 * s, z, s)
        .a(gold, cyl(0.04, 0.07, 1.5, 6), '#fff', x, y + 0.5 * s, z, s);
    moon(0, 22, 0, 1.2);
    // minaret
    {
      const x = 12.5,
        z = -12.5;
      k.a(cm, oct, pe, x, 10.5, z, 2, 21, 2);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        k.a(cm, box, cw, x + Math.sin(a) * 1.87, 10.5, z + Math.cos(a) * 1.87, 0.7, 20, 0.06, 0, a, 0)
          .a(cm, arcade(1, 2.05, 1.3, 2.6, 3.6, 0.3), pe, x + Math.sin(a) * 2.5, 21.9, z + Math.cos(a) * 2.5, 1, 1, 1, 0, a, 0)
          .a(cm, box, wh, x + Math.sin(a) * 2.75, 22.4, z + Math.cos(a) * 2.75, 1.9, 0.7, 0.08, 0, a, 0);
      }
      k.a(cm, cyl(3, 2.1, 1.5, 8).rotateY(Math.PI / 8), pe, x, 21.2, z)
        .a(cm, cyl(2.5, 3.1, 0.5, 8).rotateY(Math.PI / 8), wh, x, 25.7, z)
        .a(
          gold,
          lathe(
            [
              [1.5, 0],
              [1.72, 0.9],
              [1.6, 2.2],
              [1, 4],
              [0.3, 5.3],
              [0.02, 5.9],
            ],
            8,
          ),
          '#fff',
          x,
          26,
          z,
        );
      moon(x, 31.6, z, 0.8);
      for (const s of [-1, 1]) k.a(dull, cyl(0.35, 0.2, 0.5, 8).rotateX(Math.PI / 2), '#f5f5f0', x + s * 0.8, 23.6, z + 2.2);
    }
    // river side: latticed porch over the water, steps, rails, boat shelter
    k.b(cm, pe, -6.6, -1, 15.4, 17, 0.7, 9).b(cm, pe, -6.6, 3.6, 15.4, 17, 1, 9);
    for (const x of [-15, -10.8, -6.6, -2.4, 1.8]) k.b(cm, pe, x, -1, 19.6, 0.7, 5, 0.5);
    for (const x of [-12.9, -8.7, -4.5, -0.3]) k.b(dull, '#1f2326', x, 0, 19.5, 3.6, 3.5, 0.1);
    for (let i = 0; i < 60; i++) k.b(dull, '#4a5156', -14.7 + i * 0.28, 0, 19.58, 0.03, 3.5, 0.03);
    for (const z of [12, 15.8]) k.b(dull, '#1f2326', -15, 0, z, 0.1, 3.5, 3.2);
    for (const x of [-14, -9, -4, 1]) k.a(dull, cyl(0.4, 0.4, 5, 10), '#7c7466', x, -3, 18);
    k.b(cm, wh, 6.5, 4.1, 14.5, 9, 0.18, 6).b(cm, wh, 6.5, 3.9, 17.4, 9, 0.4, 0.16);
    for (const x of [2.6, 6.5, 10.4]) k.b(cm, pe, x, 0, 17.2, 0.3, 4, 0.3);
    for (let i = 0; i < 9; i++) k.b(dull, i % 2 ? '#8f887b' : '#a19a8c', 14.6, -0.4 - i * 0.42, 15.5 + i * 0.72, 13, 0.42, 1.6);
    for (const x of [8.3, 14.6, 20.9]) {
      k.a(dull, box, wh, x, 0.5 - 1.3, 18.6, 0.12, 0.14, 7.2, 0.53);
      k.a(dull, box, wh, x, 0.95 - 1.3, 18.6, 0.14, 0.16, 7.2, 0.53);
      for (let i = 0; i < 4; i++) k.b(dull, wh, x, -0.3 - i * 1.05, 15.6 + i * 1.8, 0.16, 1.2, 0.16);
    }
    {
      const x = 23.5,
        z = 13.5;
      for (const a of [-2.2, 2.2]) for (const b of [-1.9, 1.9]) k.b(dull, '#b5714a', x + a, -0.2, z + b, 0.42, 3.6, 0.42);
      k.a(dull, prism(0), '#a5352b', x, 3.3, z, 6.4, 2.7, 5.8);
      for (let i = 0; i < 14; i++) k.a(dull, box, '#8c2a22', x - 3 + i * 0.46, 3.2, z + 2.9, 0.3, 0.36, 0.06);
      k.b(dull, '#b9b1a1', x, -3, z, 6, 2.9, 6);
    }
    k.end();
    const w = (x, z) => {
      const q = q1.set(x, 0, z).applyAxisAngle(uy0, g.rotation.y).add(g.position);
      return [q.x, q.z];
    };
    for (const [x, z, h] of [
      [-1, 23, 6],
      [5.5, 19.5, 5],
      [16, 12, 5.5],
      [19, 8, 6],
      [-17, -8, 7],
    ]) {
      const [a, b] = w(x, z);
      palmAt.push([a, h == 6 && x < 0 ? 1.2 : DECK - 0.2, b, h]);
    }
  }
  function tamoi() {
    // the crown prince's mosque at Tamoi: cream walls, slate roofs, green domes, four tall minarets
    const g = group(290, 1215, -0.36, Math.max(DECK, hAt(290, 1215))),
      k = kit(g),
      cw = '#f6efdc',
      yl = '#e7d28c',
      br = '#a3623f',
      sl = '#59636a',
      gn = glow(tinted(painted({ roughness: 0.35, metalness: 0.15, emissive: 0xd8ffe8 })), 0.6),
      gc = '#1f7a52',
      cm = glow(marble({ emissive: 0xffe0a0 }, 0.04), 0.34);
    k.b(dull, '#cfc6b4', 0, -2.4, 0, 56, 2.5, 56).b(cm, '#fff', 0, 0, 0, 40, 1, 40).b(cm, '#efe6d0', 0, 0.8, 0, 33, 6, 33);
    for (const s of C4) {
      const f = k.f(s, 16.5),
        o = k.f(s, 20);
      for (let i = -4; i <= 4; i++) {
        f(glassM, win(2.3, 4.4), '#fff', i * 3.4, 1.1, 0.04);
        f(cm, trim(2.3, 4.4, 0.22, 0.2), cw, i * 3.4, 1.1);
      }
      o(cm, arcade(9, 4.3, 3.3, 5, 6.2, 0.5), cw, 0, 1, -0.5);
      o(cm, box, cw, 0, 7.7, -0.1, 40.4, 1.5, 0.6);
      for (let i = 0; i < 30; i++) o(cm, star8, br, -19 + i * 1.31, 7.7, 0.2, 0.5, 0.5, 0.6);
      for (let i = 0; i < 10; i++) o(cm, box, '#e8b99a', -19.35 + i * 4.3, 1.9, 0.02, 0.9, 1.8, 0.5);
      o(cm, box, cw, 0, 5, 3.2, 7.6, 8.4, 6).valueOf();
      o(glassM, win(4.2, 5.6), '#fff', 0, 1, 6.25);
      o(cm, trim(4.2, 5.6, 0.4, 0.4), yl, 0, 1, 6.2);
      o(glassG, win(2.4, 2.6), '#fff', 0, 7, 6.25);
      for (let i = 0; i < 5; i++) o(cm, star8, br, -2.8 + i * 1.4, 9.4, 6.2, 0.5, 0.5, 0.6);
    }
    k.ring(cm, cw, 0, 0, 40.2, 40.2, 8.4, 1.3, 1.2, 0.35);
    const fr = (a, b, h, y, c) => k.a(dull, cyl(b * 1.414, a * 1.414, h, 4).rotateY(Math.PI / 4), c, 0, y + h / 2, 0);
    fr(19.6, 11.6, 5.6, 7.8, sl);
    k.b(cm, cw, 0, 13, 0, 23.6, 1.7, 23.6);
    for (const s of C4) {
      const f = k.f(s, 11.8);
      for (let i = 0; i < 16; i++) f(cm, star8, br, -10.9 + i * 1.45, 13.9, 0, 0.5, 0.5, 0.6);
      for (const p of [
        [19.6, 11.6, 5.6, 7.8],
        [11.2, 5, 5, 14.7],
      ])
        for (let i = 1; i < 9; i++) {
          const t = i / 9,
            r = p[0] + (p[1] - p[0]) * t,
            m = k.f(s, r);
          m(dull, box, '#48525a', 0, p[3] + p[2] * t, 0.02, r * 2, 0.07, 0.14);
        }
    }
    k.ring(cm, cw, 0, 0, 23.4, 23.4, 14.7, 1.15, 1, 0.3);
    fr(11.2, 5, 5, 14.7, sl);
    k.a(cm, cyl(4.7, 5.2, 1.3, 32), cw, 0, 20.2, 0);
    for (let i = 0; i < 22; i++) {
      const a = (i * Math.PI) / 11;
      k.a(cm, mer, yl, Math.sin(a) * 4.7, 20.8, Math.cos(a) * 4.7, 1, 1.25, 0.25, 0, a, 0);
    }
    k.a(cm, cyl(4, 4, 1.5, 32), cw, 0, 21.4, 0)
      .a(
        gn,
        lathe(
          [
            [4, 0],
            [4.35, 1],
            [4.2, 2.4],
            [3.4, 4.1],
            [2, 5.4],
            [0.7, 6.3],
            [0.15, 7],
          ],
          36,
          4,
        ),
        gc,
        0,
        22,
        0,
      )
      .a(gold, ball, '#fff', 0, 29.2, 0, 0.36)
      .a(gold, cyl(0.03, 0.12, 2.4, 6), '#fff', 0, 30.4, 0)
      .a(gold, star8, '#fff', 0, 31.6, -0.05, 0.4, 0.4, 0.5);
    const bulb = lathe(
        [
          [0.82, 0],
          [1.02, 0.45],
          [1, 0.95],
          [0.75, 1.45],
          [0.3, 1.85],
          [0.04, 2.05],
        ],
        20,
      ),
      tw = (x, z, y, h, r, sm) => {
        k.a(cm, oct, cw, x, y + h / 2, z, r, h, r);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          k.a(cm, box, '#fffaf0', x + Math.sin(a) * r * 0.98, y + h / 2, z + Math.cos(a) * r * 0.98, r * 0.16, h, r * 0.16, 0, a, 0);
        }
        for (const [q, e] of sm
          ? [[1, 1.25]]
          : [
              [0.06, 1.75],
              [0.2, 1.5],
              [0.74, 1.4],
              [1, 1.3],
            ]) {
          k.a(cm, cyl(r * e * 1.12, r * e * 0.86, r * 0.5, 16), yl, x, y + h * q, z);
          for (let i = 0; i < 10; i++) {
            const a = i * 0.628;
            k.a(cm, mer, cw, x + Math.sin(a) * r * e, y + h * q + r * 0.22, z + Math.cos(a) * r * e, r * 0.58, r * 0.72, 0.12, 0, a, 0);
          }
        }
        k.a(cm, oct, cw, x, y + h + r * 1.1, z, r * 0.78, r * 2.2, r * 0.78);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          k.a(
            glassM,
            box,
            '#fff',
            x + Math.sin(a) * r * 0.74,
            y + h + r * 1.15,
            z + Math.cos(a) * r * 0.74,
            r * 0.28,
            r * 1.2,
            0.05,
            0,
            a,
            0,
          );
        }
        k.a(cm, cyl(r * 0.98, r * 0.8, r * 0.28, 16), yl, x, y + h + r * 2.2, z)
          .a(gn, bulb, gc, x, y + h + r * 2.3, z, r * 0.92)
          .a(gold, cyl(0.03, 0.09, r * 1.5, 5), '#fff', x, y + h + r * 4.8, z);
      };
    for (const x of [-20.6, 20.6])
      for (const z of [-20.6, 20.6]) {
        k.b(cm, cw, x, 0, z, 6.4, 7.5, 6.4);
        k.ring(cm, yl, x, z, 6.4, 6.4, 7.5, 1.2, 0.9, 0.3);
        for (const s of C4) {
          k.f(s, 3.2, x, z)(glassM, win(1.6, 4), '#fff', 0, 1.6, 0.04);
          k.f(s, 3.2, x, z)(cm, trim(1.6, 4, 0.2, 0.2), yl, 0, 1.6);
        }
        tw(x, z, 7.5, 25, 1.75);
      }
    for (const s of C4)
      for (const u of [-3.5, 3.5]) {
        const c = Math.cos(s),
          e = Math.sin(s);
        tw(c * u + e * 26, -e * u + c * 26, 9.2, 2.2, 0.62, 1);
      }
    for (const x of [-11.6, 11.6]) for (const z of [-11.6, 11.6]) tw(x, z, 14.6, 3, 0.8, 1);
    for (const s of C4) {
      const c = Math.cos(s),
        e = Math.sin(s);
      k.a(dull, box, '#a4745c', e * 30, 0.12, c * 30, s % Math.PI ? 10 : 5, 0.06, s % Math.PI ? 5 : 10);
    }
    k.end();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283 + 0.2;
      if (Math.abs(Math.sin(a * 2)) < 0.25) continue;
      palmAt.push([
        g.position.x + Math.cos(a) * 35,
        hAt(290 + Math.cos(a) * 29, 1215 + Math.sin(a) * 29),
        g.position.z + Math.sin(a) * 35,
        6 + rnd() * 3,
      ]);
    }
  }
  // ---------- everything placed along the way
  function palms2() {
    const L = palmAt.filter((p) => p[1] > 0.4),
      tr = [];
    for (let i = 0; i < 5; i++)
      tr.push([
        cyl(0.15 - 0.012 * i, 0.17 - 0.012 * i, 0.21, 7),
        i % 2 ? '#a59a84' : '#93876f',
        Math.sin((i / 5) * 1.2) * 0.12,
        0.1 + i * 0.2,
        0,
      ]);
    rnd();
    spread(
      fuse(tr),
      painted({ roughness: 1 }),
      L.map((p) => [p[0], p[1], p[2], (p[0] * 3) % 6.28, [1.25, p[3], 1.25]]),
      { cast: true },
    );
    const v = [];
    for (let f = 0; f < 15; f++) {
      const a = f * 2.39996,
        el = f < 5 ? 1.05 : f < 10 ? 0.55 : 0.08,
        l = f < 5 ? 2.5 : 3.1,
        c = Math.cos(a),
        s = Math.sin(a),
        pt = (t, o, d) => {
          const r = l * Math.sin(Math.min(1.5, t * 1.35)) * Math.cos(el * 0.75),
            y = l * (Math.sin(el) * t - 0.62 * t * t * (1.5 - el * 0.55));
          return [c * r - s * o, y + d, s * r + c * o];
        };
      const K = 8;
      for (let i = 0; i < K; i++) {
        const t0 = i / K,
          t1 = (i + 1) / K,
          w = (t) => 0.62 * Math.sin(Math.PI * Math.pow(t * 0.96 + 0.04, 0.6));
        for (const e of [-1, 1]) {
          const A = pt(t0, 0, 0),
            B = pt(t1, 0, 0),
            C = pt(Math.min(1, t0 + 0.2), e * w(t0 + 0.06), -0.16 - 0.26 * w(t0));
          v.push(...(e > 0 ? [...A, ...C, ...B] : [...A, ...B, ...C]));
        }
      }
    }
    const g = new flat();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    {
      const q = g.attributes.normal;
      for (let i = 0; i < q.count; i++) {
        const y = Math.abs(q.getY(i)) * 0.6 + 0.55;
        q.setXYZ(i, q.getX(i) * 0.5, y, q.getZ(i) * 0.5);
      }
    }
    spread(
      g,
      mat(0xffffff, { side: T.DoubleSide, roughness: 0.75 }),
      L.map((p, i) => [
        p[0] + Math.cos((p[0] * 3) % 6.28) * 0.14,
        p[1] + p[3] * 0.985,
        p[2],
        i * 1.7,
        0.85 + p[3] * 0.035,
        ['#6f9a44', '#7fa850', '#5f8a3c'][i % 3],
      ]),
      { cast: true },
    );
    spread(
      fuse([0, 1, 2, 3, 4].map((i) => [ball, i % 2 ? '#c48a3a' : '#8f9a3c', Math.cos(i * 1.3) * 0.2, -0.1, Math.sin(i * 1.3) * 0.2, 0.13])),
      painted(),
      L.filter((_, i) => i % 3 == 0).map((p) => [p[0] + 0.1, p[1] + p[3] * 0.97, p[2]]),
    );
  }
  function dressing() {
    palms2();
    // foliage from small cards of leaves, lit as if the whole crown were round
    const lt = tex(128, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 46; i++) {
          const a = rnd() * 6.28,
            r = Math.sqrt(rnd()) * 50,
            v = (150 + rnd() * 105) | 0;
          g.fillStyle = `rgb(${v},${v},${(v * 0.86) | 0})`;
          g.save();
          g.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
          g.rotate(rnd() * 6.28);
          g.beginPath();
          g.ellipse(0, 0, 12, 5.2, 0, 0, 7);
          g.fill();
          g.restore();
        }
      }),
      lm = mat(0xffffff, { map: lt, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.95, vertexColors: true });
    const crown = (n, z, sd) => {
      const p = [],
        m = [],
        u = [],
        c = [],
        o = new T.Object3D(),
        r = (
          (s) => () =>
            (s = (s * 16807) % 2147483647) / 2147483647
        )(sd),
        v = new T.Vector3();
      for (let i = 0; i < n; i++) {
        const y = 1 - (2 * (i + 0.5)) / n,
          a = i * 2.39996,
          q = Math.sqrt(1 - y * y),
          k = 0.5 + 0.5 * r(),
          d = [Math.cos(a) * q * k, y * k, Math.sin(a) * q * k];
        o.position.set(...d);
        o.rotation.set(r() * 6, r() * 6, r() * 6);
        o.scale.setScalar(z * (0.75 + r() * 0.5));
        o.updateMatrix();
        const t = 0.6 + 0.4 * Math.min(1, Math.max(0, d[1] * 0.7 + 0.6)) * (0.85 + r() * 0.3);
        for (const [x, w] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          v.set(x, w, 0).applyMatrix4(o.matrix);
          p.push(v.x, v.y, v.z);
          m.push(d[0], d[1] * 0.8 + 0.35, d[2]);
          u.push(x * 0.5 + 0.5, w * 0.5 + 0.5);
          c.push(t, t, t);
        }
      }
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(m, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      return g;
    };
    spread(crown(20, 0.62, 5), lm, shrubAt);
    spread(
      crown(84, 0.42, 11),
      lm,
      treeAt.map((t) => [t[0], t[1] + t[3] * 1.2, t[2], t[0] % 6, [t[3] * 0.66, t[3] * 0.56, t[3] * 0.66], t[4]]),
      { cast: true },
    );
    spread(
      cyl(0.05, 0.085, 1, 5),
      mat(0x7a6652, { roughness: 1 }),
      treeAt.map((t) => [t[0], t[1] + t[3] * 0.42, t[2], 0, [t[3] * 0.5, t[3] * 0.95, t[3] * 0.5]]),
    );
    spread(box, mat(0xffffff, { roughness: 0.4, metalness: 0.2 }), barAt, { mir: 1 });
    spread(box, mat(0xffffff), kerbAt);
    spread(carGeo(), painted({ roughness: 0.32, metalness: 0.25 }), carAt, { cast: true });
    // small black garden lamps and tall road lights
    spread(
      fuse([
        [cyl(0.16, 0.2, 0.3, 10), '#2a2d30', 0, 0.15, 0],
        [cyl(0.045, 0.06, 3.6, 8), '#2a2d30', 0, 2, 0],
        [cyl(0.16, 0.1, 0.14, 10), '#2a2d30', 0, 3.82, 0],
        [new T.ConeGeometry(0.34, 0.26, 10), '#2a2d30', 0, 4.4, 0],
      ]),
      painted({ roughness: 0.5 }),
      gardenLamps,
    );
    spread(
      cyl(0.24, 0.14, 0.42, 10),
      lampM,
      gardenLamps.map((p) => [p[0], p[1] + 4.08, p[2]]),
    );
    for (const p of gardenLamps) glowAt.push(p[0], p[1] + 4.1, p[2]);
    for (const [l, o] of [
      [res.w, -5.6],
      [res.e, 5.6],
    ])
      for (let i = 3; i < l.length; i += 5) {
        const p = l[i],
          A = off(p, o);
        highLamp.push([A[0], p.y, A[1], yaw(p) + (o > 0 ? 0 : Math.PI)]);
      }
    spread(
      fuse([
        [cyl(0.08, 0.14, 10, 7), '#8b9196', 0, 5, 0],
        [box, '#8b9196', 0, 10, -0.9, 0.1, 0.1, 1.9],
        [box, '#6f757a', 0, 10, -1.9, 0.3, 0.14, 0.8],
      ]),
      painted(),
      highLamp,
    );
    spread(
      box,
      lampM,
      highLamp.map((p) => [p[0] - Math.sin(p[3]) * 1.9, p[1] + 9.9, p[2] - Math.cos(p[3]) * 1.9, p[3], [0.24, 0.06, 0.7]]),
    );
    for (const p of highLamp) glowAt.push(p[0] - Math.sin(p[3]) * 1.9, p[1] + 9.8, p[2] - Math.cos(p[3]) * 1.9);
    {
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(glowAt, 3));
      const p = new T.Points(g, lamps.material);
      p.frustumCulled = false;
      lamps.add(p);
    }
    folkAt.forEach((p, i) => p.push(1));
    if (folk)
      folk.forEach(([c, s], w) => {
        const l = folkAt.filter((_, i) => i % 2 == w),
          cs = ['#d8412f', '#f2c14e', '#2f6690', '#f4f1ea', '#3a7d44', '#8a5aa5', '#e58fb0', '#31404a', '#4fa3a5'];
        spread(
          c,
          mat(0xffffff, { vertexColors: true }),
          l.map((p, i) => [...p.slice(0, 5), cs[(i * 5 + w * 2) % 9]]),
        );
        spread(s, painted(), l);
      });
  }
  // ---------- joggers, traffic, pedal carts and kites
  const life = { run: [], car: [], cart: [], kite: [] };
  function startLife() {
    const way = [
      [res.l, 10],
      [res.l, 10],
      [res.l, 10],
      [res.loop, 3],
      [park.rw, 4],
      [park.bl, 10],
      [res.wh, 5],
    ];
    for (let i = 0; i < 56; i++) {
      const [l, w] = way[i % 7];
      life.run.push({
        l,
        s: rnd() * 2 * l.L,
        v: i % 5 == 4 ? 1.2 + rnd() * 0.3 : 2.3 + rnd() * 1.3,
        o: l == res.l ? -3.8 + rnd() * 8 : (rnd() - 0.5) * (w * 0.8),
        f: rnd() * 6,
        y: l == park.rw ? 2.72 : 2.96,
        w: i % 3 == 0,
      });
    }
    const n = life.run.length,
      c = ['#2b6fd0', '#e0533d', '#23a06a', '#f2c14e', '#222831', '#f4f4f2', '#8a4fb0', '#ef7fa6'],
      b = fuse([
        [pill(0.17, 0.34), '#fff', 0.02, 1.2, 0, 1, 1, 1.15],
        [ball, '#fff', -0.02, 0.98, 0, 0.17, 0.14, 0.18],
      ]),
      h = fuse([
        [ball, '#a5724c', 0.06, 1.68, 0, 0.13, 0.16, 0.125],
        [ball, '#1d1a18', -0.01, 1.74, 0, 0.145, 0.13, 0.14],
        [cyl(0.06, 0.07, 0.14, 7), '#a5724c', 0.03, 1.5, 0],
      ]),
      leg = fuse([
        [pill(0.075, 0.32), '#252a33', 0, -0.22, 0],
        [pill(0.055, 0.3), '#a5724c', -0.03, -0.62, 0],
        [box, '#f3f3f0', 0.05, -0.85, 0, 0.26, 0.09, 0.1],
      ]),
      arm = fuse([
        [pill(0.048, 0.2), '#fff', 0, -0.14, 0],
        [pill(0.04, 0.18), '#a5724c', 0.1, -0.3, 0, 1, 1, 1, 0, 0, 1.2],
      ]);
    const I = (g, m, k, f) => inst(g, m, k, f || (() => null), { cast: false, dyn: 1 });
    life.rb = I(b, painted(), n, (k) => c[(k * 5) % 8]);
    life.rh = I(h, painted(), n);
    life.rl = I(leg, painted(), n * 2);
    life.ra = I(arm, painted(), n * 2, (k) => c[((k >> 1) * 5) % 8]);
    for (let i = 0; i < 16; i++) {
      const l = i % 2 ? res.w : res.e;
      life.car.push({ l, s: rnd() * l.L, v: (i % 2 ? -1 : 1) * (11 + rnd() * 5), o: i % 4 < 2 ? 1.7 : -1.7 });
    }
    for (let i = 0; i < 18; i++) {
      const e = i % 2 ? -1 : 1;
      life.car.push({ l: res.m, s: ((i + rnd() * 0.6) / 18) * res.m.L, v: -e * (7 + rnd() * 3), o: e * (i % 4 < 2 ? 3.6 : 5.6) });
    }
    life.cm = I(carGeo(), painted({ roughness: 0.32, metalness: 0.25 }), 34, (k) => CARC[(k * 7) % 12]);
    life.cm.castShadow = true;
    for (let i = 0; i < 5; i++) life.cart.push({ l: park.bl, s: rnd() * 2 * park.bl.L, v: 1.9 + rnd() * 0.5, o: -3 + i * 1.3 });
    life.pm = I(park.cartG, painted(), 5);
    const kg = new flat();
    kg.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          0, 1.1, 0, -0.9, 0, -0.16, 0, -1.2, 0, 0, 1.1, 0, 0, -1.2, 0, 0.9, 0, -0.16, -0.05, -1.2, 0, 0.1, -2.6, 0.1, 0.05, -1.2, 0, 0.1,
          -2.6, 0.1, -0.12, -4, 0.1, 0.16, -2.6, 0.1,
        ],
        3,
      ),
    );
    kg.computeVertexNormals();
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39,
        r = 14 + i * 5;
      life.kite.push({ x: X(835) + Math.cos(a) * r, z: Z(805) + Math.sin(a) * r, h: 34 + i * 5, p: i * 1.7 });
    }
    life.km = I(
      kg,
      mat(0xffffff, { side: T.DoubleSide, roughness: 0.8 }),
      9,
      (k) => ['#e0453a', '#f2c14e', '#3f8fd0', '#4aa35a', '#e07fb0', '#f28a3a'][k % 6],
    );
    const sv = new flat();
    sv.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9 * 6), 3));
    life.ks = new T.LineSegments(sv, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
    life.ks.frustumCulled = false;
    sc.add(life.ks);
    moveLife(0, 0);
  }
  const mA = new T.Matrix4(),
    mB = new T.Matrix4();
  function moveLife(dt, t) {
    if (!life.rb) return;
    const R = life.run;
    R.forEach((p, k) => {
      p.s = (p.s + p.v * dt) % (2 * p.l.L);
      const bk = p.s > p.l.L,
        q = onLine(p.l, bk ? 2 * p.l.L - p.s : p.s),
        A = off(q, p.o),
        run = p.v > 2,
        ph = t * (run ? 9.2 : 6) + p.f,
        am = run ? 0.85 : 0.42;
      O.rotation.order = 'YXZ';
      O.position.set(A[0], p.y + (run ? Math.abs(Math.sin(ph)) * 0.07 : 0), A[1]);
      O.rotation.set(0, yaw(q) + (bk ? Math.PI : 0), run ? -0.1 : 0);
      O.scale.setScalar(1);
      O.updateMatrix();
      life.rb.setMatrixAt(k, O.matrix);
      life.rh.setMatrixAt(k, O.matrix);
      mB.copy(O.matrix);
      O.rotation.order = 'XYZ';
      for (const s of [0, 1]) {
        const w = Math.sin(ph + s * Math.PI) * am;
        O.position.set(0, 0.93, s ? 0.1 : -0.1);
        O.rotation.set(0, 0, w);
        O.updateMatrix();
        life.rl.setMatrixAt(k * 2 + s, mA.multiplyMatrices(mB, O.matrix));
        O.position.set(0.02, 1.42, s ? 0.23 : -0.23);
        O.rotation.set(0, 0, -w * 1.05);
        O.updateMatrix();
        life.ra.setMatrixAt(k * 2 + s, mA.multiplyMatrices(mB, O.matrix));
      }
    });
    life.car.forEach((p, k) => {
      p.s = (p.s + p.v * dt + p.l.L) % p.l.L;
      const q = onLine(p.l, p.s),
        A = off(q, p.o),
        e = Math.min(1, Math.min(p.s, p.l.L - p.s) / 9);
      O.position.set(A[0], q.y + 0.02, A[1]);
      O.rotation.set(0, yaw(q) + (p.v < 0 ? Math.PI : 0), 0);
      O.scale.setScalar(Math.max(0.001, e));
      O.updateMatrix();
      life.cm.setMatrixAt(k, O.matrix);
    });
    life.cart.forEach((p, k) => {
      p.s = (p.s + p.v * dt) % (2 * p.l.L);
      const bk = p.s > p.l.L,
        q = onLine(p.l, Math.min(p.l.L - 6, Math.max(6, bk ? 2 * p.l.L - p.s : p.s))),
        A = off(q, p.o);
      O.position.set(A[0], 2.97, A[1]);
      O.rotation.set(0, yaw(q) + (bk ? Math.PI : 0), 0);
      O.scale.setScalar(1);
      O.updateMatrix();
      life.pm.setMatrixAt(k, O.matrix);
    });
    const a = life.ks.geometry.attributes.position;
    life.kite.forEach((p, k) => {
      const x = p.x + 16 + Math.sin(t * 0.5 + p.p) * 5,
        y = p.h + Math.sin(t * 0.8 + p.p * 2) * 3,
        z = p.z + 12 + Math.cos(t * 0.43 + p.p) * 5;
      O.position.set(x, y, z);
      O.rotation.set(0.5 + Math.sin(t * 1.3 + p.p) * 0.15, -0.8, Math.sin(t * 1.1 + p.p) * 0.3);
      O.scale.setScalar(1.15);
      O.updateMatrix();
      life.km.setMatrixAt(k, O.matrix);
      a.setXYZ(k * 2, p.x, 3.4, p.z);
      a.setXYZ(k * 2 + 1, x, y, z);
    });
    a.needsUpdate = true;
    life.wire.visible = !far_;
    life.km.visible = night < 0.25 && !far_;
    life.ks.visible = life.km.visible && Math.hypot(cam.position.x - X(838), cam.position.z - Z(800)) < 330;
    O.scale.setScalar(1);
    O.rotation.set(0, 0, 0);
    for (const m of [life.rb, life.rh, life.rl, life.ra, life.cm, life.pm, life.km]) m.instanceMatrix.needsUpdate = true;
  }
  // ---------- city waterfront: Dermaga Diraja (the Royal Wharf), Jalan McArthur and the buildings behind
  const MCA = [
    [964.7, 511],
    [964.7, 563.9],
    [965.1, 606.1],
    [966.4, 639.9],
    [964.7, 661],
    [958.3, 678],
    [946.5, 691.9],
    [931.7, 703.3],
    [916.9, 716],
    [907.3, 730.8],
    [904.3, 749.8],
    [910.6, 768.4],
    [926.6, 792.4],
    [958.8, 839.3],
    [971.8, 857],
    [978.2, 867.5],
    [985.4, 875.5],
    [995.1, 877.5],
    [1005.6, 874.5],
    [1015, 868.5],
    [1042, 853],
    [1079, 832],
    [1109, 813],
    [1128, 806],
    [1145, 803.5],
    [1165, 802.5],
    [1240, 802.5],
    [1376, 801.5],
    [1416, 802],
    [1446, 805.5],
    [1471, 815],
    [1516, 835.5],
    [1560, 856],
    [1600, 874],
  ];
  const WHARF = [
    [1144, 817],
    [1320.9, 816.8],
    [1320.9, 839.4],
    [1337.7, 840],
    [1337.7, 847],
    [1376, 846.2],
    [1376, 861.2],
    [1172, 862.3],
    [1172, 865.5],
    [1158, 865.5],
    [1158, 863],
    [1144, 863.6],
  ];
  const inCity = (x, y) => (x > 1112 && x < 1396 && y > 794 && y < 866) || distTo(MCA, x, y) < 13;
  // map footprints rebuilt by hand below
  const REDO = [
    [994.4, 697.9],
    [1171, 782],
    [1183, 740],
    [1214, 764],
    [1262, 740],
    [1265, 775],
    [1313, 780],
    [1356, 777],
    [1309, 740],
    [967, 769],
    [1008, 831],
    [1042, 765],
    [1232, 828],
    [1264, 828],
    [1294, 828],
    [1244, 844],
    [1310, 848],
  ];
  const wharfT = tex(768, 768, (g, w, h) => {
    g.fillStyle = '#cdbba4';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = ['#e2d4c0', '#a8957d', '#b9a58c', '#8f7e69', '#d8b9a2'][(rnd() * 5) | 0];
      g.globalAlpha = 0.35;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    g.globalAlpha = 1;
    cloud(g, w, h, 26, ['#8a7a66', '#e8dcc8', '#a08468'], 170);
    g.strokeStyle = '#7d705f88';
    g.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(i * 192, 0);
      g.lineTo(i * 192, h);
      g.moveTo(0, i * 192);
      g.lineTo(w, i * 192);
      g.stroke();
    }
    g.fillStyle = '#8e9396';
    g.fillRect(0, 0, w, 30);
    g.fillRect(0, 0, 30, h);
    g.fillStyle = '#6f7477';
    for (let i = 0; i < w; i += 64) {
      g.fillRect(i, 0, 1.5, 30);
      g.fillRect(0, i, 30, 1.5);
    }
    g.fillStyle = '#3f4447';
    g.fillRect(0, 0, 30, 30);
  });
  const avenueT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#6f7072';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const v = (85 + rnd() * 70) | 0;
      g.fillStyle = `rgba(${v},${v},${v + 2},.5)`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    cloud(g, w, h, 20, ['#58595b', '#8a8b8c'], 90);
    g.fillStyle = '#a2473a';
    g.fillRect(228, 0, 56, h);
    noise(g, w, h, 40, ['#555', '#999'], 30);
    g.fillStyle = '#f3f1e8';
    g.fillRect(222, 0, 6, h);
    g.fillRect(284, 0, 6, h);
    g.fillRect(64, 0, 3, h);
    g.fillRect(446, 0, 3, h);
    for (const x of [144, 364]) g.fillRect(x, 0, 4, h * 0.4);
    for (const x of [0, 449]) g.fillRect(x, h * 0.5, 63, 3);
  });
  // flat plot of ground from map points; its texture lies in real metres
  function plot(pts, y, th, m, t = 6, side = conc) {
    const s = new T.Shape();
    pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1])));
    const e = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }).rotateX(Math.PI / 2),
      u = e.attributes.uv,
      p = e.attributes.position,
      n = e.attributes.normal;
    for (let i = 0; i < p.count; i++)
      Math.abs(n.getY(i)) > 0.5
        ? u.setXY(i, p.getX(i) / t, p.getZ(i) / t)
        : u.setXY(i, (p.getX(i) + p.getZ(i)) / 8, (p.getY(i) + y + 4) / 8);
    const o = add(e, [m, side], 0, y, 0);
    o.castShadow = false;
    return o;
  }
  // a building front drawn in metres (x from the left, y down from the top); panes are remembered so that some glow at night
  function front(W, H, draw, on = 0.45) {
    const s = Math.min(16, 2000 / W),
      L = [],
      P = (c, x, y, w, h, col = '#4f6f74') => {
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
        const q = c.createLinearGradient(x, y, x + w * 0.6, y + h);
        q.addColorStop(0, '#ffffff3a');
        q.addColorStop(0.5, '#ffffff00');
        c.fillStyle = q;
        c.fillRect(x, y, w, h);
        L.push([x, y, w, h]);
      };
    const t = tex((W * s) | 0, (H * s) | 0, (c, w, h) => {
        c.save();
        c.scale(w / W, h / H);
        draw(c, P, W, H);
        c.restore();
        cloud(c, w, h, 9, ['#ffffff', '#6a6050'], Math.min(w, h) * 0.5);
      }),
      e = tex(((W * s) | 0) >> 1, ((H * s) | 0) >> 1, (c, w, h) => {
        c.fillStyle = '#000';
        c.fillRect(0, 0, w, h);
        c.scale(w / W, h / H);
        for (const [x, y, a, b] of L)
          if (rnd() < on) {
            c.fillStyle = ['#ffd792', '#ffe9c0', '#cfe9e2'][(rnd() * 3) | 0];
            c.globalAlpha = 0.55 + rnd() * 0.45;
            c.fillRect(x, y, a, b);
          }
      });
    return glow(new T.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.75 }), 0.85);
  }
  // box building: south, north, east, west fronts; w runs east to west
  function block(px, py, w, d, rot, y0, h, S, E, o = {}) {
    const top = mat(o.top || 0xa9a69c),
      g = o.g || group(px, py, rot, 0),
      m = add(new T.BoxGeometry(w, h, d), [E, o.W || E, top, top, S, o.N || S], o.x || 0, y0 + h / 2, o.z || 0, g);
    m.receiveShadow = true;
    return g;
  }
  const SIGNS = [
      'KEDAI KOPI',
      'RESTORAN',
      'KEDAI EMAS',
      'KEDAI KAIN',
      'FARMASI',
      'KEDAI BUKU',
      'KEDAI JAHIT',
      'KUIH MUIH',
      'KEDAI RUNCIT',
      'NASI KATOK',
      'KEDAI JAM',
      'ROTI CANAI',
    ],
    SCOL = ['#1f7a4d', '#1f6fa8', '#b3262b', '#7a2f6b', '#2a3f8f', '#c98a1e', '#12646b'];
  let sgn = 0;
  // shop fronts at street level: pillars, dim openings, shutters and boards with plain trade names
  const shops = (c, P, W, y, H, b = 4.4) => {
    c.fillStyle = '#2a2724';
    c.fillRect(0, y, W, H - y);
    const n = Math.round(W / b);
    for (let i = 0; i < n; i++) {
      const x = (i * W) / n,
        w = W / n;
      if (rnd() < 0.62) P(c, x + 0.5, y + 1.35, w - 1, H - y - 1.35, '#5b6a68');
      else {
        c.fillStyle = ['#8d9a94', '#49695f', '#a39c8c'][(rnd() * 3) | 0];
        c.fillRect(x + 0.5, y + 1.35, w - 1, H - y - 1.35);
        c.fillStyle = '#00000030';
        for (let k = y + 1.6; k < H; k += 0.3) c.fillRect(x + 0.5, k, w - 1, 0.08);
      }
      c.fillStyle = '#d8d0c0';
      c.fillRect(x - 0.22, y, 0.44, H - y);
      c.fillStyle = SCOL[sgn % 7];
      c.fillRect(x + 0.3, y + 0.1, w - 0.6, 1.15);
      c.save();
      c.beginPath();
      c.rect(x + 0.35, y + 0.1, w - 0.7, 1.15);
      c.clip();
      c.fillStyle = sgn % 3 ? '#fff8e0' : '#ffd84a';
      c.font = '700 .68px "Barlow Semi Condensed",Arial,sans-serif';
      c.textAlign = 'center';
      c.fillText(SIGNS[(sgn * 5 + 3) % 12], x + w / 2, y + 0.93);
      c.restore();
      sgn++;
    }
  };
  function waterfront() {
    // ---- ground: wharf, car parks, street
    const st = (res.m = line(MCA, 6));
    {
      const s = st.map((p) => hAt(p.x / M + OX, p.z / M + OY));
      st.forEach((p, i) => {
        let a = 0,
          n = 0;
        for (let k = -3; k <= 3; k++)
          if (s[i + k] != null) {
            a += s[i + k];
            n++;
          }
        p.y = Math.max(2.35, a / n) + 0.28;
      });
    }
    const av = mat(0xffffff, { map: avenueT, roughness: 0.92 }),
      ry = (p) => p.y;
    ribbon(st, -9.6, 9.6, ry, av, { th: 1, tu: 19.2, tv: 12 });
    ribbon(st, -14.4, -9.6, (p) => p.y + 0.14, pavM, { th: 0.5, tu: 5, tv: 5, vis: (p) => p.x < X(1386) || p.x > X(1426) });
    ribbon(st, 9.6, 14.2, (p) => p.y + 0.14, pavM, { th: 0.5, tu: 5, tv: 5, vis: (p) => p.x > X(1100) });
    for (const o of [-9.75, 9.75])
      for (let i = 0; i < st.length - 1; i++)
        for (let j = 0; j < 3; j++) {
          const p = onLine(st, (i + j / 3) * st.st),
            A = off(p, o);
          kerbAt.push([A[0], p.y + 0.1, A[1], yaw(p), [st.st / 3 + 0.02, 0.32, 0.3], (i * 3 + j) % 2 ? '#f2f1ea' : '#23262a']);
        }
    plot(WHARF, 2.95, 7, mat(0xffffff, { map: wharfT, roughness: 0.85 }), 12, wallM(0xd9d2c4));
    plot(
      [
        [1115.9, 841],
        [1158, 839],
        [1158, 850.5],
        [1144, 850.5],
        [1138.9, 851.6],
        [1115.9, 851.6],
      ],
      2.95,
      7,
      mat(0xffffff, { map: wharfT, roughness: 0.85 }),
      12,
      wallM(0xd9d2c4),
    );
    const tar = mat(0xffffff, { map: roadT, color: 0xc9c9cb, roughness: 0.95 });
    plot(
      [
        [1108, 829],
        [1118, 821],
        [1146, 810.5],
        [1157, 810.5],
        [1157, 841],
        [1115.9, 843],
      ],
      2.72,
      2,
      tar,
      9.6,
    );
    plot(
      [
        [1321, 813],
        [1391, 812],
        [1396, 822],
        [1392, 833],
        [1384, 839.6],
        [1372, 841],
        [1321, 841],
      ],
      2.72,
      7,
      tar,
      9.6,
      wallM(0xc9c2b4),
    );
    {
      const b = [];
      for (const [x0, x1, y, f] of [
        [1122, 1152, 817.5, 1],
        [1124, 1150, 834, -1],
        [1326, 1370, 817, 1],
        [1326, 1372, 836, -1],
      ])
        for (let x = x0; x < x1; x += 2.25) {
          b.push([X(x), 2.74, Z(y), 0, [0.12, 0.02, 5]]);
          if (rnd() < 0.72) carAt.push([X(x + 1.1), 2.74, Z(y + f * 0.4), (f * Math.PI) / 2, 1, CARC[(rnd() * 12) | 0]]);
        }
      spread(box, mat(0xf0eee4), b);
    }
    // paved courts round the Yayasan and between the city blocks
    {
      const pk = mat(0xe9d3c6, { map: paverT, roughness: 0.9 });
      plot(
        [
          [948.5, 696],
          [975, 684],
          [1000, 690],
          [1098, 800],
          [1058, 832],
          [1044, 843],
          [1003, 864],
          [992, 864],
          [984, 852],
          [922, 761],
          [917, 749],
          [920, 733],
          [928, 721],
          [949, 704],
        ],
        2.36,
        1.4,
        pk,
        7,
      );
      plot(
        [
          [1112, 704],
          [1374, 704],
          [1374, 796],
          [1150, 796],
          [1128, 799],
        ],
        2.3,
        1.4,
        mat(0xb9b8b4, { map: tarT, roughness: 0.95 }),
        14,
      );
      plot(
        [
          [948.5, 696],
          [965, 690],
          [1059.5, 831],
          [1044, 841.6],
        ],
        2.42,
        0.4,
        pavM,
        5,
      );
    }
    {
      const g = group(994.4, 697.9, -0.94, 2.3),
        q = kit(g);
      q.b(dull, '#e9e2d2', 0, 0, 0, 14, 3.4, 8.6)
        .b(dull, '#4b5a5e', 0, 1, 0, 14.1, 1.2, 8.7)
        .a(dull, prism(1), '#5d6873', 0, 3.4, 0, 16, 2.2, 10.6)
        .end();
    }
    // zebra crossings
    {
      const z = [];
      for (const x of [1166, 1228, 1252, 1336])
        for (let i = 0; i < 11; i++) if (Math.abs(i - 5) > 0.6) z.push([X(x), 2.655, Z(802.4) + (i - 5) * 1.72, 0, [3.2, 0.02, 0.85]]);
      spread(box, mat(0xf3f1e8), z);
    }
    // roundabout in front of the Custom House
    {
      const g = group(1239.7, 803, 0, 2.63);
      add(cyl(3.4, 3.4, 0.06, 32), mat(0xf4f2ea), 0, 0.03, 0, g).castShadow = false;
      add(cyl(5.2, 5.2, 0.03, 32), mat(0x77787a), 0, 0.02, 0, g).castShadow = false;
      add(cyl(5.6, 5.6, 0.02, 32), mat(0xf4f2ea), 0, 0.02, 0, g).castShadow = false;
    }

    // ---- old Custom House, now the Brunei Energy Hub: 94 x 12.5 m, two floors, bronze and glass entrances
    const W = 94.4,
      D = 12.5,
      H = 8.8,
      cr = '#ece3d2',
      bay = (W - 15) / 20,
      hub = group(1238, 828.9, 0, 2.95),
      k = kit(hub);
    {
      const f = (s) =>
        front(
          W,
          H,
          (c, P) => {
            c.fillStyle = cr;
            c.fillRect(0, 0, W, H);
            c.fillStyle = '#d9cfbc';
            c.fillRect(0, 4.1, W, 0.16);
            c.fillRect(0, 5, W, 0.1);
            c.fillStyle = '#8a5a3c';
            for (let i = 0; i <= 20; i++) {
              const x = i <= 10 ? i * bay : 15 + i * bay - bay + bay;
              c.fillRect(x - 0.3, H - 0.4, 0.6, 0.4);
            }
            for (let i = 0; i < 20; i++) {
              const x = (i < 10 ? 0 : 15) + i * bay;
              for (let a = 0; a < 4; a++) {
                P(c, x + 0.5 + a * 0.76, 1.1, 0.7, 1.02, '#2f3b41');
                P(c, x + 0.5 + a * 0.76, 2.18, 0.7, 1.25, '#39474d');
                P(c, x + 0.5 + a * 0.76, 5.15, 0.7, 0.5, '#27343a');
              }
              if (i % 5 == 2) {
                c.fillStyle = '#ddd2b4';
                c.fillRect(x + 0.55, 5.8, 2.9, H - 5.95);
                c.fillStyle = '#c4b894';
                c.fillRect(x + 1.96, 5.8, 0.07, H - 5.95);
                c.fillStyle = '#5d5a4c';
                for (let a = 0; a < 6; a++) c.fillRect(x + 0.8 + a * 0.42, 6.1, 0.2, 0.5);
              } else {
                c.fillStyle = '#b9c1bb';
                c.fillRect(x + 0.5, 5.8, 3, 2.3);
                c.strokeStyle = '#8e9993';
                c.lineWidth = 0.03;
                for (let a = 0; a <= 10; a++) {
                  c.beginPath();
                  c.moveTo(x + 0.5 + a * 0.3, 5.8);
                  c.lineTo(x + 0.5 + a * 0.3, 8.1);
                  c.stroke();
                }
                for (let a = 0; a <= 7; a++) {
                  c.beginPath();
                  c.moveTo(x + 0.5, 5.8 + a * 0.33);
                  c.lineTo(x + 3.5, 5.8 + a * 0.33);
                  c.stroke();
                }
                c.fillStyle = '#f5efe2';
                c.fillRect(x + 1.25, 6.4, 1.5, 1.25);
                P(c, x + 1.4, 6.55, 0.56, 0.95, '#2f3b41');
                P(c, x + 2.04, 6.55, 0.56, 0.95, '#2f3b41');
              }
            }
          },
          0.3,
        );
      const end = front(D, H, (c, P) => {
        c.fillStyle = cr;
        c.fillRect(0, 0, D, H);
        for (const x of [2, 8]) P(c, x, 1.3, 2.4, 2, '#39474d');
      });
      block(0, 0, W, D, 0, 0, H, f(1), end, { g: hub, N: f(0), top: 0xcfcabd });
      for (let i = 0; i <= 20; i++) {
        const x = -W / 2 + (i <= 10 ? i * bay : 15 + i * bay);
        for (const s of [-1, 1]) k.b(dull, '#f4ecdd', x, 0, s * (D / 2 + 0.12), 0.34, H, 0.3);
      }
      k.b(dull, '#f7f1e4', 0, H, 0, W + 2.2, 0.42, D + 2.4).b(dull, '#9a9488', 0, H + 0.42, 0, W - 1, 0.16, D - 1);
      // river side: glass box between two bronze canopies
      const bz = '#b79a6b',
        tl = glow(mat(0x1f8a80, { roughness: 0.12, metalness: 0.35, emissive: 0x8affe0 }), 0.4),
        z = D / 2;
      k.b(tl, '#fff', 0, 0.15, z + 0.6, 14, 4.6, 1.4).b(tl, '#fff', 0, 6.9, z - 1.2, 15, 4.1, 5.4);
      for (const x of [-7.4, 7.4]) k.b(dull, bz, x, 0, z + 0.9, 1.4, 5.5, 2.6);
      k.b(dull, bz, 0, 5.1, z + 1, 16.4, 0.5, 3.2)
        .b(dull, '#3a3029', 0, 5.6, z + 0.7, 14.6, 1, 2)
        .b(dull, bz, 0, 6.5, z + 1.5, 20, 0.45, 5.6)
        .b(dull, bz, 0, 11, z - 0.2, 20.6, 0.5, 9.6)
        .b(dull, '#8f774e', 0, 10.7, z - 0.2, 19.6, 0.3, 8.6);
      for (let i = 0; i <= 7; i++) k.b(dull, '#cdb488', -7.4 + i * 2.11, 6.95, z + 1.52, 0.1, 4, 0.1);
      k.b(dull, '#cdb488', 0, 9.7, z + 1.52, 15, 0.1, 0.1);
      for (let i = 0; i <= 5; i++) k.b(dull, '#cdb488', -6.6 + i * 2.64, 0.2, z + 1.32, 0.1, 4.8, 0.1);
      k.b(dull, '#cdb488', 0, 3.3, z + 1.32, 13.4, 0.1, 0.1);
      k.b(dull, bz, -1.35, 0, z + 1.5, 0.35, 3.4, 0.5)
        .b(dull, bz, 1.35, 0, z + 1.5, 0.35, 3.4, 0.5)
        .b(dull, bz, 0, 3.2, z + 1.5, 3, 0.35, 0.5)
        .b(dull, '#12302d', 0, 0.1, z + 1.36, 2.3, 3, 0.1);
      {
        const n = new T.Mesh(
          new T.PlaneGeometry(9.4, 0.95),
          mat(0xffffff, {
            map: tex(1024, 104, (c, w, h) => {
              c.fillStyle = '#3a3029';
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#d8705c';
              c.textAlign = 'center';
              c.font = '900 84px Rockwell,"Roboto Slab",Georgia,serif';
              c.fillText('H. H. CUSTOM HOUSE', w / 2, 82);
            }),
          }),
        );
        n.position.set(0, 6.1, z + 1.72);
        hub.add(n);
      }
      // street side: a wide green glass hall with a bronze gate and a dark screen
      const gl = glow(
        new T.MeshStandardMaterial({
          color: 0x7fc4b0,
          transparent: true,
          opacity: 0.48,
          roughness: 0.06,
          metalness: 0.25,
          emissive: 0x9fffe6,
        }),
        0.22,
      );
      add(box, gl, 0, 4.9, -z - 3, hub).scale.set(36, 9.8, 6);
      for (let i = 0; i <= 18; i++) {
        const x = -18 + i * 2;
        if (Math.abs(x) < 7.5) continue;
        k.b(dull, '#a08a62', x, 0, -z - 6.02, 0.1, 9.8, 0.1);
      }
      for (const y of [2.5, 5, 7.4, 9.75]) for (const s of [-1, 1]) k.b(dull, '#a08a62', s * 12.7, y, -z - 6.02, 10.6, 0.1, 0.1);
      for (const s of [-1, 1]) {
        k.b(dull, bz, s * 7.6, 0, -z - 6.1, 0.5, 11, 0.8)
          .b(dull, bz, s * 4.7, 0, -z - 6.1, 0.45, 11, 0.8)
          .b(dull, bz, s * 18, 0, -z - 3, 0.12, 9.8, 6);
      }
      k.b(dull, bz, 0, 10.6, -z - 6.1, 15.7, 0.5, 0.8)
        .b(dull, bz, 0, 5.7, -z - 6.1, 9.6, 0.45, 0.8)
        .b(dull, '#efe9dc', 0, 11.1, -z - 3.2, 18, 0.4, 7.2)
        .b(dull, bz, 0, 9.8, -z - 3, 36.2, 0.2, 6.2);
      {
        const n = new T.Mesh(
          new T.PlaneGeometry(9, 4.4),
          glow(
            new T.MeshStandardMaterial({
              map: tex(256, 128, (c, w, h) => {
                const q = c.createLinearGradient(0, 0, 0, h);
                q.addColorStop(0, '#4a2a66');
                q.addColorStop(1, '#1d1830');
                c.fillStyle = q;
                c.fillRect(0, 0, w, h);
                c.fillStyle = '#ffffff10';
                for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
              }),
              roughness: 0.35,
              emissive: 0x7a55b0,
            }),
            0.6,
          ),
        );
        n.position.set(0, 8.4, -z - 6.2);
        n.rotation.y = Math.PI;
        hub.add(n);
      }
      k.b(dull, bz, -2, 0, -z - 6.2, 0.3, 3.6, 0.5)
        .b(dull, bz, 2, 0, -z - 6.2, 0.3, 3.6, 0.5)
        .b(dull, bz, 0, 3.5, -z - 6.2, 4.3, 0.3, 0.5);
      for (let i = 0; i < 13; i++) k.a(dull, cyl(0.09, 0.09, 0.9, 8), '#b9a27a', -9 + i * 1.5, 0.45, -z - 8.4);
      for (const x of [-24, -22.4, -20.8]) k.a(dull, cyl(0.06, 0.08, 8.6, 7), '#dfe2e2', x, 4.3, -z - 6);
      k.a(dull, cyl(0.03, 0.04, 7, 5), '#8f9496', -9, 13, 0).a(dull, cyl(0.03, 0.04, 7, 5), '#8f9496', 9, 13, 0);
      // flag of Brunei on the middle pole
      {
        const n = new T.Mesh(
          new T.PlaneGeometry(2.5, 1.4, 8, 1),
          new T.MeshStandardMaterial({
            side: T.DoubleSide,
            roughness: 0.8,
            map: tex(200, 112, (c, w, h) => {
              c.fillStyle = '#f7dd3b';
              c.fillRect(0, 0, w, h);
              const q = (y0, y1, a, b, col) => {
                c.fillStyle = col;
                c.beginPath();
                c.moveTo(0, y0);
                c.lineTo(w, a);
                c.lineTo(w, b);
                c.lineTo(0, y1);
                c.fill();
              };
              q(0, 40, 62, 104, '#fff');
              q(40, 72, 104, 138, '#17181a');
              c.fillStyle = '#c8242b';
              c.fillRect(97, 34, 6, 44);
              c.beginPath();
              c.arc(100, 56, 20, 0.15, Math.PI - 0.15);
              c.lineWidth = 6;
              c.strokeStyle = '#c8242b';
              c.stroke();
            }),
          }),
        );
        const p = n.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.6) * 0.16);
        n.position.set(-22.4 - 1.28, 7.7, -z - 6);
        n.geometry.computeVertexNormals();
        hub.add(n);
      }
    }
    k.end();
    // ---- the round-ended hall beside it
    {
      const g = group(1291.6, 826.4, 0, 2.95),
        q = kit(g),
        r = 6.1,
        cw = '#e6dccb',
        sh = (R, h, e) => {
          const s = new T.Shape();
          s.moveTo(-R, -8.4 - e);
          s.lineTo(R, -8.4 - e);
          s.lineTo(R, 6.2);
          s.absarc(0, 6.2, R, 0, Math.PI, false);
          s.lineTo(-R, -8.4 - e);
          return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 22 }).rotateX(Math.PI / 2);
        };
      q.a(dull, sh(r + 0.9, 0.4, 0.9), '#23262a', 0, 0.35, 0).a(dull, sh(r, 3.6, 0), cw, 0, 3.9, 0);
      for (let i = 0; i < 7; i++) q.a(dull, sh(r + 1.05 + 0.05 * i, 0.36, 1), i % 2 ? '#ded3c1' : '#e9dfce', 0, 6.35 - i * 0.36, 0);
      q.a(dull, sh(r + 0.9, 0.2, 0.9), '#bdb5a6', 0, 6.5, 0);
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.44;
        q.a(glassG, box, '#fff', Math.sin(a) * (r + 0.03), 2.2, 6.2 + Math.cos(a) * (r + 0.03), 0.5, 3, 0.1, 0, a, 0);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          q.a(dull, box, '#3a3d42', s * (r + 0.03), 1.9, -6 + i * 4.4, 0.1, 3, 2.4);
          for (let j = 0; j < 6; j++)
            q.a(dull, box, '#8a7a52', s * (r + 0.1), 1.9, -7.1 + i * 4.4 + j * 0.42, 0.05, 2.9, 0.06, j % 2 ? 0.35 : -0.35, 0, 0);
        }
      q.a(dull, new T.TorusGeometry(r + 1, 0.04, 5, 30, Math.PI).rotateX(Math.PI / 2), '#cfd5d7', 0, 7.3, 6.2);
      q.end();
    }
    // small glazed cafe and timber kiosk
    {
      const g = group(1306.8, 848.6, 0, 2.95),
        q = kit(g);
      q.b(glassG, '#fff', 0, 0, 0, 11.4, 3.3, 12)
        .b(dull, '#efe9dd', 0, 3.3, 0, 14.6, 0.35, 15.2)
        .b(dull, '#8c5a3a', 0, 3.05, 0, 14, 0.25, 14.6);
      for (const x of [-5.8, -1.9, 1.9, 5.8]) for (const z of [-6.1, 6.1]) q.b(dull, '#6b4a33', x, 0, z, 0.22, 3.3, 0.22);
      for (const z of [-3, 0, 3]) for (const x of [-5.8, 5.8]) q.b(dull, '#6b4a33', x, 0, z, 0.22, 3.3, 0.22);
      q.b(dull, '#9b6a45', 0, 0, 6.3, 8, 1.05, 0.5);
      q.end();
    }
    for (const [x, y, a] of [
      [1330, 826, 0],
      [1150, 826, 1.57],
      [1312, 823.5, 0],
    ]) {
      const g = group(x, y, a, x > 1321 ? 2.72 : 2.95),
        q = kit(g);
      q.b(dull, '#8f5534', 0, 0, 0, 4.4, 1.05, 2.6)
        .b(dull, '#5c3421', 0, 2.5, 0, 4.6, 0.25, 2.8)
        .b(glassM, '#fff', 0, 1.2, 0, 3.9, 1.2, 2.3);
      for (const u of [-2.1, 0, 2.1]) for (const v of [-1.2, 1.2]) q.b(dull, '#7a4529', u, 0, v, 0.14, 2.6, 0.14);
      q.a(dull, prism(1), '#7d2c27', 0, 2.72, 0, 5.8, 1, 4);
      q.end();
    }
    // ---- triangular sails with tables below
    for (const t of [
      [
        [1200.9, 845.6],
        [1215.7, 849.9],
        [1201.7, 855.4],
      ],
      [
        [1260.9, 848.4],
        [1275.9, 844.1],
        [1276.7, 857.4],
      ],
    ]) {
      const p = t.map(([x, y], i) => new T.Vector3(X(x), 2.95 + [6.4, 3.5, 4.6][i], Z(y))),
        v = [],
        N = 12,
        P = (a, b) => {
          const c = 1 - a - b,
            q = p[0].clone().multiplyScalar(a).addScaledVector(p[1], b).addScaledVector(p[2], c),
            m = (p[0].x + p[1].x + p[2].x) / 3,
            n = (p[0].z + p[1].z + p[2].z) / 3,
            e = 4 * (a * b + b * c + c * a) * 0.16;
          q.x += (m - q.x) * e;
          q.z += (n - q.z) * e;
          return [q.x, q.y - 0.5 * 27 * a * b * c * 0.6, q.z];
        };
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N - i; j++) {
          const a = P(i / N, j / N),
            b = P((i + 1) / N, j / N),
            c = P(i / N, (j + 1) / N);
          v.push(...a, ...b, ...c);
          if (j < N - i - 1) {
            const d = P((i + 1) / N, (j + 1) / N);
            v.push(...b, ...d, ...c);
          }
        }
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      add(g, glow(mat(0xf8f6ef, { side: T.DoubleSide, roughness: 0.7, emissive: 0xffe8bd }), 0.4), 0, 0, 0);
      const g2 = new T.Group();
      sc.add(g2);
      const q = kit(g2);
      for (const e of p) q.a(dull, cyl(0.11, 0.15, e.y - 2.95, 9), '#e8ecec', e.x, (e.y + 2.95) / 2, e.z);
      const cx = (p[0].x + p[1].x + p[2].x) / 3,
        cz = (p[0].z + p[1].z + p[2].z) / 3;
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          r = 1.4 + i * 0.62,
          x = cx + Math.cos(a) * r * 1.2,
          z = cz + Math.sin(a) * r;
        q.a(dull, cyl(0.5, 0.5, 0.05, 12), '#efe9dc', x, 3.68, z).a(dull, cyl(0.04, 0.04, 0.7, 6), '#777', x, 3.3, z);
        for (let j = 0; j < 3; j++) {
          const b = j * 2.1 + i;
          q.a(dull, box, ['#2f7f72', '#c2562f', '#e4b23a'][i % 3], x + Math.cos(b) * 0.82, 3.38, z + Math.sin(b) * 0.82, 0.4, 0.06, 0.4)
            .a(
              dull,
              box,
              ['#2f7f72', '#c2562f', '#e4b23a'][i % 3],
              x + Math.cos(b) * 1,
              3.62,
              z + Math.sin(b) * 1,
              0.08,
              0.5,
              0.4,
              0,
              -b,
              0,
            )
            .a(dull, cyl(0.03, 0.03, 0.42, 5), '#666', x + Math.cos(b) * 0.82, 3.15, z + Math.sin(b) * 0.82);
        }
        if (i % 2) folkAt.push([x + Math.cos(i) * 1.5, 2.9, z + Math.sin(i) * 1.5, i]);
      }
      q.end();
    }
    // ---- fountain with a plain gold column where the birthday monument stands
    {
      const g = group(1170.7, 849.4, 0, 2.95),
        q = kit(g),
        p5 = (n) => cyl(n, n, 1, 5).rotateY(Math.PI);
      for (let i = 0; i < 3; i++) q.a(dull, p5(9.6 - i * 0.75), i % 2 ? '#8c8a86' : '#b9b2a6', 0, 0.09 + i * 0.18, 0, 1, 0.18, 1);
      q.a(dull, p5(7.2), '#3a3c40', 0, 0.85, 0, 1, 0.7, 1).a(dull, p5(5), '#a78f96', 0, 1.3, 0, 1, 0.8, 1);
      q.end();
      add(p5(6.8), mat(0x5f9aa3, { roughness: 0.08, metalness: 0.3 }), 0, 1.12, 0, g).scale.y = 0.2;
      add(cyl(0.28, 1.05, 12.5, 4).rotateY(Math.PI / 4), gold, 0, 7.9, 0, g);
      add(new T.ConeGeometry(0.4, 1.3, 4).rotateY(Math.PI / 4), gold, 0, 14.8, 0, g);
      const j = mat(0xeaf4f6, { transparent: true, opacity: 0.6, roughness: 0.2 });
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + 0.63,
          c = new T.CatmullRomCurve3(
            [
              [6.3, 1.2],
              [5.7, 2.5],
              [5, 2.5],
              [4.4, 1.7],
            ].map(([r, y]) => new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)),
          );
        add(new T.TubeGeometry(c, 10, 0.07, 5), j, 0, 0, 0, g).castShadow = false;
        glowAt.push(g.position.x + Math.sin(a) * 6, 4.6, g.position.z + Math.cos(a) * 6);
      }
    }
    // ---- railing: granite posts with red caps, polished lattice with small gold flowers
    {
      const lat = tex(512, 176, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          c.lineCap = 'round';
          for (const [col, lw, o] of [
            ['#8d9596', 9, 1.5],
            ['#e9eef0', 6, 0],
          ]) {
            c.strokeStyle = col;
            c.lineWidth = lw;
            for (let i = -3; i < 12; i++) {
              c.beginPath();
              c.moveTo(i * 58 + o, 6);
              c.lineTo(i * 58 + 164 + o, 170);
              c.moveTo(i * 58 + 164 + o, 6);
              c.lineTo(i * 58 + o, 170);
              c.stroke();
            }
          }
          c.fillStyle = '#d9a53a';
          for (let i = 0; i < 9; i++)
            for (const y of [47, 88, 129]) {
              const x = y == 88 ? i * 58 + 24 : i * 58 + 53;
              for (let a = 0; a < 4; a++) {
                c.beginPath();
                c.ellipse(x + Math.cos(a * 1.57) * 5, y + Math.sin(a * 1.57) * 5, 5, 3.4, a * 1.57, 0, 7);
                c.fill();
              }
            }
        }),
        post_ = [],
        pan = [],
        bars = [];
      const run = (a, b) => {
        const A = [X(a[0]), Z(a[1])],
          B = [X(b[0]), Z(b[1])],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]),
          n = Math.max(1, Math.round(L / 4.4)),
          an = -Math.atan2(B[1] - A[1], B[0] - A[0]);
        for (let i = 0; i <= n; i++) {
          const x = A[0] + ((B[0] - A[0]) * i) / n,
            z = A[1] + ((B[1] - A[1]) * i) / n;
          post_.push([x, 2.95, z, an]);
          if (i < n) {
            const m = [x + ((B[0] - A[0]) * 0.5) / n, z + ((B[1] - A[1]) * 0.5) / n];
            pan.push([m[0], 3.5, m[1], an, [L / n - 0.62, 1, 1]]);
            bars.push(
              [m[0], 4, m[1], an, [L / n - 0.5, 0.09, 0.09]],
              [m[0], 3.92, m[1], an, [L / n - 0.5, 0.04, 0.06]],
              [m[0], 3.06, m[1], an, [L / n - 0.5, 0.05, 0.05]],
            );
          }
        }
      };
      for (const [a, b] of [
        [
          [1116.6, 851],
          [1138.5, 851],
        ],
        [
          [1144.6, 851.5],
          [1144.6, 863],
        ],
        [
          [1144.6, 863],
          [1157, 862.5],
        ],
        [
          [1173, 861.7],
          [1239, 861.4],
        ],
        [
          [1245, 861.3],
          [1375.4, 860.6],
        ],
        [
          [1375.4, 860.6],
          [1375.4, 856.6],
        ],
        [
          [1375.4, 852.6],
          [1375.4, 847],
        ],
        [
          [1338.3, 846.4],
          [1338.3, 841],
        ],
      ])
        run(a, b);
      spread(
        fuse([
          [box, '#8c8f90', 0, 0.62, 0, 0.72, 1.24, 0.72],
          [box, '#23272a', 0, 0.62, 0.37, 0.36, 0.86, 0.02],
          [box, '#23272a', 0, 0.62, -0.37, 0.36, 0.86, 0.02],
          [box, '#23272a', 0.37, 0.62, 0, 0.02, 0.86, 0.36],
          [box, '#23272a', -0.37, 0.62, 0, 0.02, 0.86, 0.36],
          [box, '#9c4a3c', 0, 1.31, 0, 0.9, 0.16, 0.9],
          [box, '#b3604f', 0, 1.42, 0, 0.62, 0.08, 0.62],
        ]),
        painted({ roughness: 0.5 }),
        post_,
        { cast: true, mir: 1 },
      );
      spread(
        new T.PlaneGeometry(1, 0.86),
        new T.MeshStandardMaterial({ map: lat, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.3, metalness: 0.5 }),
        pan,
        { mir: 1 },
      );
      spread(box, mat(0xe4e9ea, { roughness: 0.2, metalness: 0.5 }), bars, { mir: 1 });
    }
    // ---- jetties: JT08 on the wharf, the perahu steps by the car park, the Yayasan landing
    const sign = (g, x, y, z, ry, a, b, n) => {
      const s = new T.Mesh(
        new T.BoxGeometry(5, 2.5, 0.12),
        [0, 1, 2, 3]
          .map(() => mat(0xc9cfd1))
          .concat(
            [0, 1].map(() =>
              mat(0xffffff, {
                roughness: 0.5,
                map: tex(512, 256, (c, w, h) => {
                  c.fillStyle = '#16897f';
                  c.fillRect(0, 0, w, h);
                  c.fillStyle = '#1d4fa0';
                  c.beginPath();
                  c.roundRect(70, 12, w - 140, 60, 12);
                  c.fill();
                  c.fillStyle = '#fff';
                  c.textAlign = 'center';
                  c.font = '800 32px "Barlow Semi Condensed",Arial,sans-serif';
                  c.fillText(a, w / 2, 43);
                  c.font = 'italic 600 18px "Barlow Semi Condensed",Arial,sans-serif';
                  c.fillText(b, w / 2, 64);
                  c.fillStyle = '#e8f3ee';
                  c.fillRect(16, 90, 212, 150);
                  c.fillRect(244, 90, 252, 150);
                  c.fillStyle = '#2f7fb8';
                  c.beginPath();
                  c.moveTo(244, 200);
                  c.bezierCurveTo(310, 150, 350, 220, 400, 170);
                  c.bezierCurveTo(430, 140, 470, 160, 496, 120);
                  c.lineTo(496, 170);
                  c.bezierCurveTo(440, 190, 420, 230, 350, 236);
                  c.lineTo(244, 238);
                  c.fill();
                  c.fillStyle = '#7fb070';
                  c.fillRect(250, 96, 100, 30);
                  c.fillRect(420, 200, 70, 34);
                  c.fillStyle = '#e07a1c';
                  c.beginPath();
                  c.moveTo(80, 112);
                  c.lineTo(104, 112);
                  c.lineTo(122, 134);
                  c.lineTo(140, 112);
                  c.lineTo(164, 112);
                  c.lineTo(170, 210);
                  c.lineTo(74, 210);
                  c.fill();
                  c.fillStyle = '#16181a';
                  c.fillRect(76, 158, 92, 8);
                  c.fillRect(76, 182, 92, 8);
                  c.fillRect(119, 132, 6, 78);
                  c.font = '700 17px "Barlow Semi Condensed",Arial,sans-serif';
                  c.fillText('PAKAI JAKET KESELAMATAN', 122, 232);
                }),
              }),
            ),
          ),
      );
      s.position.set(x, y, z);
      s.rotation.y = ry;
      s.castShadow = true;
      g.add(s);
      if (n) {
        const o = new T.Mesh(
          new T.CircleGeometry(0.62, 24),
          mat(0xffffff, {
            side: T.DoubleSide,
            map: tex(128, 128, (c, w, h) => {
              c.fillStyle = '#1d3f96';
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#fff';
              c.textAlign = 'center';
              c.font = '800 46px "Barlow Semi Condensed",Arial,sans-serif';
              c.fillText(n, 64, 80);
            }),
          }),
        );
        o.position.set(x + Math.cos(ry) * 1.7, y + 2, z - Math.sin(ry) * 1.7);
        o.rotation.y = ry;
        o.scale.x = 1.35;
        g.add(o);
        add(cyl(0.05, 0.05, 1.2, 6), steel, o.position.x, y + 1.2, o.position.z, g);
      }
    };
    {
      const g = group(1165, 865.5, 0, 0),
        q = kit(g);
      q.b(dull, '#8a6f5a', 4, 0.42, 9.4, 17, 0.2, 6.4).b(dull, '#5a5f62', 4, 0.1, 9.4, 17.2, 0.34, 6.6);
      for (let i = 0; i < 34; i++) q.b(dull, i % 2 ? '#a08469' : '#947860', -4.3 + i * 0.5, 0.62, 9.4, 0.44, 0.03, 6.4);
      for (const x of [-4, 4, 12])
        for (const z of [6.3, 12.5])
          q.a(dull, cyl(0.2, 0.2, 5.4, 10), '#e9ecec', x, 1.4, z).a(dull, cyl(0.24, 0.1, 0.35, 10), '#1d4fa0', x, 4.2, z);
      q.a(dull, box, '#b9bfc1', -2, 1.82, 3.9, 2.4, 0.14, 7.4, 0.31);
      for (const x of [-3.15, -0.85]) {
        for (const y of [0.55, 1]) q.a(dull, box, '#e6eaeb', x, 1.85 + y, 3.9, 0.06, 0.06, 7.4, 0.31);
        for (let i = 0; i < 5; i++) q.a(dull, box, '#e6eaeb', x, 2.35 + (2 - i) * 0.5, 0.8 + i * 1.55, 0.05, 1.1, 0.05);
      }
      for (const x of [-3.6, 11.6]) for (const z of [7, 11.8]) q.a(dull, cyl(0.09, 0.13, 0.3, 8), '#2b2f31', x, 0.78, z);
      q.end();
      sign(g, 4, 4.9, -0.9, 0, 'JETI DERMAGA DIRAJA', 'ROYAL WHARF JETTY', 'JT08');
      for (const x of [2, 6]) add(cyl(0.07, 0.07, 1.4, 7), steel, x, 3.4, -0.9, g);
    }
    {
      const g = group(1356, 847, 0, 2.95),
        q = kit(g);
      for (let i = 0; i < 6; i++) q.b(dull, i % 2 ? '#9d968a' : '#b1aa9d', 0, -0.42 - i * 0.42, 0.35 - i * 0.36, 32, 0.42, 0.5);
      for (const x of [-16, -5, 5, 16]) for (const y of [0.5, 0.95]) q.a(dull, box, '#dfe4e5', x, y - 1.05, -0.6, 0.07, 0.07, 3.2, -0.86);
      q.end();
      sign(g, -12, 2, 3, 0, 'PERAHU TAMBANG', 'WATER TAXI', 0);
      for (const x of [-14, -10]) add(cyl(0.07, 0.07, 1, 7), steel, x, 0.4, 3, g);
    }
    for (const [x, a] of [
      [1343.5, 0.02],
      [1352.5, Math.PI],
      [1361.5, 0.03],
      [1370.5, -0.02],
    ])
      moor.push([X(x), Z(843.1), a]);
    for (const [x, y] of [
      [1186, 864.4],
      [1197, 864.3],
      [1208, 864.3],
      [1262, 863.9],
      [1273, 864],
      [1290, 863.8],
      [1303, 863.8],
      [1328, 863.6],
      [1342, 863.6],
      [1356, 863.5],
    ])
      moor.push([X(x), Z(y), rnd() < 0.5 ? 0 : Math.PI]);
    // riverside restaurants by the Yayasan landing
    for (const [px, py, w, d] of [
      [1106.6, 859.8, 35, 21],
      [1050, 896.5, 36, 22],
    ]) {
      const g = group(px, py, 0.588, 2.95),
        q = kit(g),
        s = front(w, 4.8, (c, P) => {
          c.fillStyle = '#efe8da';
          c.fillRect(0, 0, w, 4.8);
          for (let x = 0.6; x < w - 2; x += 2.9) P(c, x, 0.9, 2.5, 3.6, '#3d5a5c');
        }),
        e = front(d, 4.8, (c, P) => {
          c.fillStyle = '#efe8da';
          c.fillRect(0, 0, d, 4.8);
          for (let x = 0.6; x < d - 2; x += 2.9) P(c, x, 0.9, 2.5, 3.6, '#3d5a5c');
        });
      q.b(dull, '#b5ac9c', 0, -1, 0, w + 5, 0.95, d + 5);
      for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) q.a(dull, cyl(0.35, 0.35, 6, 8), '#7d766a', i * 5.8, -3.6, j * 5.4);
      block(0, 0, w, d, 0, 0, 4.8, s, e, { g });
      q.b(dull, '#e9e2d2', 0, 4.8, 0, w + 3, 0.3, d + 3).a(dull, prism(1), '#566068', 0, 5.1, 0, w + 3.4, 5, d + 3.4);
      q.end();
    }
    plot(
      [
        [1057.8, 879.6],
        [1068.3, 891],
        [1096.5, 872],
        [1088.5, 861],
      ],
      2.9,
      1,
      mat(0xffffff, { map: paverT }),
      5,
    );
    {
      const g = group(1084, 884.5, 0.588, 0),
        q = kit(g);
      raft(q, 0, 4.7, 12, 4.6);
      q.a(dull, box, '#b9bfc3', -3, 1.8, -0.8, 1.9, 0.12, 7.2, 0.335);
      for (const x of [-3.95, -2.05]) {
        q.a(dull, box, '#dfe3e5', x, 2.8, -0.8, 0.06, 0.07, 7.2, 0.335).a(dull, box, '#dfe3e5', x, 2.3, -0.8, 0.04, 0.04, 7.2, 0.335);
        for (let i = 0; i < 7; i++) q.a(dull, box, '#cfd4d7', x, 2.3 - (i - 3) * 0.37, -0.8 + (i - 3) * 1.07, 0.05, 1, 0.05);
      }
      for (const [x0, x1] of [
        [-14.5, -4.2],
        [-1.8, 14.5],
      ]) {
        const n = Math.round((x1 - x0) / 1.9);
        for (let i = 0; i <= n; i++) q.b(dull, '#cfd4d7', x0 + ((x1 - x0) * i) / n, 2.9, -4.2, 0.07, 1.05, 0.07);
        for (const y of [3.4, 3.95]) q.b(dull, '#dfe3e5', (x0 + x1) / 2, y, -4.2, x1 - x0, 0.06, 0.06);
      }
      q.end();
    }
    for (const [x, y, a] of [
      [1349, 817.5, 0],
      [1318, 809.2, Math.PI],
    ]) {
      const g = group(x, y, a, x > 1330 ? 2.74 : 2.66),
        q = kit(g);
      q.b(dull, '#f4f4f1', 0, 0.55, 0, 8.6, 2.2, 2.3)
        .b(dull, '#e2e3df', 0, 2.75, 0, 8.3, 0.14, 2.1)
        .b(dull, '#2f6fa8', 0, 1, 1.16, 8.5, 0.16, 0.03)
        .b(dull, '#2f6fa8', 0, 1, -1.16, 8.5, 0.16, 0.03)
        .b(dull, '#1c2226', 4.28, 1.35, 0, 0.06, 1.1, 2)
        .b(dull, '#1c2226', -4.28, 1.5, 0, 0.06, 0.8, 1.7);
      for (const z of [-1.16, 1.16]) {
        for (let i = 0; i < 6; i++) q.b(glassM, '#fff', -3.5 + i * 1.3, 1.45, z, 1.12, 0.85, 0.05);
        for (const u of [-2.8, 2.9]) q.a(dull, cyl(0.45, 0.45, 0.28, 12).rotateX(Math.PI / 2), '#16181a', u, 0.45, z * 0.95);
      }
      q.end();
    }
    // ---- street furniture
    {
      const pot = [],
        ben = [],
        bol = [],
        tot = [];
      for (const [x, y] of [
        [1150, 846],
        [1150, 860],
        [1186, 846],
        [1186, 858],
        [1224, 857.5],
        [1250, 857.5],
        [1288, 857.5],
        [1322, 857],
        [1345, 855],
        [1368, 855],
        [1120, 846],
        [1134, 846],
      ]) {
        pot.push([X(x), 2.95, Z(y)]);
        palmAt.push([X(x), 3.7, Z(y), 3.6 + rnd() * 1.2]);
      }
      for (const [x, y, a] of [
        [1160, 858, 0],
        [1182, 858, 0],
        [1208, 858.5, 0],
        [1232, 858.5, 0],
        [1256, 858.5, 0],
        [1284, 853, 1.57],
        [1298, 858, 0],
        [1330, 857, 0],
        [1354, 857, 0],
        [1228, 842, 0],
        [1250, 842, 0],
        [1192, 842, 1.57],
      ])
        ben.push([X(x), 2.95, Z(y), a]);
      for (let x = 1162; x < 1318; x += 2.6)
        if (Math.abs(x - 1239.7) > 13 && Math.abs(x - 1228) > 1.5 && Math.abs(x - 1252) > 1.5) bol.push([X(x), 2.95, Z(817.6)]);
      for (const [x, y] of [
        [1178, 856],
        [1280, 849],
        [1148, 839],
      ])
        tot.push([X(x), 2.95, Z(y), x % 3]);
      spread(
        lathe(
          [
            [0.42, 0],
            [0.5, 0.15],
            [0.62, 0.8],
            [0.7, 0.95],
            [0.7, 1.05],
            [0.56, 1.05],
            [0.5, 0.9],
          ],
          16,
        ),
        mat(0xb5613c),
        pot,
        { cast: true },
      );
      spread(
        cyl(0.55, 0.55, 0.06, 12),
        mat(0x4a3626),
        pot.map((p) => [p[0], 3.86, p[2]]),
      );
      spread(
        fuse([
          [box, '#2d3033', 0, 0.44, 0, 2.3, 0.12, 0.62],
          [box, '#8f9496', -0.85, 0.2, 0, 0.16, 0.4, 0.58],
          [box, '#8f9496', 0.85, 0.2, 0, 0.16, 0.4, 0.58],
          [box, '#2d3033', 0, 0.8, -0.28, 2.3, 0.42, 0.08],
        ]),
        painted(),
        ben,
      );
      spread(
        fuse([
          [box, '#8c8d8b', 0, 0.42, 0, 0.5, 0.84, 0.5],
          [box, '#a5a6a3', 0, 0.88, 0, 0.56, 0.1, 0.56],
        ]),
        painted(),
        bol,
      );
      spread(
        fuse([
          [box, '#e8e6df', 0, 0.15, 0, 1.5, 0.3, 0.8],
          [box, '#1f7a4a', 0, 1.6, 0, 1.15, 2.7, 0.5],
          [box, '#33383a', 0, 1.65, 0.27, 0.95, 2.4, 0.04],
          [box, '#d9e6dc', -0.1, 2.4, 0.3, 0.5, 0.2, 0.02],
          [box, '#8fb79d', -0.1, 1.7, 0.3, 0.6, 0.06, 0.02],
          [box, '#8fb79d', -0.1, 1.5, 0.3, 0.6, 0.06, 0.02],
        ]),
        painted(),
        tot,
        { cast: true },
      );
    }
    // strings of bulbs over the square, on grey T-shaped poles
    {
      const bulbPts = [],
        pole = [],
        bulb = [],
        v = [],
        xs = [1196, 1212, 1228, 1244, 1260, 1276],
        zs = [841.5, 855.5],
        hp = 8.2;
      for (const x of xs) for (const y of zs) pole.push([X(x), 2.95, Z(y), 0]);
      const cat = (a, b) => {
        const n = 12;
        let l = null;
        for (let i = 0; i <= n; i++) {
          const t = i / n,
            p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * t * (1 - t) * 0.9, a[2] + (b[2] - a[2]) * t];
          if (l) v.push(...l, ...p);
          l = p;
          if (i % 1 == 0) {
            bulb.push([p[0], p[1] - 0.14, p[2]]);
            bulbPts.push(p[0], p[1] - 0.14, p[2]);
          }
        }
      };
      for (const y of zs)
        for (let i = 0; i < xs.length - 1; i++)
          for (const o of [-1.5, 0, 1.5]) cat([X(xs[i]), 2.95 + hp, Z(y) + o], [X(xs[i + 1]), 2.95 + hp, Z(y) + o]);
      for (const x of xs) cat([X(x), 2.95 + hp, Z(zs[0])], [X(x), 2.95 + hp, Z(zs[1])]);
      spread(
        fuse([
          [box, '#8f9a9e', 0, 0.06, 0, 0.9, 0.12, 0.9],
          [cyl(0.13, 0.17, 8, 10), '#8f9a9e', 0, 4, 0],
          [cyl(0.14, 0.14, 3.6, 8).rotateX(Math.PI / 2), '#8f9a9e', 0, 8.2, 0],
        ]),
        painted({ roughness: 0.45 }),
        pole,
        { cast: true },
      );
      spread(new T.OctahedronGeometry(0.1, 0), lampM, bulb);
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      const w = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x2f6a62, transparent: true, opacity: 0.6 }));
      sc.add(w);
      life.wire = w;
      const b = new flat();
      b.setAttribute('position', new T.Float32BufferAttribute(bulbPts, 3));
      const m = lamps.material.clone();
      m.size = 1.5;
      const q = new T.Points(b, m);
      q.frustumCulled = false;
      lamps.add(q);
    }
    // ---- Jalan McArthur: trees on the verge, parked cars, lamps
    for (let x = 1166; x < 1318; x += 10)
      if (Math.abs(x - 1239.7) > 15)
        treeAt.push([X(x + rnd() * 2), 2.85, Z(814.2), 3 + rnd() * 0.9, ['#7fb04a', '#8cba55', '#6fa03f'][(x % 3) | 0]]);
    for (const [x, y] of [
      [1138, 823],
      [1130, 826],
      [1356, 827],
      [1343, 827],
      [1330, 832],
      [1112, 836],
    ])
      treeAt.push([X(x), 2.7, Z(y), 3.2, '#7aa646']);
    for (let x = 1146; x < 1372; x += 4.6)
      for (const s of [-1, 1]) {
        if (Math.abs(x - 1239.7) < 14 || [1166, 1228, 1252, 1336].some((z) => Math.abs(z - x) < 4) || rnd() < 0.2) continue;
        carAt.push([X(x), 2.66, Z(802.4) + s * 8.3, s > 0 ? Math.PI : 0, 1, CARC[(rnd() * 12) | 0]]);
      }
    for (let i = 2; i < st.length - 1; i += 6)
      for (const s of [-1, 1]) {
        const p = st[i],
          A = off(p, s * 10.6);
        if (Math.hypot(A[0] - X(1239.7), A[1] - Z(803)) < 12) continue;
        highLamp.push([A[0], p.y + 0.1, A[1], yaw(p) + (s > 0 ? 0 : Math.PI)]);
      }
    for (const [x, y] of [
      [1152, 853],
      [1188, 852],
      [1290, 846],
      [1318, 852],
      [1340, 852],
      [1372, 850],
      [1125, 848],
      [1300, 838],
      [1150, 832],
    ])
      gardenLamps.push([X(x), 2.95, Z(y)]);
    for (let i = 0; i < 74; i++) {
      const x = 1148 + rnd() * 224,
        y = 838 + rnd() * 21;
      if ((x > 1338 && y < 848) || Math.hypot(x - 1170.7, y - 849.4) < 10 || (Math.abs(x - 1306.8) < 7 && Math.abs(y - 848.6) < 7))
        continue;
      folkAt.push([X(x), 2.9, Z(y), rnd() * 6.28]);
    }
    for (let i = 0; i < 30; i++) {
      const p = onLine(st, 60 + rnd() * (st.L - 260)),
        A = off(p, (rnd() < 0.6 ? -1 : 1) * (10.6 + rnd() * 2.6));
      folkAt.push([A[0], p.y + 0.1, A[1], rnd() * 6.28]);
    }
    res.wh = line(
      [
        [1150, 856],
        [1200, 859],
        [1290, 859],
        [1370, 857],
      ],
      4,
    );
    // ---- street bridge over Sungai Kianggeh, the footbridge at its mouth, and the one to the market
    rails(st, -9.4, ry, 1.1, '#cfd4d4', 3, (p) => p.x < X(1388) || p.x > X(1428));
    rails(st, 13.9, ry, 1.1, '#cfd4d4', 3, (p) => p.x < X(1384) || p.x > X(1430));
    for (const [l, w] of [
      [
        line(
          [
            [1376, 854.6, 2.95],
            [1392, 854.6, 3.7],
            [1410, 854.6, 4.5],
            [1430, 854.8, 3.8],
            [1449, 855, 2.95],
          ],
          3,
        ),
        3.4,
      ],
      [
        line(
          [
            [1380, 716, 2.6],
            [1394, 714.4, 3.8],
            [1409, 712.4, 2.6],
          ],
          3,
        ),
        2.6,
      ],
    ]) {
      ribbon(l, -w / 2, w / 2, (p) => p.y, pavM, { th: 0.4, tu: 3, tv: 3 });
      for (const s of [-1, 1]) rails(l, s * (w / 2 - 0.1), (p) => p.y, 1.1, '#d9dddd', 4);
      for (let i = 5; i < l.length - 4; i += 6) {
        const p = l[i];
        for (const s of [-1, 1]) {
          const A = off(p, s * w * 0.36);
          add(cyl(0.26, 0.28, p.y + 4.6, 9), mat(0x8a8578), A[0], (p.y - 4.6) / 2 - 0.2, A[1]);
        }
      }
    }
    prayerHall();
    frontage();
    yayasan();
  }
  function prayerHall() {
    // Musholla Haji Abas Sulaiman
    const g = group(1382.2, 824.5, 0.62, 2.75),
      k = kit(g),
      w = '#f3ecda',
      cm = glow(tinted(painted({ roughness: 0.75, emissive: 0xffe0a4 })), 0.34),
      br = '#6d3f31';
    k.b(dull, '#b9b2a2', 0, -0.2, 0, 16, 0.3, 16).b(cm, w, 0, 0, 0, 10.6, 6.9, 10.6).b(cm, w, 0, 3.9, 0, 14.6, 0.6, 14.6);
    for (const s of C4) {
      const f = k.f(s, 6.9);
      f(cm, arcade(4, 3.5, 2.7, 3.2, 3.9, 0.35), w, 0, 0.05, 0);
      for (const u of [-3.5, 3.5]) {
        f(dull, box, '#d9b35a', u, 2, 0.4, 0.62, 2.9, 0.04);
        for (let i = 0; i < 4; i++) f(dull, star8, i % 2 ? '#7a4a2a' : '#2f6f5c', u, 0.9 + i * 0.72, 0.42, 0.26, 0.26, 0.4);
      }
      const h = k.f(s, 5.3);
      for (let i = 0; i < 7; i++) h(glassM, box, '#fff', -3.9 + i * 1.3, 5.5, 0.03, 0.5, 1.6, 0.08);
      h(cm, box, '#e9e2cf', 0, 6.8, 0.4, 11.6, 0.35, 0.5);
      const t = k.f(s, 3.1);
      t(glassG, box, '#fff', 0, 8.9, 0.03, 4.2, 0.9, 0.08);
    }
    const fr = (a, b, h, y) => {
      k.a(
        dull,
        once('fr' + [a, b, h], () => cyl(b * 1.414, a * 1.414, h, 4).rotateY(Math.PI / 4)),
        br,
        0,
        y + h / 2,
        0,
      );
      for (const s of C4)
        for (let i = 1; i < 6; i++)
          k.f(s, a + ((b - a) * i) / 6)(dull, box, '#4d2a20', 0, y + (h * i) / 6, 0.02, 2 * (a + ((b - a) * i) / 6), 0.07, 0.1);
    };
    fr(6.5, 3.2, 1.5, 7);
    k.b(cm, w, 0, 8.3, 0, 6.2, 1.3, 6.2);
    fr(3.9, 0.1, 2.7, 9.6);
    k.a(gold, ball, '#fff', 0, 12.5, 0, 0.3, 0.36, 0.3)
      .a(gold, cyl(0.03, 0.08, 1.5, 6), '#fff', 0, 13.2, 0)
      .a(gold, new T.TorusGeometry(0.26, 0.05, 6, 14, 4.6).rotateZ(1.9), '#fff', 0, 14, 0);
    for (const x of [-6.5, 6.5]) for (const z of [-6.5, 6.5]) k.a(gold, dom, '#fff', x, 4.6, z, 0.62);
    k.end();
    for (const [x, y] of [
      [1374, 817],
      [1376.5, 818],
      [1372, 819.5],
    ])
      palmAt.push([X(x), 2.7, Z(y), 5]);
  }
  function frontage() {
    // Jalan McArthur's north side, modelled from street photos; shop names are plain trade names
    const y0 = 2.1;
    // two-storey shophouses with a tan office block between them
    const sh = (px, w, seed) => {
      const S = front(w, 8.2, (c, P, W, H) => {
          c.fillStyle = '#e6dcc6';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#b8ad97';
          c.fillRect(0, 0.2, W, 0.5);
          for (let i = 0; i < W * 1.6; i++) {
            c.fillStyle = '#8d836f33';
            c.fillRect(rnd() * W, 0.6 + rnd() * 1.4, 0.12, 0.4 + rnd() * 1.6);
          }
          const n = Math.round(W / 4.4);
          for (let i = 0; i < n; i++) {
            const x = ((i + 0.5) * W) / n;
            if ((i + seed) % 3 == 0) P(c, x - 1.4, 1.7, 2.8, 1.5, '#33403f');
            else
              for (const s of [-0.95, 0.2]) {
                P(c, x + s, 1.5, 0.75, 1.9, '#4d625c');
                c.fillStyle = '#3f8f6a';
                c.fillRect(x + s, 1.5, 0.3, 1.9);
              }
            if (rnd() < 0.6) {
              c.fillStyle = '#f1f0ea';
              c.fillRect(x + 1.35, 2.7, 0.75, 0.5);
              c.fillStyle = '#9a9a94';
              c.beginPath();
              c.arc(x + 1.6, 2.95, 0.18, 0, 7);
              c.fill();
            }
          }
          shops(c, P, W, 4.2, H);
        }),
        E = front(16, 8.2, (c, P) => {
          c.fillStyle = '#ddd2bb';
          c.fillRect(0, 0, 16, 8.2);
          for (const x of [3, 8, 12]) P(c, x, 1.6, 1, 1.7, '#4d625c');
        }),
        g = block(px, 783.5, w, 17, 0, y0, 8.2, S, E),
        k = kit(g);
      k.a(dull, prism(0), '#8d918e', 0, y0 + 8.2, 0, w + 0.4, 2.3, 18.4)
        .b(dull, '#d8cdb6', 0, y0 + 8, 8.4, w, 0.9, 0.4)
        .b(dull, '#cfc4ad', 0, y0 + 3.7, 9.6, w, 0.22, 2.6);
      for (let i = 0; i <= w / 4.4; i++) k.b(dull, '#d8d0c0', -w / 2 + (i * w) / Math.round(w / 4.4), y0, 10.6, 0.4, 3.8, 0.4);
      k.end();
    };
    sh(1149.5, 17, 0);
    sh(1182.3, 31, 1);
    {
      const w = 18,
        h = 18.6,
        S = front(w, h, (c, P, W, H) => {
          c.fillStyle = '#c8ab82';
          c.fillRect(0, 0, W, H);
          c.strokeStyle = '#a98d66';
          c.lineWidth = 0.04;
          for (let y = 0; y < H; y += 0.4) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(W, y);
            c.stroke();
          }
          for (let f = 0; f < 4; f++)
            for (const x of [0.6, 9.4])
              for (let i = 0; i < 7; i++) P(c, x + i * 1.14, 2 + f * 3.4, 1.06, 1.5, i % 3 == 1 ? '#5c6b6b' : '#23292b');
          c.fillStyle = '#b39669';
          c.fillRect(8.7, 0, 0.6, H);
          shops(c, P, W, 14.8, H, 6);
        }),
        E = front(17, h, (c, P) => {
          c.fillStyle = '#d3b48b';
          c.fillRect(0, 0, 17, h);
          for (let f = 0; f < 4; f++) P(c, 11, 2.4 + f * 3.4, 1.6, 1.2);
        });
      block(1161, 783.5, w, 18, 0, y0, h, S, E, { top: 0xb39a78 });
    }
    // tall grey tower with a projecting band of sea-green glass
    {
      const g = group(1182, 740, 0, 0),
        k = kit(g),
        w = 29,
        d = 64,
        tan = '#8f8274',
        tw = (W, h, n) =>
          front(W, h, (c, P) => {
            c.fillStyle = tan;
            c.fillRect(0, 0, W, h);
            const F = Math.round(h / 3.5);
            for (let f = 0; f < F; f++)
              for (let x = 1.4; x < W - 2; x += 4.1) {
                P(c, x, 1 + f * 3.5, 2.1, 1.5, '#5fa39a');
                P(c, x + 2.7, 1.3 + f * 3.5, 0.6, 0.8, '#37474a');
              }
            c.fillStyle = '#a99b8b';
            for (let x = 0; x < W; x += 8.2) c.fillRect(x, 0, 0.6, h);
          }),
        gz = (W) =>
          front(
            W,
            12.4,
            (c, P) => {
              c.fillStyle = '#8c4a3f';
              c.fillRect(0, 0, W, 12.4);
              for (let y = 1; y < 11; y += 1.25)
                for (let x = 0.2; x < W - 1; x += 1.35) P(c, x, y, 1.24, 1.14, ((x * 7 + y * 3) | 0) % 5 ? '#4fb3a6' : '#3b9c92');
            },
            0.5,
          );
      block(0, 0, w, d, 0, y0, 17, tw(w, 17), tw(d, 17), { g });
      block(0, 0, w + 3.6, d + 3.6, 0, y0 + 17, 12.4, gz(w + 3.6), gz(d + 3.6), { g, top: 0x8c4a3f });
      block(0, 0, w, d, 0, y0 + 29.4, 7.4, tw(w, 7.4), tw(d, 7.4), { g });
      block(0, 0, w + 3, d + 3, 0, y0 + 36.8, 4.6, tw(w + 3, 4.6), tw(d + 3, 4.6), { g });
      k.b(dull, '#6f665b', 0, y0 + 41.4, 0, w + 6, 0.6, d + 6).b(dull, '#8f8274', 0, y0 + 42, 0, 12, 3, 16);
      k.end();
    }
    // grey block with terracotta bands, then its taller neighbour to the north
    {
      const w = 29,
        h = 25,
        S = (W) =>
          front(W, h, (c, P, _, H) => {
            c.fillStyle = '#a3a29b';
            c.fillRect(0, 0, W, H);
            for (let f = 0; f < 5; f++) {
              c.fillStyle = f % 2 ? '#a3a29b' : '#c4805f';
              c.fillRect(0, 1 + f * 3.5, W, 3.5);
              for (let x = 1; x < W - 1.5; x += 2.6) P(c, x, 1.9 + f * 3.5, 1.5, 1.5, '#3a4648');
            }
            c.fillStyle = '#8a8983';
            c.fillRect(0, 18.4, W, 2.4);
            shops(c, P, W, 20.8, H, 5);
          }),
        g = block(1214.6, 783.3, w, 28, 0, y0, h, S(w), S(28), { top: 0x9a978e }),
        k = kit(g);
      k.b(dull, '#8f8d86', 0, y0 + h, 0, w + 1, 0.8, 29).b(dull, '#b5b2a8', -4, y0 + h + 0.8, -4, 10, 3, 9);
      k.end();
      const t = (W) =>
        front(
          W,
          21,
          (c, P) => {
            c.fillStyle = '#cfc9ba';
            c.fillRect(0, 0, W, 21);
            for (let f = 0; f < 5; f++) for (let x = 1; x < W - 2; x += 3) P(c, x, 1.2 + f * 3.5, 2.1, 1.7);
            shops(c, P, W, 18, 21);
          },
          0.35,
        );
      block(1214.6, 751.5, 29, 42, 0, y0, 21, t(29), t(42));
    }
    // white tower with fins and a tall dark slot, over a pale blue box
    {
      const g = group(1258.5, 764, 0, 0),
        k = kit(g),
        h = 34,
        S = (W, sl) =>
          front(W, h, (c, P, _, H) => {
            c.fillStyle = '#e4e3dc';
            c.fillRect(0, 0, W, H);
            for (let f = 0; f < 7; f++)
              for (let x = 1; x < W - 1; x += 1.1) if (!sl || Math.abs(x - W * 0.62) > 2.6) P(c, x, 2 + f * 3.7, 0.6, 2.5, '#39454a');
            if (sl) {
              c.fillStyle = '#22282b';
              c.fillRect(W * 0.62 - 0.8, 0, 1.6, H);
              c.fillStyle = '#f1f0ea';
              c.fillRect(W * 0.62 + 0.8, 0, 3, H);
            }
            shops(c, P, W, 30.4, H);
          });
      block(0, 0, 24, 62, 0, y0, h, S(24, 1), S(62, 0), { g, top: 0xc9c6bb });
      k.b(dull, '#efeee8', 5, y0 + h, 20, 7, 4.5, 12);
      k.end();
      const b = front(24, 4.6, (c, P) => {
        c.fillStyle = '#b9d3dc';
        c.fillRect(0, 0, 24, 4.6);
        c.strokeStyle = '#8fb0bc';
        c.lineWidth = 0.06;
        for (let x = 0; x < 24; x += 2.4) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, 4.6);
          c.stroke();
        }
        P(c, 2, 1.5, 19, 1.3, '#2c3a40');
      });
      block(0, 0, 24.4, 8, 0, y0 + 4.2, 4.6, b, b, { g, z: 32, top: 0xa9c4ce });
    }
    // long block with arched green windows, and the corner tower with little green pyramids
    {
      const w = 71,
        h = 17.4,
        S = front(w, h, (c, P, W, H) => {
          c.fillStyle = '#d6d0c2';
          c.fillRect(0, 0, W, H);
          c.strokeStyle = '#bdb6a6';
          c.lineWidth = 0.03;
          for (let y = 0; y < H; y += 0.6) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(W, y);
            c.stroke();
          }
          const n = 10,
            b = W / n;
          for (let i = 0; i < n; i++) {
            const x = i * b;
            c.fillStyle = '#c5a99a';
            c.fillRect(x + 1, 9.5, b - 2, 0.3);
            c.fillStyle = '#e6e0d2';
            c.fillRect(x - 0.35, 0.8, 0.7, H);
            c.fillStyle = '#b59a8b';
            c.fillRect(x + 1.4, 2, b - 2.8, 6.6);
            c.save();
            c.beginPath();
            c.moveTo(x + 1.6, 8.4);
            c.lineTo(x + 1.6, 3.4);
            c.quadraticCurveTo(x + b / 2, 0.9, x + b - 1.6, 3.4);
            c.lineTo(x + b - 1.6, 8.4);
            c.closePath();
            c.clip();
            for (let a = 0; a < 4; a++)
              for (let j = 0; j < 5; j++) P(c, x + 1.7 + (a * (b - 3.3)) / 4, 1.7 + j * 1.4, (b - 3.6) / 4, 1.28, '#3f9f8d');
            c.restore();
            for (const s of [1.5, b / 2 + 0.5]) P(c, x + s, 10.5, b / 2 - 2, 1.6, '#3f9f8d');
          }
          c.fillStyle = '#e9e3d5';
          c.fillRect(0, 0, W, 0.8);
          shops(c, P, W, 13, H);
        }),
        E = front(22, h, (c, P) => {
          c.fillStyle = '#d0c9ba';
          c.fillRect(0, 0, 22, h);
          for (let f = 0; f < 3; f++) for (let x = 2; x < 19; x += 4) P(c, x, 3 + f * 3.6, 2, 2, '#3f9f8d');
        }),
        g = block(1308.6, 782.4, w, 22, 0, y0, h, S, E, { top: 0xb9b4a8 }),
        k = kit(g);
      k.b(dull, '#e4ddce', 0, y0 + h, 10.6, w + 0.8, 0.9, 0.9);
      for (const x of [-14, 0, 14]) k.a(dull, prism(0), '#d6d0c2', x, y0 + h + 0.8, 10, 5, 1.6, 1.4);
      k.end();
      const th = 31,
        TT = (W) =>
          front(W, th, (c, P, _, H) => {
            c.fillStyle = '#ddd5c6';
            c.fillRect(0, 0, W, H);
            c.strokeStyle = '#c2b9a8';
            c.lineWidth = 0.03;
            for (let y = 0; y < H; y += 0.7) {
              c.beginPath();
              c.moveTo(0, y);
              c.lineTo(W, y);
              c.stroke();
            }
            for (let y = 5; y < H; y += 6.4) {
              c.fillStyle = '#c99a8c';
              c.fillRect(0, y, W, 0.6);
            }
            const n = Math.round(W / 4.6);
            for (let i = 0; i < n; i++) {
              const x = ((i + 0.5) * W) / n;
              if (i % 2) for (let y = 1.6; y < 25; y += 1.5) P(c, x - 0.9, y, 1.8, 1.4, '#3f9f8d');
              else for (let f = 0; f < 7; f++) P(c, x - 1.1, 1.8 + f * 3.5, 2.2, 2.2, '#3f9f8d');
            }
            shops(c, P, W, 26.8, H);
          }),
        t = block(1360, 784.6, 31, 23, 0, y0, th, TT(31), TT(23), { top: 0xb9b4a8 }),
        q = kit(t);
      for (const [x, z] of [
        [-9, 7],
        [3, 7],
        [12, -6],
      ])
        q.a(dull, new T.ConeGeometry(4, 2.4, 4).rotateY(Math.PI / 4), '#4f9a5e', x, y0 + th + 1.6, z).b(
          dull,
          '#ddd5c6',
          x,
          y0 + th,
          z,
          5.4,
          0.5,
          5.4,
        );
      q.end();
    }
    // bus station and car park with its long curved tin roof
    {
      const w = 57,
        d = 42,
        h = 19,
        S = (W) =>
          front(
            W,
            h,
            (c, P) => {
              c.fillStyle = '#c6c2b6';
              c.fillRect(0, 0, W, h);
              for (let f = 0; f < 5; f++) {
                c.fillStyle = '#2b3033';
                c.fillRect(0, 1.6 + f * 3.6, W, 1.7);
                c.fillStyle = '#dcd8cc';
                c.fillRect(0, 3.3 + f * 3.6, W, 1);
              }
              c.fillStyle = '#b2ad9f';
              for (let x = 0; x < W; x += 7) c.fillRect(x, 0, 0.5, h);
            },
            0.1,
          ),
        g = block(1309, 740, w, d, -0.087, y0, h, S(w), S(d)),
        r = new T.CylinderGeometry(40, 40, w + 3, 28, 1, true, -0.56, 1.12).rotateZ(Math.PI / 2);
      const t = tex(256, 64, (c, a, b) => {
        c.fillStyle = '#b0a79b';
        c.fillRect(0, 0, a, b);
        for (let x = 0; x < a; x += 8) {
          c.fillStyle = '#7d6f62';
          c.fillRect(x, 0, 2, b);
        }
        cloud(c, a, b, 16, ['#6f4a38', '#d8d2c6'], 40);
      });
      t.repeat.set(4, 14);
      const m = add(r, mat(0xffffff, { map: t, side: T.DoubleSide, roughness: 0.7 }), 0, y0 + h + 5.4 - 40, 0, g);
      m.rotation.x = 0;
    }
  }
  function yayasan() {
    // the Yayasan Sultan Haji Hassanal Bolkiah shopping complex: tan walls, white colonnade, stacked slate roofs
    const sl = '#5c656d',
      S = {};
    for (const [px, py, w, d, deg] of [
      [967, 769, 57, 48, 65],
      [1008, 831, 53, 52, 56],
      [1025.3, 742.8, 64, 51, 53],
      [1058.7, 787.2, 64, 51, 53],
    ]) {
      const g = group(px, py, (-deg * Math.PI) / 180, 0),
        k = kit(g),
        y0 = 2.2,
        f = (W) =>
          (S[W] ??= front(W, 9, (c, P) => {
            c.fillStyle = '#a58a6c';
            c.fillRect(0, 0, W, 9);
            c.fillStyle = '#8c7358';
            c.fillRect(0, 4.2, W, 0.7);
            for (let x = 1; x < W - 2; x += 2.7) {
              P(c, x, 1.4, 1.7, 2.1, '#4c8f82');
              P(c, x, 5.6, 1.7, 2, '#4c8f82');
            }
            c.fillStyle = '#c4ad8f';
            for (let x = 0; x < W; x += 10.8) c.fillRect(x, 0, 0.5, 9);
          })),
        gl = (W) =>
          (S['g' + W] ??= front(
            W,
            5,
            (c, P) => {
              c.fillStyle = '#3d3a34';
              c.fillRect(0, 0, W, 5);
              for (let x = 0.4; x < W - 2; x += 3) P(c, x, 0.6, 2.6, 4.2, '#4d6468');
            },
            0.75,
          ));
      block(0, 0, w - 7, d - 7, 0, y0, 5, gl(w - 7), gl(d - 7), { g });
      block(0, 0, w, d, 0, y0 + 5, 9, f(w), f(d), { g });
      for (let i = 0; i <= w / 5.4; i++)
        for (const s of [-1, 1])
          k.a(dull, colG, '#f1ede2', -w / 2 + 0.9 + (i * (w - 1.8)) / Math.round(w / 5.4), y0 + 2.5, s * (d / 2 - 0.8), 0.36, 5, 0.36);
      for (let i = 1; i < d / 5.4; i++)
        for (const s of [-1, 1])
          k.a(dull, colG, '#f1ede2', s * (w / 2 - 0.8), y0 + 2.5, -d / 2 + 0.8 + (i * (d - 1.6)) / Math.round(d / 5.4), 0.36, 5, 0.36);
      const fr = (a, b, A, B, h, y, c) => {
        const v = [],
          q = [
            [-a, 0, -b],
            [a, 0, -b],
            [a, 0, b],
            [-a, 0, b],
            [-A, h, -B],
            [A, h, -B],
            [A, h, B],
            [-A, h, B],
          ];
        for (const i of [0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3, 3, 6, 7, 3, 7, 0, 0, 7, 4, 4, 7, 5, 5, 7, 6]) v.push(...q[i]);
        const m = new flat();
        m.setAttribute('position', new T.Float32BufferAttribute(v, 3));
        m.computeVertexNormals();
        k.a(dullS, m, c, 0, y, 0);
      };
      const e = y0 + 14,
        W2 = w / 2 + 3.6,
        D2 = d / 2 + 3.6;
      k.b(dull, '#ece7da', 0, e - 0.5, 0, w + 7.4, 0.55, d + 7.4);
      fr(W2, D2, w * 0.3, d * 0.27, 8.4, e, sl);
      for (let i = 1; i < 9; i++) {
        const t = i / 9,
          a = W2 + (w * 0.3 - W2) * t,
          b = D2 + (d * 0.27 - D2) * t;
        for (const s of [-1, 1])
          k.a(dull, box, '#4b545c', 0, e + 8.4 * t, s * b, a * 2, 0.12, 0.16).a(
            dull,
            box,
            '#4b545c',
            s * a,
            e + 8.4 * t,
            0,
            0.16,
            0.12,
            b * 2,
          );
      }
      k.b(glassG, '#fff', 0, e + 8.2, 0, w * 0.56, 1.6, d * 0.5).b(dull, '#e6e1d4', 0, e + 9.7, 0, w * 0.62, 0.3, d * 0.58);
      k.a(dull, prism(0), sl, 0, e + 10, 0, w * 0.68, 7.6, d * 0.66);
      for (const s of [-1, 1]) {
        k.a(
          dull,
          once('yg', () => {
            const s = new T.Shape();
            s.moveTo(-0.5, 0);
            s.lineTo(0.5, 0);
            s.lineTo(0, 1);
            return new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false });
          }),
          '#2c3338',
          s * w * 0.341 - (s < 0 ? 0.1 : 0),
          e + 10.4,
          0,
          d * 0.5,
          5.6,
          1,
          0,
          Math.PI / 2,
          0,
        );
        k.a(
          dull,
          box,
          '#e6e1d4',
          s * w * 0.345,
          e + 13.7,
          d * 0.165,
          0.3,
          Math.hypot(7.6, d * 0.33),
          0.5,
          -Math.atan2(d * 0.33, 7.6),
          0,
          0,
        ).a(
          dull,
          box,
          '#e6e1d4',
          s * w * 0.345,
          e + 13.7,
          -d * 0.165,
          0.3,
          Math.hypot(7.6, d * 0.33),
          0.5,
          Math.atan2(d * 0.33, 7.6),
          0,
          0,
        );
      }
      k.end();
    }
  }
  // ---------- village jetties: numbered pavilions over the water, after photographs of Jeti 1, 3, 6 and 7
  // r: roof tiles, t: carved boards and posts, b: railings and benches, w: 1 timber stairs, 0 concrete landing and steps
  const JS = [
    { r: '#3a6fc4', t: '#f1ebdc', b: '#f3efe6', w: 0 },
    { r: '#35b0bd', t: '#e3ded2', b: '#e6e1d6', w: 0 },
    { r: '#86bd72', t: '#3a6b58', b: '#a8967c', w: 1 },
    { r: '#6e342d', t: '#6a3d36', b: '#d9d3c6', w: 1 },
    { r: '#c24a35', t: '#86bba8', b: '#c9c0ae', w: 1 },
    { r: '#47705f', t: '#3a6660', b: '#a39278', w: 1 },
  ];
  // number, village and mukim where OpenStreetMap or a photograph names them
  const JN = [
    [1192, 1075, 'JETI 1', 'KG BAKUT PG SIRAJA MUDA', 'MUKIM PERAMU', 0],
    [1300, 1056, 'JETI 3', 'KG LURONG SIKUNA', 'MUKIM PERAMU', 1],
    [1500, 1058, 'JETI 1', '', 'MUKIM SABA', 4],
    [1607, 1086, 'JETI 4', 'KG SABA TENGAH', 'MUKIM SABA', 2],
    [882, 1446, 'JETI 2', 'SUNGAI PANDAN ‘A’', 'MUKIM BURONG PINGAI AYER', 5],
    [937, 1428, 'JETI 2', 'SUNGAI PANDAN ‘B’', 'MUKIM BURONG PINGAI AYER', 0],
    [1060, 1494, 'JETI 2', 'KG SUNGAI KEBUN', 'MUKIM SUNGAI KEBUN', 1],
    [1157, 1457, 'JETI 3', 'KG SUNGAI KEBUN', 'MUKIM SUNGAI KEBUN', 2],
    [1389, 1450, 'JETI 4', 'KG SUNGAI KEBUN', 'MUKIM SUNGAI KEBUN', 0],
    [1521, 1465, 'JETI 5', 'KG SUNGAI KEBUN', 'MUKIM SUNGAI KEBUN', 4],
    [1662, 2038, 'JETI 7', 'SETIA ‘A’', 'MUKIM SUNGAI KEBUN', 3],
  ];
  const JP = [
      [707, 1022],
      [788, 1259],
      [1632, 1126],
    ],
    QUAY = [1391, 1039]; // more walkway ends that the water taxi stops at; the gallery has a floating quay
  const jw = (e, x, z) => [e.p[0] + Math.cos(e.b) * x + Math.sin(e.b) * z, e.p[1] - Math.sin(e.b) * x + Math.cos(e.b) * z]; // local metres (x towards the steps) to the world
  function planJetties(lines) {
    const E = shelterAt;
    // Jeti 3 stands beside its walkway, facing the river to the north
    {
      let b = null,
        m = 1e9;
      for (const l of lines)
        for (let i = 1; i < l.length; i++)
          for (let k = 0; k <= 10; k++) {
            const x = l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * k) / 10,
              z = l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * k) / 10,
              d = Math.hypot(x - X(1300), (z - Z(1030)) * 0.6);
            if (d < m) {
              m = d;
              b = [x, z];
            }
          }
      const p = [b[0], b[1] - 4.3];
      const i = E.findIndex((e) => Math.hypot(e.m[0] - 1286, e.m[1] - 1067) < 3);
      if (i >= 0) E.splice(i, 1);
      E.push({ m: [p[0] / M + OX, p[1] / M + OY], p, a: Math.PI / 2, f: 2, n0: JN[1] });
    }
    for (const [x, y] of JP)
      for (const l of lines)
        for (const [p, q] of [
          [l[0], l[1]],
          [l[l.length - 1], l[l.length - 2]],
        ])
          if (Math.hypot(p[0] - X(x), p[1] - Z(y)) < 3) {
            const o = E.find((e) => Math.hypot(e.m[0] - x, e.m[1] - y) < 6);
            if (o) o.f = 1;
            else E.push({ m: [x, y], p, a: -Math.atan2(p[1] - q[1], p[0] - q[0]), f: 1 });
          }
    const seg = (x, z, a, b) => {
      const u = b[0] - a[0],
        v = b[1] - a[1],
        k = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)));
      return Math.hypot(a[0] + u * k - x, a[1] + v * k - z);
    };
    const H = houseAt.map((q) => [
      X(q[0]),
      Z(q[1]),
      Math.cos(q.a),
      Math.sin(q.a),
      q.L / 2 + 1,
      (q.B + 1.8 + (q.v ? 3.4 : 0)) / 2,
      q.v ? q.s * 1.7 : 0,
    ]);
    H.push([X(1381), Z(1082), Math.cos(0.18), Math.sin(0.18), 23, 22, 0], [X(1354), Z(1481), Math.cos(2.69), Math.sin(2.69), 30, 32, 0]);
    const free = (x, z, own) => {
      const mx = x / M + OX,
        my = z / M + OY;
      if (mx < 6 || my < 6 || mx > MAP.W - 6 || my > MAP.H - 6) return 0;
      let d = 60;
      for (const [r, o] of [
        [6, 0],
        [14, 8],
        [24, 18],
      ])
        for (let i = 0; i < 6; i++) if (hAt(mx + (Math.cos(i) * r) / M, my + (Math.sin(i) * r) / M) > -0.9) d = Math.min(d, o);
      for (const h of H) {
        const dx = x - h[0],
          dz = z - h[1];
        if (Math.abs(dx) > 95 || Math.abs(dz) > 95) continue;
        const u = Math.max(0, Math.abs(dx * h[2] - dz * h[3]) - h[4]),
          v = Math.max(0, Math.abs(dx * h[3] + dz * h[2] - h[6]) - h[5]);
        d = Math.min(d, Math.hypot(u, v));
      }
      for (const l of lines)
        for (let i = 1; i < l.length; i++) {
          if ((Math.abs(l[i][0] - x) > 90 && Math.abs(l[i - 1][0] - x) > 90) || l[i] === own.p || l[i - 1] === own.p) continue;
          const q = seg(x, z, l[i - 1], l[i]) - 1.3;
          if (q < d) d = q;
        }
      for (const e of E) if (e !== own) d = Math.min(d, Math.hypot(e.p[0] - x, e.p[1] - z) - 6);
      return d;
    };
    E.forEach((e, i) => {
      let best = -1e9;
      for (const t of e.f == 2 ? [0] : [0, Math.PI / 2, -Math.PI / 2]) {
        const b = e.a + t,
          g = (s) => free(e.p[0] + Math.cos(b) * s, e.p[1] - Math.sin(b) * s, e),
          n = Math.min(g(4), g(8), g(12), g(15)),
          o = Math.min(g(20), g(30)),
          v = Math.min(n, 8) * 3 + Math.min(o, 30) * 0.5 + (t ? 0 : 3);
        if (v > best) {
          best = v;
          Object.assign(e, { b, n, o, t });
        }
      }
      e.n0 ??= JN.find((q) => Math.hypot(q[0] - e.m[0], q[1] - e.m[1]) < 6);
      e.q = Math.hypot(QUAY[0] - e.m[0], QUAY[1] - e.m[1]) < 6;
    });
    const big = [];
    for (const e of [...E].sort((a, b) => (b.n0 ? 99 : 0) + (b.f ? 50 : 0) + b.o - (a.n0 ? 99 : 0) - (a.f ? 50 : 0) - a.o)) {
      e.k = e.q
        ? 2
        : ((e.n0 || e.f) && e.n > 3) || (e.n > 4.2 && e.o > 9 && !big.some((q) => Math.hypot(q.p[0] - e.p[0], q.p[1] - e.p[1]) < 78))
          ? 1
          : e.n < 1.6
            ? -1
            : 0;
      if (e.k == 1) big.push(e);
      if (e.k == 1) {
        e.s = JS[e.n0 ? e.n0[5] : (big.length * 5) % 6];
        e.l = e.n0 ? e.n0.slice(2, 5) : ['JETI', '', 'KAMPONG AYER'];
        e.x = e.s.w ? 7.3 : 9;
      } else e.x = e.k == 2 ? 13 : 5;
    }
    // stops that used to float by themselves. Some have a real landing next to them; the others get a gangway from the nearest walkway, wall or bank
    {
      const at = (n) => STOPS.find((s) => s[0] == n),
        near = (x, z) => {
          let b = null,
            m = 1e9;
          for (const l of lines)
            for (let i = 1; i < l.length; i++) {
              const a = l[i - 1],
                c = l[i],
                u = c[0] - a[0],
                v = c[1] - a[1],
                k = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))),
                p = [a[0] + u * k, a[1] + v * k],
                d = Math.hypot(p[0] - x, p[1] - z);
              if (d < m) {
                m = d;
                b = p;
              }
            }
          return b;
        };
      // [name, way out over the water, where people wait, points down to the edge]
      for (const [n, u, ...pts] of [
        ['City waterfront', [0, 1], [-66, 0.68, -655.6], [-66, 0.68, -652.9]],
        ['Temburong boat jetty', [-1, 0], [834.6, 1.02, 317.4], [831.4, 1.02, 317.4]],
        ['Domed jetty', [-0.47, 0.883], [557.9, 0.76, -560.6], [556.4, 0.76, -557.8]],
        ['Eco Corridor park', [-1, 0], [-557.6, 1.04, -746], [-560.8, 1.04, -746]],
        ['Al-Muhtadee Billah Mosque', [0.447, -0.894], [149.3, 2.1, 46.6], [150.3, 1.1, 44.8], [151.2, 0.4, 43.1]],
      ]) {
        const s = at(n),
          e = pts[pts.length - 1];
        s.q = { pts, u };
        s.y = pts[0][1] - 0.03;
        s.land = [pts[0][0], pts[0][2]];
        s[1] = (e[0] + u[0] * 8) / M + OX;
        s[2] = (e[2] + u[1] * 8) / M + OY;
      }
      // [name, where the gangway starts, way out, height there, length of pier behind it]
      for (const [n, p0, u, y0, l] of [
        ['Handicraft Centre', [738.5, -420.9], [-0.81, 0.586], 2.95, 0],
        ['Pulau Sibungor', [1112, 1301.5], [0, -1], 1.75, 5],
        ['Sibungor south end', [1348, 1918.5], [0, 1], 1.75, 5],
        ['Kota Batu side', [1512, 922], [0, 1], 2.35, 4],
        ['Police station', [229.7, -6.6], [-0.16, 0.987], DECK, 0],
        ['Buang Sakar', near(710, 1986), [0.82, -0.572], DECK, 0],
        ['Kunyit 7 Lodge', near(12, -431), [0, 1], DECK, 0],
        ['Bolkiah A', null, null, DECK, 0],
      ]) {
        const s = at(n);
        let p = p0,
          d = u;
        if (!p) {
          let m = 1e9;
          for (const l of lines)
            for (const [a, b] of [
              [l[0], l[1]],
              [l[l.length - 1], l[l.length - 2]],
            ]) {
              const q = Math.hypot(a[0] - 1437, a[1] - 2703);
              if (q < m) {
                m = q;
                p = a;
                const k = Math.hypot(a[0] - b[0], a[1] - b[1]);
                d = [(a[0] - b[0]) / k, (a[1] - b[1]) / k];
              }
            }
        }
        const e = { m: [p[0] / M + OX, p[1] / M + OY], p, b: Math.atan2(-d[1], d[0]), k: 2, x: 13, y0, pier: l, stop: 1, link: 1 },
          q = jw(e, 22, 0),
          w = jw(e, 10.4, 0);
        E.push(e);
        s.e = e;
        s.land = w;
        s.y = 0.62;
        s[1] = q[0] / M + OX;
        s[2] = q[1] / M + OY;
      }
    }
    // water taxis call at the steps of the nearest jetty
    STOPS.forEach((s) => {
      if (s[4] || s.land) return;
      const c = E.filter((e) => !e.stop && (e.k > 0 || (e.k === 0 && s[6])))
        .map((e) => [Math.hypot(e.m[0] - s[1], e.m[1] - s[2]), e])
        .sort((a, b) => a[0] - b[0])[0];
      if (!c || c[0] > (s[5] ? 34 : 62)) return;
      const e = c[1],
        q = e.k == 2 ? jw(e, 21, 0) : jw(e, e.x + 5, 0);
      s[1] = q[0] / M + OX;
      s[2] = q[1] / M + OY;
      s.land = e.k == 2 ? jw(e, 13.2, 0.6) : e.k ? jw(e, 2.2, 0.9) : jw(e, 0.4, 0.6);
      s.y = e.k == 2 ? 0.62 : DECK + 0.17;
      s.e = e;
      e.stop = 1;
    });
  }
  const tileT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    const R = 3,
      C = 4,
      a = w / C,
      b = h / R;
    for (let j = R - 1; j >= -1; j--)
      for (let i = -1; i <= C; i++) {
        const x = i * a,
          y = j * b,
          q = g.createLinearGradient(0, y, 0, y + b * 1.18);
        q.addColorStop(0, '#8f8f8f');
        q.addColorStop(0.3, '#d6d6d6');
        q.addColorStop(1, '#ffffff');
        const p = new Path2D();
        p.moveTo(x, y);
        p.lineTo(x + a, y);
        p.lineTo(x + a, y + b * 0.92);
        p.quadraticCurveTo(x + a * 0.5, y + b * 1.3, x, y + b * 0.92);
        p.closePath();
        g.fillStyle = q;
        g.fill(p);
        const s = g.createLinearGradient(x, 0, x + a, 0);
        s.addColorStop(0, '#00000055');
        s.addColorStop(0.25, '#00000000');
        s.addColorStop(0.6, '#ffffff30');
        s.addColorStop(1, '#00000038');
        g.fillStyle = s;
        g.fill(p);
        g.strokeStyle = '#00000075';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, y + b * 0.92);
        g.quadraticCurveTo(x + a * 0.5, y + b * 1.3, x + a, y + b * 0.92);
        g.stroke();
      }
    noise(g, w, h, 60, ['#555', '#fff'], 26);
  });
  // triangles and quads with a colour; both: seen from either side
  function mesher() {
    const p = [],
      c = [],
      u = [],
      C = new T.Color(),
      k = {
        t(a, b, d, col, both, uv) {
          C.set(col);
          const put = (q, w) => {
            for (const [i, v] of q.entries()) {
              p.push(...v);
              c.push(C.r, C.g, C.b);
              u.push(...(w ? w[i] : [0, 0]));
            }
          };
          put([a, b, d], uv);
          if (both) put([a, d, b], uv && [uv[0], uv[2], uv[1]]);
          return k;
        },
        q(a, b, d, e, col, both, uv) {
          k.t(a, b, d, col, both, uv && [uv[0], uv[1], uv[2]]);
          return k.t(a, d, e, col, both, uv && [uv[0], uv[2], uv[3]]);
        },
        end() {
          const g = new flat();
          g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
          g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
          g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
          g.computeVertexNormals();
          return g;
        },
      };
    return k;
  }
  function jetties() {
    const E = shelterAt,
      big = E.filter((e) => e.k == 1),
      low = E.filter((e) => e.k === 0),
      quay = E.filter((e) => e.k == 2);
    // roof profile across the pavilion: [z, y above the deck, x at the back, x at the front]
    const R0 = [0, 6.2, -3, 3.45],
      R1 = [2.05, 3.72, -2.85, 3.2],
      R2 = [4.25, 2.82, -2.7, 2.95],
      py = (z) => {
        z = Math.abs(z);
        return z < R1[0] ? R0[1] + ((R1[1] - R0[1]) * z) / R1[0] : R1[1] + ((R2[1] - R1[1]) * (z - R1[0])) / (R2[0] - R1[0]);
      };
    const roof = (() => {
      const k = mesher();
      for (const s of [1, -1]) {
        let d = 0;
        for (const [a, b] of [
          [R0, R1],
          [R1, R2],
        ]) {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            V = (q, x, dy, v) => [
              [q[x], q[1] + dy, s * q[0]],
              [q[x] * 1.02, -v],
            ];
          const A = V(a, 2, 0, d),
            B = V(b, 2, 0, d + l),
            C = V(b, 3, 0, d + l),
            D = V(a, 3, 0, d),
            o = s > 0 ? [A, B, C, D] : [A, D, C, B];
          k.q(
            ...o.map((q) => q[0]),
            '#fff',
            0,
            o.map((q) => q[1]),
          );
          const o2 = [A, B, C, D].map((q) => [q[0][0], q[0][1] - 0.09, q[0][2]]);
          s > 0 ? k.q(o2[0], o2[3], o2[2], o2[1], '#6d675c') : k.q(o2[0], o2[1], o2[2], o2[3], '#6d675c');
          d += l;
        }
      }
      // ridge roll and its end discs
      const n = 8,
        r = 0.13;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI,
          b = ((i + 1) / n) * 2 * Math.PI,
          y = R0[1] + 0.03,
          P = (t, x) => [x, y + Math.cos(t) * r, Math.sin(t) * r];
        k.q(P(a, R0[2] - 0.06), P(b, R0[2] - 0.06), P(b, R0[3] + 0.08), P(a, R0[3] + 0.08), '#f4f4f4');
        k.t([R0[3] + 0.08, y, 0], P(a, R0[3] + 0.08), P(b, R0[3] + 0.08), '#ddd');
        k.t([R0[2] - 0.06, y, 0], P(b, R0[2] - 0.06), P(a, R0[2] - 0.06), '#ddd');
      }
      return k.end();
    })();
    // posts, beams, barge boards and the fretwork under the gables and eaves
    const trim = (() => {
      const L = [],
        sl = (a, b, x, h, t, c) => {
          for (const s of [1, -1]) {
            const dz = b[0] - a[0],
              dy = b[1] - a[1];
            L.push([
              box,
              c,
              x,
              (a[1] + b[1]) / 2 - h * 0.42,
              (s * (a[0] + b[0])) / 2,
              t,
              h,
              Math.hypot(dz, dy) + 0.05,
              -s * Math.atan2(dy, dz),
            ]);
          }
        };
      for (const [i, o] of [
        [3, -0.02],
        [2, 0.02],
      ]) {
        sl(R0, R1, (R0[i] + R1[i]) / 2 + o, 0.3, 0.07, '#fff');
        sl(R1, R2, (R1[i] + R2[i]) / 2 + o, 0.27, 0.07, '#fff');
      }
      for (const x of [-1.95, 1.95])
        for (const z of [-1.5, 1.5]) {
          L.push([box, '#fff', x, 1.55, z, 0.25, 3.1, 0.25], [cyl(0.2, 0.3, 0.42, 4).rotateY(Math.PI / 4), '#e9e6df', x, 0.21, z]);
          L.push([box, '#e6e2da', x, 2.55, z + Math.sign(z) * 0.95, 0.1, 0.1, 2.25, -Math.sign(z) * 0.38]);
        }
      for (const z of [-1.5, 1.5]) L.push([box, '#ece8e0', 0, 2.72, z, 4.9, 0.22, 0.12]);
      for (const x of [-1.95, 1.95]) L.push([box, '#ece8e0', x, 2.82, 0, 0.12, 0.2, 6.6]);
      for (const s of [1, -1]) L.push([box, '#fff', 0.12, R2[1] - 0.08, s * R2[0], 5.65, 0.17, 0.06]);
      const k = mesher();
      for (const [x, f] of [
        [2.62, 1],
        [-2.35, 0],
      ])
        for (let i = -15; i <= 15; i++) {
          const z = i * 0.25,
            w = 0.118,
            y0 = 2.5,
            t1 = py(z - w) - 0.1,
            t2 = py(z + w) - 0.1,
            t = Math.min(t1, t2),
            c = i % 3 ? (i % 2 ? '#f4f1ea' : '#fbf9f4') : '#e7e2d8';
          if (t < y0 + 0.1) continue;
          k.q([x, y0, z - w], [x, t1, z - w], [x, t2, z + w], [x, y0, z + w], c, 1);
          k.t([x, y0, z + w], [x, y0 - 0.24, z], [x, y0, z - w], c, 1);
          if ((f && t > y0 + 0.75 && Math.abs(i) > 3) || (!f && t > y0 + 0.75))
            for (const d of [0.012, -0.012])
              k.q([x + d, y0 + 0.18, z], [x + d, y0 + 0.42, z - 0.035], [x + d, y0 + 0.66, z], [x + d, y0 + 0.42, z + 0.035], '#3a352d', 1);
        }
      for (const s of [1, -1])
        for (let i = 0; i < 23; i++) {
          const x = -2.62 + i * 0.245;
          k.t([x, R2[1] - 0.15, s * R2[0]], [x + 0.12, R2[1] - 0.42, s * R2[0]], [x + 0.24, R2[1] - 0.15, s * R2[0]], '#f1ede4', 1);
        }
      const a = fuse(L),
        b = k.end().toNonIndexed(),
        g = new flat();
      for (const n of ['position', 'normal', 'color']) {
        const u = a.attributes[n].array,
          v = b.attributes[n].array,
          w = new Float32Array(u.length + v.length);
        w.set(u);
        w.set(v, u.length);
        g.setAttribute(n, new T.BufferAttribute(w, 3));
      }
      return g;
    })();
    const wood = ['#a39279', '#93836c', '#b0a087', '#857762', '#9b8a71'],
      wet = '#4a4a36';
    const pile = (L, x, z, top = -0.3, r = 0.21) =>
      L.push(
        [cyl(r, r * 1.08, 4.4 + top, 8), '#8e877a', x, (top - 4.4) / 2, z],
        [cyl(r * 1.1, r * 1.14, 1.5, 8), '#57583f', x, -DECK + 0.45, z],
        [cyl(r * 1.12, r * 1.2, 2.6, 8), '#35342a', x, -DECK - 1, z],
      );
    const deck = (L, x0, x1, w, y = 0) => {
      const n = Math.round((x1 - x0) / 0.24);
      for (let i = 0; i < n; i++)
        L.push([
          box,
          wood[(i * 7 + (i >> 2)) % 5],
          x0 + ((i + 0.5) * (x1 - x0)) / n,
          y - 0.05,
          ((i % 3) - 1) * 0.02,
          (x1 - x0) / n - 0.025,
          0.1,
          w,
        ]);
    };
    const base = (w) => {
      const L = [];
      deck(L, -3, 2.95, 7.2);
      for (const z of [-3.5, 3.5]) L.push([box, '#8b8478', 0, -0.24, z, 6, 0.3, 0.2]);
      for (const x of [-2.9, 2.85]) L.push([box, '#8b8478', x, -0.24, 0, 0.2, 0.3, 7.2]);
      for (const x of [-2.2, 2.2]) {
        L.push([box, '#7c7568', x, -0.5, 0, 0.34, 0.36, 7]);
        for (const z of [-2.7, 2.7]) pile(L, x, z);
      }
      // low steel gates either side of the steps
      for (const s of [1, -1]) {
        for (const z of [1.75, 2.65, 3.5]) L.push([box, '#8f9599', 2.85, 0.47, s * z, 0.06, 0.95, 0.06]);
        for (const y of [0.3, 0.62, 0.95]) L.push([box, '#a7adb0', 2.85, y, s * 2.62, 0.045, 0.045, 1.8]);
      }
      if (w) {
        const n = 11,
          ri = 0.315,
          tr = 0.38;
        for (let i = 0; i < n; i++) {
          const y = -ri * (i + 1);
          L.push(
            [box, i > 7 ? wet : i > 5 ? '#746a55' : wood[i % 5], 3 + tr * (i + 0.5), y - 0.06, 0, 0.42, 0.1, 2.9],
            [box, i > 7 ? '#33332a' : '#5d5242', 3 + tr * (i + 0.98), y - 0.2, 0, 0.05, 0.2, 2.7],
          );
        }
        const l = Math.hypot(n * tr, n * ri),
          a = -Math.atan2(ri, tr),
          cx = 3 + (n * tr) / 2,
          cy = (-n * ri) / 2;
        for (const s of [1, -1]) {
          L.push(
            [box, '#7a6d58', cx, cy - 0.2, s * 1.48, l + 0.2, 0.34, 0.12, 0, 0, a],
            [box, '#b9ad98', cx - 0.25, cy + 0.62, s * 1.52, l - 0.5, 0.34, 0.08, 0, 0, a],
            [box, '#b9ad98', cx - 0.25, cy + 1.02, s * 1.52, l - 0.5, 0.13, 0.1, 0, 0, a],
          );
          for (const u of [0.06, 0.45, 0.82]) L.push([box, '#a59a86', 3 + n * tr * u, -n * ri * u + 0.36, s * 1.5, 0.14, 1.5, 0.12]);
        }
        for (const z of [-1.2, 1.2]) pile(L, 5.2, z, -2.1, 0.17);
      } else {
        for (let i = 0; i < 2; i++) L.push([box, '#a29883', 3.12 + i * 0.34, -0.3 * (i + 1) + 0.02, 0, 0.4, 0.3, 3]);
        L.push([box, '#b5ab98', 4.75, -0.95, 0, 2.5, 0.5, 4.1], [box, '#8f8676', 4.75, -0.72, 0, 2.52, 0.05, 4.12]);
        for (const z of [-1.6, 1.6]) pile(L, 4.3, z, -1.1, 0.22);
        const n = 9;
        for (let i = 0; i < n; i++) {
          const y = -0.72 - 0.31 * (i + 1),
            c = i > 6 ? wet : i > 4 ? '#86805f' : ['#b8ad98', '#aea28c', '#c0b6a2'][i % 3];
          L.push(
            [box, c, 6.16 + i * 0.33, y - 0.22, 0, 0.35, 0.5, 3.8],
            [box, i > 6 ? '#2d2d24' : '#7b7260', 6.34 + i * 0.33, y - 0.2, 0, 0.02, 0.36, 3.8],
          );
        }
        L.push(
          [box, '#57543e', 9.15, -3.66, 0, 0.5, 0.5, 4.2],
          [new T.TorusGeometry(0.3, 0.12, 6, 14).rotateX(Math.PI / 2), '#1e1f20', 4.1, -0.58, 1.5],
        );
      }
      // mooring poles
      for (const [x, z, r, h] of [
        [4.2, -3.1, 0.05, 3.4],
        [5.6, 3.1, -0.06, 4.2],
        [3.8, 6.7, 0.04, 2.6],
      ])
        L.push([cyl(0.06, 0.09, h + 4, 6), '#8a7a60', x, (h - 4) / 2 - DECK + 0.2, z, 1, 1, 1, 0, 0, r]);
      return fuse(L);
    };
    // a railing with its bench, 5.6 m long; the seat faces inwards (-z)
    const rail = fuse([
      ...[0.34, 0.62, 0.9].map((y) => [box, '#fff', 0, y, 0, 5.6, 0.17, 0.05]),
      ...[-2.75, -0.9, 0.9, 2.75].map((x) => [box, '#f0ece4', x, 0.5, 0, 0.11, 1.04, 0.11]),
      [box, '#f6f3ec', 0, 0.46, -0.36, 5.3, 0.06, 0.44],
      [box, '#ebe6dc', 0, 0.78, -0.14, 5.3, 0.16, 0.04, -0.2],
      ...[-2.5, -0.85, 0.85, 2.5].map((x) => [box, '#ddd7cb', x, 0.22, -0.45, 0.09, 0.46, 0.09]),
    ]);
    const FL = DECK + 0.17,
      seat = (e, o, y = FL) => {
        o.position.set(e.p[0], y, e.p[1]);
        o.rotation.y = e.b;
      };
    const pm = painted({ roughness: 0.85 });
    inst(roof, mat(0xffffff, { map: tileT, vertexColors: true, roughness: 0.42 }), big.length, (k, o) => {
      seat(big[k], o);
      return big[k].s.r;
    });
    inst(
      trim,
      painted({ roughness: 0.75 }),
      big.length,
      (k, o) => {
        seat(big[k], o);
        return big[k].s.t;
      },
      { near: 700, mir: 1 },
    );
    for (const w of [0, 1]) {
      const l = big.filter((e) => e.s.w == w);
      if (l.length) inst(base(w), pm, l.length, (k, o) => seat(l[k], o), { near: 700, mir: 1 });
    }
    // railings on the sides where no walkway comes in
    const rs = [];
    for (const e of big) {
      const come = ((Math.round((e.a + Math.PI - e.b) / (Math.PI / 2)) % 4) + 4) % 4;
      if (come != 1) rs.push([e, 0, -3.45, 0, Math.PI]);
      if (come != 3) rs.push([e, 0, 3.45, 0, 0]);
      if (come != 2) rs.push([e, -2.85, 0, 1, -Math.PI / 2]);
    }
    inst(
      rail,
      painted({ roughness: 0.8 }),
      rs.length,
      (k, o) => {
        const [e, x, z, b, t] = rs[k],
          q = jw(e, x, z);
        o.position.set(q[0], FL, q[1]);
        o.rotation.y = e.b + t;
        if (b) o.scale.x = 1.2;
        return e.s.b;
      },
      { cast: false, near: 380, mir: 1 },
    );
    // signs: one picture holds them all; a floodlight shines on them at night
    const key = big.map((e) => e.l.join('|')),
      U = [...new Set(key)],
      nc = 4,
      nr = Math.ceil(U.length / nc),
      sg = tex(nc * 320, nr * 216, (g, w, h) => {
        U.forEach((u, i) => {
          const x = (i % nc) * 320,
            y = ((i / nc) | 0) * 216,
            [a, b, c] = u.split('|');
          g.fillStyle = '#f1ecd2';
          g.fillRect(x, y, 320, 216);
          g.fillStyle = '#12834a';
          g.fillRect(x + 6, y + 6, 308, 204);
          g.textAlign = 'center';
          g.fillStyle = '#f3e27e';
          const f = (t, z, m) => {
            g.font = `700 ${z}px "Barlow Semi Condensed",Arial Narrow,Arial,sans-serif`;
            const s = Math.min(1, m / g.measureText(t).width);
            g.font = `700 ${(z * s) | 0}px "Barlow Semi Condensed",Arial Narrow,Arial,sans-serif`;
          };
          f(a, 92, 280);
          g.fillText(a, x + 160, y + (b ? 98 : 112));
          g.fillStyle = '#fdfbe9';
          if (b) {
            f(b, 40, 288);
            g.fillText(b, x + 160, y + 148);
          }
          f(c, b ? 32 : 38, 288);
          g.fillText(c, x + 160, y + (b ? 188 : 166));
        });
      });
    const sm = glow(
      new T.MeshStandardMaterial({ map: sg, emissiveMap: sg, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }),
      0.38,
    );
    big.forEach((e, i) => {
      const n = U.indexOf(key[i]),
        g = new T.PlaneGeometry(1.75, 1.18),
        u = g.attributes.uv;
      for (let j = 0; j < 4; j++) u.setXY(j, ((n % nc) + u.getX(j)) / nc, 1 - (((n / nc) | 0) + 1 - u.getY(j)) / nr);
      const p = new T.Mesh(g, sm),
        q = jw(e, 2.7, 0);
      p.position.set(q[0], FL + 3.12, q[1]);
      p.rotation.y = e.b + Math.PI / 2;
      sc.add(p);
    });
    const lamp = fuse([
      [box, '#d9dbd6', 0, 0, 0, 0.2, 0.3, 0.5, 0, 0, -0.5],
      [box, '#f6f1d8', 0.08, -0.06, 0, 0.1, 0.22, 0.42, 0, 0, -0.5],
    ]);
    inst(
      lamp,
      painted(),
      big.length,
      (k, o) => {
        const q = jw(big[k], 2.85, 0);
        o.position.set(q[0], FL + 4.18, q[1]);
        o.rotation.y = big[k].b;
      },
      { cast: false, near: 260 },
    );
    for (const e of big) {
      const q = jw(e, 3.2, 0);
      glowAt.push(q[0], DECK + 4, q[1]);
    }
    // plain landings on the quieter channels: a small deck, timber steps and one handrail
    {
      const L = [];
      deck(L, -1.6, 1.7, 3.2);
      for (const z of [-1.5, 1.5]) L.push([box, '#7c7263', 0, -0.2, z, 3.4, 0.2, 0.14]);
      for (const x of [-1.3, 1.3]) for (const z of [-1.35, 1.35]) pile(L, x, z, -0.2, 0.16);
      const n = 10,
        ri = 0.34,
        tr = 0.3;
      for (let i = 0; i < n; i++) L.push([box, i > 6 ? wet : wood[(i * 3) % 5], 1.75 + tr * (i + 0.5), -ri * (i + 1), 0, 0.34, 0.08, 1.5]);
      const l = Math.hypot(n * tr, n * ri),
        a = -Math.atan2(ri, tr),
        cx = 1.75 + (n * tr) / 2,
        cy = (-n * ri) / 2;
      for (const s of [1, -1]) L.push([box, '#766953', cx, cy - 0.1, s * 0.78, l, 0.22, 0.08, 0, 0, a]);
      L.push([box, '#b1a58f', cx - 0.2, cy + 0.85, 0.8, l - 0.3, 0.1, 0.07, 0, 0, a]);
      for (const u of [0.02, 0.5, 0.85]) L.push([box, '#9d917c', 1.75 + n * tr * u, -n * ri * u + 0.42, 0.8, 0.09, 0.95, 0.09]);
      for (const z of [-1.5, 1.5]) {
        for (const x of [-1.5, 1.6]) L.push([box, '#9d917c', x, 0.5, z, 0.1, 1, 0.1]);
        for (const y of [0.5, 0.95]) L.push([box, '#b1a58f', 0.05, y, z, 3.2, 0.1, 0.05]);
      }
      L.push([cyl(0.06, 0.09, 6.6, 6), '#8a7a60', 3.2, -1.6, -1.7, 1, 1, 1, 0, 0, 0.06]);
      inst(fuse(L), pm, low.length, (k, o) => seat(low[k], o), { near: 380, mir: 1 });
    }
    // the gallery's floating quay
    for (const e of quay) {
      const g = new T.Group();
      g.position.set(e.p[0], 0, e.p[1]);
      g.rotation.y = e.b;
      sc.add(g);
      const k = kit(g),
        D = e.y0 ?? DECK,
        a = Math.atan2(D - 0.75, 8.2);
      k.b(dull, '#c9c3b4', 0.4, D - 0.35, 0, 2.6, 0.3, 3);
      for (const z of [-1.2, 1.2]) k.a(dull, cyl(0.22, 0.24, D + 3.2, 8), '#8e877a', 0.4, D / 2 - 1.8, z);
      if (e.pier)
        for (let i = 0, l = e.pier, n = Math.round(l / 0.3); i < n; i++)
          k.b(
            dull,
            ['#a5825b', '#97754f', '#b08c64'][i % 3],
            -0.9 - ((i + 0.5) * l) / n,
            D - 0.2 + 0.06 * (i % 2) - (i / n) * 0.25,
            0,
            l / n - 0.03,
            0.12,
            2.4,
          );
      if (e.link) {
        for (const u of [-1.9, 1.9]) for (const v of [-1.7, 1.7]) k.b(dull, '#e9e4d6', 11.4 + u, 0.62, v, 0.12, 2.5, 0.12);
        for (const v of [1, -1]) {
          k.a(dull, box, '#2f6fb0', 11.4, 3.42, v * 1, 4.9, 0.07, 2.2, v * 0.36, 0, 0);
          k.a(dull, box, '#e9e4d6', 11.4, 3.02, v * 2.02, 5, 0.16, 0.06);
        }
        k.b(dull, '#245a92', 11.4, 3.74, 0, 4.9, 0.1, 0.16);
      }
      k.a(dull, box, '#b9bfc3', 4.9, (D + 0.7) / 2, 0, 8.7, 0.12, 1.7, 0, 0, -a);
      for (const z of [-0.85, 0.85]) {
        k.a(dull, box, '#dfe3e5', 4.9, (D + 0.7) / 2 + 1, z, 8.7, 0.07, 0.06, 0, 0, -a).a(
          dull,
          box,
          '#dfe3e5',
          4.9,
          (D + 0.7) / 2 + 0.5,
          z,
          8.7,
          0.04,
          0.04,
          0,
          0,
          -a,
        );
        for (let i = 0; i <= 8; i++) {
          const u = i / 8 - 0.5;
          k.a(dull, box, '#cfd4d7', 4.9 + u * 8.4 * Math.cos(a), (D + 0.7) / 2 - u * 8.4 * Math.sin(a) + 0.5, z, 0.05, 1, 0.05);
        }
      }
      raft(k, 11.4, 0, 6.4, 4.4);
      k.end();
    }
    // boats waiting beside the steps, people on the deck, a few drums
    const drum = [];
    big.forEach((e, i) => {
      for (const s of i % 3 && !e.stop ? [1, -1] : [1]) {
        const q = jw(e, e.x - 1.6, s * 4.75);
        moor.push([q[0], q[1], e.b + (s > 0 ? 0.05 : Math.PI - 0.06)]);
      }
      const n = e.stop ? 1 : i % 3;
      for (let j = 0; j < n; j++) {
        const q = jw(e, -1.6 + j * 2.1, j ? -1.9 : 2);
        folkAt.push([q[0], FL, q[1], e.b + (j ? 2.4 : -0.6), 1]);
      }
      if (i % 2) {
        const q = jw(e, -2.3, -2.9 + (i % 4) * 0.2);
        drum.push([q[0], FL + 0.42, q[1], i]);
      }
    });
    if (drum.length)
      spread(
        fuse([
          [cyl(0.28, 0.28, 0.84, 12), '#2d6fb3', 0, 0, 0],
          [cyl(0.295, 0.295, 0.04, 12), '#24598f', 0, 0.16, 0],
          [cyl(0.295, 0.295, 0.04, 12), '#24598f', 0, -0.14, 0],
        ]),
        painted({ roughness: 0.5 }),
        drum,
      );
  }
  // floating pontoon: timber deck, rubber fenders, cleats, and white guide piles with blue caps
  function raft(k, x, z, w, d, y = 0.62) {
    const n = Math.round(w / 0.26),
      c = ['#a5825b', '#97754f', '#b08c64', '#8c6c49'];
    k.b(dull, '#3d4246', x, y - 0.5, z, w, 0.4, d);
    for (let i = 0; i < n; i++)
      k.b(dull, c[(i * 5 + (i >> 1)) % 4], x - w / 2 + ((i + 0.5) * w) / n, y - 0.1, z, w / n - 0.03, 0.1, d - 0.1);
    for (const s of [1, -1]) {
      k.b(dull, '#1f2224', x, y - 0.32, z + s * (d / 2 + 0.06), w, 0.22, 0.14).b(
        dull,
        '#1f2224',
        x + s * (w / 2 + 0.06),
        y - 0.32,
        z,
        0.14,
        0.22,
        d,
      );
      for (const u of [-0.32, 0.32])
        k.b(dull, '#2c3033', x + u * w, y, z + s * (d / 2 - 0.25), 0.4, 0.1, 0.1).b(
          dull,
          '#2c3033',
          x + u * w,
          y + 0.08,
          z + s * (d / 2 - 0.25),
          0.6,
          0.07,
          0.08,
        );
      for (const u of [-1, 1])
        k.a(dull, cyl(0.16, 0.16, 6.4, 10), '#f2f2ee', x + u * (w / 2 - 0.35), 0.3, z + s * (d / 2 + 0.32))
          .a(dull, cyl(0.19, 0.19, 0.34, 10), '#2a5fb0', x + u * (w / 2 - 0.35), 3.5, z + s * (d / 2 + 0.32))
          .a(dull, new T.ConeGeometry(0.19, 0.22, 10), '#2a5fb0', x + u * (w / 2 - 0.35), 3.78, z + s * (d / 2 + 0.32));
    }
    return k;
  }

  // planks laid over a deck, n along x
  const planks2 = (k, x, z, w, d, y, c = ['#8d8371', '#7f7564', '#9a907d', '#746a5a']) => {
    const n = Math.round(w / 0.27);
    for (let i = 0; i < n; i++) k.b(dull, c[(i * 5 + (i >> 2)) % 4], x - w / 2 + ((i + 0.5) * w) / n, y, z, w / n - 0.035, 0.05, d);
    return k;
  };
  // the long covered speedboats that run to Temburong: deep painted hull, low cabin with sliding windows, roof rack
  const longHull = (() => {
    const S = [
        [-5.9, 1.12, 0.8, 0.98],
        [-3.4, 1.2, 0.86, 0.98],
        [0, 1.22, 0.84, 1.02],
        [2.6, 1.12, 0.66, 1.12],
        [4.4, 0.82, 0.4, 1.28],
        [5.8, 0.4, 0.14, 1.46],
        [6.6, 0.03, 0.01, 1.6],
      ],
      m = (f, cap) => {
        const k = mesher();
        for (let i = 0; i < S.length - 1; i++) {
          const p = f(S[i]),
            q = f(S[i + 1]);
          for (let j = 0; j < p.length - 1; j++) k.q(p[j], q[j], q[j + 1], p[j + 1], '#fff', 1);
        }
        if (cap) {
          const p = f(S[0]);
          k.q(p[0], p[1], p[2], p[3], '#fff', 1);
        }
        return k.end();
      };
    return {
      hull: m(
        ([x, w, b, h]) => [
          [x, h, -w],
          [x, -0.2, -b],
          [x, -0.2, b],
          [x, h, w],
        ],
        1,
      ),
      deck: m(([x, w, b, h]) => [
        [x, h - 0.06, w],
        [x, h - 0.06, -w],
      ]),
      rub: m(([x, w, b, h]) => [
        [x, h + 0.03, -w - 0.05],
        [x, h - 0.12, -w - 0.07],
      ]),
      rub2: m(([x, w, b, h]) => [
        [x, h - 0.12, w + 0.07],
        [x, h + 0.03, w + 0.05],
      ]),
    };
  })();
  function longBoat(j, x, z, a, h, c) {
    const b = new T.Group();
    b.position.set(x, 0, z);
    b.rotation.y = a;
    j.add(b);
    const e = kit(b),
      L = longHull;
    e.a(dull, L.hull, h).a(dull, L.deck, h).a(dull, L.rub, '#e8e2d4').a(dull, L.rub2, '#e8e2d4');
    e.b(dull, c, -1.5, 0.95, 0, 7.4, 0.42, 2.02)
      .b(dull, c, -1.5, 2.02, 0, 7.6, 0.12, 2.12)
      .b(dull, '#20282c', -1.5, 1.37, 0, 7.2, 0.66, 1.84);
    for (let i = 0; i <= 5; i++) e.b(dull, c, -5.15 + i * 1.46, 1.35, 0, 0.16, 0.7, 2.03);
    for (const s of [1, -1])
      for (let i = 0; i < 5; i++)
        e.b(glassM, '#fff', -4.42 + i * 1.46, 1.42, s * 0.96, 1.2, 0.54, 0.05).b(
          dull,
          '#d5dadb',
          -4.42 + i * 1.46,
          1.42,
          s * 0.985,
          0.04,
          0.54,
          0.04,
        );
    // raked windscreen and foredeck
    e.a(glassM, box, '#fff', 2.75, 1.62, 0, 0.05, 0.95, 1.75, 0, 0, 0.72);
    for (const s of [1, 0, -1]) e.a(dull, box, c, 2.76, 1.62, s * 0.9, 0.08, 1.02, 0.09, 0, 0, 0.72);
    e.b(dull, c, 2.5, 1, 0, 1.1, 0.28, 1.9);
    for (const s of [0.82, -0.82]) {
      e.b(dull, '#cdd2d3', -1.6, 2.36, s, 6.4, 0.045, 0.045);
      for (let i = 0; i < 6; i++) e.b(dull, '#cdd2d3', -4.7 + i * 1.24, 2.12, s, 0.04, 0.25, 0.04);
    }
    for (let i = 0; i < 5; i++) e.b(dull, '#cdd2d3', -4.2 + i * 1.3, 2.36, 0, 0.04, 0.04, 1.64);
    e.b(dull, '#d8412f', -0.2, 2.18, 0.1, 2.1, 0.2, 0.95)
      .a(dull, new T.TorusGeometry(0.3, 0.11, 6, 14).rotateX(Math.PI / 2), '#1c1e20', 1.6, 2.2, -0.2)
      .a(dull, new T.TorusGeometry(0.26, 0.1, 6, 12), '#1c1e20', 5.4, 1.02, 0.62, 1, 1, 1, 0, 0.5, 0)
      .b(dull, '#2b3034', -6.15, 0.35, -0.45, 0.42, 0.95, 0.5)
      .b(dull, '#2b3034', -6.15, 0.35, 0.45, 0.42, 0.95, 0.5)
      .b(dull, '#15181a', -6.2, 1.28, 0, 0.5, 0.12, 1.5);
    e.end();
  }
  // fixed parts that share a material become one object per 480 m square, so the graphics chip gets far fewer commands
  function join(root, o = {}) {
    const keep = new Set(o.keep || []),
      M4 = new T.Matrix4(),
      inv = new T.Matrix4(),
      v = new T.Vector3(),
      nm = new T.Matrix3(),
      S = new Map(),
      tile = o.tile || 0;
    root.updateMatrixWorld(true);
    inv.copy(root.matrixWorld).invert();
    (o.flat
      ? root.children
      : (() => {
          const l = [];
          root.traverse((x) => l.push(x));
          return l;
        })()
    ).forEach((x) => {
      if (
        !x.isMesh ||
        x.isInstancedMesh ||
        x.children.length ||
        keep.has(x) ||
        !x.visible ||
        Array.isArray(x.material) ||
        x.renderOrder ||
        !x.frustumCulled ||
        x.material.isShaderMaterial ||
        x.material.isMeshBasicMaterial
      )
        return;
      const g = x.geometry,
        n = (g.index || g.attributes.position).count;
      if (n > 12000) return;
      M4.multiplyMatrices(inv, x.matrixWorld);
      if (!g.boundingSphere) g.computeBoundingSphere();
      v.copy(g.boundingSphere.center).applyMatrix4(M4);
      const m = x.material,
        c = m.vertexColors && g.attributes.color ? 1 : 0;
      if (m.vertexColors && !c) return;
      const t = tile ? Math.round(v.x / tile) * 99 + Math.round(v.z / tile) : 0,
        k = [m.uuid, +x.castShadow, +x.receiveShadow, t].join();
      let l = S.get(k);
      if (!l) S.set(k, (l = { m, c, x, p: [], n: 0, i: 0 }));
      l.p.push([x, M4.clone()]);
      l.n += g.attributes.position.count;
      l.i += n;
    });
    for (const l of S.values()) {
      if (l.p.length < 2) continue;
      const uv = l.p.some((q) => q[0].geometry.attributes.uv),
        P = new Float32Array(l.n * 3),
        N = new Float32Array(l.n * 3),
        U = uv && new Float32Array(l.n * 2),
        C = l.c && new Float32Array(l.n * 3),
        I = l.n > 65535 ? new Uint32Array(l.i) : new Uint16Array(l.i);
      let b = 0,
        ii = 0;
      for (const [x, m] of l.p) {
        const g = x.geometry,
          A = g.attributes,
          n = A.position.count,
          flip = m.determinant() < 0;
        nm.getNormalMatrix(m);
        {
          const e = m.elements,
            q = nm.elements,
            p = A.position.array,
            o = A.normal.array;
          for (let i = 0, k = b * 3; i < n * 3; i += 3, k += 3) {
            const x = p[i],
              y = p[i + 1],
              z = p[i + 2],
              a = o[i],
              c = o[i + 1],
              d = o[i + 2];
            P[k] = e[0] * x + e[4] * y + e[8] * z + e[12];
            P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
            P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
            const nx = q[0] * a + q[3] * c + q[6] * d,
              ny = q[1] * a + q[4] * c + q[7] * d,
              nz = q[2] * a + q[5] * c + q[8] * d,
              l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            N[k] = nx / l;
            N[k + 1] = ny / l;
            N[k + 2] = nz / l;
          }
          if (U && A.uv) U.set(A.uv.array.subarray(0, n * 2), b * 2);
          if (C) C.set(A.color.array.subarray(0, n * 3), b * 3);
        }
        const c = g.index ? g.index.count : n;
        for (let i = 0; i < c; i += 3) {
          const a = g.index ? g.index.getX(i) : i,
            d = g.index ? g.index.getX(i + 1) : i + 1,
            e = g.index ? g.index.getX(i + 2) : i + 2;
          I[ii++] = b + a;
          I[ii++] = b + (flip ? e : d);
          I[ii++] = b + (flip ? d : e);
        }
        b += n;
        x.parent.remove(x);
      }
      const g = new flat();
      g.setAttribute('position', new T.BufferAttribute(P, 3));
      g.setAttribute('normal', new T.BufferAttribute(N, 3));
      if (U) g.setAttribute('uv', new T.BufferAttribute(U, 2));
      if (C) g.setAttribute('color', new T.BufferAttribute(C, 3));
      g.setIndex(new T.BufferAttribute(I, 1));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      const o2 = new T.Mesh(g, l.m);
      o2.castShadow = l.x.castShadow;
      o2.receiveShadow = l.x.receiveShadow;
      root.add(o2);
    }
  }
  function settle() {
    const k = [
      river,
      sky,
      cable,
      lamps,
      ...nearBy.map((q) => q[0]),
      ...hideInMirror,
      ...tiny,
      ...small_,
      ...Object.values(life).filter((q) => q && q.isObject3D),
    ];
    join(sc, { keep: k, tile: 480 });
    const bare = [];
    sc.traverse((o) => {
      if (o.isGroup && !o.children.length) bare.push(o);
    });
    bare.forEach((o) => o.parent.remove(o));
    sc.traverse((o) => {
      if ((o.isMesh || o.isGroup) && o !== sky && o !== river) {
        o.updateMatrix();
        o.matrixAutoUpdate = false;
      }
    });
  }
  function landmarks() {
    soas();
    barge();
    ecoPark();
    residency();
    waterfront();
    muhtadee();
    tamoi();
    jetties();
    // gallery with its tower
    let g = group(1381, 1082, 0.18, DECK);
    const maroon = mat(0x6f3a38, { roughness: 0.65 }),
      salmon = glow(mat(0xdcae8c, { emissive: 0xffc27a }), 0.3),
      grey = mat(0x77858a, { roughness: 0.6 }),
      tan = glow(mat(0xd49a68, { emissive: 0xffb060 }), 0.25);
    add(box, decking2, 0, -0.3, 0, g).scale.set(46, 0.6, 44);
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) add(cyl(0.3, 0.3, 6, 6), pileM, i * 7, -3, j * 6.6, g);
    add(box, salmon, -5, 2.1, 3, g).scale.set(30, 4.2, 20);
    add(prism(1), maroon, -5, 4.2, 3, g).scale.set(35, 4.2, 25);
    add(box, salmon, -5, 7.6, 3, g).scale.set(13, 2, 7);
    add(prism(0), maroon, -5, 8.4, 3, g).scale.set(17, 3.4, 10.5);
    for (const x of [-15, 4]) {
      add(box, salmon, x, 2.1, -11, g).scale.set(8, 4.2, 9);
      const q = add(prism(0), maroon, x, 4.2, -11, g);
      q.scale.set(12, 3.6, 11);
      q.rotation.y = Math.PI / 2;
    }
    for (let i = 0; i < 9; i++)
      add(box, glow(mat(0x33454a, { emissive: 0xffd28a }), 0.9), -18 + i * 3.2, 2.3, -7.2, g).scale.set(1.7, 1.7, 0.2);
    add(box, post, 0, 1, -21.6, g).scale.set(45, 0.12, 0.12);
    add(box, post, 0, 0.5, -21.6, g).scale.set(45, 0.1, 0.1);
    for (const [x, z] of [
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ])
      add(box, tan, 17 + x, 7.5, -11 + z, g).scale.set(1.7, 15, 1.7);
    add(box, tan, 17, 4, -11, g).scale.set(5, 8, 5);
    add(box, tan, 17, 15.3, -11, g).scale.set(10, 0.9, 10);
    add(box, glow(mat(0x4d6b73, { roughness: 0.2, emissive: 0xffd28a }), 0.9), 17, 17.4, -11, g).scale.set(8, 3.2, 8);
    for (const [x, z] of [
      [-4, -4],
      [4, -4],
      [-4, 4],
      [4, 4],
    ])
      add(box, tan, 17 + x, 17.4, -11 + z, g).scale.set(0.7, 3.4, 0.7);
    add(new T.ConeGeometry(8.6, 2.6, 4).rotateY(Math.PI / 4), grey, 17, 20.2, -11, g);
    add(new T.ConeGeometry(4.6, 2.6, 4).rotateY(Math.PI / 4), grey, 17, 22.4, -11, g);
    // royal mausoleum
    {
      const q = group(375, 958, -0.5);
      kiosk(q, 9.5, gold, '#fff', '#fbf8f0', { m: mar });
      const k = kit(q);
      k.b(mar, W2, 0, -2, 0, 30, 2.4, 30);
      k.ring(mar, W1, 0, 0, 29.6, 29.6, 0.4, 1.6, 0.7);
      for (const x of [-13.5, 13.5]) for (const z of [-13.5, 13.5]) turret(k, x, z, 7, 1.5, { y: 0.3, slit: 0 });
      k.end();
    }
    // civic signs: small red and blue roofs make the stations easy to find
    for (const [x, y, c] of [
      [1299, 1465, 0xd8412f],
      [1417, 1407, 0x2f5fa8],
    ]) {
      g = group(x, y, 0, DECK + 6);
      add(cyl(0.25, 0.25, 9, 6), steel, 0, 6, 0, g);
      add(box, mat(c), 2.6, 9, 0, g).scale.set(5, 3, 0.2);
    }
    bridge();
    dressing();
    startLife();
    settle();
  }
  // ---------- boats
  const routes = [
    [
      [1250, 868],
      [1290, 960],
      [1345, 1010],
      [1389, 1010],
    ],
    [
      [1150, 868],
      [1120, 960],
      [1010, 1060],
      [860, 1130],
      [720, 1210],
    ],
    [
      [60, 1960],
      [250, 1720],
      [420, 1520],
      [590, 1340],
      [780, 1090],
      [1000, 960],
      [1240, 950],
      [1500, 950],
      [1700, 1040],
      [1800, 1200],
      [1830, 1420],
      [1812, 1660],
      [1790, 1830],
      [1775, 2100],
      [1800, 2400],
      [1850, 2790],
    ],
    [
      [470, 40],
      [530, 260],
      [590, 420],
      [640, 600],
      [680, 760],
      [760, 930],
      [930, 960],
      [1180, 920],
    ],
    [
      [1250, 868],
      [1300, 960],
      [1389, 1008],
      [1520, 1000],
      [1650, 1040],
      [1770, 1130],
      [1850, 1300],
      [1835, 1480],
      [1750, 1620],
      [1735, 1800],
      [1730, 2000],
      [1700, 2200],
      [1695, 2480],
      [1700, 2780],
    ],
  ].map((r) => {
    const c = new T.CatmullRomCurve3(r.map((p) => new T.Vector3(X(p[0]), 0, Z(p[1]))));
    return { c, d: c.getLength() };
  });
  const boats = [];
  // a seated figure, hips at the origin and facing +x: rounded limbs, a puffy buoyancy vest with belts and reflective bands
  function sitter(o = {}) {
    const V = T.Vector3,
      L = [],
      sk = o.skin || '#9a6a48',
      sh = o.shirt || '#e8e4d8',
      tr = o.trousers || '#39424d',
      limb = (a, b, r, r2, c) => {
        const d = new V(...b).sub(new V(...a)),
          e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()));
        L.push(
          [cyl(r2, r, 1, 10), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1, d.length(), 1, e.x, e.y, e.z],
          [ball, c, ...b, r2, r2, r2],
          [ball, c, ...a, r, r, r],
        );
      };
    L.push(
      [ball, tr, 0, 0.1, 0, 0.17, 0.13, 0.2],
      [cyl(0.19, 0.155, 0.4, 14), sh, 0, 0.34, 0, 0.82, 1, 1.08],
      [ball, sh, 0, 0.53, 0, 0.155, 0.08, 0.2],
      [cyl(0.05, 0.058, 0.12, 10), sk, 0.01, 0.63, 0],
      [ball, sk, 0.02, 0.76, 0, 0.095, 0.12, 0.085],
      [ball, sk, 0.11, 0.745, 0, 0.022, 0.022, 0.018],
    );
    for (const s of [1, -1])
      L.push([ball, sk, 0.01, 0.755, s * 0.085, 0.02, 0.032, 0.014], [ball, '#1a1412', 0.102, 0.775, s * 0.034, 0.008, 0.011, 0.011]);
    if (o.hat == 'sun')
      L.push(
        [ball, '#3a2a1e', -0.012, 0.775, 0, 0.1, 0.1, 0.092],
        [cyl(0.21, 0.23, 0.022, 20), '#e3d3a4', 0.01, 0.835, 0],
        [cyl(0.085, 0.108, 0.1, 16), '#e3d3a4', 0.01, 0.885, 0],
        [cyl(0.11, 0.11, 0.028, 16), '#b23a30', 0.01, 0.855, 0],
      );
    else
      L.push(
        [ball, '#1a1412', -0.015, 0.785, 0, 0.1, 0.11, 0.092],
        [ball, o.cap || '#203a5c', 0, 0.815, 0, 0.106, 0.085, 0.1],
        [box, o.cap || '#203a5c', 0.125, 0.818, 0, 0.12, 0.014, 0.15, 0, 0, -0.12],
      );
    for (const s of [1, -1]) {
      const h = [0.03, 0.1, s * 0.1],
        k = [0.45, 0.12, s * (o.knee || 0.14)],
        f = [0.42, -0.3, s * (o.knee || 0.14)];
      limb(h, k, 0.085, 0.068, tr);
      limb(k, f, 0.065, 0.048, tr);
      L.push([ball, '#3b2a20', 0.49, -0.335, s * (o.knee || 0.14), 0.12, 0.04, 0.048]);
    }
    const arm = (s, e, h) => {
      const a = [-0.01, 0.52, s * 0.2];
      limb(a, e, 0.058, 0.046, sh);
      limb(e, h, 0.041, 0.034, sk);
      L.push([ball, sk, ...h, 0.043, 0.04, 0.038]);
    };
    arm(
      1,
      ...(o.right || [
        [0.1, 0.3, 0.28],
        [0.34, 0.2, 0.17],
      ]),
    );
    arm(
      -1,
      ...(o.left || [
        [0.1, 0.3, -0.28],
        [0.34, 0.2, -0.17],
      ]),
    );
    if (o.vest) {
      const c = '#ee6a1f',
        d = '#d95a14';
      for (const s of [1, -1]) {
        L.push(
          [pill(0.062, 0.24), c, 0.15, 0.36, s * 0.1, 1, 1, 1.35, 0, 0, -0.06],
          [pill(0.05, 0.1), d, 0.13, 0.54, s * 0.095, 1, 1, 1.2, 0, 0, 0.5],
          [pill(0.055, 0.22), c, -0.15, 0.38, s * 0.1, 1, 1, 1.4],
          [box, c, 0, 0.565, s * 0.115, 0.22, 0.035, 0.075],
          [box, d, 0, 0.36, s * 0.196, 0.2, 0.3, 0.03],
          [box, '#e9eef0', 0.212, 0.47, s * 0.1, 0.012, 0.035, 0.13],
          [box, '#e9eef0', -0.206, 0.47, s * 0.1, 0.012, 0.035, 0.15],
        );
      }
      L.push([pill(0.055, 0.2), d, -0.15, 0.38, 0]);
      for (const y of [0.27, 0.4])
        L.push(
          [box, '#15181a', 0.215, y, 0, 0.012, 0.024, 0.34],
          [box, '#15181a', -0.208, y, 0, 0.012, 0.024, 0.34],
          [box, '#15181a', 0, y, 0.214, 0.4, 0.024, 0.01],
          [box, '#15181a', 0, y, -0.214, 0.4, 0.024, 0.01],
          [box, '#3c4348', 0.224, y, 0, 0.014, 0.042, 0.055],
        );
    }
    return fuse(L);
  }
  function fleet() {
    const st = [
      [-5, 0.95, 0.55, 1.05],
      [-3, 1.15, 0.75, 1],
      [0, 1.22, 0.8, 1.02],
      [2.5, 1.05, 0.6, 1.15],
      [4.4, 0.62, 0.28, 1.35],
      [6.1, 0.05, 0.03, 1.65],
    ]; // x, half-width at rail, at keel, rail height
    const loft = (f, cap) => {
      const v = [],
        uv = [],
        Q = (a, b, c, d, k = 0) => {
          v.push(...a, ...b, ...c, ...a, ...c, ...d);
          for (const [p, q] of [
            [a, k],
            [b, k],
            [c, k + 1],
            [a, k],
            [c, k + 1],
            [d, k + 1],
          ])
            uv.push(p[0] / 3.2, q * 0.5);
        };
      for (let i = 0; i < st.length - 1; i++) {
        const p = f(st[i]),
          q = f(st[i + 1]);
        for (let k = 0; k < p.length - 1; k++) Q(p[k], q[k], q[k + 1], p[k + 1], k);
      }
      if (cap) {
        const p = f(st[0]);
        Q(p[0], p[1], p[2], p[3]);
      }
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      return g;
    };
    const hg = loft(
        ([x, w, k, h]) => [
          [x, h, -w],
          [x, -0.1, -k],
          [x, -0.1, k],
          [x, h, w],
        ],
        1,
      ),
      ig = loft(([x, w, k, h]) => {
        const z = Math.max(0, w - 0.1),
          y = Math.max(0, k - 0.05);
        return [
          [x, h, -w],
          [x, h, -z],
          [x, 0.4, -y],
          [x, 0.4, y],
          [x, h, z],
          [x, h, w],
        ];
      });
    const grain = tex(256, 128, (g, w, h) => {
      g.fillStyle = '#c98645';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        g.fillStyle = ['#d29150', '#c07c3c', '#cb8a48', '#b87334'][(rnd() * 4) | 0];
        g.fillRect(0, y, w, 15);
        g.fillStyle = '#4a2c15';
        g.fillRect(0, y + 15, w, 1.4);
      }
      noise(g, w, h, 160, ['#fff', '#5a3318'], 14);
      g.fillStyle = '#3a2412';
      for (let i = 0; i < 26; i++) g.fillRect(rnd() * w, ((rnd() * 8) | 0) * 16 + 7, 2, 2);
    });
    const planks = relief(mat(0xffffff, { map: grain, side: T.DoubleSide, roughness: 0.8 }), { s: 1, q: (r, g, b, l) => 1 - 0.7 * l }),
      hullM = (c) => mat(c, { side: T.DoubleSide, roughness: 0.55 });
    const calls = STOPS.map((s) => (s[5] ? [...dock(X(s[1]), Z(s[2])), 27] : [X(s[1]), Z(s[2]), 16])).concat(
      SHOPS.map(([x, y, a]) => [X(x) + Math.cos(a) * 6, Z(y) - Math.sin(a) * 6, 24]),
    );
    moor = moor
      .filter(
        (p) =>
          !calls.some((c) => Math.hypot(c[0] - p[0], c[1] - p[1]) < c[2]) &&
          room(p[0], p[1]) > 0.7 &&
          room(p[0] + Math.cos(p[2]) * 3, p[1] - Math.sin(p[2]) * 3) > 0 &&
          room(p[0] - Math.cos(p[2]) * 3, p[1] + Math.sin(p[2]) * 3) > 0,
      )
      .map((p) => ({ x: p[0], z: p[1], a: p[2], ox: 0, oz: 0, vx: 0, vz: 0, r: rnd() * 6 }));
    {
      const f = (k, o, c) => {
        moorPose(moor[k], 0, o);
        return c;
      };
      mooring = [
        inst(
          hg,
          hullM(0xffffff),
          moor.length,
          (k, o) => f(k, o, ['#2f6f8f', '#8a5a34', '#35786a', '#5b7fa6', '#9a3f35', '#c9c2b2'][k % 6]),
          { cast: false, dyn: 1 },
        ),
        inst(ig, planks, moor.length, (k, o) => f(k, o), { dyn: 1 }),
      ];
    }
    const wg = new flat();
    wg.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [-4, 0, 0, -30, 0, -5, -30, 0, -3, -4, 0, 0, -30, 0, 3, -30, 0, 5, -4, 0, 0.8, -4, 0, -0.8, -20, 0, 0],
        3,
      ),
    );
    wg.setIndex([0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 2, 1, 3, 5, 4, 6, 8, 7]);
    const wm = wavy(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }));
    const hc = [0x2a6685, 0x8f5a33, 0x2f7468, 0x7d3b2c, 0x3c5f8c],
      rc = [0x2f5f9a, 0x2a4f86, 0x3d6fa8, 0x27577a];
    const skip = fuse([
        [pill(0.25, 0.5), '#f3efe4', 0, 1.32, 0],
        [box, '#f07a1c', 0, 1.36, 0, 0.5, 0.56, 0.56],
        [ball, '#9a6a48', 0, 1.98, 0, 0.17, 0.19, 0.17],
        [ball, '#2a4d7c', 0, 2.07, 0, 0.19, 0.12, 0.19],
        [box, '#2a4d7c', 0.2, 2.06, 0, 0.2, 0.03, 0.24],
        [pill(0.1, 0.42), '#39424d', 0.25, 0.98, 0.14, 1, 1, 1, 0, 0, 1.5],
        [pill(0.1, 0.42), '#39424d', 0.25, 0.98, -0.14, 1, 1, 1, 0, 0, 1.5],
        [pill(0.07, 0.5), '#f3efe4', -0.28, 1.28, 0.28, 1, 1, 1, 0, 0, -1.1],
      ]),
      pm2 = painted({ roughness: 0.8 });
    const motor = fuse([
      [box, '#56697a', -0.12, 0.62, 0, 0.62, 0.46, 0.42],
      [ball, '#56697a', -0.12, 0.84, 0, 0.33, 0.17, 0.23],
      [box, '#c9302a', -0.12, 0.56, 0, 0.63, 0.06, 0.43],
      [box, '#2b3238', -0.1, 0.05, 0, 0.26, 0.8, 0.2],
      [box, '#2b3238', -0.1, -0.5, 0, 0.5, 0.12, 0.12],
      [cyl(0.035, 0.045, 0.85, 6), '#20252a', 0.55, 0.5, 0, 1, 1, 1, 0, 0, Math.PI / 2],
    ]);
    // the marine police launch: white, a blue band, a light bar, one officer at the wheel and one on the loudhailer
    makeCop = () => {
      const g = new T.Group(),
        wh = mat(0xf3f6f7, { side: T.DoubleSide, roughness: 0.4 }),
        bl = mat(0x2148a8, { roughness: 0.45 });
      add(hg, wh, 0, 0, 0, g);
      add(ig, planks, 0, 0, 0, g);
      const band = loft(([x, w, k, h]) => {
          const f = (t, o) => [x, h + (-0.1 - h) * t, o * (w + (k - w) * t + 0.04)];
          return [f(0.32, 1), f(0.62, 1)];
        }),
        b2 = loft(([x, w, k, h]) => {
          const f = (t, o) => [x, h + (-0.1 - h) * t, o * (w + (k - w) * t + 0.04)];
          return [f(0.62, -1), f(0.32, -1)];
        });
      bl.side = T.DoubleSide;
      add(band, bl, 0, 0, 0, g);
      add(b2, bl, 0, 0, 0, g);
      const st = tex(256, 64, (c, w, h) => {
        c.fillStyle = '#f3f6f7';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#16337c';
        c.font = '900 56px Arial, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('POLIS', w / 2, h / 2 + 4);
      });
      for (const s of [1, -1]) {
        const m = add(new T.PlaneGeometry(1.7, 0.42), new T.MeshStandardMaterial({ map: st, roughness: 0.5 }), 0.1, 1.52, s * 0.93, g);
        if (s < 0) m.rotation.y = Math.PI;
      }
      add(box, wh, 0.1, 1.5, 0, g).scale.set(1.8, 0.5, 1.82);
      add(box, wh, 0.1, 1.05, 0, g).scale.set(1.5, 0.6, 1.5);
      const gls = add(box, mat(0x20363c, { roughness: 0.08 }), 1.05, 2, 0, g);
      gls.scale.set(0.06, 0.55, 1.5);
      gls.rotation.z = 0.35;
      for (const z of [0.72, -0.72]) for (const x of [-0.7, 0.95]) add(box, wh, x, 2.2, z, g).scale.set(0.07, 1.1, 0.07);
      add(box, wh, 0.12, 2.78, 0, g).scale.set(2, 0.08, 1.75);
      const lm = (c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.3 }),
        lr = add(box, lm(0xff2a1c), 0.12, 2.92, 0.32, g),
        lb = add(box, lm(0x2a62ff), 0.12, 2.92, -0.32, g);
      lr.scale.set(0.26, 0.18, 0.52);
      lb.scale.set(0.26, 0.18, 0.52);
      for (const z of [0.34, -0.34]) add(motor, pm2, -5.05, 0.75, z, g);
      const w = new T.Mesh(wg, wm);
      w.position.y = 0.16;
      g.add(w);
      g.wake = w;
      const off = mkP('polis'),
        drv = mkP('polis');
      for (const p of [off, drv]) {
        p.vest.visible = true;
        g.add(p.root);
      }
      off.root.position.set(2.35, 1.28, 0);
      drv.root.position.set(-1.7, 0.95, 0);
      g.scale.setScalar(0.96);
      return { g, k: 'off', car: [], off, drv, lr, lb, x: 0, z: 0, a: 0, v: 0, i: 0, sd: 1 };
    };
    // ---- boats you can buy: the same footprint as the first one, so everyone still finds their seat
    makeAlt = (k) => {
      const g = new T.Group(),
        A = mat(0xffffff, { side: T.DoubleSide, roughness: 0.3, metalness: 0.08 }),
        B = mat(0xffffff, { side: T.DoubleSide, roughness: 0.4 }),
        I = mat(0xeae6da, { side: T.DoubleSide, roughness: 0.6 }),
        L = [],
        p = k == 2 ? 0.9 : 1;
      // stations from stern to bow: x, half width at the rail, at the bottom, rail height, bottom height; the bottom sweeps up to a pointed bow
      const S =
        k == 2
          ? [
              [-5.2, 0.98, 0.72, 0.9, -0.1],
              [-3, 1.1, 0.76, 0.88, -0.14],
              [0, 1.12, 0.74, 0.92, -0.14],
              [2.4, 0.98, 0.55, 1.02, -0.08],
              [4, 0.7, 0.3, 1.16, 0.1],
              [5.4, 0.34, 0.1, 1.3, 0.52],
              [6.6, 0.03, 0.02, 1.42, 1.16],
            ]
          : [
              [-5.1, 1.05, 0.78, 1, -0.12],
              [-3, 1.2, 0.84, 0.98, -0.16],
              [0, 1.24, 0.82, 1.02, -0.16],
              [2.4, 1.12, 0.62, 1.14, -0.1],
              [4, 0.82, 0.34, 1.3, 0.1],
              [5.3, 0.42, 0.12, 1.46, 0.6],
              [6.2, 0.04, 0.02, 1.58, 1.3],
            ];
      const skin = (f) => {
        const v = [],
          u = [];
        for (let i = 0; i < S.length - 1; i++)
          for (let n = 0; n < 5; n++) {
            const at = (e) => S[i].map((q, j) => q + (S[i + 1][j] - q) * e),
              p = f(at(n / 5)),
              q = f(at((n + 1) / 5));
            for (let j = 0; j < p.length - 1; j++) {
              v.push(...p[j], ...q[j], ...q[j + 1], ...p[j], ...q[j + 1], ...p[j + 1]);
              u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
            }
          }
        const m = new flat();
        m.setAttribute('position', new T.Float32BufferAttribute(v, 3));
        m.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
        m.computeVertexNormals();
        return m;
      };
      const mid = ([x, w, q, y, z], t, o, e = 0) => [
        x,
        y + (z - y) * t,
        o * (w + (q - w) * t + 0.08 * Math.sin(Math.PI * t) * Math.min(1, w) + e),
      ];
      add(
        skin((s) => [
          [s[0], s[3], -s[1]],
          mid(s, 0.35, -1),
          mid(s, 0.7, -1),
          [s[0], s[4], -s[2]],
          [s[0], s[4] - 0.05 * Math.min(1, s[2] * 2), 0],
          [s[0], s[4], s[2]],
          mid(s, 0.7, 1),
          mid(s, 0.35, 1),
          [s[0], s[3], s[1]],
        ]),
        A,
        0,
        0,
        0,
        g,
      );
      add(
        skin((s) => {
          const z = Math.max(0, s[1] - 0.12),
            f = Math.max(0.36, s[4] + 0.12),
            y = Math.min(s[3] - 0.1, f),
            b = Math.max(0, Math.min(z, s[2] + (s[1] - s[2]) * 0.3));
          return s[0] > 3.3
            ? [-1, -0.6, -0.2, 0.2, 0.6, 1].map((q) => [s[0], s[3] + (1 - q * q) * 0.06 * Math.min(1, s[1] * 2), q * s[1]])
            : [
                [s[0], s[3], -s[1]],
                [s[0], s[3], -z],
                [s[0], y, -b],
                [s[0], y, b],
                [s[0], s[3], z],
                [s[0], s[3], s[1]],
              ];
        }),
        I,
        0,
        0,
        0,
        g,
      );
      {
        const s = S[0];
        const c = add(box, A, s[0] + 0.04, (s[3] + s[4]) / 2 - 0.06, 0, g);
        c.scale.set(0.08, s[3] - s[4] - 0.12, s[1] * 1.8);
      }
      const bd = (a, b) => {
        for (const o of [1, -1])
          add(
            skin((s) => [mid(s, a, o, 0.018), mid(s, (a + b) / 2, o, 0.018), mid(s, b, o, 0.018)]),
            B,
            0,
            0,
            0,
            g,
          );
      };
      bd(0.05, 0.17);
      if (k == 2) bd(0.36, 0.62);
      else bd(0.3, 0.36);
      // cushions where people sit, a dash with a small wheel
      for (const x of [2.28, 0.75])
        L.push([box, '#2b3138', x, 0.62, 0, 0.5, 0.12, 1.5 * p], [box, '#3a424b', x - 0.3, 0.86, 0, 0.1, 0.42, 1.5 * p]);
      L.push(
        [box, '#2b3138', -3.42, 0.72, -0.5, 0.5, 0.12, 0.6],
        [box, '#dfe3e4', -2.2, 0.72, 0, 0.7, 0.62, 1.6 * p],
        [box, '#20262c', -2.53, 1.1, -0.5, 0.1, 0.2, 0.5],
        [new T.TorusGeometry(0.17, 0.022, 6, 16).rotateY(Math.PI / 2), '#14171a', -2.62, 1.12, -0.5, 1, 1, 1, 0, 0, 0.35],
        [box, '#e2e5e4', 3.9, 1.02, 0, 1.5, 0.07, 1.15 * p],
      );
      for (const s of [1, -1]) {
        L.push([cyl(0.022, 0.022, 3.4, 6).rotateZ(Math.PI / 2), '#cfd5d8', 0.6, 1.36, s * 1.08 * p]);
        for (const x of [-1, 0.6, 2.2]) L.push([cyl(0.018, 0.018, 0.3, 6), '#cfd5d8', x, 1.22, s * 1.08 * p]);
      }
      if (k == 1) {
        for (const s of [1, -1]) L.push([box, '#e9ecec', 3.2, 1.35, s * 0.82, 0.07, 0.7, 0.07, 0, 0, 0.5]);
        L.push([box, '#e9ecec', 3.03, 1.68, 0, 0.07, 0.07, 1.66]);
        for (const s of [1, -1]) L.push([box, '#e9ecec', -4, 1.55, s * 0.95, 0.09, 1.2, 0.09]);
        L.push(
          [box, '#e9ecec', -4, 2.15, 0, 0.3, 0.09, 2],
          [ball, '#fff6d8', -4, 2.24, 0.4, 0.09],
          [ball, '#fff6d8', -4, 2.24, -0.4, 0.09],
        );
        const w = add(box, mat(0x9fc4cf, { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.42 }), 3.2, 1.35, 0, g);
        w.scale.set(0.03, 0.62, 1.55);
        w.rotation.z = 0.5;
      } else {
        for (const s of [1, -1])
          L.push(
            [box, '#20252b', -4.55, 1.5, s * 0.7, 0.34, 1, 0.06, 0, 0, 0.25],
            [cyl(0.05, 0.05, 1.4, 8).rotateZ(Math.PI / 2), '#b9c0c4', -4.2, 0.95, s * 1.05],
          );
        const wing = add(box, B, -4.75, 2.02, 0, g);
        wing.scale.set(0.62, 0.07, 2.3);
        wing.rotation.z = 0.12;
        for (const s of [1, -1]) {
          const e = add(box, A, -4.75, 2.05, s * 1.16, g);
          e.scale.set(0.7, 0.32, 0.05);
        }
        const nt = tex(128, 128, (c) => {
            c.fillStyle = '#fffdf6';
            c.beginPath();
            c.arc(64, 64, 60, 0, 7);
            c.fill();
            c.lineWidth = 6;
            c.strokeStyle = '#15161a';
            c.stroke();
            c.fillStyle = '#15161a';
            c.font = '900 84px Arial, sans-serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('7', 64, 70);
          }),
          nm = new T.MeshStandardMaterial({ map: nt, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 });
        for (const s of [1, -1]) {
          const m = add(new T.PlaneGeometry(0.8, 0.8), nm, 1.5, 0.5, s * 1.06, g);
          if (s < 0) m.rotation.y = Math.PI;
          m.rotation.x = s * -0.2;
        }
      }
      add(fuse(L), pm2, 0, 0, 0, g);
      g.A = A;
      g.B = B;
      return g;
    };
    // a rival in a race: boat, engine, wake and someone to shout from it
    makeRival = (who, a, b) => {
      const g = new T.Group(),
        h = makeAlt(2);
      h.A.color.set(a);
      h.B.color.set(b);
      g.add(h);
      g.motor = add(motor, pm2, -5.05, 0.75, 0, g);
      const w = new T.Mesh(wg, wm);
      w.position.y = 0.16;
      g.add(w);
      g.wake = w;
      const p = mkP(who);
      p.vest.visible = true;
      p.st = 'sit';
      g.add(p.root);
      p.root.position.set(-3.3, 0.85, 0);
      g.scale.setScalar(0.92);
      g.visible = false;
      return { g, p, col: a };
    };
    // the workshop: a shed on a pontoon, a boat half mended, a hoist with an engine on a chain, and a sign you can read from the river
    makeShop = () => {
      const g = new T.Group(),
        L = [],
        F = 0.92;
      L.push([box, '#4a5054', 0, F - 0.45, 0, 13, 0.6, 11]);
      for (let i = 0; i < 26; i++)
        L.push([box, ['#8f7a5c', '#836f53', '#9a8566', '#7a674d'][(i * 5 + (i >> 2)) % 4], -6.25 + i * 0.5, F - 0.09, 0, 0.47, 0.1, 10.9]);
      for (const s of [1, -1]) {
        L.push([box, '#22262a', 0, F - 0.4, s * 5.6, 12.6, 0.3, 0.2]);
        for (const x of [-5, 0, 5])
          L.push([cyl(0.2, 0.2, 6.4, 8), '#efefe9', x, 0.2, s * 5.75], [cyl(0.24, 0.24, 0.3, 8), '#2a5fb0', x, 3.45, s * 5.75]);
      }
      for (const x of [-5.6, -0.6, 3.6]) for (const s of [1, -1]) L.push([box, '#5f6b72', x, F + 2.1, s * 4.7, 0.2, 4.2, 0.2]);
      for (const s of [1, -1]) {
        const a = 0.34;
        L.push([box, '#2f6f9f', -1, F + 4.95, s * 2.55, 10.4, 0.09, 5.5, s * a]);
        for (let i = 0; i < 20; i++)
          L.push([box, i % 2 ? '#3b7fb1' : '#28628f', -6.1 + i * 0.537, F + 5.01, s * 2.55, 0.1, 0.09, 5.5, s * a]);
        L.push([box, '#e8a02c', -1, F + 4.03, s * 5.12, 10.5, 0.24, 0.1]);
      }
      L.push([box, '#e8a02c', -1, F + 5.88, 0, 10.5, 0.12, 0.3]);
      // back and side walls, tool board, shelves
      L.push(
        [box, '#c9b48c', -5.7, F + 1.6, 0, 0.12, 3.2, 9.4],
        [box, '#b9a57d', -3.2, F + 0.9, -4.75, 4.8, 1.8, 0.1],
        [box, '#5b6d5a', -5.6, F + 1.9, 1.6, 0.05, 1.7, 3.4],
      );
      [
        ['#c33a2c', 0.5, 0.09],
        ['#e8c04a', 0.75, 0.07],
        ['#3f79b5', 0.45, 0.12],
        ['#d9dcdc', 0.95, 0.05],
        ['#c33a2c', 0.6, 0.08],
        ['#2d3338', 0.8, 0.06],
        ['#e8c04a', 0.4, 0.12],
      ].forEach(([c, h, w], i) => L.push([box, c, -5.55, F + 2.2, 0.3 + i * 0.44, 0.05, h, w]));
      L.push(
        [box, '#7a5a38', -5, F + 0.85, 1.6, 1.1, 0.09, 3.6],
        [box, '#6b4d2f', -5, F + 0.42, 3.2, 1, 0.8, 0.1],
        [box, '#6b4d2f', -5, F + 0.42, 0, 1, 0.8, 0.1],
      );
      for (let i = 0; i < 6; i++)
        L.push([
          cyl(0.13, 0.13, 0.32, 8),
          ['#c33a2c', '#f0c030', '#2f8f5a', '#2f6fb5', '#eee', '#e07a2c'][i],
          -5 + (i % 2) * 0.25,
          F + 1.06,
          0.35 + i * 0.5,
        ]);
      // the boat being mended, upside down on trestles
      for (const x of [-2.9, 1.1])
        L.push([box, '#7a5a38', x, F + 0.4, -2.1, 0.12, 0.8, 2], [box, '#7a5a38', x, F + 0.8, -2.1, 0.16, 0.1, 2.3]);
      g.up = add(hg, mat(0x2f7468, { side: T.DoubleSide, roughness: 0.7 }), -0.9, F + 1.9, -2.1, g);
      g.up.scale.set(0.72, 0.8, 0.8);
      g.up.rotation.x = Math.PI;
      L.push([box, '#d9c08c', 0.3, F + 1.62, -1.42, 1.1, 0.3, 0.05, 0.5], [box, '#d9c08c', -1.6, F + 1.62, -1.42, 0.8, 0.26, 0.05, 0.5]);
      // tyres, drums, gas bottles, a mechanic who is never in a hurry
      for (let i = 0; i < 4; i++)
        L.push([new T.TorusGeometry(0.42, 0.17, 8, 18).rotateX(Math.PI / 2), '#1a1c1e', 2.6 + (i % 2) * 0.06, F + 0.17 + i * 0.31, -3.9]);
      for (const [x, z, c] of [
        [3.7, -4, '#2d6fb3'],
        [4.4, -3.3, '#c33a2c'],
        [-3.6, 4, '#2d6fb3'],
      ])
        L.push([cyl(0.3, 0.3, 0.9, 12), c, x, F + 0.45, z]);
      for (const z of [3.6, 4])
        L.push([cyl(0.13, 0.13, 1.3, 10), z > 3.8 ? '#c33a2c' : '#3c4a50', 2.4, F + 0.65, z], [ball, '#c9ced0', 2.4, F + 1.33, z, 0.1]);
      add(sitter({ hat: 'sun', shirt: '#e07a2c', skin: '#97674a', trousers: '#2d3a4c' }), pm2, 0.4, F + 0.52, 3.1, g).rotation.y = 0.3;
      L.push([cyl(0.28, 0.3, 0.5, 12), '#4a5a44', 0.4, F + 0.25, 3.1]);
      // hoist over the water
      for (const s of [1, -1]) L.push([box, '#e8a02c', 4.9, F + 2.3, s * 1.5, 0.2, 4.7, 0.2, s * 0.16]);
      L.push(
        [box, '#e8a02c', 4.9, F + 4.6, 0, 0.24, 0.24, 1.6],
        [box, '#e8a02c', 5.9, F + 4.65, 0, 2.6, 0.22, 0.22],
        [box, '#30363b', 7, F + 4.4, 0, 0.3, 0.34, 0.3],
      );
      for (let i = 0; i < 9; i++)
        L.push([new T.TorusGeometry(0.06, 0.018, 5, 8), '#8d9396', 7, F + 4.15 - i * 0.13, 0, 1, 1, 1, 0, (i % 2) * 1.57, 0]);
      add(fuse(L), pm2, 0, 0, 0, g);
      g.hung = add(motor, pm2, 7, F + 2.2, 0, g);
      g.hung.scale.setScalar(1.15);
      const st = tex(1024, 256, (c, w, h) => {
          c.fillStyle = '#e8a02c';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#17242b';
          c.fillRect(12, 12, w - 24, h - 24);
          c.fillStyle = '#ffd34d';
          c.textAlign = 'center';
          c.textBaseline = 'alphabetic';
          c.font = '900 112px Arial, sans-serif';
          c.fillText('BENGKEL PARAHU', w / 2 + 40, 134, 820);
          c.fillStyle = '#fff';
          c.font = '700 56px Arial, sans-serif';
          c.fillText('Baiki  ·  Cat  ·  Enjin', w / 2 + 40, 212, 760);
          c.save();
          c.translate(82, 126);
          c.rotate(-0.7);
          c.fillStyle = '#ffd34d';
          c.fillRect(-13, -20, 26, 92);
          c.beginPath();
          c.arc(0, -40, 38, 0, 7);
          c.fill();
          c.fillStyle = '#17242b';
          c.fillRect(-13, -84, 26, 46);
          c.restore();
        }),
        sm = glow(new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }), 0.7);
      for (const [x, z, r, w] of [
        [4.35, 0, Math.PI / 2, 6.8],
        [-1, 5.24, 0, 6.2],
        [-1, -5.24, Math.PI, 6.2],
      ]) {
        const m = add(new T.PlaneGeometry(w, w / 4), sm, x, F + (x > 4 ? 3.9 : 4.0), z, g);
        m.rotation.y = r;
        m.castShadow = false;
      }
      return g;
    };
    makeBoat = (ri, i, r, s, v) => {
      const g = new T.Group(),
        me = ri == 4 && i == 0;
      if (!me) {
        add(hg, hullM(hc[(i + ri) % 5]), 0, 0, 0, g);
        add(ig, planks, 0, 0, 0, g);
        for (const x of [-2.2, 0, 1.9]) add(box, planks, x, 0.78, 0, g).scale.set(0.55, 0.08, 1.7);
      }
      if ((i + ri) % 3 == 1 && ri != 4) {
        add(box, mat(rc[(i + ri) % 4]), -1.2, 3, 0, g).scale.set(5, 0.1, 2.1);
        for (const [x, z] of [
          [-3.6, -1],
          [-3.6, 1],
          [1.2, -0.9],
          [1.2, 0.9],
        ])
          add(box, steel, x, 2, z, g).scale.set(0.1, 2, 0.1);
      }
      if (me) {
        mine(g);
        g.fine.push(
          add(
            sitter({
              vest: 1,
              right: [
                [-0.17, 0.36, 0.36],
                [-0.02, 0.22, 0.47],
              ],
              left: [
                [0.1, 0.3, -0.27],
                [0.36, 0.2, -0.15],
              ],
            }),
            pm2,
            -3.42,
            0.82,
            -0.5,
            g,
          ),
        );
      } else {
        add(skip, pm2, -3.85, 0, 0, g);
        g.motor = add(motor, pm2, -5.05, 0.75, 0, g);
      }
      const w = new T.Mesh(wg, wm);
      w.position.y = 0.16;
      g.add(w);
      g.wake = w;
      g.scale.setScalar(0.92);
      g.traverse((o) => {
        if (o !== g && !me) o.castShadow = false;
      });
      packBoat(g);
      sc.add(g);
      const b = { g, r, s, v };
      boats.push(b);
      return b;
    };
    // the boat you drive, measured off a photo of a Brunei River boat: mustard deck, weathered double rubbing strip, zigzag checks,
    // licking flames on black, varnished wood below, two blue canopies on folding steel bows, engine set in a well at the stern
    const mine = (g) => {
      const V3 = T.Vector3,
        X0 = -5.2,
        X1 = 6.35,
        LEN = X1 - X0,
        BAY = -4.35,
        D2 = T.DoubleSide,
        or = '#d4962f',
        bk = '#100d10';
      const S = [
          [-5.2, -4.78, 0.93, 1, 0.76, -0.12],
          [-3.2, -3.1, 0.95, 1.13, 0.85, -0.16],
          [-0.5, -0.5, 0.97, 1.2, 0.83, -0.18],
          [2, 2, 1.04, 1.1, 0.63, -0.13],
          [3.7, 3.5, 1.15, 0.79, 0.33, 0.04],
          [5, 4.6, 1.28, 0.42, 0.11, 0.46],
          [5.85, 5.55, 1.4, 0.17, 0.035, 0.96],
          [6.35, 6.2, 1.49, 0.03, 0.008, 1.4],
        ],
        N = 88;
      const cr = (j) => new T.CatmullRomCurve3(S.map((q) => (j ? new V3(q[1], q[5], q[4]) : new V3(q[0], q[2], q[3])))),
        Rc = cr(0),
        Kc = cr(1),
        P = [];
      for (let i = 0; i <= N; i++) {
        const r = Rc.getPoint(i / N),
          k = Kc.getPoint(i / N),
          a = r.x > 4.05 ? Math.sqrt(Math.max(0, 1 - ((r.x - 4.05) / 0.66) ** 2)) : 1;
        P.push({ r, k, wi: Math.max(0, r.z - 0.2) * a });
      }
      const at = (x) => {
        let i = 0;
        while (i < N - 1 && P[i + 1].r.x < x) i++;
        const a = P[i],
          b = P[i + 1],
          t = Math.max(0, Math.min(1, (x - a.r.x) / (b.r.x - a.r.x || 1)));
        return { r: a.r.clone().lerp(b.r, t), k: a.k.clone().lerp(b.k, t), wi: a.wi + (b.wi - a.wi) * t };
      };
      // smooth sheet from a grid of points; f(i,j) gives [x,y,z], w(i,j,p) its place in the picture
      const sheet = (nu, nv, f, w) => {
        const p = [],
          u = [],
          id = [];
        for (let i = 0; i <= nu; i++)
          for (let j = 0; j <= nv; j++) {
            const q = f(i, j);
            p.push(...q);
            u.push(...(w ? w(i, j, q) : [i / nu, j / nv]));
          }
        for (let i = 0; i < nu; i++)
          for (let j = 0; j < nv; j++) {
            const a = i * (nv + 1) + j,
              b = a + nv + 1;
            id.push(a, b, a + 1, b, b + 1, a + 1);
          }
        const m = new flat();
        m.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        m.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
        m.setIndex(id);
        m.computeVertexNormals();
        return m;
      };
      // a moulding swept along both rails between two stations; prof: [out from the rail, up from the rail]
      const sweep = (m, prof, i0 = 0, i1 = N, inner = 0, su = 0.35) => {
        for (const s of [1, -1])
          add(
            sheet(
              i1 - i0,
              prof.length - 1,
              (i, j) => {
                const q = P[i0 + i],
                  [o, y] = prof[j],
                  n = inner ? q.wi : q.r.z;
                return [q.r.x, q.r.y + y, s * Math.max(0, n + o * (inner ? Math.min(1, q.wi / 0.12) : 1))];
              },
              (i, j, q) => [q[0] * su, j / (prof.length - 1)],
            ),
            m,
            0,
            0,
            0,
            g,
          );
      };
      // ---- pictures: varnished timber, weathered timber, the painted deck, the painted side
      const timber = (w, h, base, tones, row, seam, a = 0.2) =>
        tex(w, h, (c) => {
          c.fillStyle = base;
          c.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += row) {
            c.globalAlpha = 0.16;
            c.fillStyle = tones[(rnd() * tones.length) | 0];
            c.fillRect(0, y, w, row);
            for (let i = 0; i < (w * row) / 900; i++) {
              c.globalAlpha = 0.07 + rnd() * a;
              c.strokeStyle = tones[(rnd() * tones.length) | 0];
              c.lineWidth = 0.6 + rnd() * 1.6;
              const x = rnd() * w,
                Y = y + 2 + rnd() * (row - 4),
                l = 60 + rnd() * 340,
                d = (rnd() - 0.5) * 4;
              c.beginPath();
              c.moveTo(x, Y);
              c.bezierCurveTo(x + l * 0.3, Y + d, x + l * 0.6, Y - d, x + l, Y + d * 0.5);
              c.stroke();
            }
            c.globalAlpha = 1;
            c.fillStyle = seam;
            c.fillRect(0, y, w, 1.8);
            c.fillStyle = '#ffffff18';
            c.fillRect(0, y + 2, w, 1.2);
            for (let x = rnd() * 90; x < w; x += 128) {
              c.fillStyle = '#1c0c06aa';
              c.beginPath();
              c.arc(x, y + row * 0.5, 1.7, 0, 7);
              c.fill();
            }
          }
        });
      const redT = timber(1024, 256, '#97482a', ['#b5613a', '#742f1a', '#a5522f', '#83381f', '#c4764a'], 43, '#2c0f07', 0.26),
        greyT2 = timber(1024, 128, '#85806f', ['#a29d8c', '#68645a', '#938c78', '#57544c', '#b1ab99'], 64, '#3b3830', 0.34),
        brownT = timber(1024, 128, '#8d7361', ['#a58d79', '#6f574a', '#9a7c66', '#5c473c', '#b59f8b'], 64, '#39291f', 0.32);
      const varn = relief(mat(0xffffff, { map: redT, side: D2, roughness: 0.55 }), { s: 0.8, q: (r, g, b, l) => 0.95 - 1.1 * l }),
        grey = relief(mat(0xffffff, { map: greyT2, side: D2, roughness: 0.95 }), { s: 1 }),
        brown = relief(mat(0xffffff, { map: brownT, side: D2, roughness: 0.85 }), { s: 0.9 });
      const deckM = mat(0xffffff, {
        side: D2,
        roughness: 0.42,
        map: tex(2048, 64, (c, w, h) => {
          const q = c.createLinearGradient(0, 0, w, 0);
          q.addColorStop(0, '#e9bb6a');
          q.addColorStop(0.35, '#e6ae4e');
          q.addColorStop(1, '#e2a02a');
          c.fillStyle = q;
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 260; i++) {
            c.globalAlpha = 0.05 + rnd() * 0.16;
            c.fillStyle = ['#fff3d0', '#8a5a1a', '#b9781e', '#5b4020'][(rnd() * 4) | 0];
            c.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 150, 0.6 + rnd() * 1.6);
          }
          for (let i = 0; i < 34; i++) {
            c.globalAlpha = 0.35;
            c.fillStyle = '#4a3620';
            c.beginPath();
            c.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 9, 0.8 + rnd() * 1.6, 0, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
          // bare weathered timber where the paint stops, just short of the stern
          const x = w * 0.952;
          c.drawImage(greyT2.image, 0, 0, 300, 64, x, 0, w - x, h);
          c.fillStyle = '#e2a02a';
          for (let y = 0; y < h; y += 5) c.fillRect(x - 2, y, rnd() * 9, 5);
        }),
      });
      const HW = weak ? 3072 : 4096,
        HH = 512,
        hullT = tex(HW, HH, (c, W, h) => {
          const w = 4096;
          c.save();
          c.scale(W / w, 1);
          const U = (x) => ((X1 - x) / LEN) * w,
            Q = (t) => t * h;
          for (let i = 0; i < 4; i++) c.drawImage(redT.image, i * 1024, 0, 1024, h);
          c.fillStyle = '#35120a33';
          c.fillRect(0, Q(0.92), w, h);
          // chine, a lighter lip that runs down from the bow and under the water
          for (const [d, k, a] of [
            [0, '#d88a5c', 5],
            [5, '#2c0e07', 4],
          ]) {
            c.strokeStyle = k;
            c.lineWidth = a;
            c.beginPath();
            c.moveTo(U(4.45), Q(0.64) + d);
            c.bezierCurveTo(U(3.7), Q(0.74) + d, U(2.6), Q(0.83) + d, U(0.6), Q(0.87) + d);
            c.lineTo(U(-4.8), Q(0.88) + d);
            c.stroke();
          }
          // black band; towards the bow it widens into the panel that carries the number
          c.fillStyle = bk;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(w, 0);
          c.lineTo(w, Q(0.6));
          c.lineTo(U(4.4), Q(0.6));
          c.lineTo(U(5.05), Q(0.74));
          c.lineTo(U(5.75), h);
          c.lineTo(0, h);
          c.fill();
          {
            const q = c.createLinearGradient(U(4.2), 0, U(4.75), 0);
            q.addColorStop(1, '#3b2a27');
            q.addColorStop(0, '#3b2a2700');
            c.fillStyle = q;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(U(4.2), 0);
            c.lineTo(U(4.2), Q(0.6));
            c.lineTo(U(4.4), Q(0.6));
            c.lineTo(U(5.05), Q(0.74));
            c.lineTo(U(5.75), h);
            c.lineTo(0, h);
            c.fill();
          }
          // flames: long forked tongues and thin curls by turns, all licking back towards the stern
          const kx = 0.86,
            ky = 1.12,
            y0 = Q(0.565);
          c.fillStyle = or;
          c.beginPath();
          c.moveTo(U(4.36), y0 + 16);
          c.quadraticCurveTo(U(4.25), y0 - 2, U(4.1), y0);
          c.lineTo(U(-3.3), y0);
          c.lineTo(U(-3.42), y0 + 38);
          c.lineTo(U(4), y0 + 38);
          c.quadraticCurveTo(U(4.25), y0 + 34, U(4.36), y0 + 16);
          c.fill();
          const at2 = (x, f) => {
            c.save();
            c.translate(x, y0 + 3);
            c.scale(kx, ky);
            c.beginPath();
            f();
            c.closePath();
            c.fillStyle = or;
            c.fill();
            c.restore();
          };
          const fork = (x) =>
            at2(x, () => {
              c.moveTo(-34, 3);
              c.bezierCurveTo(-8, 0, 12, -10, 24, -34);
              c.bezierCurveTo(34, -56, 52, -76, 88, -79);
              c.bezierCurveTo(122, -80, 150, -86, 184, -102);
              c.bezierCurveTo(170, -74, 140, -62, 106, -61);
              c.bezierCurveTo(84, -60, 68, -54, 62, -43);
              c.bezierCurveTo(84, -50, 112, -46, 160, -60);
              c.bezierCurveTo(146, -36, 116, -31, 90, -32);
              c.bezierCurveTo(70, -33, 60, -26, 60, -17);
              c.bezierCurveTo(80, -23, 100, -14, 124, -26);
              c.bezierCurveTo(126, -11, 146, -5, 166, 3);
            });
          const curl = (x) =>
            at2(x, () => {
              c.moveTo(-30, 3);
              c.bezierCurveTo(-4, 0, 4, -22, 36, -27);
              c.bezierCurveTo(70, -32, 104, -18, 132, -36);
              c.bezierCurveTo(156, -52, 166, -66, 184, -80);
              c.bezierCurveTo(176, -50, 158, -22, 122, -13);
              c.bezierCurveTo(96, -7, 72, -14, 50, -13);
              c.bezierCurveTo(62, -5, 88, -8, 104, -9);
              c.bezierCurveTo(116, -12, 128, -6, 142, 3);
            });
          curl(U(4.02));
          for (let i = 0; i < 8; i++) {
            fork(U(3.5 - i * 0.885));
            if (i < 7) curl(U(3.06 - i * 0.885));
          }
          // one jagged dart; stacked with a side-step they make the zigzag columns of the original
          const dart = (X, Y, a, b) => {
            c.beginPath();
            c.moveTo(X - a * 0.06, Y + b * 0.62);
            c.lineTo(X + a * 0.16, Y + b * 0.04);
            c.lineTo(X + a * 0.34, Y + b * 0.2);
            c.lineTo(X + a * 0.66, Y - b * 0.2);
            c.lineTo(X + a * 0.54, Y + b * 0.34);
            c.lineTo(X + a * 0.7, Y + b * 0.44);
            c.lineTo(X + a * 0.44, Y + b * 0.98);
            c.lineTo(X + a * 0.28, Y + b * 0.8);
            c.lineTo(X - a * 0.04, Y + b * 1.2);
            c.lineTo(X + a * 0.08, Y + b * 0.74);
            c.closePath();
            c.fill();
          };
          const zig = (x, y, nx, ny, a, b) => {
            for (let j = 0; j < ny; j++)
              for (let i = 0; i < nx; i++) dart(x + i * a + (j % 2) * a * 0.22 + (rnd() - 0.5) * a * 0.04, y + j * b, a, b);
          };
          // small checks under the rail
          const yc = Q(0.112),
            hc = Q(0.146);
          c.save();
          c.beginPath();
          c.rect(0, yc, U(-2.95), hc);
          c.clip();
          c.fillStyle = or;
          c.fillRect(0, yc, w, hc);
          c.fillStyle = bk;
          zig(-10, yc + 3, 54, 3, 76, 23);
          c.restore();
          c.fillStyle = '#e0aa4a';
          c.fillRect(0, yc + hc - 3, U(-2.9), 4);
          // stern panel with the large pattern, and the sash that turns the small checks down to the flames
          c.save();
          c.beginPath();
          c.moveTo(U(-2.95), yc);
          c.lineTo(w, yc);
          c.lineTo(w, Q(0.73));
          c.lineTo(U(-3.75), Q(0.7));
          c.closePath();
          c.clip();
          c.fillStyle = '#c58a2e';
          c.fillRect(U(-2.8), 0, w, h);
          c.fillStyle = bk;
          zig(U(-3.02), yc + 6, 7, 10, 150, 32);
          for (let i = 0; i < 26; i++) {
            c.fillStyle = ['#a3201c', '#b62a20', '#8c1a18'][i % 3];
            c.globalAlpha = 0.75;
            const x = U(-3.5) + rnd() * (U(-5) - U(-3.5)),
              y = Q(0.58 + rnd() * 0.14);
            c.beginPath();
            c.ellipse(x, y, 14 + rnd() * 40, 3 + rnd() * 6, 0, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
          c.restore();
          {
            const a = [U(-2.78), Q(0.112)],
              b = [U(-3.33), Q(0.63)],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]);
            c.save();
            c.translate(...a);
            c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
            c.beginPath();
            c.rect(-20, -34, l + 24, 68);
            c.clip();
            c.fillStyle = or;
            c.fillRect(-20, -34, l + 40, 68);
            c.fillStyle = bk;
            zig(-16, -31, 7, 3, 74, 21);
            c.fillStyle = '#e6b04c';
            c.fillRect(-20, -34, l + 40, 5);
            c.fillRect(-20, 29, l + 40, 5);
            c.fillStyle = bk;
            c.fillRect(-20, -36, l + 40, 3);
            c.restore();
          }
          c.fillStyle = '#7d776a';
          c.fillRect(0, 0, w, Q(0.1));
          // years on the river: scratches, chipped paint at the stern, a brown tidemark
          for (let i = 0; i < 300; i++) {
            c.globalAlpha = 0.06 + rnd() * 0.2;
            c.fillStyle = rnd() < 0.6 ? '#e8dcc4' : '#2a1a10';
            c.fillRect(rnd() * w, Q(0.12 + rnd() * 0.75), 14 + rnd() * 110, 0.7 + rnd() * 1.5);
          }
          for (let i = 0; i < 46; i++) {
            c.globalAlpha = 0.5 + rnd() * 0.4;
            c.fillStyle = ['#cfc8b8', '#8a7a62', '#e9e4d8'][i % 3];
            c.beginPath();
            c.ellipse(U(-3.6) + rnd() * (w - U(-3.6)), Q(0.15 + rnd() * 0.55), 1.5 + rnd() * 6, 1 + rnd() * 2.6, rnd() * 3, 0, 7);
            c.fill();
          }
          c.globalAlpha = 1;
          {
            const q = c.createLinearGradient(0, Q(0.72), 0, Q(0.92));
            q.addColorStop(0, '#4a3a2000');
            q.addColorStop(0.75, '#4a3a2055');
            q.addColorStop(1, '#2b2415aa');
            c.fillStyle = q;
            c.fillRect(0, Q(0.72), U(3.4), Q(0.28));
          }
          c.restore();
          noise(c, W, h, 150, ['#fff', '#2a1a10'], 12);
        });
      hullT.anisotropy = weak ? 4 : 8;
      // ---- hull: side planks with a little flare, flat bottom, stem band
      const side = (q, t, o = 0) => [
          q.r.x + (q.k.x - q.r.x) * t,
          q.r.y + (q.k.y - q.r.y) * t,
          q.r.z + (q.k.z - q.r.z) * t + 0.075 * Math.sin(Math.PI * t) + o,
        ],
        hullM2 = relief(mat(0xffffff, { map: hullT, side: D2, roughness: 0.6, metalness: 0.04 }), {
          s: 0.35,
          q: (r, g, b, l) => 0.42 + 0.5 * Math.max(0, l - Math.max(0, r - b)),
        });
      const bay = P.findIndex((q) => q.r.x > BAY);
      for (const s of [1, -1]) {
        add(
          sheet(
            N,
            10,
            (i, j) => {
              const p = side(P[i], j / 10);
              return [p[0], p[1], s * p[2]];
            },
            (i, j, p) => [(X1 - p[0]) / LEN, 1 - j / 10],
          ),
          hullM2,
          0,
          0,
          0,
          g,
        );
        // inner faces of the two wings that run past the engine
        add(
          sheet(
            bay + 1,
            3,
            (i, j) => {
              const p = side(P[i], (j / 3) * 0.96, -0.05);
              return [p[0], p[1], s * p[2]];
            },
            (i, j, p) => [p[0] * 0.4, j / 3],
          ),
          brown,
          0,
          0,
          0,
          g,
        );
        add(
          sheet(1, 6, (i, j) => {
            const p = side(P[0], j / 6, i ? -0.05 : 0);
            return [p[0] - 0.004, p[1], s * p[2]];
          }),
          grey,
          0,
          0,
          0,
          g,
        );
        // raised chine
        add(
          sheet(
            58,
            3,
            (i, j) => {
              const q = P[i + 8],
                k = Math.min(1, (58 - i) / 16),
                t = 0.885 - 0.28 * Math.pow(i / 58, 3.2),
                p = side(q, t + [-0.014, -0.004, 0.012, 0.02][j] * (0.3 + 0.7 * k), [-0.004, 0.034 * k, 0.03 * k, -0.004][j]);
              return [p[0], p[1], s * p[2]];
            },
            (i, j) => [i * 0.05, j / 3],
          ),
          varn,
          0,
          0,
          0,
          g,
        );
      }
      add(
        sheet(
          N - bay,
          4,
          (i, j) => {
            const q = P[i + bay],
              e = j / 2 - 1;
            return [q.k.x, q.k.y - 0.07 * (1 - Math.abs(e)), q.k.z * e];
          },
          (i, j, p) => [p[0] * 0.3, j / 4],
        ),
        varn,
        0,
        0,
        0,
        g,
      );
      // ---- rail: painted side deck, then two weathered rubbing strips with a groove between
      const wi = (q) => q.wi;
      for (const s of [1, -1])
        add(
          sheet(
            N,
            4,
            (i, j) => {
              const q = P[i],
                t = j / 4;
              return [q.r.x, q.r.y + 0.036 - 0.016 * t * t, s * (wi(q) + (q.r.z - wi(q)) * t)];
            },
            (i, j, p) => [(X1 - p[0]) / LEN, j / 4],
          ),
          deckM,
          0,
          0,
          0,
          g,
        );
      sweep(grey, [
        [0, 0.021],
        [0.045, 0.018],
        [0.075, 0.002],
        [0.08, -0.03],
        [0.066, -0.052],
        [0.034, -0.06],
      ]);
      sweep(grey, [
        [0.034, -0.06],
        [0.06, -0.068],
        [0.066, -0.092],
        [0.052, -0.118],
        [0.004, -0.124],
      ]);
      for (const s of [1, -1])
        add(
          sheet(1, 1, (i, j) => [X0 - 0.002, 0.93 + (j ? -0.124 : 0.034), s * (1 + (i ? 0.078 : -0.2))]),
          grey,
          0,
          0,
          0,
          g,
        );
      // ---- cockpit: coaming, weathered top strake, ledge, varnished sides, frames and floorboards
      const e1 = P.findIndex((q) => q.wi <= 0),
        FL = 0.34,
        half = (x, y) => {
          let lo = 0,
            hi = 1,
            z = 0;
          for (let i = 0; i < 18; i++) {
            const m = (lo + hi) / 2,
              a = Rc.getPoint(m),
              b = Kc.getPoint(m),
              t = Math.max(0, Math.min(1, (a.y - y) / (a.y - b.y)));
            z = a.z + (b.z - a.z) * t + 0.075 * Math.sin(Math.PI * t);
            a.x + (b.x - a.x) * t < x ? (lo = m) : (hi = m);
          }
          return z;
        };
      for (const q of P) {
        const x = q.r.x;
        let b = P[0];
        for (const k of P) if (Math.abs(k.k.x - x) < Math.abs(b.k.x - x)) b = k;
        q.fl = Math.min(q.r.y - 0.16, Math.max(FL, x > 3 ? b.k.y + 0.17 : 0));
        q.fw = Math.max(0, Math.min(q.wi - 0.13, half(x, q.fl) - 0.08));
      }
      const fw = (q) => q.fw ?? half(q.r.x, 0.34) - 0.08,
        near2 = (x) => P.reduce((a, q) => (Math.abs(q.r.x - x) < Math.abs(a.r.x - x) ? q : a));
      sweep(
        brown,
        [
          [0, 0.03],
          [-0.004, 0.13],
          [-0.016, 0.142],
          [-0.034, 0.14],
          [-0.042, 0.125],
          [-0.044, -0.06],
        ],
        0,
        e1,
        1,
        0.5,
      );
      sweep(
        brown,
        [
          [-0.044, -0.06],
          [-0.1, -0.062],
          [-0.1, -0.095],
          [-0.06, -0.1],
        ],
        bay,
        e1,
        1,
        0.5,
      );
      for (const s of [1, -1])
        add(
          sheet(
            e1 - bay,
            4,
            (i, j) => {
              const q = P[i + bay],
                t = j / 4,
                a = Math.max(0, wi(q) - 0.06);
              return [q.r.x, q.r.y - 0.09 + (q.fl - q.r.y + 0.09) * t, s * (a + (fw(q) - a) * t)];
            },
            (i, j, p) => [p[0] * 0.3, 1 - (p[1] - 0.3) / 0.9],
          ),
          varn,
          0,
          0,
          0,
          g,
        );
      const L = [],
        bar = (a, b, w, h, c) => {
          const A = new V3(...a),
            d = new V3(...b).sub(A),
            e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
          return [box, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, d.length(), h, e.x, e.y, e.z];
        };
      const rod = (a, b, r, c, r2 = r, n = 10) => {
        const A = new V3(...a),
          d = new V3(...b).sub(A),
          e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
        return [cyl(r2, r, 1, n), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1, d.length(), 1, e.x, e.y, e.z];
      };
      const W1 = '#7a3a22',
        W2 = '#93492b',
        W3 = '#68301c';
      for (let x = -4.1; x < 4; x += 0.56) {
        const q = near2(x);
        for (const s of [1, -1])
          L.push(bar([q.r.x, q.r.y - 0.08, s * (wi(q) - 0.085)], [q.r.x, q.fl, s * (fw(q) - 0.02)], 0.05, 0.055, W1));
      }
      for (let i = -3; i <= 3; i++) {
        const z = i * 0.215;
        let x1 = BAY + 0.06;
        for (const q of P) if (q.r.x > BAY && q.fl <= FL && fw(q) > Math.abs(z) + 0.1) x1 = Math.max(x1, q.r.x);
        L.push([
          box,
          ['#8a5238', '#7d4730', '#96603f', '#83492f'][(i + 3) % 4],
          (BAY + x1) / 2 + 0.02,
          FL + 0.012,
          z,
          x1 - BAY - 0.06,
          0.024,
          0.198,
        ]);
      }
      add(
        sheet(e1 - bay, 2, (i, j) => {
          const q = P[i + bay];
          return [q.r.x, q.fl - 0.01, fw(q) * (j - 1)];
        }),
        mat(0x2a140c, { side: D2, roughness: 0.9 }),
        0,
        0,
        0,
        g,
      );
      // benches of two planks on a knee, and the white-topped locker in front of the helm
      for (const x of [2.28, 0.75, -0.75]) {
        const q = at(x),
          w = wi(q) - 0.1;
        for (const d of [-0.115, 0.115]) L.push([box, d < 0 ? W2 : '#8a4327', x + d, 0.68, 0, 0.215, 0.036, w * 2]);
        L.push([box, W3, x, 0.645, 0, 0.06, 0.05, w * 2 - 0.05]);
        for (const s of [1, -1]) L.push([box, W1, x, 0.5, s * (w - 0.22), 0.3, 0.32, 0.04]);
        L.push([box, W1, x, 0.5, 0, 0.05, 0.3, 0.05]);
      }
      {
        const q = at(-2.25),
          w = wi(q) - 0.07;
        L.push(
          [box, '#8c3a1c', -1.67, 0.62, 0, 0.04, 0.56, w * 2],
          [box, W3, -1.645, 0.86, 0, 0.03, 0.06, w * 2],
          [box, W3, -1.645, 0.4, 0, 0.03, 0.08, w * 2],
          [box, W3, -1.645, 0.62, 0, 0.03, 0.5, 0.07],
          [box, '#7c3117', -2.84, 0.62, 0, 0.04, 0.56, w * 2],
          [box, '#d9d7cd', -2.25, 0.915, 0, 1.26, 0.02, w * 2 + 0.02],
          [box, '#eeeee8', -2.25, 0.935, 0, 1.22, 0.022, w * 2 - 0.02],
          [box, '#c4c2b8', -2.25, 0.947, -0.02, 0.012, 0.004, w * 2 - 0.04],
          [box, '#8f9496', -1.62, 0.74, 0.3, 0.03, 0.05, 0.12],
        );
        L.push(
          [box, W2, -3.42, 0.76, -0.5, 0.42, 0.04, 0.66],
          [box, '#2b3f55', -3.42, 0.8, -0.5, 0.4, 0.05, 0.6],
          [box, W1, -3.42, 0.55, -0.24, 0.4, 0.38, 0.04],
          [box, W1, -3.42, 0.55, -0.76, 0.4, 0.38, 0.04],
        );
      }
      // inner transom with its cut-out and knees
      L.push(
        [box, '#5d2818', BAY, 0.37, 0, 0.07, 0.98, 1.72],
        [box, '#84705f', BAY, 0.8, 0.62, 0.09, 0.22, 0.52],
        [box, '#84705f', BAY, 0.8, -0.62, 0.09, 0.22, 0.52],
        [box, '#a4927e', BAY, 0.872, 0.62, 0.13, 0.03, 0.56],
        [box, '#a4927e', BAY, 0.872, -0.62, 0.13, 0.03, 0.56],
        [box, '#a4927e', BAY, 0.872 - 0.02, 0, 0.11, 0.03, 0.7],
      );
      for (const s of [1, -1]) L.push(bar([BAY - 0.02, 0.84, s * 0.72], [BAY - 0.55, 0.84, s * 0.95], 0.1, 0.05, '#84705f'));
      // ---- bow: cleat, eye, king plank, coiled line
      L.push(
        [box, '#c48f33', 5.35, 1.372, 0, 1.25, 0.014, 0.035, 0, 0, 0.152],
        [box, '#aeb4b6', 5.38, 1.385, 0, 0.07, 0.05, 0.05],
        [
          cyl(0.016, 0.016, 0.2, 8)
            .rotateX(Math.PI / 2)
            .rotateY(Math.PI / 2),
          '#c3c9cb',
          5.38,
          1.42,
          0,
        ],
        [new T.TorusGeometry(0.045, 0.012, 6, 12), '#b9bfc1', 5.93, 1.14, 0, 1, 1, 1, 0, Math.PI / 2, 0],
        rod([6.36, 1.5, 0], [5.62, 0.94, 0], 0.022, '#8d8a82', 0.018, 6),
        rod([5.62, 0.94, 0], [4.66, 0.43, 0], 0.02, '#8d8a82', 0.022, 6),
      );
      for (let i = 0; i < 4; i++)
        L.push([
          new T.TorusGeometry(0.17 - i * 0.018, 0.017, 6, 20).rotateX(Math.PI / 2),
          i % 2 ? '#d8cba8' : '#c7b88f',
          5 + (i % 2) * 0.012,
          1.325 + i * 0.026,
          0.03 * (i % 2),
        ]);
      L.push(rod([5.14, 1.34, 0.05], [5.36, 1.41, 0.01], 0.014, '#cdbf98', 0.014, 6));
      // ---- things in use: fuel tank with its hose, ribbed canister, paddle, bailer, life jackets on the rear bench
      L.push(
        [box, '#c22d25', -3.75, 0.47, 0.5, 0.44, 0.22, 0.32],
        [box, '#a8241d', -3.75, 0.585, 0.5, 0.4, 0.03, 0.28],
        [cyl(0.045, 0.045, 0.05, 10), '#15171a', -3.85, 0.62, 0.5],
        [box, '#15171a', -3.66, 0.63, 0.5, 0.16, 0.03, 0.04],
        [box, '#1d2023', -3.7, 1.06, 0.8, 0.2, 0.24, 0.2],
        [box, '#8f8c80', -3.7, 1.19, 0.8, 0.17, 0.03, 0.17],
        [box, W3, -3.7, 0.93, 0.8, 0.34, 0.05, 0.26],
        [cyl(0.085, 0.07, 0.17, 12), '#3d7fb8', -1.3, 0.43, 0.62],
        rod([-1.25, 0.43, -0.74], [1.5, 0.5, -0.84], 0.019, '#b98a52'),
        [box, '#c4965c', 1.72, 0.505, -0.85, 0.46, 0.14, 0.025],
      );
      for (let i = 0; i < 4; i++) L.push([box, '#2e3236', -3.7, 0.98 + i * 0.05, 0.8, 0.215, 0.014, 0.215]);
      const jk = (x, y, z, r) => {
        const C = Math.cos(r),
          S = Math.sin(r),
          at3 = (u, v) => [x + C * u + S * v, y, z - S * u + C * v];
        for (let i = 0; i < 4; i++) {
          const q = at3(0, (i - 1.5) * 0.1);
          L.push([
            pill(0.054, i % 3 ? 0.3 : 0.24).rotateZ(Math.PI / 2),
            i % 3 ? '#ee6a1f' : '#dd5d16',
            q[0],
            q[1],
            q[2],
            1,
            0.8,
            1,
            0,
            r,
            0,
          ]);
        }
        for (const u of [-0.1, 0.07]) {
          const q = at3(u, 0);
          L.push([box, '#17191c', q[0], y + 0.046, q[2], 0.026, 0.01, 0.43, 0, r, 0]);
        }
        {
          const q = at3(0.16, 0);
          L.push([box, '#e7ecee', q[0], y + 0.044, q[2], 0.04, 0.01, 0.4, 0, r, 0]);
        }
      };
      jk(-0.75, 0.745, 0.42, 0.1);
      jk(-0.73, 0.745, -0.34, -0.22);
      jk(-0.77, 0.83, 0.38, 0.42);
      // ---- folding bows: steel tubes on deck hinges, black joints, poles with dark lower sleeves, webbing straps with buckles
      const st = '#d3d9dc',
        dk = '#1a1d20',
        H = [],
        mount = (x, s) => {
          const q = at(x);
          return [x, q.r.y + 0.075, s * (q.r.z - 0.11)];
        },
        mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
      const CW = 1.13,
        roofY = (u, e, b) => {
          const k = 2 * u - 1,
            c = Math.pow(Math.abs(k), 3),
            edge = 2.65 - 0.17 * c,
            top = 2.85 + 0.13 * (1 - k * k);
          return b(u) + edge + (top - edge) * (1 - Math.pow(Math.abs(e), 2.35)) + 0.006 * Math.sin(u * 23 + e * 5) * (1 - Math.abs(e));
        };
      const cloth = tex(512, 512, (c, w, h) => {
        c.fillStyle = '#1d4a68';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) {
          const x = rnd() * w,
            y = rnd() * h,
            q = c.createRadialGradient(x, y, 4, x, y, 60 + rnd() * 90);
          q.addColorStop(0, rnd() < 0.5 ? '#34698c22' : '#12344a30');
          q.addColorStop(1, '#00000000');
          c.fillStyle = q;
          c.fillRect(0, 0, w, h);
        }
        for (let i = 0; i < 9000; i++) {
          c.fillStyle = i % 2 ? '#ffffff0d' : '#0000001a';
          c.fillRect(rnd() * w, rnd() * h, i % 3 ? 1 : 4, i % 3 ? 4 : 1);
        }
        for (const x of [18, 256, 494]) {
          c.fillStyle = '#163d58';
          c.fillRect(x - 13, 0, 26, h);
          c.fillStyle = '#34698a';
          c.fillRect(x - 13, 0, 2, h);
          c.strokeStyle = '#c9d8e2aa';
          c.lineWidth = 1.2;
          c.setLineDash([5, 4]);
          for (const d of [-9, 9]) {
            c.beginPath();
            c.moveTo(x + d, 0);
            c.lineTo(x + d, h);
            c.stroke();
          }
        }
        for (const y of [14, h - 14]) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
      });
      const topM = relief(mat(0xffffff, { map: cloth, side: T.FrontSide, roughness: 0.9 }), { s: 1.6 }),
        under = thin(mat(0x574646, { side: T.FrontSide, roughness: 0.95 }), { tint: [0.55, 0.95, 1.5], k: 1.1, sheet: 0.9, key: 'canvas' }),
        hem = mat(0x163c56, { side: D2, roughness: 0.85 });
      const canopy = (xa, xb, b) => {
        const f = (u, e) => {
            const k = Math.abs(2 * u - 1),
              i = 0.1 * Math.pow(k, 6) * (1 - e * e);
            return [xa + (xb - xa) * u + (u < 0.5 ? -i : i), roofY(u, e, b), e * CW];
          },
          n = 26,
          G2 = (d) =>
            sheet(
              n,
              n,
              (i, j) => {
                const p = f(i / n, (j / n) * 2 - 1);
                p[1] -= d;
                return p;
              },
              (i, j) => [i / n, j / n],
            );
        const a = G2(0),
          c = G2(0.014),
          id = c.index.array;
        for (let i = 0; i < id.length; i += 3) {
          const t = id[i];
          id[i] = id[i + 1];
          id[i + 1] = t;
        }
        c.computeVertexNormals();
        // whichever way the sheet faces, the blue side goes up
        if (a.attributes.normal.getY(((n + 1) * (n + 1)) >> 1) < 0) {
          for (const m of [a, c]) {
            const d = m.index.array;
            for (let i = 0; i < d.length; i += 3) {
              const t = d[i];
              d[i] = d[i + 1];
              d[i + 1] = t;
            }
            m.computeVertexNormals();
          }
        }
        const Q = [];
        (g.can ??= []).push(Q);
        Q.push(add(a, topM, 0, 0, 0, g), add(c, under, 0, 0, 0, g));
        for (const e of [1, -1])
          Q.push(
            add(
              sheet(n, 2, (i, j) => {
                const p = f(i / n, e);
                return [p[0], p[1] - (0.055 * j) / 2, p[2] + e * [0, 0.012, 0][j]];
              }),
              hem,
              0,
              0,
              0,
              g,
            ),
          );
        for (const u of [0, 1])
          Q.push(
            add(
              sheet(n, 2, (i, j) => {
                const p = f(u, (i / n) * 2 - 1);
                return [p[0] + (u ? -1 : 1) * [0, 0.012, 0][j], p[1] - (0.05 * j) / 2, p[2]];
              }),
              hem,
              0,
              0,
              0,
              g,
            ),
          );
        // three bows bent under the cloth
        for (const u of [0.012, 0.5, 0.988]) {
          let q = null;
          for (let i = 0; i <= 14; i++) {
            const p = f(u, (i / 7 - 1) * 0.985);
            p[1] -= 0.032;
            if (q) H.push(rod(q, p, 0.019, st, 0.019, 8));
            q = p;
          }
        }
        // corner caps
        for (const u of [0.012, 0.988])
          for (const e of [1, -1]) {
            const p = f(u, e * 0.985);
            H.push(
              [ball, dk, p[0], p[1] - 0.03, p[2], 0.034, 0.034, 0.034],
              [box, '#163a52', p[0], p[1] - 0.045, p[2] - e * 0.02, 0.09, 0.07, 0.05],
            );
          }
        return f;
      };
      const fa = canopy(2.1, -1.1, () => 0),
        fb = canopy(-1.2, -4.35, (u) => -0.015 - 0.09 * u * u);
      const leg = (x, s, f, u, t, u2) => {
        const a = mount(x, s),
          b = f(u, s * 0.985);
        b[1] -= 0.03;
        H.push(rod(a, b, 0.0175, st, 0.0175, 10));
        const m = mix(a, b, t),
          k = f(u2, s * 0.985);
        k[1] -= 0.03;
        H.push(
          rod(m, k, 0.014, st, 0.014, 8),
          [box, dk, ...m, 0.06, 0.055, 0.05],
          [ball, '#aeb4b7', m[0], m[1], m[2] + s * 0.03, 0.012, 0.012, 0.012],
          [ball, dk, ...k, 0.024, 0.024, 0.024],
        );
        H.push(rod(a, mix(a, b, 0.05), 0.024, dk, 0.024, 8));
        return a;
      };
      const hinge = (x, s) => {
        const a = mount(x, s),
          y = at(x).r.y + 0.036;
        H.push(
          [box, '#c9cfd1', x, y + 0.008, a[2], 0.13, 0.012, 0.06],
          [box, '#b4babd', x, y + 0.028, a[2], 0.035, 0.05, 0.034],
          [cyl(0.011, 0.011, 0.07, 8).rotateX(Math.PI / 2), '#8d9396', x, y + 0.04, a[2]],
        );
        for (const d of [-0.045, 0.045]) H.push([ball, '#8d9396', x + d, y + 0.016, a[2], 0.01, 0.006, 0.01]);
      };
      const pole = (x, s, f, u) => {
        const a = mount(x, s),
          b = f(u, s * 0.985);
        b[1] -= 0.03;
        hinge(x, s);
        H.push(rod(mix(a, b, 0.3), b, 0.0135, '#b9c0c3', 0.0135, 8), rod(a, mix(a, b, 0.36), 0.019, dk, 0.017, 8), [
          box,
          dk,
          ...mix(a, b, 0.37),
          0.045,
          0.045,
          0.045,
        ]);
      };
      const strap = (x, s, f, u) => {
        const a = mount(x, s),
          b = f(u, s * 0.985);
        b[1] -= 0.03;
        hinge(x, s);
        H.push(
          bar(mix(a, b, 0.2), b, 0.028, 0.006, dk),
          bar(a, mix(a, b, 0.24), 0.04, 0.018, dk),
          [box, '#2b2f33', ...mix(a, b, 0.25), 0.06, 0.07, 0.026],
          [box, '#9ea5a8', ...mix(a, b, 0.05), 0.034, 0.05, 0.03],
        );
      };
      for (const s of [1, -1]) {
        hinge(0.42, s);
        hinge(-2.8, s);
        leg(0.42, s, fa, 0.012, 0.56, 0.26);
        leg(0.4, s, fa, 0.988, 0.58, 0.76);
        leg(-2.8, s, fb, 0.012, 0.58, 0.3);
        leg(-2.82, s, fb, 0.988, 0.62, 0.72);
        pole(3.45, s, fa, 0.012);
        pole(-0.14, s, fb, 0.012);
        strap(-2.2, s, fa, 0.988);
        strap(-4.98, s, fb, 0.988);
        const p = fa(0.012, s * 0.985);
        H.push(
          [box, dk, p[0] + 0.08, p[1] + 0.02, p[2], 0.1, 0.07, 0.05],
          [ball, s > 0 ? '#2f9b57' : '#c4342c', p[0] + 0.135, p[1] + 0.02, p[2], 0.026, 0.026, 0.02],
        );
      }
      g.M = { hull: hullM2, top: topM, hem };
      g.fine = [
        add(fuse(L), painted({ roughness: 0.5 }), 0, 0, 0, g),
        add(fuse(H), painted({ roughness: 0.3, metalness: 0.5 }), 0, 0, 0, g),
      ];
      // ---- outboard
      {
        const M = [],
          cb = '#42505d',
          cl = '#566675',
          bl = '#1c2227',
          p = (a, d, b, z = 0) => {
            const q = new T.Shape();
            a.forEach((e, i) => q[i ? 'lineTo' : 'moveTo'](...e));
            return new T.ExtrudeGeometry(q, {
              depth: d,
              bevelEnabled: true,
              bevelSize: b,
              bevelThickness: b * 1.5,
              bevelSegments: 4,
            }).translate(0, 0, -d / 2 + z);
          };
        M.push(
          [
            p(
              [
                [-0.36, 0.17],
                [-0.385, 0.42],
                [-0.36, 0.49],
                [-0.2, 0.515],
                [0.2, 0.53],
                [0.34, 0.5],
                [0.375, 0.44],
                [0.4, 0.17],
              ],
              0.25,
              0.05,
            ),
            cb,
          ],
          [
            p(
              [
                [-0.34, 0.5],
                [-0.2, 0.525],
                [0.2, 0.54],
                [0.3, 0.52],
                [0.3, 0.555],
                [0.2, 0.575],
                [-0.2, 0.56],
                [-0.34, 0.53],
              ],
              0.2,
              0.02,
            ),
            cl,
          ],
          [
            p(
              [
                [-0.36, 0.06],
                [-0.38, 0.13],
                [0.4, 0.13],
                [0.36, 0.04],
              ],
              0.27,
              0.035,
            ),
            '#2c353d',
          ],
          [box, bl, 0.01, 0.147, 0, 0.82, 0.014, 0.41],
        );
        for (const s of [1, -1]) {
          for (let i = 0; i < 4; i++) M.push([box, '#1d252c', 0.2 + i * 0.042, 0.35, s * 0.197, 0.016, 0.24, 0.016]);
          M.push(
            [box, '#cf2f38', -0.2, 0.24, s * 0.2, 0.34, 0.02, 0.008],
            [box, '#e9edf0', -0.2, 0.262, s * 0.2, 0.34, 0.007, 0.008],
            [box, '#e9edf0', -0.27, 0.36, s * 0.2, 0.1, 0.045, 0.006],
            [box, '#e9edf0', -0.14, 0.36, s * 0.2, 0.1, 0.045, 0.006],
            [ball, bl, -0.3, 0.165, s * 0.2, 0.03, 0.02, 0.012],
          );
        }
        M.push([box, bl, 0.435, 0.3, 0, 0.04, 0.05, 0.13], [box, bl, 0.43, 0.44, 0.06, 0.03, 0.04, 0.06]);
        // bracket, clamp screws, leg, plates, gearcase, skeg and propeller
        M.push(
          [box, '#2b333a', 0.1, -0.02, 0.11, 0.2, 0.34, 0.035],
          [box, '#2b333a', 0.1, -0.02, -0.11, 0.2, 0.34, 0.035],
          [box, '#39444d', -0.03, -0.06, 0, 0.16, 0.36, 0.17],
        );
        for (const s of [1, -1])
          M.push(
            [cyl(0.014, 0.014, 0.16, 8).rotateZ(Math.PI / 2), '#aab1b5', 0.23, -0.06, s * 0.11],
            [box, '#aab1b5', 0.31, -0.06, s * 0.11, 0.016, 0.1, 0.02],
          );
        M.push(
          [
            p(
              [
                [-0.2, -0.1],
                [0.06, -0.1],
                [0.03, -0.72],
                [-0.15, -0.72],
              ],
              0.07,
              0.02,
            ),
            '#34404a',
          ],
          [box, '#2b353e', -0.14, -0.6, 0, 0.46, 0.018, 0.22],
          [
            p(
              [
                [-0.17, -0.62],
                [0.04, -0.62],
                [0.06, -0.8],
                [-0.12, -0.8],
              ],
              0.05,
              0.015,
            ),
            '#34404a',
          ],
          [new T.CapsuleGeometry(0.062, 0.3, 4, 12).rotateZ(Math.PI / 2), '#34404a', -0.05, -0.84, 0],
          [
            p(
              [
                [-0.12, -0.88],
                [0.06, -0.88],
                [-0.06, -1.06],
                [-0.13, -1.06],
              ],
              0.012,
              0.004,
            ),
            '#2b353e',
          ],
          [cyl(0.038, 0.045, 0.1, 10).rotateZ(Math.PI / 2), bl, -0.3, -0.84, 0],
        );
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * 2 * Math.PI;
          M.push([box, '#8d949a', -0.3, -0.84 + Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.012, 0.14, 0.11, a, 0, 0.5]);
        }
        // tiller: arm, gear lever, ribbed grip, kill cord
        M.push(
          [box, '#2f3942', 0.56, 0.1, 0, 0.4, 0.09, 0.1, 0, 0, 0.05],
          [box, '#3b4853', 0.5, 0.15, 0, 0.26, 0.03, 0.085, 0, 0, 0.05],
          [box, bl, 0.62, 0.15, 0.07, 0.05, 0.11, 0.02, 0, 0, 0.5],
          rod([0.74, 0.11, 0], [1.16, 0.16, 0], 0.027, '#0f1113', 0.032, 10),
        );
        for (let i = 0; i < 6; i++)
          M.push(rod([0.84 + i * 0.045, 0.123 + i * 0.0055, 0], [0.858 + i * 0.045, 0.125 + i * 0.0055, 0], 0.036, '#1a1d20', 0.036, 10));
        M.push([new T.TorusGeometry(0.06, 0.007, 5, 14), '#c9302a', 0.76, 0.06, 0.03]);
        g.motor = add(fuse(M), painted({ roughness: 0.38, metalness: 0.15 }), -4.42, 0.84, 0, g);
      }
      {
        const t = new T.CatmullRomCurve3(
          [
            [-4.04, 0.9, 0.1],
            [-3.95, 0.72, 0.2],
            [-4.08, 0.5, 0.34],
            [-3.95, 0.42, 0.44],
            [-3.94, 0.5, 0.5],
          ].map((q) => new V3(...q)),
        );
        g.fine.push(add(new T.TubeGeometry(t, 18, 0.013, 6), mat(0x15181a, { roughness: 0.6 }), 0, 0, 0, g));
      }
      // ---- the number, painted by hand on both bows; kept the right way round on each side
      {
        const nT = tex(512, 150, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          c.strokeStyle = '#eceae2';
          c.lineWidth = 23;
          c.lineJoin = 'miter';
          c.lineCap = 'butt';
          const G1 = {
            B: [
              [
                [0.12, 0],
                [0.12, 1],
              ],
              [
                [0, 0.02],
                [0.56, 0.02],
                [0.72, 0.14],
                [0.72, 0.36],
                [0.56, 0.47],
                [0.14, 0.47],
              ],
              [
                [0.5, 0.47],
                [0.78, 0.6],
                [0.78, 0.86],
                [0.62, 0.98],
                [0, 0.98],
              ],
            ],
            4: [
              [
                [0.2, 0],
                [0.1, 0.62],
                [0.82, 0.62],
              ],
              [
                [0.6, 0.22],
                [0.6, 1],
              ],
            ],
            1: [
              [
                [0.14, 0.2],
                [0.42, 0.03],
                [0.42, 0.98],
              ],
              [
                [0.1, 0.98],
                [0.78, 0.98],
              ],
            ],
            7: [
              [
                [0.02, 0.04],
                [0.7, 0.04],
                [0.66, 0.3],
                [0.5, 1],
              ],
            ],
          };
          let x = 16;
          for (const k of 'B 4417') {
            if (k == ' ') {
              x += 46;
              continue;
            }
            for (const l of G1[k]) {
              c.beginPath();
              l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](x + p[0] * 82, 16 + p[1] * (h - 32)));
              c.stroke();
            }
            x += 90;
          }
          c.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < 90; i++) {
            c.globalAlpha = 0.3 + rnd() * 0.5;
            c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 12, 0.8 + rnd() * 1.4);
          }
        });
        nT.anisotropy = weak ? 4 : 8;
        const nm = new T.MeshStandardMaterial({
          map: nT,
          transparent: true,
          roughness: 0.5,
          side: D2,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        for (const s of [1, -1]) {
          const n = 16,
            xa = 5.5,
            xb = 4.36;
          add(
            sheet(
              n,
              4,
              (i, j) => {
                const x = xa + ((xb - xa) * i) / n,
                  v = j / 4,
                  t0 = 0.272,
                  t1 = 0.6 + 0.1 * (1 - i / n);
                const t = t0 + (t1 - t0) * v;
                let lo = 0,
                  hi = 1;
                for (let k = 0; k < 22; k++) {
                  const m = (lo + hi) / 2,
                    a = Rc.getPoint(m),
                    b = Kc.getPoint(m);
                  a.x + (b.x - a.x) * t < x ? (lo = m) : (hi = m);
                }
                const q = { r: Rc.getPoint(lo), k: Kc.getPoint(lo) },
                  p = side(q, t, 0.006);
                return [p[0], p[1], s * p[2]];
              },
              (i, j) => [s < 0 ? i / n : 1 - i / n, 1 - j / 4],
            ),
            nm,
            0,
            0,
            0,
            g,
          );
        }
      }
    };
    const n = [4, 3, 9, 3, 6];
    routes.forEach((r, ri) => {
      for (let i = 0; i < n[ri]; i++) makeBoat(ri, i, r, ((i / n[ri]) * 2 + ri * 0.13) * r.d, 8 + ((i * 37) % 5) * 1.2);
    });
  }
  const packBoat = (g) => join(g, { flat: 1, keep: [g.motor, g.wake, ...(g.fine || []), ...(g.can || []).flat()] });
  let makeBoat, mooring, makeCop, makeAlt, makeRival, makeShop;
  function moorPose(m, t, o = O) {
    o.position.set(
      m.x + m.ox,
      -0.05 + waveH(m.x, m.z) + Math.sin(t * 1.9 + m.r) * 0.05 + Math.min(0.3, Math.hypot(m.vx, m.vz) * 0.1),
      m.z + m.oz,
    );
    o.rotation.set(Math.sin(t * 1.5 + m.r) * 0.03 + m.vx * 0.06, m.a + m.ox * 0.04, Math.sin(t * 1.2 + m.r) * 0.015);
    o.scale.set(0.82, 0.82, 0.82);
  }
  function moveBoat(b, dt, t) {
    if (b.player) return;
    if (b.ram) return PH.sail(b, dt);
    b.g.visible = !G.race && !(G.on && (G.busy() || !b.g.visible) && Math.hypot(b.g.position.x - G.x, b.g.position.z - G.z) < 13);
    if (b.r.inner && G.on && !(b.cool > t) && Math.hypot(b.g.position.x - G.x, b.g.position.z - G.z) < 13) {
      b.s = 2 * b.r.d - b.s;
      b.cool = t + 6;
    }
    b.s = (b.s + b.v * dt) % (2 * b.r.d);
    const back = b.s > b.r.d,
      u = Math.min(0.9995, Math.max(0.0005, (back ? 2 * b.r.d - b.s : b.s) / b.r.d)),
      p = b.r.c.getPointAt(u),
      q = b.r.c.getTangentAt(u);
    if (back) q.negate();
    const end = Math.min(1, (Math.min(u, 1 - u) * b.r.d) / 60),
      o = (b.r.lane ?? 6) * end;
    b.g.position.set(p.x - q.z * o, -0.03 + waveH(p.x - q.z * o, p.z + q.x * o) + Math.sin(t * 2 + b.v * 9) * 0.1, p.z + q.x * o);
    const a = -Math.atan2(q.z, q.x),
      c = b.a ?? a;
    b.a = c + Math.atan2(Math.sin(a - c), Math.cos(a - c)) * Math.min(1, dt * 2 + (dt == 0));
    b.g.rotation.set(Math.sin(t * 1.7 + b.v) * (0.03 + WV.A * 0.35), b.a, 0.04 + Math.sin(t * 1.3 + b.v * 3) * WV.A * 0.12);
    if (b.rk > 0) PH.back(b, dt);
  }

  // ---------- time of day
  const key = [
    [0, '#070d1c', '#1b2740', 0.5, 0, '#9db7ff'],
    [5, '#101a33', '#2b3855', 0.5, 0.02, '#b9c4ff'],
    [6.3, '#6f93b8', '#e8b898', 0.7, 1.4, '#ffb07a'],
    [8, '#5b95c8', '#cfdde4', 0.85, 2.9, '#ffeacb'],
    [12, '#3f82c4', '#c7d9e4', 1, 3.5, '#fff8ea'],
    [16.6, '#4c89c0', '#d3dcde', 0.95, 3.2, '#ffeccb'],
    [17.7, '#5f86b0', '#f0c49c', 0.75, 2.5, '#ffa766'],
    [18.6, '#4b5580', '#dd9484', 0.6, 0.7, '#ff8a5c'],
    [19.6, '#0b1428', '#26344f', 0.5, 0, '#9db7ff'],
    [24, '#070d1c', '#1b2740', 0.5, 0, '#9db7ff'],
  ];
  const c1 = new T.Color(),
    c2 = new T.Color(),
    pm = new T.PMREMGenerator(gl),
    es = new T.Scene();
  let envT,
    envR,
    ready = 0;
  function bake() {
    const p = sky.position.clone();
    sky.position.set(0, 0, 0);
    es.add(sky);
    const U = sky.material.uniforms,
      D = U.dim;
    D.value = POST ? 0.5 : 0.55;
    U.disc.value = 0;
    const n = pm.fromScene(es, 0, 1, 20000);
    D.value = U.disc.value = 1;
    sc.add(sky);
    sky.position.copy(p);
    sc.environment = n.texture;
    envR?.dispose();
    envR = n;
    dirty = 1;
  }
  let hour = 16.6,
    dirty = 1,
    night = 0,
    envH = -9,
    envG = 0,
    shH = -9;
  // soft: the clock moves on a little. The reflected sky and the shadows, which cost most, then follow in bigger steps
  function setTime(h, soft) {
    hour = h;
    let i = 1;
    while (i < key.length - 1 && key[i][0] < h) i++;
    const a = key[i - 1],
      b = key[i],
      t = (h - a[0]) / (b[0] - a[0]),
      mix = (k) => a[k] + (b[k] - a[k]) * t,
      col = (k) => c1.set(a[k]).lerp(c2.set(b[k]), t);
    const U = sky.material.uniforms;
    U.top.value.copy(col(1));
    U.low.value.copy(col(2));
    sc.fog.color.copy(U.low.value);
    hemi.color
      .copy(col(2))
      .lerp(U.top.value, 0.55 * Math.min(1, Math.exp(-Math.pow((h - 18.1) / 1.1, 2)) + Math.exp(-Math.pow((h - 6.4) / 0.8, 2))));
    hemi.intensity = mix(3) * 0.95;
    sun.color.copy(col(5));
    U.glow.value.copy(sun.color);
    const up = h > 6 && h < 18.7,
      f = up ? (h - 6) / 12.7 : 0.35;
    {
      const k = Math.min(1, Math.min(Math.abs(h - 6), Math.abs(h - 18.7)) / 0.45);
      sun.intensity = Math.max(up ? mix(4) : 0.8, 0.12) * k * k * (3 - 2 * k);
    }
    const el = up ? Math.sin(f * Math.PI) * 1.15 + 0.1 : 0.9,
      az = up ? Math.PI * f : 2;
    sun.userData = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az) * 0.5 + 0.28];
    U.sd.value.set(sun.userData[0], Math.max(0.03, sun.userData[1]), sun.userData[2]).normalize();
    night = h < 5.5 || h > 19 ? 1 : h < 7 ? 1 - (h - 5.5) / 1.5 : h > 17.8 ? (h - 17.8) / 1.2 : 0;
    lit.forEach(([m, k]) => (m.emissiveIntensity = k * night * (POST ? 0.58 : 1)));
    if (lamps) {
      lamps.visible = night > 0.03;
      lamps.material.opacity = night;
      lamps.material.color.setScalar(POST ? 1.05 : 1);
      lamps.material.size = POST ? 11.5 : 15;
    }
    grade(h);
    golds.forEach((m) => (m.emissiveIntensity = 0.12 + night * 0.8));
    sky.material.uniforms.nt.value = night;
    rm.color.set(0x7d6c4e).multiplyScalar(1 - night * 0.45);
    LIFE.clock.paint(U, sun, hemi, sc.fog, uP);
    if (!soft || Math.abs(h - envH) > 0.25 || Math.abs(LIFE.clock.grey - envG) > 0.12) {
      envH = h;
      envG = LIFE.clock.grey;
      clearTimeout(envT);
      envT = setTimeout(bake, ready ? 220 : 0);
    }
    const H = Math.floor(h) % 24,
      m = Math.floor((h % 1) * 60),
      s = `${H % 12 || 12}:${String(m).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`;
    $('tval').textContent = s;
    $('time').setAttribute('aria-valuetext', s);
    $('time').setAttribute('aria-valuetext', s);
    $('clock').textContent =
      (h < 5.5 || h >= 19 ? 'Night' : h < 8 ? 'Morning' : h < 11.5 ? 'Late morning' : h < 14 ? 'Midday' : h < 17 ? 'Afternoon' : 'Sunset') +
      ' on the Brunei River';
    if (!soft || Math.abs(h - shH) > 0.1) {
      shH = h;
      dirty = 1;
    }
  }

  // ---------- camera: look at a point on the map; d distance, a heading, e tilt from overhead
  const narrow = () => VW < VH;
  const homeV = () => ({ x: X(1270), z: Z(1310), d: narrow() ? 1700 : 1150, a: 0.28, e: 1.08 });
  const V = { ...homeV(), y: 0 };
  let fly = null,
    ride = -1,
    sel = null;
  const clamp = () => {
    V.d = Math.min(4200, Math.max(24, V.d));
    V.e = Math.min(1.45, Math.max(0.05, V.e));
    V.x = Math.min(BX1, Math.max(BX0, V.x));
    V.z = Math.min(BZ1, Math.max(BZ0, V.z));
    V.y = Math.max(2, hts ? hAt(V.x / M + OX, V.z / M + OY) : 2);
  };
  function go(v) {
    stopRide();
    if (calm) {
      Object.assign(V, v);
      clamp();
      dirty = 1;
      return;
    }
    const f = { ...V };
    let da = (v.a - f.a) % (2 * Math.PI);
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    fly = { f, v: { ...v, a: f.a + da }, t: 0, len: Math.min(3, 1.1 + Math.hypot(v.x - f.x, v.z - f.z) / 900) };
  }
  function stopRide() {
    if (ride < 0) return;
    if (G.on) G.leave();
    ride = -1;
    V.d = 220;
    V.e = 1;
    $('ride').setAttribute('aria-pressed', 'false');
    $('ride').textContent = 'Main menu';
  }
  function place() {
    if (G.on) {
      LIFE.camera.frame(TT.dt || 0.016);
      TT.mix(G.dt || 0.016);
      return;
    }
    if (TT.on) {
      TT.cam(TT.dt || 0.016);
      return;
    }
    if (ride >= 0) {
      const b = boats[ride],
        a = -b.a + (b.look || 0),
        p = b.g.position;
      cam.position.set(p.x - Math.cos(a) * 24, 11 + (b.up || 0), p.z - Math.sin(a) * 24);
      cam.lookAt(p.x + Math.cos(a) * 40, 3 + (b.up || 0) * -0.6, p.z + Math.sin(a) * 40);
      V.x = p.x;
      V.z = p.z;
      V.a = Math.PI / 2 - a + Math.PI;
      return;
    }
    const s = Math.sin(V.e);
    cam.position.set(V.x + Math.sin(V.a) * s * V.d, V.y + Math.cos(V.e) * V.d, V.z + Math.cos(V.a) * s * V.d);
    const g = hAt(cam.position.x / M + OX, cam.position.z / M + OY);
    if (cam.position.x > BX0 && cam.position.x < BX1 && cam.position.z > BZ0 && cam.position.z < BZ1)
      cam.position.y = Math.max(cam.position.y, g + 14);
    cam.lookAt(V.x, V.y, V.z);
  }
  function pan(dx, dy) {
    const k = (2 * V.d * Math.tan((cam.fov * Math.PI) / 360)) / VH,
      c = Math.cos(V.a),
      s = Math.sin(V.a),
      f = dy / Math.max(0.35, Math.cos(V.e));
    V.x -= (dx * c + f * s) * k;
    V.z -= (-dx * s + f * c) * k;
    clamp();
    dirty = 1;
  }

  const pts = new Map(),
    cv = $('gl');
  cv.addEventListener('pointerdown', (e) => {
    if (document.pointerLockElement) return; // the mouse is already held for looking around
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    fly = null;
  });
  cv.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0],
      dy = e.clientY - p[1];
    if (G.on && (LIFE.out || LIFE.photos.on)) LIFE.input.look(dx, dy);
    else if (G.on) G.look -= dx * 0.005;
    else if (ride >= 0) {
      const b = boats[ride];
      b.look = (b.look || 0) - dx * 0.005;
      b.up = Math.min(30, Math.max(0, (b.up || 0) + dy * 0.06));
    } else if (pts.size == 1) {
      if (e.buttons & 2 || e.shiftKey || e.ctrlKey) {
        V.a -= dx * 0.006;
        V.e -= dy * 0.005;
        clamp();
        dirty = 1;
      } else pan(dx, dy);
    } else if (pts.size == 2) {
      const o = [...pts].find((q) => q[0] != e.pointerId)[1],
        v0 = [p[0] - o[0], p[1] - o[1]],
        v1 = [e.clientX - o[0], e.clientY - o[1]];
      V.d *= Math.hypot(...v0) / Math.max(20, Math.hypot(...v1));
      const da = Math.atan2(v1[1], v1[0]) - Math.atan2(v0[1], v0[0]);
      V.a += Math.atan2(Math.sin(da), Math.cos(da));
      pan(dx / 2, 0);
      V.e -= dy * 0.0022;
      clamp();
      dirty = 1;
    }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, (e) => pts.delete(e.pointerId));
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (ride >= 0) return;
      fly = null;
      V.d *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022);
      clamp();
      dirty = 1;
    },
    { passive: false },
  );
  cv.addEventListener('keydown', (e) => {
    if (G.on || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (k) {
      pan(...k);
      e.preventDefault();
    } else if (e.key.toLowerCase() == 'q') V.a -= 0.15;
    else if (e.key.toLowerCase() == 'e') V.a += 0.15;
    else if (e.key == '+' || e.key == '=') V.d *= 0.85;
    else if (e.key == '-') V.d *= 1.18;
    else return;
    fly = null;
    clamp();
    dirty = 1;
  });

  // ---------- interface
  function show(p) {
    sel = p;
    $('card').hidden = !p;
    L.forEach((l) => l.b.classList.toggle('on', l.p == p));
    if (!p) return;
    $('ct').textContent = p.n;
    $('cp').textContent = p.t;
    $('cs').textContent = p.s;
    $('cs').hidden = !p.s;
  }
  function pick(p) {
    menu(false);
    show(p);
    const d = p.v[0] * (narrow() ? 1.5 : 1.15),
      s = narrow() ? (p.v[3] || 0) * d : 0;
    go({ x: X(p.x) + s * Math.sin(p.v[1]), z: Z(p.y) + s * Math.cos(p.v[1]), d, a: p.v[1], e: p.v[2] });
  }
  function menu(o) {
    $('list').hidden = !o;
    $('places').setAttribute('aria-expanded', o);
    if (o) show(null);
  }
  const L = P.map((p) => {
    const b = document.createElement('button');
    b.textContent = p.n;
    b.onclick = () => pick(p);
    $('labels').append(b);
    const m = document.createElement('button');
    m.textContent = p.n;
    m.onclick = () => pick(p);
    $('list').append(m);
    return { p, b, v: new T.Vector3(X(p.x), p.h, Z(p.y)) };
  });
  const AL = A.map((a) => {
    const b = document.createElement('b');
    b.textContent = a[0];
    const s = document.createElement('span');
    s.textContent = a[3].toLocaleString('en') + ' people, 2021';
    s.style.cssText = 'display:block;font:600 13.5px/1.5 "Barlow Semi Condensed",sans-serif;text-align:center';
    b.append(s);
    $('labels').append(b);
    return { b, v: new T.Vector3(X(a[1]), 12, Z(a[2])) };
  });
  let areas = true;
  $('places').onclick = () => menu($('list').hidden);
  $('shut').onclick = () => show(null);
  $('areas').onclick = () => {
    areas = !areas;
    $('areas').setAttribute('aria-pressed', areas);
  };
  $('time').oninput = (e) => setTime(+e.target.value);
  $('zin').onclick = () => go({ ...V, d: Math.max(45, V.d * 0.6) });
  $('zout').onclick = () => go({ ...V, d: Math.min(4200, V.d * 1.6) });
  $('turn').onclick = () => go({ ...V, a: V.a + Math.PI / 4 });
  $('home').onclick = () => {
    show(null);
    go(homeV());
  };
  $('ride').onclick = () => {
    if (ride >= 0) {
      stopRide();
      clamp();
      return;
    }
    menu(false);
    show(null);
    G.menu();
  };
  function auto() {
    fly = null;
    ride = 19;
    const b = boats[19];
    b.player = false;
    b.s = 70;
    b.a = null;
    b.look = 0;
    b.up = 0;
    $('ride').setAttribute('aria-pressed', 'true');
    $('ride').textContent = 'Step off';
  }
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && !G.on) {
      const o = !$('list').hidden;
      menu(false);
      show(null);
      if (o) $('places').focus();
    }
  });

  const q = new T.Vector3();
  let lift = 0;
  function offset(dt) {
    const w = VW,
      h = VH,
      g = G.shop ? 0 : G.cine ? $('tour').offsetHeight * 0.42 : G.on || snap ? 0 : (h - dockTop()) * 0.46;
    lift += (g - lift) * (dt ? Math.min(1, dt * 5) : 1);
    {
      let sx = 0,
        sy = lift;
      if (TT.on) {
        const s = TT.shift();
        G.sx = s[0];
        lift = s[1];
        cam.setViewOffset(w, h, Math.round(s[0]), Math.round(s[1]), w, h);
        return;
      }
      if (G.cine?.pot) {
        if (narrow()) sy = h * 0.24;
        else sx = -w * 0.17;
      }
      if (G.shop) {
        const b = $('shop').getBoundingClientRect();
        if (b.width < w * 0.8) sx = ((b.left < w / 2 ? -1 : 1) * b.width) / 2;
        else sy = (h - b.top) / 2;
      }
      G.sx = (G.sx || 0) + (sx - (G.sx || 0)) * (dt ? Math.min(1, dt * 7) : 1);
      cam.setViewOffset(w, h, Math.round(G.sx), Math.round(sy), w, h);
    }
  }
  // where the bottom panel starts; measured again only when it changes size
  let dockY = null;
  const dockTop = () => (dockY ??= $('dock').getBoundingClientRect().top);
  new ResizeObserver(() => {
    dockY = null;
  }).observe($('dock'));
  function labels() {
    if (G.on || snap) return; // not shown while driving or in photo mode
    const w = VW,
      h = VH,
      used = [],
      far = V.d > 700 && ride < 0;
    const dock = dockTop();
    const put = (l, on, wd, ht, pri) => {
      let ok = on;
      if (ok) {
        q.copy(l.v).project(cam);
        const x = ((q.x + 1) / 2) * w,
          y = ((1 - q.y) / 2) * h - ht - 14;
        ok =
          q.z < 1 &&
          x > wd / 2 + 4 &&
          x < w - wd / 2 - 4 &&
          y > (x - wd / 2 < 360 ? 100 : 8) &&
          y + ht < dock - 4 &&
          !(x + wd / 2 > w - 66 && y < 232);
        if (ok && !pri) ok = !used.some((u) => Math.abs(u[0] - x) < (u[2] + wd) / 2 + 5 && Math.abs(u[1] - y) < (u[3] + ht) / 2 + 6);
        if (ok) {
          used.push([x, y, wd, ht]);
          l.b.style.transform = `translate(${(x - wd / 2).toFixed(1)}px,${y.toFixed(1)}px)`;
        }
      }
      l.b.style.visibility = ok ? 'visible' : 'hidden';
    };
    const sz = (l) => (l.w ??= [l.b.offsetWidth, l.b.offsetHeight]);
    if (sel) {
      const l = L.find((l) => l.p == sel);
      put(l, true, ...sz(l), 1);
    }
    if (areas && far) AL.forEach((l) => put(l, true, ...sz(l)));
    else AL.forEach((l) => put(l, false, 0, 0));
    L.forEach((l) => {
      if (l.p != sel) put(l, (!G.on && ride < 0) || cam.position.distanceTo(l.v) < (G.on ? 520 : 900), ...sz(l));
    });
  }
  let hi,
    far_ = false;
  // r: sharpness, m: redraw the reflections every m frames (0: none), k: their size, t: share of trees, s: ms between shadow updates
  // f: how far off trees keep their full shape, n: how far off small things stay visible
  const QL = [
    { r: 0.6, m: 0, k: 0.3, t: 0.35, s: 400, f: 180, n: 0.5, p: 0, aa: 2, an: 0, vn: 0, b: 0 },
    { r: 0.8, m: 0, k: 0.3, t: 0.5, s: 260, f: 260, n: 0.65, p: 1, aa: 2, an: 0, vn: 0, b: 4 },
    { r: 1, m: 0, k: 0.3, t: 0.7, s: 170, f: 400, n: 0.8, p: 2, aa: 2, an: 7, vn: 8, b: 4 },
    { r: small ? 1.5 : 1.25, m: 2, k: 0.36, t: 0.9, s: 120, f: 650, n: 1, p: 3, aa: 4, an: 9, vn: 12, b: 5 },
    { r: 2, m: 1, k: 0.5, t: 1, s: 90, f: 900, n: 1, p: 3, aa: small ? 2 : 4, an: 14, vn: 20, b: 5 },
  ];
  // ---------- finish: everything that happens to the picture after the scene is drawn
  // ambient occlusion and volumetric light at half size, then bloom, then one last pass for motion blur, film curve and colour grade
  const F = { st: null, ao: true, still: false, cut: 9, pvp: new T.Matrix4(), has: false, tested: 0, fr: 0 },
    fsC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    fsS = new T.Scene(),
    fsQ = new T.Mesh(new T.PlaneGeometry(2, 2));
  fsQ.frustumCulled = false;
  fsS.add(fsQ);
  const pass = (fs, u, o = {}) =>
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: u,
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'varying vec2 u;\n' + fs,
      ...o,
    });
  const uP = {
    tS: { value: null },
    tD: { value: null },
    tA: { value: null },
    tB: { value: null },
    tM: { value: null },
    iP: { value: new T.Matrix4() },
    iV: { value: new T.Matrix4() },
    sM: { value: new T.Matrix4() },
    rP: { value: new T.Matrix4() },
    iVP: { value: new T.Matrix4() },
    bM: { value: new T.Matrix4() },
    px: { value: new T.Vector2() },
    fk: { value: new T.Vector2() },
    sd: { value: new T.Vector3() },
    cp: { value: new T.Vector3() },
    vl: { value: 0 },
    vL: { value: 400 },
    sc: { value: new T.Color() },
    mb: { value: 0 },
    bk: { value: 0.1 },
    ak: { value: 1 },
    lift: { value: new T.Vector3() },
    gain: { value: new T.Vector3(1, 1, 1) },
    sat: { value: 1 },
    con: { value: 1 },
    vg: { value: 0.16 },
    ex: { value: 1 },
    fr: { value: 0 },
  };
  const IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
  const aoM = pass(
    IGN +
      `uniform sampler2D tD,tM;uniform mat4 iP,iV,sM;uniform vec2 px,fk;uniform vec3 sd,cp;uniform float vl,vL,ak;
 vec3 P(vec2 q){vec4 p=iP*vec4(q*2.-1.,texture2D(tD,q).x*2.-1.,1.);return p.xyz/p.w;}
 void main(){float z=texture2D(tD,u).x,j=ign(gl_FragCoord.xy);vec3 p=P(u);float d=-p.z,ao=1.,sh=0.;
 #if AN>0
 if(z<.99999&&ak>0.){vec3 l=P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.)),b=P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y)),dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dx,dy));
  float R=clamp(d*.035,1.2,18.),s=0.,bias=d*.0022+.015,a0=j*6.2831853;vec2 k=R*fk/d;
  for(int i=0;i<AN;i++){float f=(float(i)+.5)/float(AN),a=a0+float(i)*2.3999632;vec3 v=P(u+vec2(cos(a),sin(a))*f*k)-p;float vv=dot(v,v);s+=max(dot(v,n)-bias,0.)*R/(vv+.04*R*R)*max(0.,1.-vv/(R*R*1.6));}
  ao=mix(pow(clamp(1.-s*1.15/float(AN),0.,1.),1.35),1.,smoothstep(1400.,3600.,d));}
 #endif
 #if VN>0
 if(vl>0.){vec4 w4=iV*vec4(p,1.);vec3 dir=w4.xyz-cp;float len=length(dir);dir/=len;float L=min(len,vL),dt=L/float(VN);vec3 q=cp+dir*dt*j;
  for(int i=0;i<VN;i++){vec4 c=sM*vec4(q,1.);float lit=1.;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)lit=step(c.z-.0004,dot(texture2D(tM,c.xy),vec4(255./256.,255./65536.,255./16777216.,1./16777216.)));sh+=lit*exp(-max(q.y,0.)*.03);q+=dir*dt;}
  float mu=max(dot(dir,sd),0.);sh*=dt/vL*(.07+.93*pow(mu,5.));}
 #endif
 float e=clamp(log2(max(d,1.))/14.,0.,1.)*255.;gl_FragColor=vec4(ao,sqrt(clamp(sh,0.,1.)),floor(e)/255.,fract(e));}`,
    uP,
    { defines: { AN: 8, VN: 10 } },
  );
  const blM = pass(
    `uniform sampler2D tS;uniform vec2 px;float dz(vec4 t){return t.b*255.+t.a;}
 void main(){vec4 c=texture2D(tS,u);float z=dz(c),w=1.;vec2 s=c.rg;for(int i=1;i<=2;i++)for(int k=-1;k<=1;k+=2){vec4 t=texture2D(tS,u+px*float(i*k));float q=max(0.,1.-abs(dz(t)-z)*.9)*(i==1?.8:.5);s+=t.rg*q;w+=q;}gl_FragColor=vec4(s/w,c.ba);}`,
    { tS: { value: null }, px: { value: new T.Vector2() } },
  );
  const dnM = pass(
    `uniform sampler2D tS;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=max(min(texture2D(tS,u+o*px).rgb,vec3(30.)),0.);if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,1e-4);c/=1.+max(c.r,max(c.g,c.b))*.12;}return c;}
 void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))/8.,1.);}`,
    { tS: { value: null }, px: { value: new T.Vector2() }, th: { value: 1 } },
  );
  const upM = pass(
    `uniform sampler2D tS;uniform vec2 px;void main(){vec3 c=texture2D(tS,u).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5707963;vec2 o=vec2(cos(a),sin(a));c+=texture2D(tS,u+o*px).rgb*2.+texture2D(tS,u+(o+vec2(-o.y,o.x))*px).rgb;}gl_FragColor=vec4(c/16.,1.);}`,
    { tS: { value: null }, px: { value: new T.Vector2() } },
    { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true },
  );
  const fiM = pass(
    IGN +
      `uniform sampler2D tS,tD,tA,tB;uniform mat4 rP,iVP,bM;uniform vec3 sc,lift,gain;uniform float mb,bk,ak,sat,con,vg,ex,fr;const vec3 Y=vec3(.2126,.7152,.0722);
 vec3 px1(vec2 q){vec3 c=max(min(texture2D(tS,q).rgb,vec3(30.)),0.);vec4 a=texture2D(tA,q);float l=dot(c,Y);return c*mix(1.,a.r,ak*(1.-.65*smoothstep(.7,2.6,l)))+sc*a.g*a.g;}
 bool boat(vec4 w){vec3 b=(bM*w).xyz;return abs(b.x)<1.&&abs(b.y)<1.&&abs(b.z)<1.;}
 vec4 wp(vec2 q){vec4 w=iVP*vec4(q*2.-1.,texture2D(tD,q).x*2.-1.,1.);return w/w.w;}
 vec3 film(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*(c/.6);c=c*(c+.0245786)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
 void main(){vec3 c;vec2 v=vec2(0.);
 if(mb>0.){vec4 w=wp(u);if(!boat(w)){vec4 q=rP*w;if(q.w>0.){v=(u-(q.xy/q.w*.5+.5))*mb;float l=length(v);v*=min(1.,.022/max(l,1e-5));}}}
 if(dot(v,v)>4e-7){float j=ign(gl_FragCoord.xy+fr*5.588)-.5,n=1.;c=px1(u);for(int i=0;i<6;i++){vec2 q=u+v*((float(i)+.5+j)/6.-.5);if(!boat(wp(q))){c+=px1(q);n+=1.;}}c/=n;}else c=px1(u);
 c+=texture2D(tB,u).rgb*bk;c=film(c*ex);
 // colour grade: lift the shadows and tint the highlights by time of day, then saturation, contrast and a soft vignette
 c=max(c,0.);c=mix(pow(c,vec3(1./2.4))*1.055-.055,c*12.92,step(c,vec3(.0031308)));c=c*gain+lift*(1.-c);float l=dot(c,Y);c=mix(vec3(l),c,sat*smoothstep(-.004,.05,l));c=mix(c,c*c*(3.-2.*c),con);vec2 q=u-.5;c*=1.-vg*smoothstep(.1,.62,dot(q,q)*1.35);
 gl_FragColor=vec4(c+(ign(gl_FragCoord.xy+17.)-.5)/255.,1.);}`,
    uP,
  );
  const hf = (w, h, o = {}) =>
      new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false, ...o }),
    fsv = new T.Vector2();
  function fxSize() {
    if (!POST) return;
    const Q = QL[lv];
    gl.getDrawingBufferSize(fsv);
    const w = fsv.x,
      h = fsv.y,
      key = [w, h, Q.p, Q.aa].join();
    if (F.key == key) return;
    F.key = key;
    F.st?.forEach((t) => {
      t.depthTexture?.dispose();
      t.dispose();
    });
    const S = (F.S = hf(w, h, { samples: Q.aa, depthBuffer: true }));
    S.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    S.depthTexture.minFilter = S.depthTexture.magFilter = T.NearestFilter;
    F.A = [0, 1].map(() => hf(w / 2, h / 2, { type: T.UnsignedByteType }));
    F.B = [];
    for (let i = 0, a = w, b = h; i < Q.b; i++) {
      a /= 2;
      b /= 2;
      if (Math.min(a, b) < 6) break;
      F.B.push(hf(a, b));
    }
    F.st = [S, ...F.A, ...F.B];
    if (!F.blk) {
      F.blk = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
      F.blk.needsUpdate = true;
      F.wht = new T.DataTexture(new Uint8Array([255, 0, 0, 0]), 1, 1);
      F.wht.needsUpdate = true;
    }
    const D = aoM.defines;
    if (D.AN != Q.an || D.VN != Q.vn) {
      D.AN = Q.an;
      D.VN = Q.vn;
      aoM.needsUpdate = true;
    }
    F.has = false;
  }
  const fsd = (m, t) => {
    fsQ.material = m;
    gl.setRenderTarget(t);
    gl.render(fsS, fsC);
  };
  function draw(dt = 1 / 60) {
    if (!POST) {
      gl.setRenderTarget(null);
      gl.render(sc, cam);
      return;
    }
    fxSize();
    const Q = QL[lv],
      S = F.S,
      U = uP,
      ac = gl.autoClear;
    gl.setRenderTarget(S);
    gl.render(sc, cam);
    gl.autoClear = false;
    U.tS.value = S.texture;
    U.tD.value = S.depthTexture;
    U.iP.value.copy(cam.projectionMatrixInverse);
    U.iV.value.copy(cam.matrixWorld);
    U.iVP.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    U.cp.value.copy(cam.position);
    const lowSun = sun.userData ? Math.max(0, 1 - Math.abs(sun.userData[1]) * 1.05) : 0,
      day = 1 - night;
    U.sd.value.copy(sky.material.uniforms.sd.value);
    U.tA.value = F.wht;
    if (Q.an || Q.vn) {
      const sm = sun.shadow.map?.texture;
      U.tM.value = sm;
      U.sM.value.copy(sun.shadow.matrix);
      U.vL.value = Math.min(900, Math.max(260, sun.shadow.camera.right * 1.9));
      U.vl.value = sm && Q.vn ? 1 : 0;
      U.ak.value = F.ao && Q.an ? 1 : 0;
      U.px.value.set(1 / F.A[0].width, 1 / F.A[0].height);
      const e = cam.projectionMatrix.elements;
      U.fk.value.set(e[0] * 0.5, e[5] * 0.5);
      U.sc.value.copy(sun.color).multiplyScalar(sun.intensity * (0.03 + 0.95 * lowSun * lowSun + 0.1 * lowSun) * (day * 0.9 + 0.1));
      fsd(aoM, F.A[0]);
      const b = blM.uniforms;
      b.tS.value = F.A[0].texture;
      b.px.value.set(1 / F.A[0].width, 0);
      fsd(blM, F.A[1]);
      b.tS.value = F.A[1].texture;
      b.px.value.set(0, 1 / F.A[0].height);
      fsd(blM, F.A[0]);
      U.tA.value = F.A[0].texture;
    }
    const B = F.B;
    U.tB.value = F.blk;
    if (B.length) {
      let t = S;
      B.forEach((b, i) => {
        const n = dnM.uniforms;
        n.tS.value = t.texture;
        n.px.value.set(1 / t.width, 1 / t.height);
        n.th.value = i ? 0 : 1.05 / Math.pow(U.ex.value, 1.15);
        fsd(dnM, b);
        t = b;
      });
      for (let i = B.length - 2; i >= 0; i--) {
        const n = upM.uniforms,
          b = B[i + 1];
        n.tS.value = b.texture;
        n.px.value.set(1 / b.width, 1 / b.height);
        fsd(upM, B[i]);
      }
      U.tB.value = B[0].texture;
      U.bk.value = ((0.09 + 0.13 * night) * 5) / B.length;
    }
    // motion blur: how far each point moved on screen since the last picture, as if the shutter were open for 1/90 s
    const vp = q4m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      go = Q.p > 1 && !calm && !F.still && F.has && ((G.on && !G.paused) || ride >= 0 || fly) && F.pc.distanceTo(cam.position) < 14;
    U.mb.value = go ? Math.min(1, 1 / 90 / Math.max(dt, 1 / 240)) : 0;
    U.rP.value.copy(F.pvp);
    {
      const b = ride >= 0 ? boats[ride] : null;
      if (b) {
        b.g.updateMatrixWorld();
        U.bM.value.copy(bxM).multiply(q5m.copy(b.g.matrixWorld).invert());
      } else U.bM.value.makeScale(0, 0, 0).setPosition(9, 9, 9);
    }
    U.fr.value = F.fr = (F.fr + 1) % 64;
    fsd(fiM, null);
    gl.autoClear = ac;
    F.pvp.copy(vp);
    (F.pc ??= new T.Vector3()).copy(cam.position);
    F.has = true;
    if (F.tested < 2) fxTest();
  }
  const q4m = new T.Matrix4(),
    q5m = new T.Matrix4(),
    bxM = new T.Matrix4().makeScale(1 / 7.1, 1 / 1.95, 1 / 2.1).multiply(new T.Matrix4().makeTranslation(0.2, -2.02, 0));
  // Some phones claim they can do this and then draw nothing. Look at the first picture; if it is blank, go back to drawing the plain way.
  function fxTest() {
    F.tested++;
    const c = gl.getContext(),
      w = c.drawingBufferWidth,
      h = c.drawingBufferHeight,
      b = new Uint8Array(4),
      g = [];
    gl.setRenderTarget(null);
    for (const [x, y] of [
      [0.2, 0.3],
      [0.5, 0.5],
      [0.8, 0.7],
      [0.5, 0.9],
      [0.35, 0.2],
    ]) {
      c.readPixels((x * w) | 0, (y * h) | 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, b);
      g.push(b[0] + b[1] + b[2]);
    }
    if (Math.max(...g) < 12) {
      POST = false;
      sky.material.uniforms.hd.value = 0;
      F.st.forEach((t) => t.dispose());
      setTime(hour);
      draw();
      return;
    }
    if (QL[lv].an) {
      let s = 0;
      for (const [x, y] of [
        [0.2, 0.3],
        [0.5, 0.3],
        [0.8, 0.3],
        [0.5, 0.6],
      ]) {
        gl.readRenderTargetPixels(F.A[0], (x * F.A[0].width) | 0, (y * F.A[0].height) | 0, 1, 1, b);
        s += b[0];
      }
      if (s < 60) F.ao = false;
    }
  }
  function grade(h) {
    const s = Math.exp(-Math.pow((h - 17.9) / 1.1, 2)) + Math.exp(-Math.pow((h - 6.7) / 0.9, 2)) * 0.8,
      n = night,
      d = Math.max(0, 1 - s - n),
      mix = (a, b, c) => a * d + b * Math.min(1, s) * (1 - n * 0.6) + c * n * (1 - s * 0.4),
      U = uP,
      w = 1 / Math.max(0.001, d + Math.min(1, s) * (1 - n * 0.6) + n * (1 - s * 0.4)),
      m = (a, b, c) => mix(a, b, c) * w;
    U.lift.value.set(m(0.002, 0.001, 0.004), m(0.004, 0.007, 0.007), m(0.007, 0.012, 0.018));
    U.gain.value.set(m(1.02, 1.01, 0.97), m(1.012, 1, 0.995), m(0.985, 0.985, 1.05));
    U.sat.value = m(1.12, 0.93, 0.95);
    U.con.value = m(0.34, 0.28, 0.14);
    U.vg.value = m(0.14, 0.2, 0.22);
    U.ex.value = m(1, 1.06, 2);
  }
  // ---------- particles worked out on the graphics card: dust in the sunlight, cooking smoke, fireflies in the mangroves
  const parts = {};
  function particles() {
    const R = (
        (s) => () =>
          (s = (s * 16807) % 2147483647) / 2147483647
      )(4242),
      H = houseAt,
      mk = (n, f, vs, fs, u, o = {}) => {
        const p = new Float32Array(n * 3),
          s = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) {
          const [a, b] = f(i);
          p.set(a, i * 3);
          s.set(b, i * 4);
        }
        const g = new flat();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('s', new T.Float32BufferAttribute(s, 4));
        const m = new T.Points(
          g,
          new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: o.add ? T.AdditiveBlending : T.NormalBlending,
            uniforms: {
              t: { value: 0 },
              ph: { value: 500 },
              c: { value: new T.Color() },
              k: { value: 1 },
              sd: sky.material.uniforms.sd,
              ...u,
            },
            vertexShader: `attribute vec4 s;uniform float t,ph,k;uniform vec3 sd;varying float a;varying vec2 r;\n${vs}`,
            fragmentShader: `uniform vec3 c;varying float a;varying vec2 r;\n${fs}`,
          }),
        );
        m.frustumCulled = false;
        m.renderOrder = 3;
        sc.add(m);
        return m;
      },
      soft = 'vec2 q=gl_PointCoord-.5;float d=max(0.,1.-dot(q,q)*4.);';
    parts.dust = mk(
      small ? 150 : 320,
      () => [
        [R(), R(), R()],
        [R(), R(), R(), R()],
      ],
      `void main(){vec3 B=vec3(44.,13.,44.),w=position*B+vec3(t*.5+sin(t*.6+s.x*9.)*.5,sin(t*.42+s.y*9.)*.7,t*.22+cos(t*.5+s.z*9.)*.5);w=cameraPosition+mod(w-cameraPosition+B*.5,B)-B*.5;vec4 v=viewMatrix*vec4(w,1.);float mu=max(dot(normalize(w-cameraPosition),sd),0.);a=(.1+1.5*pow(mu,6.))*smoothstep(1.5,4.,-v.z)*smoothstep(22.,13.,-v.z)*step(.3,w.y)*(.45+.55*sin(t*(1.+s.w)+s.x*40.));gl_Position=projectionMatrix*v;gl_PointSize=max(1.2,(.028+.03*s.w)*ph*projectionMatrix[1][1]/-v.z);}`,
      `void main(){${soft}gl_FragColor=vec4(c*d*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
      {},
      { add: 1 },
    );
    const cook = H.filter((h, i) => i % 7 == 4 && h.L < 26);
    if (cook.length)
      parts.smoke = mk(
        cook.length * 13,
        (i) => {
          const h = cook[(i / 13) | 0];
          return [
            [X(h[0]) + Math.cos(h.a) * h.L * 0.3, DECK + h.lv + h.rf * 0.55, Z(h[1]) - Math.sin(h.a) * h.L * 0.3],
            [(i % 13) / 13, R(), R(), R()],
          ];
        },
        `void main(){float l=fract(t*.045+s.x+s.y*.02),w=l*l;vec3 p=position+vec3(w*13.+sin(l*7.+s.z*6.)*l*1.1,l*11.+w*3.,w*5.+cos(l*6.+s.w*6.)*l*.9);vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(0.,.08,l)*pow(1.-l,1.6)*.4*k*smoothstep(3.,14.,-v.z)*smoothstep(1500.,500.,-v.z);float g=s.y*6.283+l*2.;r=vec2(cos(g),sin(g));gl_Position=projectionMatrix*v;gl_PointSize=min(300.,(.9+l*5.6)*ph*projectionMatrix[1][1]/-v.z);if(a<.002)gl_Position=vec4(2.,2.,2.,1.);}`,
        `uniform sampler2D nz;void main(){${soft}vec2 e=mat2(r.x,r.y,-r.y,r.x)*q;d=d*d*smoothstep(.12,.75,texture2D(nz,e*.32+r*.31).r+d*.35);gl_FragColor=vec4(c,a*d);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
        { nz: nzU },
      );
    const M3 = MAP.trees,
      isle = [];
    for (let i = 0; i < M3.length; i += 3) if (M3[i + 2] == 1) isle.push([M3[i], M3[i + 1]]);
    if (isle.length)
      parts.flies = mk(
        small ? 420 : 900,
        (i) => {
          const q = isle[(R() * isle.length) | 0],
            a = R() * 6.283,
            r = 3.2 + R() * 3.6;
          return [
            [X(q[0]) + Math.cos(a) * r, 1.5 + R() * 7.5, Z(q[1]) + Math.sin(a) * r],
            [R(), R(), R(), R()],
          ];
        },
        `void main(){vec3 p=position+vec3(sin(t*.7+s.x*40.),sin(t*.9+s.y*40.)*.6,cos(t*.6+s.z*40.))*.7;vec4 v=viewMatrix*vec4(p,1.);float b=max(0.,sin(t*(1.3+s.w*.5)+s.x*6.283));a=b*b*b*k*smoothstep(900.,200.,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=max(2.6,.85*ph*projectionMatrix[1][1]/-v.z);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
        `void main(){${soft}gl_FragColor=vec4(c*d*d*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
        {},
        { add: 1 },
      );
    if (parts.dust) hideInMirror.push(parts.dust);
  }
  function partsStep(t) {
    gl.getDrawingBufferSize(fsv);
    const ph = fsv.y * 0.5,
      Q = QL[lv];
    for (const n in parts) {
      const m = parts[n],
        u = m.material.uniforms;
      u.t.value = t % 3600;
      u.ph.value = ph;
    }
    if (parts.dust) {
      parts.dust.visible = night < 0.6 && Q.p > 1 && (G.on || ride >= 0 || V.d < 260);
      parts.dust.material.uniforms.c.value.copy(sun.color).multiplyScalar(sun.intensity * 0.34 * (1 - night));
    }
    if (parts.smoke) {
      const h = hour,
        meal = Math.max(Math.exp(-Math.pow((h - 6.8) / 1.1, 2)), Math.exp(-Math.pow((h - 17.7) / 1.3, 2)), 0.42);
      parts.smoke.visible = Q.p > 0 && (ride >= 0 || V.d < 900);
      parts.smoke.material.uniforms.k.value = meal;
      parts.smoke.material.uniforms.c.value
        .copy(hemi.color)
        .lerp(q9, 0.35)
        .multiplyScalar((0.7 + 0.12 * sun.intensity) * (1 - night * 0.93));
    }
    if (parts.flies) {
      parts.flies.visible = night > 0.35;
      parts.flies.material.uniforms.k.value = Math.min(1, (night - 0.35) * 2);
      parts.flies.material.uniforms.c.value.setRGB(2.4, 4.2, 0.5);
    }
    if (G.sp?.m.uniforms) {
      const u = G.sp.m.uniforms;
      u.ph.value = ph;
      u.c.value
        .copy(hemi.color)
        .lerp(sprC.set(0xffffff), 0.5)
        .multiplyScalar(hemi.intensity * 0.62 * (1 - night * 0.8))
        .add(
          sprC
            .copy(sun.color)
            .lerp(q9, 0.4)
            .multiplyScalar(sun.intensity * 0.14 * (1 - night)),
        );
    }
  }
  const sprC = new T.Color(),
    q9 = new T.Color(1, 1, 1);
  let lv = 2,
    tick = 0,
    auto_ = true,
    cap = 4,
    idle = 0,
    vk = 0,
    half = false,
    fps = 0,
    ft = 0,
    fn = 0,
    good = 0,
    rest = 0;
  // fewer: below the lowest picture the page only draws fewer points (the writing on the screen stays sharp)
  let fewer = 0;
  const LESS = [1, 0.85, 0.7];
  function quality(n) {
    lv = n;
    if (n) fewer = 0;
    plain(n == 0 || (plain_ && n == 1)); // one step up does not bring the costly light back, so the two are not swapped to and fro
    const q = QL[n];
    hi = q.m > 0;
    mU.on.value = hi ? 1 : 0;
    trees.forEach((i) => (i.count = Math.ceil(i.full * q.t)));
    size();
    rest = 2;
    ft = fn = good = 0;
  }
  // The plain picture, for devices that can hardly keep up: estimated shine, a simpler river, and textures read once per point instead of twice
  let plain_ = false;
  function plain(on, again) {
    if (plain_ === on && !again) return;
    plain_ = on;
    const l = new Set(),
      tx = new Set();
    sc.traverse((m) => {
      if (m.isMesh) for (const q of [m.material].flat()) if (q.isMeshStandardMaterial) l.add(q);
    });
    for (const q of l) {
      const k = q === rm ? 'EASY' : 'PLAIN';
      if (on) (q.defines ??= {})[k] = '';
      else delete q.defines[k];
      q.needsUpdate = true;
      for (const n of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (q[n]) tx.add(q[n]);
    }
    const e = gl.extensions.get('EXT_texture_filter_anisotropic'),
      x = gl.getContext();
    if (e)
      for (const t of tx) {
        const h = gl.properties.get(t).__webglTexture;
        t.sharp ??= t.anisotropy;
        t.anisotropy = on ? 1 : t.sharp;
        if (!h) continue; // not on the graphics chip yet: it goes there with the new value
        gl.state.bindTexture(x.TEXTURE_2D, h);
        x.texParameterf(x.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, t.anisotropy);
      }
  }
  // Things too small to see are not drawn: a villager a kilometre away is less than one point high. A quarter of the list is looked at
  // in each frame. Layers are used, because `visible` belongs to whoever made the thing
  const specks = { l: [], i: 0, off: 0, at: new T.Vector3(), in: null };
  function specksFind() {
    const b = new T.Box3(),
      e = new T.Box3(),
      z = new T.Vector3(),
      unit = (o) => {
        const m = [];
        let own = false; // holds something that must be left alone
        b.makeEmpty();
        o.traverse((q) => {
          if (q.isInstancedMesh || q.isPoints || q.isLight || q.isLine || q.frustumCulled === false) own = true;
          else if (q.isMesh || q.isSprite) m.push(q);
          if (q.isMesh && !own) {
            if (!q.geometry.boundingBox) q.geometry.computeBoundingBox();
            b.union(e.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld));
          }
        });
        if (!m.length || b.isEmpty()) return;
        const R = b.getSize(z).length() / 2;
        if (own || R > (o.isMesh ? 90 : 4)) {
          if (!o.isMesh) o.children.forEach(unit);
          return;
        }
        // all parts of a person or a cat go and come together, but each is followed on its own, for they may be moved apart
        for (const q of m)
          if (q.isMesh && q.matrixWorld.getMaxScaleOnAxis() > 0.3) specks.l.push({ m: q, R, c: q.geometry.boundingBox.getCenter(new T.Vector3()), on: true });
      };
    sc.updateMatrixWorld();
    for (const c of sc.children) if (c !== sky && c !== river && c !== LIFE.player.p?.root) unit(c); // the player is hidden and shown elsewhere
  }
  function specksPick() {
    const l = specks.l,
      f = (VH * 0.5) / Math.tan((cam.fov * Math.PI) / 360), // points on the screen for one metre at one metre
      min = [2.6, 2.2, 1.8, 1.3, 1][lv] * (small ? 0.8 : 1);
    // after a jump, or on the way into a building, all of them at once and with fresh positions
    const all = specks.at.distanceToSquared(cam.position) > 25 || specks.in !== LIFE.places.now;
    specks.at.copy(cam.position);
    specks.in = LIFE.places.now;
    if (all) sc.updateMatrixWorld();
    specks.i = (specks.i + 1) & 3;
    for (let i = all ? 0 : specks.i; i < l.length; i += all ? 1 : 4) {
      const u = l[i],
        d = q2.copy(u.c).applyMatrix4(u.m.matrixWorld).distanceTo(cam.position),
        on = u.R * f > d * (u.on ? min : min * 1.1);
      if (on === u.on) continue;
      u.on = on;
      specks.off += on ? -1 : 1;
      u.m.layers.mask = on ? 1 : 0;
    }
  }
  // HD on: always the fullest picture. HD off: the page picks what this device can draw smoothly
  function detail(v) {
    auto_ = !v;
    cap = 4;
    if (!v) store('ka-q', '');
    $('det').setAttribute('aria-pressed', !!v);
    store('ka-hd', v ? 1 : 0);
    slow = held = 0;
    probe = null;
    {
      const w = stored('ka-lv');
      quality(v ? 4 : w !== '' && w != null && +w >= 0 && +w < 4 && weak ? +w : feeble ? 0 : weak ? 2 : 3);
    }
  }
  let noteT = 0;
  function note(t) {
    if (G.on) return;
    $('msg').textContent = t;
    $('msg').hidden = false;
    clearTimeout(noteT);
    noteT = setTimeout(() => {
      if (!G.on) $('msg').hidden = true;
    }, 2600);
  }
  $('det').onclick = () => {
    detail(auto_);
    note(auto_ ? 'HD off: picture set to run smoothly' : 'HD on: full detail, may be slow');
  };
  // slow: how long it has been below smooth. probe: we just lowered the picture to see if that helps. held: the phone itself is holding the frame rate down (battery saver), so a plainer picture is no use
  let slow = 0,
    probe = null,
    held = 0,
    saver = stored('ka-30') == '1';
  function tempo(dt, still) {
    if (document.hidden || dt > 1.5) return;
    if (rest > 0) {
      rest -= dt;
      return;
    }
    ft += dt;
    fn++;
    if (ft < 1.4) return;
    fps = fn / ft;
    ft = fn = 0;
    if (!auto_ || snap || fly) return;
    if (probe) {
      const p = probe;
      probe = null;
      if (!still && fps < p.fps * 1.15) {
        held = 1;
        cap = p.lv;
        quality(p.lv);
        keepLv();
        return;
      }
    }
    if (fps > 50) held = 0;
    if (fps < (still ? 17 : 27) && lv > 0) {
      cap = lv - 1;
      quality(Math.max(0, lv - (fps < 15 ? 2 : 1)));
      keepLv();
    } else if (fps < (still ? 15 : 25) && !lv && fewer < LESS.length - 1) {
      fewer++;
      quality(0);
    } else if (!still && small && !held && !saver && fps < 46 && lv > 1) {
      good = 0;
      if (++slow > 1) {
        slow = 0;
        const p = { lv, fps };
        cap = lv - 1;
        quality(lv - 1);
        keepLv();
        probe = p;
      }
    } else {
      slow = 0;
      if (!still && fps > 55 && (lv < cap || fewer)) {
        if (++good > 3) {
          if (fewer) {
            fewer--;
            quality(0);
          } else quality(lv + 1);
          keepLv();
        }
      } else good = 0;
    }
  }
  const keepLv = () => store('ka-lv', lv);
  function size() {
    VW = cv.clientWidth || window.innerWidth;
    VH = cv.clientHeight || window.innerHeight;
    dockY = null;
    gl.setPixelRatio(Math.min(devicePixelRatio, QL[lv].r) * LESS[lv ? 0 : fewer]);
    const k = gl.getPixelRatio() * QL[lv].k;
    rt.setSize(Math.max(2, (VW * k) | 0), Math.max(2, (VH * k) | 0));
    gl.setSize(VW, VH, false);
    cam.aspect = VW / VH;
    cam.updateProjectionMatrix();
    L.concat(AL).forEach((l) => (l.w = null));
    dirty = 1;
  }
  gl.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    G.pause(true);
    save();
  });
  gl.domElement.addEventListener('webglcontextrestored', () => location.reload());

  // ---------- your money, your boat and your records, kept in this browser between visits
  const money = (c) => {
      // by hand: the browser's own way is slow, and this is written in every frame
      const s = (Math.abs(c) / 100).toFixed(2);
      return (c < 0 ? '−$' : '$') + (s.length > 6 ? s.replace(/\d(?=(\d{3})+\.)/g, '$&,') : s);
    },
    clamp01 = (v) => Math.max(0, Math.min(1, v)),
    RATE = 300,
    MINFARE = 150, // cents: $3 a kilometre, never less than $1.50
    PAR = 0.077; // seconds a metre that a good driver needs with the first engine
  const PARTS = {
    boat: [
      { n: 'Perahu tambang', d: 'Your first boat. Wood, flames and character.', c: 0, kg: 420, glide: 1 },
      { n: 'Perahu laju', d: 'Smooth hull and a windscreen. Quicker and steadier.', c: 15000, kg: 440, glide: 1.08, acc: 1.15, arm: 0.9, sta: 0.85 },
      {
        n: 'Perahu lumba',
        d: 'Built to race. Very fast, a bit tippy, and it has a wing.',
        c: 32000,
        kg: 400,
        glide: 1.2,
        acc: 1.35,
        arm: 1.15,
        sta: 1.12,
      },
    ],
    engine: [
      { n: '40 hp', d: 'The engine it came with.', c: 0, hp: 40, kg: 75 },
      { n: '60 hp', d: 'More pull away from the jetty.', c: 3000, hp: 60, kg: 110 },
      { n: '90 hp', d: 'Now the seagulls are worried.', c: 7500, hp: 90, kg: 165 },
      { n: 'Twin 115 hp', d: 'Two engines. Hold on to your nini.', c: 16000, hp: 230, kg: 360 },
    ],
    hull: [
      { n: 'Plain wood', d: 'Pretty, but it dents.', c: 0 },
      { n: 'Old tyres', d: 'Hang tyres on the sides. 30% less damage.', c: 1500, arm: 0.7 },
      { n: 'Steel plates', d: 'Bolted on. 50% less damage.', c: 5000, arm: 0.5 },
      { n: 'Tyres and steel', d: '70% less damage. Bump away.', c: 11000, arm: 0.3 },
    ],
    keel: [
      { n: 'Flat bottom', d: 'Wobbly. Passengers fall off.', c: 0 },
      { n: 'Deep keel', d: 'Leans 20% less.', c: 2000, sta: 0.8 },
      { n: 'Side floats', d: 'Leans 45% less. Hard to flip.', c: 6000, sta: 0.55 },
    ],
    paint: [
      { n: 'Flames', d: 'Hand painted, as she came.', c: 0, a: '#141014', b: '#d4962f' },
      { n: 'Royal yellow', d: 'Bright yellow with black lines.', c: 800, a: '#f5c21b', b: '#15161a', k: 'stripe' },
      { n: 'River blue', d: 'Deep blue with white waves.', c: 800, a: '#1d5fa8', b: '#f2f6f8', k: 'wave' },
      { n: 'Mangrove green', d: 'Green with gold diamonds.', c: 1000, a: '#1f7a4d', b: '#e8c25a', k: 'diamond' },
      { n: 'Pasar pink', d: 'Pink with orchids. Everybody waves.', c: 1000, a: '#e0508f', b: '#ffe3ef', k: 'flower' },
      { n: 'Racing red', d: 'Red and white checks.', c: 1500, a: '#c62828', b: '#fff6e8', k: 'check' },
      { n: 'Midnight', d: 'Black with thin silver lines.', c: 1500, a: '#16191f', b: '#b9c2ca', k: 'stripe' },
    ],
    roof: [
      { n: 'Blue canvas', d: 'The roof it came with.', c: 0, a: null },
      { n: 'Yellow canvas', d: 'Sunny.', c: 600, a: '#f2c230' },
      { n: 'Red canvas', d: 'Easy to spot.', c: 600, a: '#d2453a' },
      { n: 'Green canvas', d: 'Cool and shady.', c: 600, a: '#3f9a63' },
      { n: 'No roof', d: 'Wind in your hair. Rain too.', c: 0, a: 'none' },
    ],
    extra: [
      { n: 'Flag', d: 'A Brunei flag at the stern.', c: 300, id: 'flag' },
      { n: 'Chicken horn', d: 'Beep is boring. Bok bok.', c: 500, id: 'ayam' },
      { n: 'River glow', d: 'Blue light under the boat. Best at night.', c: 2500, id: 'glow' },
      { n: 'Karaoke box', d: 'Passengers stay happier for longer.', c: 4000, id: 'karaoke' },
      { n: 'Jacket helper', d: 'Hands out life jackets by itself.', c: 6000, id: 'auto' },
    ],
  };
  const TABS = [
    ['boat', 'Boats'],
    ['engine', 'Engine'],
    ['hull', 'Armour'],
    ['keel', 'Balance'],
    ['paint', 'Paint'],
    ['roof', 'Roof'],
    ['extra', 'Extras'],
  ];
  // three saved games on this device, each with its own boat
  const SLOTS = [0, 1, 2],
    skey = (i) => 'ka-save' + (i ? i + 1 : ''),
    NAME0 = 'B 4417';
  const readSV = (i) => {
    const d = {
      help: 0,
      cash: 500,
      fit: { boat: 0, engine: 0, hull: 0, keel: 0, paint: 0, roof: 0 },
      own: {},
      ex: {},
      hull: 100,
      knots: 1,
      shift: 0, // the best timed shift, in cents
      best: {},
      sp: {}, // the time at each gate in the best run of every race
      wins: {},
      name: '',
      car: 0,
      at: 0,
      met: 0,
      has: 0,
      rv: [0, 0],
      pm: 0,
      pl: 0,
      pw: 0,
      life: LIFE.save.read(), // the house, the bag, the phone: see life/save.js
    };
    try {
      const s = JSON.parse(stored(skey(i)) || 'null');
      if (s && typeof s == 'object') {
        if (s.cash >= 0) d.cash = Math.round(Math.min(s.cash, 1e9));
        for (const k in d.fit) {
          const v = s.fit?.[k] | 0;
          if (PARTS[k][v] && (v == 0 || s.own?.[k + v])) d.fit[k] = v;
        }
        for (const k in s.own || {}) d.own[k] = 1;
        for (const p of PARTS.extra) if (s.ex?.[p.id] != null && s.own?.['x' + p.id]) d.ex[p.id] = s.ex[p.id] ? 1 : 0;
        d.help = s.help ? 1 : 0;
        if (s.hull > 0 && s.hull <= 100) d.hull = +s.hull;
        for (const k in s.best || {}) if (s.knots && s.best[k] > 0) d.best[k] = +s.best[k]; // times from before boats had real speeds can not be beaten
        d.shift = Math.max(0, Math.min(1e7, Math.round(+(s.shift ?? stored('ka-best2')) || 0)));
        for (const k in s.sp || {}) if (d.best[k] && Array.isArray(s.sp[k]) && s.sp[k].every((v) => v > 0)) d.sp[k] = s.sp[k].slice(0, 40).map(Number);
        for (const k in s.wins || {}) if ([1, 2, 3, 4].includes(s.wins[k])) d.wins[k] = s.wins[k];
        // saves from before boats had names count as drivers who know what they are doing
        if (typeof s.name == 'string') d.name = s.name.slice(0, 16);
        d.car = Math.max(0, s.car | 0);
        d.pm = s.pm ? 1 : 0;
        d.pl = Math.max(0, s.pl | 0);
        d.pw = Math.max(0, s.pw | 0);
        if (Array.isArray(s.rv) && s.rv[0] > 0 && s.rv[1] >= s.rv[0] && s.rv[1] <= s.rv[0] * 5) d.rv = [s.rv[0] | 0, s.rv[1] | 0];
        d.at = +s.at || 0;
        d.met = s.met == null || s.met ? 1 : 0;
        d.has = 1;
        d.life = LIFE.save.read(s.life);
      }
    } catch (e) {}
    return d;
  };
  let slot = Math.max(0, Math.min(2, stored('ka-slot') | 0));
  const SV = readSV(slot);
  // nothing is written until somebody actually plays
  const save = () => {
    if (!SV.has && !G.on) return;
    SV.has = 1;
    SV.at = Date.now();
    if (store(skey(slot), JSON.stringify(SV)) || save.told) return;
    save.told = 1;
    if (G.on) G.say('This browser doesn’t keep saved games. Use Settings to save a copy as a file', 7);
  };
  // Top speed comes from horsepower and weight, as it does for real planing boats (Crouch's rule):
  // km/h = 200 x root(hp / kg) x how well the hull glides. The weight is boat, engine, and 210 kg of people and fuel.
  // Perahu tambang: 40 hp 48 km/h, 60 hp 57, 90 hp 67, twin 115 hp 96. TOP is the first of these, in m/s
  const LOAD = 210,
    pull = (f) => PARTS.engine[f.engine].hp / (PARTS.boat[f.boat].kg + PARTS.engine[f.engine].kg + LOAD),
    kmh = (f = SV.fit) => 200 * Math.sqrt(pull(f)) * PARTS.boat[f.boat].glide,
    STOCK = { boat: 0, engine: 0 },
    TOP = kmh(STOCK) / 3.6;
  // what the fitted parts add up to: top speed against the first boat with 40 hp, pull, damage taken, lean
  const spec = (f = SV.fit) => {
    const r = { top: kmh(f) / kmh(STOCK), acc: Math.sqrt(pull(f) / pull(STOCK)), arm: 1, sta: 1 };
    for (const k of ['boat', 'engine', 'hull', 'keel']) {
      const p = PARTS[k][f[k]];
      for (const q of ['acc', 'arm', 'sta']) r[q] *= p[q] || 1;
    }
    return r;
  };
  // ---------- water taxi game
  const STOPS = [
    // px,py on the water beside real jetties
    ['City waterfront', 1192, 884, 'This wharf was the customs wharf before it became a promenade in 2011.'],
    ['Cultural and Tourism Gallery', 1404, 1018, 'The gallery opened in 2009, built like a grand Kampong Ayer house.'],
    ['Tamoi', 742, 1024, 'Mukim Tamoi had 942 people in 2021.'],
    ['Burong Pingai Ayer', 768, 1236, 'Mukim Burong Pingai Ayer had 1,459 people in 2021.'],
    ['Burong Pingai, west end', 188, 1975, 'Houses are built on stilts, mostly of wood, up to two storeys high.'],
    ['Saba', 1668, 1122, 'Mukim Saba had 827 people in 2021.'],
    ['Saleha Bridge', 1716, 1800, 'The bridge tower is 157 m high.'],
    ['Setia', 1692, 2039, 'Sungai Kebun is the largest of the six mukims: 4,282 people in 2021.'],
    ['Temburong boat jetty', 1912, 1692, 'This jetty serves boats to Bangar in Temburong.'],
    ['Pulau Sibungor', 2112, 2486, 'A low mangrove island downstream of the village.'],
    ['Mosque view', 765, 860, '', 1], // 5th field: used by the tour only
    // 6th field: a doorstep inside the village; the boat stops at the nearest open water
    ['Kunyit 7 Lodge', 1233, 1095, 'This 1920s house has been run as a guest lodge.', 0, 1],
    ['Pottery House', 1368, 1287, 'This home on the walking trail is known for its many decorated flower pots.', 0, 1],
    ['Boat maker', 1494, 1418, 'Boat makers here build wooden perahu with traditional and modern tools.', 0, 1],
    ['Police station', 1417, 1407, 'Police and fire crews in the village get around by speedboat.', 0, 1],
    ['Fire station', 1299, 1465, 'Most houses are timber, and faulty wiring is a common cause of fires.', 0, 1],
    ['Al-Muhtadee Billah Mosque', 1354, 1480, 'Walkways, a road and wide river steps all lead to this mosque.', 0, 1],
    ['Titian houses', 1468, 1184, 'These newer homes were built to one matching design.', 0, 1],
    ['Haji Tarif Primary School', 230, 1465, 'Each mukim has at least one primary school.', 0, 1],
    ['Domed jetty', 1690, 961, 'People jog and cycle along Jalan Residency every morning and evening.'],
    ['Eco Corridor park', 743, 797, 'The park opened in October 2017 and covers 12 hectares.'],
    ['Bolkiah A', 2446, 3700, 'Kampong Bolkiah was built in 1993 and 1994 for families who had lost their homes to fires.'],
    ['Bolkiah B', 2572, 3606, 'Kampong Bolkiah B had 1,159 people in 2021.'],
    // more of the village: the third field from the end says a small wooden landing will do
    ['Tamoi north', 593, 955, '', 0, 0, 1],
    ['Tamoi middle', 572, 1190, ''],
    ['Tamoi mosque jetty', 487, 1294, ''],
    ['Tamoi south', 370, 1434, ''],
    ['Burong Pingai north', 953, 1148, '', 0, 0, 1],
    ['Burong Pingai bend', 501, 1614, ''],
    ['Burong Pingai long walk', 326, 1826, ''],
    ['Health centre', 526, 1777, '', 0, 0, 1],
    ['Sungai Pandan', 882, 1446, ''],
    ['Awang Semaun school', 745, 1673, ''],
    ['Sungai Kebun, Jeti 2', 1060, 1494, ''],
    ['Sungai Kebun, Jeti 3', 1157, 1457, ''],
    ['Sungai Kebun, Jeti 5', 1521, 1465, ''],
    ['Peramu west', 1151, 1279, ''],
    ['Bakut Siraja Muda', 1192, 1075, ''],
    ['Lurong Sikuna', 1303, 1062, ''],
    ['Saba, Jeti 1', 1500, 1058, ''],
    ['Saba Tengah', 1607, 1086, ''],
    ['Saba east', 1711, 1371, '', 0, 0, 1],
    ['Sungai Kebun south', 1547, 1572, ''],
    ['Setia A north', 1681, 1921, ''],
    ['Pehin Dato Jamil school', 1639, 2169, ''],
    ['Setia A south', 1631, 2288, ''],
    ['Setia B', 1624, 2458, ''],
    ['Setia B south', 1666, 2840, ''],
    ['Buang Sakar', 1870, 3064, ''],
    ['South bend', 1994, 3259, ''],
    ['West bank rows', 2255, 3376, ''],
    ['Bolkiah A south', 2488, 3775, ''],
    ['Bolkiah B north', 2519, 3457, ''],
    ['East bank rows', 2674, 3174, ''],
    ['Bolkiah far south', 2686, 3900, ''],
    ['Last jetty south', 2665, 4083, ''],
    ['Handicraft Centre', 1846, 1072, ''],
    ['Pintu Malim', 2162, 2108, ''],
    ['Kota Batu side', 2500, 2196, ''],
    ['Sibungor south end', 2362, 3052, ''],
  ];
  // Guided tour. at: index in STOPS; cam: what the camera circles while you read [px, py, radius, height, look-at height, start angle]
  const TOUR = [
    {
      at: 0,
      n: 'City waterfront',
      boat: 1,
      cam: [1250, 905, 19, 5, -0.2, 2.5],
      t: 'Selamat datang to Kampong Ayer',
      p: 'You’re aboard a perahu tambang, the water taxi of Kampong Ayer: a traditional-style wooden boat fitted with an engine. Boats like this carry people wherever the walkways don’t reach.',
      w: ['Selamat pagi', 'Good morning'],
    },
    {
      at: 10,
      n: 'Mosque view',
      cam: [880, 618, 120, 24, 16, 0.1],
      t: 'Omar ‘Ali Saifuddien Mosque',
      p: 'The golden dome belongs to one of Brunei’s two state mosques, completed in 1958 and named after the 28th Sultan. The boat-shaped building in the lagoon is a ceremonial stone barge.',
      w: ['Terima kasih', 'Thank you'],
    },
    {
      at: 3,
      n: 'Burong Pingai Ayer',
      cam: [800, 1300, 125, 40, 5, 0.5],
      t: 'Five centuries of visitors',
      p: 'In 1521 the explorer Antonio Pigafetta described a settlement built entirely in salt water, with 25,000 hearths. Look at the roofs: the plain upside-down V shape is the old rumah belah bumbung. Wealthier two-storey homes had an attic for weaving and crafts.',
      w: ['Sama-sama', 'You’re welcome'],
    },
    {
      at: 1,
      n: 'Cultural and Tourism Gallery',
      cam: [1381, 1082, 92, 34, 9, 0.6],
      t: 'The gallery and its tower',
      p: 'On a real visit, start here. The gallery opened in 2009 and tells the village’s story from the 10th century onwards. Climb the tower for the view, then follow the walking trail through five villages.',
      w: ['Berapa?', 'How much?'],
    },
    {
      at: 19,
      n: 'Domed jetty',
      cam: [1697.4, 946, 46, 11, 6, 1.2],
      t: 'Jalan Residency, the evening run',
      p: 'Across the river from the village runs a wide path edged with bougainvillea. People come here to jog, cycle and watch the boats. The domed pavilion is a good place to wait out the midday sun.',
      w: ['Mari jalan-jalan', 'Let’s go for a stroll'],
    },
    {
      at: 5,
      n: 'Saba',
      cam: [1494, 1400, 120, 42, 5, 0.9],
      t: 'Villages named after their makers',
      p: 'Kampong Peramu, Pekilong Muara and Pandai Besi take their names from their craftspeople. Along the walking trail you can find a wooden boat builder, and a maker of keropok udang: prawn crackers dried in the sun on rattan trays.',
      w: ['Di mana tandas?', 'Where is the toilet?'],
    },
    {
      at: 6,
      n: 'Saleha Bridge',
      cam: [1885, 1795, 340, 90, 55, 0.2],
      t: 'A living village',
      p: 'This bridge opened in 2017, and its 157 m tower now watches over the river. About 28,000 people lived in Kampong Ayer in 1981, and 8,902 in 2021. People still live, study and worship here, so come as a guest.',
      w: ['Jalan terus', 'Go straight'],
    },
  ];
  const tq = new T.Quaternion(),
    uy = new T.Vector3(0, 1, 0);
  const HULL = [
    [5.2, 0],
    [3.6, 0.55],
    [3.6, -0.55],
    [1.5, 0.98],
    [1.5, -0.98],
    [-1.5, 0.98],
    [-1.5, -0.98],
    [-4.5, 0.8],
    [-4.5, -0.8],
  ];
  // the best place near a doorstep to stop and still be able to turn round
  const dock = (x, z) => {
    const i = ((x / M + OX) / 4) | 0,
      j = ((z / M + OY) / 4) | 0;
    let b = null,
      s = 1e9;
    for (let v = -13; v <= 13; v++)
      for (let u = -13; u <= 13; u++) {
        const k = (j + v) * NV.cw + i + u;
        if (!NV.v[k]) continue;
        const p = cellXY(k),
          q = Math.hypot(p[0] - x, p[1] - z) - 9 * Math.min(6.5, room(...p));
        if (q < s) {
          s = q;
          b = p;
        }
      }
    return b;
  };
  const seen = (x0, z0, x1, z1) => {
    const d = Math.hypot(x1 - x0, z1 - z0),
      n = Math.ceil(d / 1.6);
    for (let i = 1; i <= n; i++) if (room(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n) < 1.25) return false;
    return true;
  };
  // ---------- what people shout: [Brunei Malay, English]. Easy to change: edit the words between the quotes.
  const LINES = {
    closer: [
      ['Dakat lagi bah! Kaki ku pendek!', 'Come closer! My legs are short!'],
      ['Hujung parahu ke sini bah!', 'Bring the front of the boat here!'],
      ['Jauh tu! Ku bukan belalang.', 'That’s far! I’m not a grasshopper.'],
      ['Rapat sikit, bos. Ku inda pandai tarabang.', 'Closer, boss. I can’t fly.'],
      ['Rapat bah! Seluar ku baru gosok!', 'Closer! I just ironed these trousers!'],
    ],
    miss: [
      ['Eh? Mana parahu taaaa…', 'Eh? Where’s the boaaaa…'],
      ['Ku ingat dakat tadiii!', 'I thought it was closeeer!'],
      ['Parking apa ani?!', 'What kind of parking is this?!'],
      ['Basah kuyup ku!', 'I’m soaked!'],
    ],
    ram: [
      ['Woi! Mata di mana?!', 'Oi! Where are your eyes?!'],
      ['Parahu ku baru cat tu bah!', 'I just painted that boat!'],
      ['Bah, langgar lagi! Nada kerja lain?', 'Go on, hit me again! Nothing better to do?'],
      ['Pusing kepala ku! Eh, parahu ku pun pusing!', 'My head is spinning! Wait, so is my boat!'],
      ['Lesen mu dapat dari kotak cereal kah?', 'Did your licence come in a cereal box?'],
      ['Adoi! Teh tarik ku tumpah!', 'Ouch! My teh tarik spilled!'],
    ],
    aduh: [
      ['Adoi! Kepala ku!', 'Ouch! My head!'],
      ['Bong! Bumbung atu karas bah!', 'Bong! That roof is hard!'],
      ['Aduh, tulang ku!', 'Ouch, my bones!'],
      ['Siapa simpan bumbung di sana?!', 'Who put a roof there?!'],
    ],
    wait: [
      ['Bah, lakas tah!', 'Come on, hurry up!'],
      ['Batah sudah ku menunggu ani!', 'I’ve been waiting ages!'],
      ['Taksi! Sini bah!', 'Taxi! Over here!'],
    ],
    hello: [
      ['Ke {to}, bulih?', 'To {to}, can?'],
      ['Bah, ke {to} tah kitani.', 'Right, off to {to} we go.'],
      ['{to}, bos. Jangan laju ah.', '{to}, boss. Not too fast, eh.'],
    ],
    nojkt: [
      ['Jaket ku mana bah?', 'Where’s my life jacket?'],
      ['Indada jaket kah ani?', 'No life jackets on this thing?'],
      ['Inda ku pandai beranang bah!', 'I can’t swim, you know!'],
      ['Karang polis datang, kana saman tah kita!', 'The police will come and fine you!'],
    ],
    jkt: [
      ['Ngam-ngam jaket ani!', 'This jacket fits just right!'],
      ['Bisai jua ku makai ani.', 'I look rather good in this.'],
      ['Awu, macam ani tah.', 'Yes, that’s more like it.'],
    ],
    fast: [
      ['Jangan laju-laju bah!', 'Don’t go so fast!'],
      ['Laju luan kita ani!', 'You’re going WAY too fast!'],
      ['Perlahan bah! Perlahan!', 'Slow down! Slow DOWN!'],
      ['Takut ku eh!', 'I’m scared!'],
      ['Kapal terbang kah ani?', 'Is this an aeroplane?'],
      ['Kan ke mana kita ani, ke Muara kah?', 'Where are you taking us, out to sea?'],
      ['Rambut ku binasa sudah!', 'My hair is ruined!'],
      ['Siapa membari kita lesen ani?', 'Who gave you a licence?'],
    ],
    tip: [
      ['Kan gugur ku ani!', 'I’m going to fall!'],
      ['Eh eh eh EH!', 'Whoa whoa whoa WHOA!'],
      ['Barat sabalah bah!', 'It’s leaning! It’s LEANING!'],
      ['Pagang ku! Pagang ku!', 'Hold me! Hold me!'],
    ],
    slow: [
      ['Lakas sikit bah, lapar ku!', 'A bit faster, I’m hungry!'],
      ['Tekuyung pun lagi lakas!', 'A snail is faster than this!'],
      ['Beranang lagi lakas ni.', 'Swimming would be quicker.'],
    ],
    bump: [
      ['Adui! Pinggang ku!', 'Ow! My back!'],
      ['Atu tiang bah, bukan jalan!', 'That’s a post, not a road!'],
      ['Ada mata kah inda?', 'Do you have eyes or not?'],
      ['Binasa tah parahu kita!', 'You’re wrecking the boat!'],
    ],
    dizzy: [
      ['Pening sudah ku ani…', 'I’m so dizzy…'],
      ['Kan muntah ku ani…', 'I think I’m going to be sick…'],
    ],
    wave: [
      ['Ombak! OMBAK!', 'Wave! WAVE!'],
      ['Pagang topi kamu!', 'Hold on to your hats!'],
    ],
    fall: [
      ['Gugur kuuu!', 'I’m faaalling!'],
      ['AAAAAAH!', 'AAAAAAH!'],
      ['Tulung kuuu!', 'Heeelp!'],
    ],
    swim: [
      ['Tulung! Tulung!', 'Help! Help!'],
      ['Basah sudah ku ani!', 'I’m completely soaked!'],
      ['Telefon ku! Baru ku bali!', 'My phone! I just bought it!'],
      ['Buaya! …Eh, kayu bah.', 'Crocodile! …Oh, it’s a log.'],
      ['Sajuk jua aing ani.', 'The water’s quite nice, actually.'],
      ['Oi! Jangan tinggalkan ku!', 'Oi! Don’t leave me here!'],
    ],
    glug: [
      ['Glug… jaket… glug…', 'Glug… jacket… glug…'],
      ['Mana… glug… jaket ku!', 'Where’s… glug… my jacket!'],
    ],
    back: [
      ['Inda lagi ku naik parahu kita!', 'I’m never riding your boat again!'],
      ['Nasib baik ada jaket!', 'Good thing I had a jacket!'],
      ['Ada ikan dalam baju ku.', 'There’s a fish in my shirt.'],
    ],
    flip: [
      ['Siapa matikan lampu?', 'Who turned off the lights?'],
      ['Tabalik tia parahu ani!', 'The boat’s upside down!'],
      ['Ani kah pakej lawatan?', 'Is this part of the tour?'],
    ],
    ok: [
      ['Terima kasih, bos! Bagus banar!', 'Thanks, boss! Really good!'],
      ['Nah, usin kita. Simpan bakinya.', 'Here’s your money. Keep the change.'],
      ['Bisai kita membawa parahu.', 'You drive this boat beautifully.'],
    ],
    meh: [
      ['Sampai jua… syukurlah.', 'We made it… somehow.'],
      ['Bah, bulih tah.', 'Well, that’ll do.'],
    ],
    angry: [
      ['Separuh saja ku bayar!', 'I’m only paying half!'],
      ['Ku lapur ke polis karang!', 'I’m reporting you to the police!'],
      ['Esok ku bajalan kaki saja!', 'Tomorrow I’m walking!'],
    ],
    cop: [
      ['Nah, polis sudah!', 'See? Police!'],
      ['Salah kita tu, bukan kami.', 'That’s your fault, not ours.'],
      ['Inda ku kanal urang ani.', 'I don’t know this person.'],
    ],
    siren: [
      ['Berhenti! Polis!', 'Stop! Police!'],
      ['Parahu kuning, barinti!', 'Yellow boat, pull over!'],
      ['Barinti bah! Penat sudah ku!', 'Stop already! I’m tired!'],
    ],
    got: [
      ['Kami bawa ia ke darat dulu ah.', 'We’ll take this one ashore for you.'],
      ['Ani penumpang kita kah? Basah sudah.', 'Is this your passenger? Bit wet now.'],
    ],
    good: [['Bagus! Semua pakai jaket.', 'Good! Everyone’s wearing a jacket.']],
    skip: [
      ['Alum lagi kering lesen ku…', 'The ink on my licence isn’t even dry…'],
      ['Pura-pura saja bah tadi.', 'I totally meant to do that.'],
    ],
  };
  // each passenger's own lines, mixed in with the ones above
  const OWN = {
    nini: {
      fast: [['Cucu ku lagi pandai membawa!', 'My grandchild drives better!']],
      bump: [['Talur ku pacah!', 'My eggs are broken!']],
      back: [['Umur ku lapan puluh bah!', 'I’m eighty years old!']],
    },
    cikgu: {
      fast: [['Kita ani inda lulus pariksa!', 'You would fail my exam!']],
      ok: [['Markah kita: A.', 'Your mark: A.']],
      angry: [['Markah kita: F.', 'Your mark: F.']],
    },
    office: {
      slow: [['Meeting ku pukul lapan!', 'My meeting is at eight!']],
      swim: [['Aku… dalam meeting ani, bos.', 'I’m… in a meeting right now, boss.']],
      fast: [['Kopi ku tumpah!', 'My coffee!']],
    },
    tourist: {
      hello: [['Selamat pagi! {to}, please?', 'Good morning! {to}, please?']],
      fast: [['Is this… normal?', '“Is this… normal?”']],
      swim: [['Tulung! Did I say it right?', 'Help! Did I say it right?']],
      flip: [['Five stars. Very wet.', '“Five stars. Very wet.”']],
    },
    nelayan: { bump: [['Ikan ku terjun balik!', 'My fish jumped back in!']], swim: [['Nah, jumpa ikan ku!', 'Hey, I found my fish!']] },
    fridge: {
      hello: [['Bulih bawa peti ais kah?', 'Can I bring a fridge?']],
      tip: [['Peti ais ku! PETI AIS KU!', 'My fridge! MY FRIDGE!']],
      swim: [['Jaga peti ais ku dulu!', 'Save the fridge first!']],
    },
    student: { slow: [['Ahir sudah ku kan kelas!', 'I’m late for class!']], swim: [['Assignment ku basah!', 'My assignment is wet!']] },
    ayam: {
      fast: [['Batalur tarus ayam ku!', 'My chicken just laid an egg!']],
      dizzy: [['Ayam ku mabuk laut.', 'My chicken is seasick.']],
      swim: [['Ayam ku inda pandai beranang!', 'My chicken can’t swim!']],
    },
  };
  // ---------- more to say: prices, damage, a boat done up, the workshop and the races
  {
    const more = {
      wait: [
        ['Sampai bajanggut ku menunggu!', 'I’ve grown a beard waiting!'],
        ['Ku lambai dari tadi ni.', 'I’ve been waving for ages.'],
        ['Jangan tinggalkan ku bah!', 'Don’t leave me behind!'],
        ['Bos! Kosong kah?', 'Boss! Is it free?'],
      ],
      hello: [
        ['Ke {to}. {fare}, kan?', 'To {to}. {fare}, right?'],
        ['Hantar ku ke {to}, bos.', 'Take me to {to}, boss.'],
        ['{to}! Lakas sikit, bos!', '{to}! And step on it, boss!'],
      ],
      price: [
        ['{fare}? Mahal banar bah!', '{fare}? That’s so expensive!'],
        ['{fare} saja? Murah tu, bos!', 'Only {fare}? That’s cheap, boss!'],
        ['Bulih kurang? Kawan bah kitani.', 'Any discount? We’re friends, right?'],
        ['Alum gaji bah… dry season ani.', 'It’s not payday yet… dry season, you know.'],
        ['Ada QR kah? Tunai saja?', 'Do you take QR? Cash only?'],
        ['Simpan resit ah, kan claim.', 'Keep the receipt. I’m claiming it.'],
        ['Bayar sampai, bukan bayar gugur!', 'I’m paying to arrive, not to fall in!'],
      ],
      fast: [
        ['Jantung ku tinggal di jeti!', 'My heart is still at the jetty!'],
        ['Alum ku kahwin bah! Perlahan!', 'I’m not even married yet! Slow down!'],
        ['Kita ani pelumba kah teksi?', 'Are you a racer or a taxi?'],
        ['Topi ku tarabang!', 'My hat flew away!'],
        ['Mata ku kering sudah!', 'My eyes have dried out!'],
      ],
      tip: [
        ['Macam naik unta ani!', 'It’s like riding a camel!'],
        ['Kiri! KIRI! Eh… KANAN!', 'Left! LEFT! No… RIGHT!'],
        ['Aing masuk kasut ku!', 'There’s water in my shoes!'],
      ],
      slow: [
        ['Sampai raya pun alum sampai ni.', 'We won’t get there before Raya at this rate.'],
        ['Penyu memotong kitani tadi.', 'A turtle just overtook us.'],
        ['Tidur dulu ku ah.', 'I’ll just have a nap, then.'],
      ],
      bump: [
        ['Rumah urang tu bah!', 'That’s somebody’s house!'],
        ['Siapa letak tiang di sana?', 'Who put a post there?'],
        ['Insurans ada kah?', 'Do you have insurance?'],
        ['Satu bintang saja ku bagi.', 'One star. That’s all you’re getting.'],
        ['Ani parahu kah bumper car?', 'Is this a boat or a bumper car?'],
      ],
      hull: [
        ['Parahu ani ada lubang bah!', 'This boat has a hole in it!'],
        ['Aing masuk! AING MASUK!', 'Water’s coming in! WATER’S COMING IN!'],
        ['Selotep saja kah memagang ani?', 'Is it just tape holding this together?'],
        ['Mana bengkel? Lakas bah!', 'Where’s the workshop? Hurry!'],
        ['Enjin ani batuk kah?', 'Is the engine coughing?'],
        ['Bau hangus… siapa memasak?', 'I smell burning… who’s cooking?'],
      ],
      bling: [
        ['Wah, bisai parahu kita!', 'Wow, your boat looks good!'],
        ['Baru cat kah? Masih basah ni.', 'New paint? It’s still wet.'],
        ['Enjin ani bunyi macam naga!', 'This engine sounds like a dragon!'],
        ['Parahu ani lagi bisai dari kereta ku.', 'This boat is nicer than my car.'],
      ],
      karaoke: [
        ['Lagu ani lagi! Kuatkan!', 'This song again! Turn it up!'],
        ['La la laaa… eh, lupa lirik.', 'La la laaa… oh, I forgot the words.'],
        ['Suara ku macam artis, kan?', 'I sound like a star, don’t I?'],
      ],
      fall: [['Ku pandai beranang… INDAAA!', 'I can swim… NO I CAN’T!']],
      swim: [
        ['Kasut ku hanyut!', 'My shoe’s floating away!'],
        ['Ada ikan mencium kaki ku!', 'A fish is kissing my foot!'],
        ['Nasib baik ku alum mandi.', 'Good thing I hadn’t had a bath yet.'],
      ],
      back: [['Diskaun basah ada kah?', 'Is there a discount for wet people?']],
      flip: [['Usin ku! Usin ku hanyut!', 'My money! My money’s floating off!']],
      ok: [
        ['Siuk banar naik parahu kita!', 'Riding your boat is so much fun!'],
        ['Lima bintang, bos!', 'Five stars, boss!'],
        ['Esok jemput ku lagi ah!', 'Pick me up again tomorrow, eh!'],
      ],
      meh: [['Kaki ku masih gementar.', 'My legs are still shaking.']],
      angry: [
        ['Ku minta balik usin ku!', 'I want my money back!'],
        ['Lagi selamat ku naik buaya!', 'I’d be safer riding a crocodile!'],
      ],
      shop: [
        ['Eh, apa kita langgar ani?', 'Eh, what did you hit?'],
        ['Harga kawan bah!', 'Friend’s price!'],
        ['Parahu kah ani? Ku ingat kayu api.', 'Is this a boat? I thought it was firewood.'],
        ['Jangan risau, selotep banyak.', 'Don’t worry, we have plenty of tape.'],
        ['Dua minit siap. Mun inda, tiga.', 'Ready in two minutes. If not, three.'],
      ],
      race: [
        ['Makan ombak ku!', 'Eat my wake!'],
        ['Minyak kita habis kah?', 'Did you run out of petrol?'],
        ['Kita ani lumba kah mengail?', 'Are you racing or fishing?'],
        ['Bah bye!', 'Okay bye!'],
        ['Jumpa di garisan ah!', 'See you at the finish line!'],
      ],
      beaten: [
        ['Eh! Dari mana kita?', 'Eh! Where did you come from?'],
        ['Tipu! Enjin apa tu?', 'Cheating! What engine is that?'],
        ['Tunggu ku bah!', 'Wait for me!'],
      ],
    };
    for (const k in more) LINES[k] = (LINES[k] || []).concat(more[k]);
    const own = {
      nini: {
        fast: [['Gigi palsu ku tarabang!', 'My dentures flew out!']],
        price: [['Dulu lima sen saja bah!', 'It used to be five cents!']],
        race: [['Cucu, ke tepi! Nini kan lalu!', 'Move over, dear! Grandma’s coming through!']],
      },
      cikgu: { price: [['{fare}? Cuba kira sekali lagi.', '{fare}? Do the sum again.']] },
      office: {
        price: [['Masuk claim opis ni.', 'This is going on expenses.']],
        race: [['Kopi ku inda tumpah pun!', 'I didn’t even spill my coffee!']],
      },
      tourist: {
        price: [['{fare}? Boleh kurang? Did I say it right?', '{fare}? Discount? Did I say it right?']],
        bump: [['Is that included in the price?', '“Is that included in the price?”']],
      },
      nelayan: { price: [['Bayar pakai ikan, bulih?', 'Can I pay with a fish?']] },
      fridge: { price: [['Peti ais pun bayar kah?', 'Does the fridge pay too?']] },
      student: { price: [['Harga student ada kah?', 'Is there a student price?']] },
      ayam: {
        price: [['Ayam ku bayar separuh kah?', 'Does my chicken pay half?']],
        race: [['Ayam ku pun lagi laju!', 'Even my chicken is faster!']],
        hull: [['Ayam ku mau turun sini!', 'My chicken wants to get off here!']],
      },
    };
    for (const n in own)
      for (const k in own[n]) {
        const o = (OWN[n] ??= {});
        o[k] = (o[k] || []).concat(own[n][k]);
      }
  }
  // ---------- people you carry: jointed figures with a hip at the origin, facing +x
  const FOLK = {
    nini: { sh: '#b48ad2', tr: '#a77bc6', scarf: '#8a55a8', sk: '#a87850', p: 330, skirt: 1 },
    cikgu: { sh: '#3f9a7a', tr: '#34866a', scarf: '#e9dcc0', sk: '#b98a62', p: 290, skirt: 1, specs: 1 },
    office: { sh: '#f2f3f0', tr: '#2d3a4c', hair: '#17120f', sk: '#b07c54', p: 170, tie: '#c23a34' },
    tourist: { sh: '#f08a3c', tr: '#c9b58c', hat: '#e6d6a8', sk: '#e6b594', p: 200, floral: 1 },
    nelayan: { sh: '#5b7f8f', tr: '#5a4c3c', hat: '#d8c48c', sk: '#84553a', p: 140, stache: 1 },
    fridge: { sh: '#c8453b', tr: '#3b4048', cap: '#2f5f9a', sk: '#97674a', p: 120, stache: 1 },
    student: { sh: '#4d8fd6', tr: '#384254', hair: '#1c1512', sk: '#a06c48', p: 230, phones: 1 },
    ayam: { sh: '#e08aa6', tr: '#c96f90', scarf: '#f2c4d0', sk: '#b4835c', p: 310, skirt: 1 },
    potong: { sh: '#7a2fc0', tr: '#f1ead8', cap: '#fbfaf4', sk: '#a8724a', p: 185, floral: 1, stache: 1, shades: 1 },
    skip: { sh: '#f3efe4', tr: '#39424d', cap: '#2a4d7c', sk: '#9a6a48', p: 150 },
    polis: { sh: '#26406e', tr: '#1c2b48', cap: '#16294c', sk: '#9c6d4a', p: 130, badge: 1 },
  };
  const TYPES8 = ['nini', 'cikgu', 'office', 'tourist', 'nelayan', 'fridge', 'student', 'ayam'],
    rigG = new Map();
  let rigM;
  function vestGeo() {
    const L = [],
      c = '#ff6a1a',
      d = '#e2590f';
    for (const s of [1, -1])
      L.push(
        [pill(0.075, 0.26), c, 0.15, 0.29, s * 0.1, 1, 1, 1.4],
        [pill(0.07, 0.26), c, -0.15, 0.3, s * 0.1, 1, 1, 1.45],
        [box, c, 0, 0.485, s * 0.12, 0.27, 0.05, 0.09],
        [box, d, 0, 0.29, s * 0.215, 0.22, 0.32, 0.05],
        [box, '#eef3f4', 0.232, 0.4, s * 0.1, 0.012, 0.05, 0.14],
        [box, '#eef3f4', -0.226, 0.4, s * 0.1, 0.012, 0.05, 0.16],
      );
    for (const y of [0.2, 0.33]) L.push([box, '#15181a', 0.23, y, 0, 0.014, 0.03, 0.38], [box, '#dfe6e8', 0.24, y, 0, 0.014, 0.05, 0.06]);
    return fuse(L);
  }
  function chicken() {
    return fuse([
      [ball, '#f3efe6', 0, 0, 0, 0.17, 0.14, 0.12],
      [ball, '#f3efe6', 0.15, 0.13, 0, 0.075, 0.09, 0.07],
      [ball, '#d8342c', 0.15, 0.225, 0, 0.05, 0.045, 0.018],
      [ball, '#d8342c', 0.2, 0.06, 0, 0.02, 0.04, 0.02],
      [new T.ConeGeometry(0.025, 0.07, 6).rotateZ(-Math.PI / 2), '#f0a92c', 0.24, 0.13, 0],
      [ball, '#fff', 0.2, 0.155, 0.045, 0.026, 0.026, 0.02],
      [ball, '#fff', 0.2, 0.155, -0.045, 0.026, 0.026, 0.02],
      [ball, '#111', 0.222, 0.155, 0.05, 0.011, 0.011, 0.01],
      [ball, '#111', 0.222, 0.155, -0.05, 0.011, 0.011, 0.01],
      [ball, '#e4ddcd', -0.17, 0.1, 0, 0.08, 0.12, 0.05],
    ]);
  }
  const fishG = () =>
    fuse([
      [ball, '#8fb0c0', 0, 0, 0, 0.34, 0.13, 0.075],
      [ball, '#dfe9ec', 0.02, -0.04, 0, 0.3, 0.09, 0.07],
      [new T.ConeGeometry(0.13, 0.2, 4).rotateZ(-Math.PI / 2), '#6f93a6', -0.38, 0, 0, 1, 1, 0.3],
      [ball, '#fff', 0.24, 0.04, 0.055, 0.032, 0.032, 0.02],
      [ball, '#fff', 0.24, 0.04, -0.055, 0.032, 0.032, 0.02],
      [ball, '#111', 0.252, 0.04, 0.07, 0.014, 0.014, 0.01],
      [ball, '#111', 0.252, 0.04, -0.07, 0.014, 0.014, 0.01],
    ]);
  const fridgeG = () =>
    fuse([
      [box, '#eef1f1', 0, 0, 0, 0.62, 1.15, 0.6],
      [box, '#d3dada', 0.315, 0.2, 0, 0.02, 0.68, 0.57],
      [box, '#d3dada', 0.315, -0.36, 0, 0.02, 0.36, 0.57],
      [box, '#8c979a', 0.345, 0.2, 0.22, 0.03, 0.3, 0.035],
      [box, '#8c979a', 0.345, -0.34, 0.22, 0.03, 0.16, 0.035],
      [box, '#e0453a', 0.33, 0.36, -0.08, 0.012, 0.1, 0.1],
      [box, '#f3c23c', 0.33, 0.12, -0.16, 0.012, 0.08, 0.12],
    ]);
  function rigGeo(n) {
    let g = rigG.get(n);
    if (g) return g;
    const F = FOLK[n],
      B = [],
      H = [],
      sk = F.sk,
      sh = F.sh;
    B.push(
      [ball, F.tr, 0, 0.02, 0, 0.175, 0.14, 0.205],
      [cyl(0.19, 0.165, 0.44, 14), sh, 0, 0.27, 0, 0.86, 1, 1.1],
      [ball, sh, 0, 0.47, 0, 0.165, 0.09, 0.215],
      [cyl(0.055, 0.062, 0.1, 10), sk, 0.01, 0.55, 0],
    );
    if (F.skirt) B.push([cyl(0.205, 0.225, 0.34, 14), sh, 0, 0.02, 0, 0.9, 1, 1.1]);
    if (F.tie) B.push([box, F.tie, 0.172, 0.3, 0, 0.012, 0.3, 0.05]);
    if (F.badge) B.push([box, '#e4c24a', 0.172, 0.38, 0.09, 0.012, 0.05, 0.05], [box, '#0f1c33', 0, 0.09, 0, 0.33, 0.05, 0.4]);
    if (F.floral)
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4;
        B.push([ball, i % 2 ? '#fff3d0' : '#e0457a', Math.cos(a) * 0.16, 0.14 + (i % 5) * 0.07, Math.sin(a) * 0.2, 0.03, 0.03, 0.03]);
      }
    if (F.batik)
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4;
        B.push([ball, ['#f3d9a4', '#2f6f7a', '#f3d9a4'][i % 3], Math.cos(a) * 0.157, 0.1 + (i % 6) * 0.065, Math.sin(a) * 0.196, 0.026, 0.026, 0.026]);
      }
    if (F.sampin) {
      // a short woven skirt over the trousers, with gold thread
      B.push([cyl(0.186, 0.222, 0.4, 16), F.sampin, 0, -0.1, 0, 0.9, 1, 1.12]);
      for (const y of [-0.28, -0.1, 0.06]) B.push([cyl(0.2 - y * 0.08, 0.202 - y * 0.08, 0.018, 16), '#e0a92e', 0, y, 0, 0.92, 1, 1.13]);
    }
    if (n == 'tourist')
      B.push([box, '#22262a', 0.2, 0.2, 0, 0.07, 0.1, 0.15], [cyl(0.035, 0.035, 0.05, 10).rotateZ(Math.PI / 2), '#11161a', 0.25, 0.2, 0]);
    if (n == 'student') B.push([box, '#d9a531', -0.2, 0.28, 0, 0.16, 0.38, 0.3], [box, '#b98a22', -0.285, 0.22, 0, 0.03, 0.2, 0.22]);
    // a big head, round white eyes
    H.push([ball, sk, 0.01, 0.2, 0, 0.15, 0.175, 0.148], [ball, sk, 0.158, 0.185, 0, 0.03, 0.032, 0.03]);
    for (const s of [1, -1])
      H.push(
        [ball, sk, 0, 0.19, s * 0.146, 0.03, 0.045, 0.02],
        [ball, '#fff', 0.118, 0.235, s * 0.058, 0.045, 0.05, 0.042],
        [ball, '#16110f', 0.156, 0.235, s * 0.06, 0.018, 0.021, 0.018],
        [box, '#2a1d16', 0.135, 0.305, s * 0.062, 0.02, 0.014, 0.07, s * 0.12],
      );
    if (F.stache)
      H.push(
        [box, '#1d1512', 0.15, 0.145, 0.035, 0.025, 0.022, 0.075, -0.3],
        [box, '#1d1512', 0.15, 0.145, -0.035, 0.025, 0.022, 0.075, 0.3],
      );
    if (F.shades) {
      H.push(
        [box, '#0d0f12', 0.168, 0.238, 0, 0.03, 0.074, 0.25],
        [box, '#0d0f12', 0.05, 0.25, 0.15, 0.2, 0.018, 0.012],
        [box, '#0d0f12', 0.05, 0.25, -0.15, 0.2, 0.018, 0.012],
        [box, '#14161a', 0.2, 0.292, 0, 0.12, 0.016, 0.2, 0, 0, -0.1],
        [ball, '#ffd23f', 0.165, 0.335, 0, 0.02, 0.035, 0.035],
      );
      for (const s of [1, -1])
        H.push(
          [box, '#7fb4e8', 0.185, 0.255, s * 0.075, 0.004, 0.02, 0.05],
          [box, '#1d1512', 0.165, 0.135, s * 0.05, 0.03, 0.04, 0.1, s * -0.25],
          [ball, '#1d1512', 0.15, 0.155, s * 0.105, 0.022, 0.03, 0.022],
        );
      for (let i = 0; i < 9; i++) {
        const a = (i / 8) * Math.PI - Math.PI / 2;
        B.push([ball, '#ffd23f', 0.1 + Math.cos(a) * 0.09, 0.46 - Math.cos(a) * 0.12, Math.sin(a) * 0.11, 0.018, 0.018, 0.018]);
      }
    }
    if (F.specs)
      for (const s of [1, -1]) H.push([new T.TorusGeometry(0.056, 0.008, 6, 16).rotateY(Math.PI / 2), '#20242a', 0.166, 0.235, s * 0.06]);
    if (F.scarf)
      H.push(
        [ball, F.scarf, -0.03, 0.235, 0, 0.163, 0.172, 0.166],
        [ball, F.scarf, -0.02, 0.04, 0, 0.17, 0.12, 0.19],
        [ball, F.scarf, 0.075, 0.03, 0, 0.085, 0.06, 0.12],
      );
    else if (F.songkok)
      H.push([ball, '#1a1412', -0.03, 0.235, 0, 0.152, 0.15, 0.154], [cyl(0.148, 0.156, 0.13, 20), '#17151a', -0.012, 0.35, 0, 1.06, 1, 0.98]);
    else if (F.hat)
      H.push(
        [ball, '#2a1d16', -0.03, 0.24, 0, 0.15, 0.15, 0.15],
        [cyl(0.27, 0.29, 0.022, 22), F.hat, 0, 0.32, 0],
        [n == 'nelayan' || F.cone ? new T.ConeGeometry(0.25, 0.17, 22) : cyl(0.12, 0.15, 0.13, 16), F.hat, 0, 0.39, 0],
      );
    else if (F.cap)
      H.push(
        [ball, '#1a1412', -0.03, 0.23, 0, 0.15, 0.15, 0.152],
        [ball, F.cap, -0.005, 0.29, 0, 0.158, 0.105, 0.156],
        [box, F.cap, 0.17, 0.3, 0, 0.14, 0.018, 0.2, 0, 0, -0.1],
      );
    else H.push([ball, F.hair, -0.03, 0.255, 0, 0.158, 0.15, 0.158], [ball, F.hair, 0.05, 0.35, 0.03, 0.1, 0.04, 0.1]);
    if (F.phones)
      H.push(
        [new T.TorusGeometry(0.17, 0.014, 6, 20, Math.PI), '#e0453a', -0.01, 0.21, 0, 1, 1, 1, 0, Math.PI / 2, 0],
        [cyl(0.05, 0.05, 0.04, 12).rotateX(Math.PI / 2), '#e0453a', -0.01, 0.2, 0.17],
        [cyl(0.05, 0.05, 0.04, 12).rotateX(Math.PI / 2), '#e0453a', -0.01, 0.2, -0.17],
      );
    const A = [
        [pill(0.055, 0.2), sh, 0, -0.13, 0],
        [pill(0.045, 0.2), F.tie || F.skirt || F.badge || F.long ? sh : sk, 0, -0.35, 0],
        [ball, sk, 0, -0.5, 0, 0.058, 0.066, 0.05],
      ],
      LT = [[pill(F.skirt ? 0.115 : 0.08, 0.28), F.tr, 0, -0.2, 0]],
      LS = [
        [pill(F.skirt ? 0.1 : 0.06, 0.28), F.tr, 0, -0.2, 0],
        [ball, n == 'polis' ? '#14161a' : '#4a3426', 0.055, -0.425, 0, 0.135, 0.052, 0.065],
      ];
    g = { B: fuse(B), H: fuse(H), A: fuse(A), LT: fuse(LT), LS: fuse(LS) };
    if (F.skirt) g.S = fuse([[cyl(0.215, 0.285, 0.8, 16, 1), F.tr, 0, -0.42, 0, 0.92, 1, 1]]);
    if (n == 'nini')
      g.P = [
        fuse([
          [cyl(0.17, 0.12, 0.2, 14), '#b98a4e', 0, -0.66, 0],
          [new T.TorusGeometry(0.13, 0.014, 6, 16), '#8f6632', 0, -0.56, 0],
          [ball, '#4f8a3c', 0.05, -0.54, 0.04, 0.09, 0.08, 0.08],
          [ball, '#d8453a', -0.06, -0.54, -0.03, 0.06, 0.06, 0.06],
          [ball, '#e8d9b8', 0, -0.53, 0.09, 0.05, 0.06, 0.05],
        ]),
        'arm',
      ];
    if (n == 'cikgu')
      g.P = [
        fuse([
          [box, '#7a3b2e', 0, -0.68, 0, 0.3, 0.2, 0.1],
          [new T.TorusGeometry(0.09, 0.012, 6, 14), '#5d2a20', 0, -0.57, 0],
        ]),
        'arm',
      ];
    if (n == 'office')
      g.P = [
        fuse([
          [box, '#14181c', 0.05, -0.54, 0, 0.02, 0.14, 0.075],
          [box, '#7fd0f0', 0.062, -0.54, 0, 0.006, 0.12, 0.062],
        ]),
        'arm',
      ];
    if (n == 'nelayan') g.P = [fishG(), 'front'];
    if (n == 'ayam') g.P = [chicken(), 'front'];
    if (n == 'fridge') g.P = [fridgeG(), 'top'];
    rigG.set(n, g);
    return g;
  }
  let vestG, mouthG, mouthM, skM;
  function mkP(n) {
    rigM ??= painted({ roughness: 0.72 });
    vestG ??= vestGeo();
    mouthG ??= new T.SphereGeometry(1, 10, 8);
    mouthM ??= mat(0x6a1717, { roughness: 0.6 });
    const g = rigGeo(n),
      p = { n, F: FOLK[n], root: new T.Group(), arm: [], leg: [], shin: [], st: 'wait', t: 0, sd: Math.random() * 9, q: {} },
      M = (G, par, x = 0, y = 0, z = 0, cast = 0) => {
        const m = new T.Mesh(G, rigM);
        m.position.set(x, y, z);
        m.castShadow = !!cast;
        m.receiveShadow = true;
        par.add(m);
        return m;
      };
    p.root.rotation.order = 'YXZ';
    p.hip = new T.Group();
    p.root.add(p.hip);
    p.body = M(g.B, p.hip, 0, 0, 0, 1);
    p.head = new T.Group();
    p.head.position.set(0, 0.53, 0);
    p.hip.add(p.head);
    M(g.H, p.head, 0, 0, 0, 1);
    p.mouth = new T.Mesh(mouthG, mouthM);
    p.mouth.position.set(0.142, 0.105, 0);
    p.mouth.scale.set(0.02, 0.012, 0.05);
    p.head.add(p.mouth);
    for (const s of [1, -1]) {
      const a = new T.Group();
      a.position.set(0, 0.46, s * 0.225);
      p.hip.add(a);
      M(g.A, a, 0, 0, 0, 1);
      p.arm.push(a);
      const l = new T.Group();
      l.position.set(0, -0.02, s * 0.1);
      p.hip.add(l);
      M(g.LT, l);
      p.leg.push(l);
      const k = new T.Group();
      k.position.set(0, -0.42, 0);
      l.add(k);
      M(g.LS, k, 0, 0, 0, 1);
      p.shin.push(k);
    }
    if (g.S) {
      p.skirt = M(g.S, p.hip, 0, 0, 0, 1);
      p.skirt.material = skM ??= painted({ roughness: 0.8, side: T.DoubleSide });
    }
    p.vest = M(vestG, p.hip);
    p.vest.visible = false;
    if (g.P) {
      const [G, w] = g.P;
      p.prop = M(G, w == 'arm' ? p.arm[0] : p.hip, w == 'front' ? 0.32 : 0, w == 'front' ? 0.18 : w == 'top' ? 1.45 : 0, 0, 1);
    }
    return p;
  }
  // pose: hip height is set by the caller; angles in radians, forward is positive. k: how quickly to get there
  const P0 = { ln: 0, sd: 0, l0: 0, l1: 0, s0: 0, s1: 0, a0: 0.05, a1: 0.05, o0: 0.08, o1: 0.08, hd: 0, ht: 0, m: 0.012 };
  function pose(p, o, k) {
    const q = p.q;
    if (p.skirt) {
      const s = (p.skirt.visible = p.st == 'wait' || p.st == 'queue' || p.st == 'walk' || p.st == 'deck' || p.st == 'bye');
      if (s && o.l0) o = { ...o, l0: o.l0 * 0.45, l1: o.l1 * 0.45, s0: 0, s1: 0 };
      p.skirt.rotation.z = s ? Math.abs(q.l0 || 0) * 0.12 : 0;
    }
    for (const n in P0) {
      const v = o[n] ?? P0[n];
      q[n] = q[n] == null ? v : q[n] + (v - q[n]) * k;
    }
    p.hip.rotation.set(q.sd, 0, q.ln);
    p.head.rotation.set(0, q.ht, q.hd);
    p.mouth.scale.y = q.m;
    for (let i = 0; i < 2; i++) {
      p.leg[i].rotation.z = q['l' + i];
      p.shin[i].rotation.z = q['s' + i];
      p.arm[i].rotation.set((i ? 1 : -1) * q['o' + i], 0, q['a' + i]);
    }
  }
  // change the page only when the value is new
  // where to go, and how far in its own colour
  const goalPut = (v) => {
    if (seenTxt.goal === v) return;
    seenTxt.goal = v;
    const [a, ...b] = v.split(' · ');
    $('goal').replaceChildren(a, ...(b.length ? [EL('i', '', b.join(', '))] : []));
  };
  const seenTxt = {},
    txt = (i, v) => {
      v = String(v);
      if (seenTxt[i] !== v) {
        seenTxt[i] = v;
        $(i).textContent = v;
      }
    },
    cls = (i, c, v) => {
      const k = i + '.' + c;
      v = !!v;
      if (seenTxt[k] !== v) {
        seenTxt[k] = v;
        $(i).classList.toggle(c, v);
      }
    };
  const G = {
    on: false,
    paused: false,
    look: 0,
    keys: {},
    view: 0,
    init() {
      // landing stages, passengers, markers
      const set = (G.set = new T.Group());
      set.visible = false;
      sc.add(set);
      const shore = (x, z) => {
        let b = [0, 0],
          m = 24;
        for (const p of MAP.paths)
          for (let i = 1; i < p.length; i++) {
            const ax = X(p[i - 1][0]),
              az = Z(p[i - 1][1]),
              dx = X(p[i][0]) - ax,
              dz = Z(p[i][1]) - az,
              L = dx * dx + dz * dz || 1,
              k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)),
              d = Math.hypot(ax + dx * k - x, az + dz * k - z);
            if (d < m) {
              m = d;
              b = [ax + dx * k, az + dz * k];
            }
          }
        return m < 24 ? b : null;
      };
      G.stops = STOPS.map(([n, px, py, fact, only, inner], i) => {
        let x = X(px),
          z = Z(py);
        if (inner && !STOPS[i].land) [x, z] = dock(x, z);
        const g = new T.Group();
        g.position.set(x, 0, z);
        set.add(g);
        const R = inner ? 11 : 20,
          J = STOPS[i].land,
          land = J || (inner && shore(x, z));
        if (!land) {
          const pg = only ? g : new T.Group();
          if (!only) {
            pg.position.set(x, 0, z);
            sc.add(pg);
          }
          const k = kit(pg);
          raft(k, 0, 0, 5, 4);
          // a small roof to wait under
          if (!only) {
            for (const u of [-1.9, 1.9]) for (const v of [-1.45, 1.45]) k.b(dull, '#e9e4d6', u, 0.62, v, 0.12, 2.5, 0.12);
            for (const v of [1, -1]) {
              k.a(dull, box, '#2f6fb0', 0, 3.42, v * 0.92, 4.9, 0.07, 2.05, v * 0.36, 0, 0);
              k.a(dull, box, '#e9e4d6', 0, 3.06, v * 1.86, 5, 0.16, 0.06);
            }
            k.b(dull, '#245a92', 0, 3.72, 0, 4.9, 0.1, 0.16);
          }
          k.end();
          if (inner) blockAt(x, z, 2.8 / M, 2.6 / M);
        }
        const beam = new T.Mesh(
          new T.CylinderGeometry(R * 0.26, R * 0.26, 70, 28, 1, true),
          new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false, fog: false }),
        );
        beam.position.y = 35;
        g.add(beam);
        hideInMirror.push(beam);
        const ring = new T.Mesh(
          new T.RingGeometry(R * 0.8, R * 0.89, 48).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.8, depthWrite: false }),
        );
        ring.position.y = 0.3;
        g.add(ring);
        const man = new T.Group();
        man.arm = new T.Group();
        if (land) man.position.set(land[0] - x, J ? STOPS[i].y : DECK + 0.16 + lift0(...land), land[1] - z);
        else man.position.set(0, 0.6, 0);
        g.add(man);
        return {
          n,
          x,
          z,
          R,
          fact,
          only,
          inner,
          g,
          beam,
          ring,
          man,
          e: J ? STOPS[i].e : null,
          q: STOPS[i].q,
          ld: !J && land ? [land[0], DECK + 0.17 + lift0(...land), land[1]] : null,
        };
      });
      const ar = (G.arrow = new T.Group()),
        am = new T.MeshBasicMaterial({ color: 0xffd34d, fog: false });
      const as = new T.Shape();
      [
        [3, 0],
        [0.4, 2.3],
        [0.4, 0.95],
        [-2.6, 0.95],
        [-2.6, -0.95],
        [0.4, -0.95],
        [0.4, -2.3],
      ].forEach((p, i) => as[i ? 'lineTo' : 'moveTo'](...p));
      ar.add(new T.Mesh(new T.ExtrudeGeometry(as, { depth: 0.5, bevelEnabled: false }).rotateX(-Math.PI / 2), am));
      ar.scale.setScalar(0.5);
      set.add(ar);
      hideInMirror.push(ar);
      // a dotted line on the water shows the way round the houses
      G.dots = new T.InstancedMesh(
        new T.CircleGeometry(0.62, 14).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85, depthWrite: false }),
        26,
      );
      G.dots.frustumCulled = false;
      set.add(G.dots);
      hideInMirror.push(G.dots);
      // floating rubbish: half of it drifts in the channels between houses
      G.open = [[], []];
      for (let k = 0; k < NV.v.length; k++) {
        const y = ((k / NV.cw) | 0) * 4;
        if (y > 760 && y < 2300 && NV.v[k] > 9 && NV.d) G.open[NV.v[k] < 40 ? 0 : 1].push(k);
      }
      const bottle = new T.CylinderGeometry(0.3, 0.3, 1.05, 8).rotateZ(Math.PI / 2);
      const jm = [mat(0x7fd0e6, { roughness: 0.25 }), mat(0xf4f4f0, { roughness: 0.25 }), mat(0xe8e2d0)];
      G.junk = Array.from({ length: 90 }, (_, i) => {
        const m = new T.Mesh(i % 3 == 2 ? box : bottle, jm[i % 3]);
        if (i % 3 == 2) m.scale.set(0.9, 0.5, 0.7);
        m.half = i % 2;
        set.add(m);
        return m;
      });
      // spray
      const n = small ? 320 : 560,
        soft = tex(32, 32, (c) => {
          const q = c.createRadialGradient(16, 16, 1, 16, 16, 16);
          q.addColorStop(0, '#fff');
          q.addColorStop(1, '#fff0');
          c.fillStyle = q;
          c.fillRect(0, 0, 32, 32);
        });
      G.sp = { n, p: new Float32Array(n * 3).fill(-99), a: new Float32Array(n * 2), v: Array.from({ length: n }, () => [0, 0, 0]), i: 0 };
      const sg = new flat();
      sg.setAttribute('position', new T.BufferAttribute(G.sp.p, 3));
      sg.setAttribute('a', new T.BufferAttribute(G.sp.a, 2));
      G.sp.g = sg;
      G.sp.m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { map: { value: soft }, nz: nzU, ph: { value: 400 }, c: { value: new T.Color(1, 1, 1) }, sd: sky.material.uniforms.sd },
        vertexShader: `attribute vec2 a;uniform float ph;uniform vec3 sd;varying float o,z,g,dr;void main(){vec4 v=viewMatrix*vec4(position,1.);float y=a.x;dr=step(.62,a.y);o=mix(.34*exp(-y*2.3),.85*exp(-y*1.3),dr)*smoothstep(-.12,.1,position.y);z=a.y*6.283+y;g=1.+1.6*pow(max(dot(normalize(position-cameraPosition),sd),0.),5.);gl_Position=projectionMatrix*v;gl_PointSize=min(240.,mix(.2+a.y*.4+y*(.9+a.y*1.3),.05+(a.y-.62)*.16,dr)*ph*projectionMatrix[1][1]/-v.z);if(position.y<-.3||y>3.)gl_Position=vec4(2.,2.,2.,1.);}`,
        fragmentShader: `uniform sampler2D nz;uniform vec3 c;varying float o,z,g,dr;void main(){vec2 q=gl_PointCoord-.5;float d=max(0.,1.-dot(q,q)*4.);float n=texture2D(nz,q*.5+vec2(sin(z),cos(z*1.7))).g;d=mix(d*smoothstep(.3,.85,n+d*.4),smoothstep(0.,.5,d),dr);gl_FragColor=vec4(c*g,o*d);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
      });
      const sm = new T.Points(sg, G.sp.m);
      sm.frustumCulled = false;
      set.add(sm);
      // foam that stays on the water where the boat has been
      const fn = (G.fn = 70);
      G.foam = [];
      const fg = (G.fg = new flat());
      fg.setAttribute('position', new T.BufferAttribute(new Float32Array(fn * 12), 3));
      fg.setAttribute('color', new T.BufferAttribute(new Float32Array(fn * 16), 4));
      fg.setAttribute('uv', new T.BufferAttribute(new Float32Array(fn * 8), 2));
      const ix = [];
      for (let i = 0; i < fn - 1; i++)
        for (let k = 0; k < 3; k++) {
          const q = i * 4 + k;
          ix.push(q, q + 4, q + 1, q + 1, q + 4, q + 5);
        }
      fg.setIndex(ix);
      G.fm = new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        map: tex(128, 128, (c, w, h) => {
          c.fillStyle = '#ffffff30';
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 520; i++) {
            c.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.6})`;
            c.beginPath();
            c.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 3.4, 0, 7);
            c.fill();
          }
        }),
      });
      const fm = new T.Mesh(fg, G.fm);
      fm.frustumCulled = false;
      fm.renderOrder = 1;
      set.add(fm);
      hideInMirror.push(fm);
      G.rider = new T.Group();
      add(
        sitter({ vest: 1, hat: 'sun', shirt: '#3d6fa8', skin: '#c08d6a', trousers: '#b7a98c' }),
        painted({ roughness: 0.8 }),
        0,
        0,
        0,
        G.rider,
      );
      G.rider.position.set(2.24, 0.7, -0.42);
      G.rider.visible = false;
      boats[19].g.add(G.rider);
      // small map
      const m = (G.mini = document.createElement('canvas'));
      m.width = (MAP.W / 3) | 0;
      m.height = (MAP.H / 3) | 0;
      const q = m.getContext('2d');
      {
        const w = (m.width + 1) >> 1,
          h = (m.height + 1) >> 1,
          c = document.createElement('canvas'),
          g = c.getContext('2d');
        c.width = w;
        c.height = h;
        const d = g.createImageData(w, h),
          v = new Uint32Array(d.data.buffer);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v[y * w + x] = hAt(x * 6 + 3, y * 6 + 3) > 0 ? 0xff588f6d : 0xffb8b48f;
        g.putImageData(d, 0, 0);
        q.imageSmoothingEnabled = false;
        q.drawImage(c, 0, 0, w * 2, h * 2);
        q.imageSmoothingEnabled = true;
      }
      q.strokeStyle = '#f0e4c8';
      q.lineWidth = 1.2;
      MAP.paths.forEach((p) => {
        q.beginPath();
        p.forEach((k, i) => q[i ? 'lineTo' : 'moveTo'](k[0] / 3, k[1] / 3));
        q.stroke();
      });
      for (const k of houseAt) {
        q.save();
        q.translate(k[0] / 3, k[1] / 3);
        q.rotate((k[4] * Math.PI) / 180);
        q.fillStyle = '#8a3f3b';
        q.fillRect(-k[2] / 6, -k[3] / 6, k[2] / 3, k[3] / 3);
        q.restore();
      }
      LIFE.house.map(q);
      q.strokeStyle = '#4a4d4d';
      q.lineWidth = 6;
      q.beginPath();
      q.moveTo(1520 / 3, 1756 / 3);
      q.lineTo(2085 / 3, 1822 / 3);
      q.stroke();
      G.view = (+stored('ka-view') || 0) % 3;
      // three neighbours potter about the inner channels
      for (const [p, e, v] of [
        [11, 14, 4.2],
        [12, 5, 4.6],
        [18, 2, 4.4],
      ]) {
        const A = G.stops[p],
          E = G.stops[e];
        flood([[E.x, E.z]]);
        let k = cell(A.x, A.z);
        const L = [cellXY(k)];
        for (let i = 0; i < 900 && NV.d[k] > 0; i++) {
          let b = k;
          for (const o of NV.nb) if (NV.v[k + o] && NV.d[k + o] < NV.d[b]) b = k + o;
          if (b == k) break;
          k = b;
          if (i % 3 == 2) L.push(cellXY(k));
        }
        if (L.length < 6) continue;
        const c = new T.CatmullRomCurve3(L.map((p) => new T.Vector3(p[0], 0, p[1])));
        makeBoat(p % 5, 1, { c, d: c.getLength(), inner: 1, lane: 0 }, rnd() * 400, v);
      }
    },
    stuck(x, z, a) {
      const c = Math.cos(a),
        s = -Math.sin(a);
      for (const [u, v] of HULL) if (room(x + c * u - s * v, z + s * u + c * v) <= 0) return true;
      return false;
    },
    // clear water ahead along a heading, in metres
    ahead(x, z, a) {
      const c = Math.cos(a),
        e = -Math.sin(a);
      let s = 4;
      for (let i = 0; i < 60 && s < 150; i++) {
        const q = room(x + c * s, z + e * s);
        if (q < 1.35) return s;
        s += Math.max(1, q * 0.9);
      }
      return 150;
    },
    way() {
      const wt = G.wet()[0];
      if (wt) {
        G.route = [];
        const a = wt.root.position.x - G.x,
          b = wt.root.position.z - G.z;
        return [a, b, Math.hypot(a, b)];
      }
      if (G.race) return G.raceWay();
      const k0 = cell(G.x, G.z),
        t = G.aim();
      G.route = [];
      if (k0 < 0 || NV.d[k0] >= 1e9) return [t.x - G.x, t.z - G.z, 0];
      let k = k0;
      const R = G.route;
      for (let s = 0; s < 60 && NV.d[k] > 0; s++) {
        let b = k;
        for (const o of NV.nb) if (NV.v[k + o] && NV.d[k + o] < NV.d[b]) b = k + o;
        if (b == k) break;
        k = b;
        R.push(cellXY(k));
      }
      const direct = Math.hypot(t.x - G.x, t.z - G.z),
        far = Math.max(NV.len[k0], direct);
      if ((direct < 34 && seen(G.x, G.z, t.x, t.z)) || !R.length) return [t.x - G.x, t.z - G.z, far];
      let aim = R[0];
      const n = Math.min(R.length, (4 + Math.abs(G.sp1) * 0.5) | 0);
      for (let i = 1; i < n; i++) {
        if (!seen(G.x, G.z, ...R[i])) break;
        aim = R[i];
      }
      return [aim[0] - G.x, aim[1] - G.z, far];
    },
    // how far from a stop: from its ring, or from the edge of its jetty when that is further in
    gap(s) {
      const q = Math.hypot(s.x - G.x, s.z - G.z);
      if (q < s.R || q > 40) return q;
      const e = (s.ex ??= ((k) => (k.u ? k.pts[k.pts.length - 1] : [s.x, 0, s.z]))(G.quay(s)));
      return Math.min(q, Math.hypot(e[0] - G.x, e[2] - G.z) + 3);
    },
    near() {
      let b = null,
        m = 1e9;
      for (const s of G.goal) {
        const q = Math.hypot(s.x - G.x, s.z - G.z);
        if (q < m) {
          m = q;
          b = s;
        }
      }
      return b;
    },
    toggle(v) {
      for (const i of ['dock', 'zoom']) $(i).hidden = v;
      document.querySelector('header').hidden = v;
      $('hud').hidden = !v;
      document.body.classList.toggle('play', v);
    },
    tourMenu() {
      G.card(
        'Guided tour',
        'Seven stops and about six minutes on the river, with a short story and a Malay phrase at each one.',
        [
          ['I’ll drive', () => G.startTour(false)],
          ['Drive for me', () => G.startTour(true)],
          ['Back', () => (TT.on ? TT.go('explore') : closeMenu())],
        ],
        '',
        { back: () => (TT.on ? TT.go('explore') : closeMenu()) },
      );
    },
    startTour(self) {
      G.start(false, { i: 0 });
      G.step(0.001, 0);
      G.auto = self;
      G.arrive();
    },
    // at a stop: the camera circles the sight while the story shows
    arrive() {
      const T = TOUR[G.tour.i],
        l = G.tour.i == TOUR.length - 1;
      G.paused = true;
      G.keys = {};
      G.sp1 = G.vx = G.vz = 0;
      G.hush();
      G.ding([620, 780, 1040]);
      $('msg').hidden = true;
      G.cine = {
        x: T.boat ? G.x : X(T.cam[0]),
        z: T.boat ? G.z : Z(T.cam[1]),
        r: T.cam[2],
        h: T.cam[3],
        y: T.cam[4],
        a: T.cam[5],
        b: T.boat,
      };
      document.body.classList.add('cine');
      G.set.visible = false;
      $('tn').textContent = `Stop ${G.tour.i + 1} of ${TOUR.length}`;
      $('tt').textContent = T.t;
      $('tp').textContent = T.p;
      $('tw').textContent = T.w[0];
      $('tm').textContent = T.w[1];
      $('tnext').textContent = l ? 'Finish the tour' : `Go to ${TOUR[G.tour.i + 1].n}`;
      $('tour').hidden = false;
      $('tnext').focus({ preventScroll: true });
      dirty = 1;
    },
    next() {
      $('tour').hidden = true;
      document.body.classList.remove('cine');
      G.cine = null;
      G.set.visible = true;
      dirty = 1;
      if (++G.tour.i >= TOUR.length) {
        G.paused = true;
        G.card('You’ve toured Kampong Ayer', 'Terima kasih for coming along. Ready to see it for real?', [
          [
            'Plan your visit',
            () => {
              G.quit();
              visit(true);
            },
          ],
          [
            'Make a postcard',
            () => {
              G.quit();
              photo(true, true);
            },
          ],
          [
            'Drive on your own',
            () => {
              G.tour = null;
              G.start(false);
            },
          ],
          ['Main menu', () => G.menu()],
        ]);
        return;
      }
      const s = G.stops[TOUR[G.tour.i].at];
      G.goal = [s];
      G.mark();
      flood([[s.x, s.z]]);
      G.paused = false;
      cv.focus();
      G.say(G.auto ? `Next: ${s.n}` : `Follow the arrow to ${s.n}`, 4);
    },
    quit() {
      stopRide();
      clamp();
      V.d = 420;
      clamp();
      dirty = 1;
    },
    pilot() {
      if (G.race) {
        const K = G.keys,
          d = angD(G.a, G.wa),
          P = G.race.K.P,
          n = P.length - 1,
          i = G.race.i,
          w = Math.min(P[Math.min(n, i + 2)].v, P[Math.min(n, i + 4 + Math.round(G.sp1 * 0.12))].v + 4) * (Math.abs(d) > 0.6 ? 0.45 : 0.95);
        K.up = G.sp1 < w;
        K.down = G.sp1 > w + 4;
        K.left = d > 0.06;
        K.right = d < -0.06;
        K.full = true;
        return;
      }
      const K = G.keys,
        d = Math.atan2(Math.sin(G.wa - G.a), Math.cos(G.wa - G.a)) || 0,
        s = G.aim(),
        q = Math.hypot(s.x - G.x, s.z - G.z),
        e = Math.abs(d);
      G.pt = (G.pt || 0) + G.dt;
      if (G.pt > 2.2) {
        G.pt = 0;
        if (Math.hypot(G.x - (G.px || 0), G.z - (G.pz || 0)) < 3 && q > s.R) G.back = Math.min(3.4, (G.bk = (G.bk || 0.7) + 0.5));
        else if (Math.hypot(G.x - G.px, G.z - G.pz) > 14) G.bk = 0.7;
        G.px = G.x;
        G.pz = G.z;
      }
      G.back = Math.max(0, (G.back || 0) - G.dt);
      const b = G.back > 0,
        want = Math.min(
          G.tour ? TOP : 99,
          G.far < 140 ? 2.5 + Math.max(0, q - s.R * 0.6) * 0.5 : 99,
          e > 1.3 ? 3 : e > 0.7 ? 6 : e > 0.3 ? 10 : 99,
        );
      K.up = !b && G.sp1 < want - 0.4;
      K.down = b || G.sp1 > want + 3;
      K.left = b ? d < 0 : d > 0.05;
      K.right = b ? d > 0 : d < -0.05;
    },
    start(timed, tour = null) {
      FS.in();
      TT.leave();
      if (G.race) G.offRace();
      fly = null;
      photo(false);
      show(null);
      G.co = null;
      const b = boats[19],
        s = G.stops[0];
      b.player = true;
      ride = 19;
      G.b = b;
      b.g.wake.visible = false;
      G.setMute(stored('ka-mute') == '1');
      Object.assign(G, {
        on: true,
        paused: false,
        tour,
        auto: false,
        cine: null,
        wa: 0,
        timed,
        x: s.x + 26,
        z: s.z + 14,
        a: -1.2,
        sp1: 0,
        vx: 0,
        vz: 0,
        ca: -1.2,
        look: 0,
        time: 80,
        score: 0,
        fareT: 0,
        done: 0,
        trash: 0,
        pass: null,
        shake: 0,
        keys: {},
        msgT: 0,
        clock: 0,
        rpm: 1000,
        pit: 0,
        far: 0,
        dt: 0.016,
        route: [],
        camD: 14,
        mz: 0.19,
        warn: 0,
      });
      if (TT.at) Object.assign(G, { x: TT.bx, z: TT.bz, a: TT.ba, ca: TT.ba });
      for (let k = 0; k < 400 && G.stuck(G.x, G.z, G.a); k++) {
        G.x = s.x + (rnd() - 0.5) * 90;
        G.z = s.z + rnd() * 70;
      }
      G.ux = G.x;
      G.uz = G.z;
      G.ut = 0;
      G.tr = 0;
      G.ch2 = 5.4;
      G.foam.length = 0;
      G.reset();
      G.push = 0;
      G.off0 = null;
      G.mo = null;
      setTimeout(PH.load, window.HOLD ? 0 : 1200);
      G.set.visible = true;
      G.rider.visible = false;
      G.junk.forEach((m) => G.drop(m));
      if (!tour) {
        G.lastTo = null;
        G.showScars();
        G.offer();
      } else {
        G.goal = [s];
        G.mark();
        flood([[s.x, s.z]]);
      }
      G.toggle(true);
      document.body.classList.toggle('touring', !!tour);
      G.pickSide();
      G.sound();
      size();
      cv.focus();
      G.slack();
      if (!tour && (SV.met || timed))
        G.say(
          matchMedia('(pointer:coarse)').matches
            ? G.ctl == 'rud'
              ? 'Hold the lever up, slide the rudder to steer'
              : 'Hold Go and follow the dots'
            : 'Hold the up arrow and follow the dots',
          5,
        );
    },
    drop(m) {
      const l = G.open[m.half],
        o = cellXY(l[(rnd() * l.length) | 0]);
      m.position.set(o[0], 0.1, o[1]);
      m.rotation.y = rnd() * 6;
      m.visible = true;
    },
    say(t, s = 3) {
      G.msgR = null;
      $('msg').textContent = t;
      $('msg').hidden = false;
      G.msgT = s;
    },
    horn() {
      if (!G.on || G.paused) return;
      if (G.wk) return G.tap();
      G.toot(SV.ex.ayam);
      if (!G.tour && !G.race) TX.horn();
      for (const p of walkers) {
        const [x, z] = at(p.q, p.s);
        if (Math.hypot(x - G.x, z - G.z) < 60) p.j = 1.4;
      }
    },
    // right trigger or A: go. Left trigger or B: back. X: horn. Y: life jackets or flip. RB: full power. Start: pause
    gamepad() {
      if (G.noPad) return null;
      let p;
      try {
        p = [...navigator.getGamepads()].find((p) => p?.connected);
      } catch (e) {
        G.noPad = 1;
      }
      if (!p) {
        G.padUp = false;
        return null;
      }
      G.padT = p.buttons.some((q) => q.pressed) || p.axes.some((v) => Math.abs(v) > 0.4) ? performance.now() : G.padT || -1e9;
      if (LIFE.knack.pad(p) || LIFE.ui.pad(p)) return null; // the phone is open
      const b = (i) => p.buttons[i]?.value > 0.3,
        x = p.axes[0] || 0,
        was = (G.pb ??= {}),
        once = (i, f) => {
          const v = b(i);
          if (v && !was[i]) f();
          was[i] = v;
        };
      once(2, () => (LIFE.interact.now ? LIFE.interact.use() : G.horn())); // X ties up when a jetty is in reach
      once(3, () => G.act());
      once(9, () => G.pause(true));
      G.padUp = b(7) || b(0);
      return { up: G.padUp, down: b(6) || b(1), x: Math.abs(x) > 0.12 ? x : 0, left: b(14), right: b(15), full: b(5) };
    },
    setView() {
      if (LIFE.out) return LIFE.camera.next();
      G.view = ((G.view || 0) + 1) % 3;
      store('ka-view', G.view);
      G.pickSide();
    },
    // side view: film from the side with more open water
    pickSide() {
      G.look = 0;
      if (G.view == 2) {
        const o = (s) => room(G.x + Math.cos(G.a + s * 1.9) * 11, G.z - Math.sin(G.a + s * 1.9) * 11);
        G.sd = o(1) >= o(-1) - 1 ? 1 : -1;
        G.camD = 10;
      }
    },
    step(dt, t) {
      G.dt = dt;
      if (G.paused) return;
      const top0 = TOP * G.sp0.top * G.wear(); // flat out, m/s, with this engine and this hull
      if (G.race) {
        G.raceStep(dt, t);
        if (G.paused) return;
      }
      if (G.auto) G.pilot();
      G.law(dt, t);
      if (G.paused) return;
      if (G.dk) G.dock(dt);
      LIFE.step(dt, t);
      const pad = LIFE.out ? null : G.gamepad(),
        K = G.busy()
          ? NOK
          : pad
            ? {
                up: G.keys.up || pad.up,
                down: G.keys.down || pad.down,
                left: G.keys.left || pad.left,
                right: G.keys.right || pad.right,
                full: G.keys.full || pad.full,
              }
            : G.keys,
        hand = !G.busy() && !G.auto,
        k0 = (K.up ? 1 : 0) - (K.down ? 1 : 0),
        up = G.push > 0 && G.auto ? -1 : k0 || (hand ? Math.sign(G.thr) : 0) || (G.push > 0 && hand ? -1 : 0),
        pull = k0 || !hand || !G.thr ? (hand && !k0 && G.push > 0 ? 0.6 : 1) : Math.abs(G.thr),
        lr = (K.left ? 1 : 0) - (K.right ? 1 : 0) || (hand ? -G.rud || -(pad?.x || 0) : 0);
      G.inp = !!(k0 || lr || (hand && G.thr));
      if (G.push > 0) G.push -= dt;
      if (!hand && !G.auto && (G.thr || G.rud)) G.slack();
      G.clock += dt;
      // the skipper eases off when houses are close; Full power overrides
      const side = (G.side = room(G.x, G.z)),
        fa = G.ahead(G.x, G.z, G.a + (G.tr || 0) * 0.3),
        cap = K.full || (hand && !k0 && G.thr >= 1) ? top0 : Math.max(6, Math.min(top0, 5 + fa * 0.6, 6.5 + Math.max(0, side - 1.5) * 2.3)),
        v0 = Math.abs(G.sp1);
      const top =
          up > 0
            ? G.hull < 25 && Math.sin(t * 5.3) + Math.sin(t * 2.1) > 1.25
              ? 5
              : Math.max(1.6, cap * Math.pow(pull, 1.25))
            : up < 0
              ? -6 * pull
              : hand
                ? G.glideIn()
                : 0,
        rate =
          up > 0
            ? G.sp1 < 0
              ? 14
              : G.sp1 < top
                ? (1.2 + 5.2 * Math.max(0, 1 - v0 / (top0 * 1.12))) * G.sp0.acc
                : 9
            : up < 0
              ? G.sp1 > 0
                ? 16
                : 7
              : 4 + v0 * 0.16,
        was = G.sp1;
      G.sp1 += Math.max(-rate * dt, Math.min(rate * dt, top - G.sp1));
      const acc = (G.sp1 - was) / (dt || 1);
      G.slow = up > 0 && !K.full && cap < top0 * 0.8 && G.sp1 > cap - 2.5;
      const turn = v0 < 0.4 && !up ? 0 : ((Math.min(1, 0.35 + v0 / 6) * 1.8) / (1 + Math.pow(v0 / 24, 1.3))) * (G.sp1 < -0.3 ? -1 : 1);
      G.tr = (G.tr || 0) + (lr * turn - (G.tr || 0)) * Math.min(1, dt * 6);
      {
        const na = G.a + G.tr * dt;
        if (!G.stuck(G.x, G.z, na)) G.a = na;
        else {
          const c = Math.cos(na),
            s = Math.sin(na);
          let ok = 0;
          for (const o of [0.3, -0.3, 0.65, -0.65]) {
            const x = G.x + s * o,
              z = G.z + c * o;
            if (!G.stuck(x, z, na)) {
              G.x = x;
              G.z = z;
              G.a = na;
              ok = 1;
              break;
            }
          }
          if (!ok) G.tr = 0;
        }
      }
      const k = Math.min(1, dt * 3.4),
        sub = Math.max(1, Math.ceil((v0 * dt) / 1));
      let hx = Math.cos(G.a),
        hz = -Math.sin(G.a);
      G.vx += (hx * G.sp1 - G.vx) * k;
      G.vz += (hz * G.sp1 - G.vz) * k;
      for (let i = 0, h = dt / sub; i < sub; i++) {
        const nx = G.x + G.vx * h,
          nz = G.z + G.vz * h;
        if (!G.stuck(nx, nz, G.a)) {
          G.x = nx;
          G.z = nz;
          continue;
        }
        const v = Math.hypot(G.vx, G.vz),
          sg = Math.sign(G.sp1);
        let ok = false;
        for (const e of [0.06, -0.06, 0.14, -0.14, 0.26, -0.26, 0.4, -0.4]) {
          const a = G.a + e,
            x = G.x + Math.cos(a) * sg * v * h * 0.8,
            z = G.z - Math.sin(a) * sg * v * h * 0.8;
          if (!G.stuck(x, z, a)) {
            G.a = a;
            G.x = x;
            G.z = z;
            G.sp1 *= Math.pow(0.3, h);
            ok = true;
            break;
          }
        }
        if (ok) continue;
        if (v > 5) {
          G.shake = Math.min(0.7, v * 0.06);
          G.ding([110, 82], 0.13, 'triangle');
          if (G.pass) G.pass.bump++;
          {
            const q = Math.sign(G.sp1) || 1,
              c = Math.cos(G.a),
              e = -Math.sin(G.a);
            let sd = 0;
            for (const w of [1, -1]) if (room(G.x + c * 3 * q - e * w * 2, G.z + e * 3 * q + c * w * 2) <= 0.3) sd += w;
            G.hit(v, 1, q * 0.8, sd || (Math.random() < 0.5 ? 1 : -1));
          }
        }
        if (!G.stuck(nx, G.z, G.a) && Math.abs(G.vx) > 1.5) {
          G.x = nx;
          G.vz *= -0.2;
          G.sp1 *= 0.8;
        } else if (!G.stuck(G.x, nz, G.a) && Math.abs(G.vz) > 1.5) {
          G.z = nz;
          G.vx *= -0.2;
          G.sp1 *= 0.8;
        } else {
          G.vx *= -0.3;
          G.vz *= -0.3;
          G.sp1 *= -0.2;
        }
        break;
      }
      hx = Math.cos(G.a);
      hz = -Math.sin(G.a);
      for (const b of [...boats, ...TX.on, G.cop]) {
        const law = b === G.cop;
        if (b.nm && (G.mo || Math.abs(G.sp1) < 3.5)) continue;
        if (b.player || !b.g.visible || (law && b.k != 'pat' && !(b.k == 'leave' && b.t > 3))) continue;
        const p = b.g.position,
          dx = G.x - p.x,
          dz = G.z - p.z,
          q = Math.hypot(dx, dz);
        if (q < 6 && q > 0.01) {
          const n = (6 - q) / q;
          if (!G.stuck(G.x + dx * n, G.z + dz * n, G.a)) {
            G.x += dx * n;
            G.z += dz * n;
          }
          if (Math.hypot(G.vx, G.vz) > 8 && (G.shake < 0.1 || (law && b.k == 'pat'))) {
            G.shake = 0.4;
            if (law && !G.tour) {
              G.say('You hit the police boat!', 2.4);
              if (b.k == 'pat') G.chase('ram');
            } else {
              const v = Math.hypot(G.vx, G.vz),
                c = Math.max(0, -(G.vx * dx + G.vz * dz) / q);
              if (c > 5 && PH.ram(b, -dx / q, -dz / q, c)) {
                if (c > 11 && b === TX.pot) TX.spill(b, 'Everybody out! Fish them out and they’re yours');
                G.vx += (dx / q) * c * 0.7;
                G.vz += (dz / q) * c * 0.7;
                G.sp1 *= Math.max(0.35, 1 - (c / v) * 0.55);
              }
              G.say('Mind the other boats!', 2);
            }
            if (G.pass) G.pass.bump++;
            G.hit(Math.hypot(G.vx, G.vz), 0.7, -(dx * hx + dz * hz) / q, -(dx * -hz + dz * hx) > 0 ? 1 : -1);
          }
          G.sp1 *= 0.9;
        }
      }
      // moored boats get nudged aside and drift back
      let stir = false;
      for (let i = 0; i < moor.length; i++) {
        const m = moor[i],
          mx = m.x + m.ox,
          mz = m.z + m.oz,
          q = Math.hypot(mx - G.x, mz - G.z);
        if (q > 75 && !m.far) continue;
        if (q < 9)
          for (const u of [3.2, 0, -3.2])
            for (const w of [2.5, 0, -2.5]) {
              const dx = mx + Math.cos(m.a) * w - G.x - hx * u,
                dz = mz - Math.sin(m.a) * w - G.z - hz * u,
                e = Math.hypot(dx, dz);
              if (e < 2 && e > 0.01) {
                const f = (2 - e) / e;
                m.vx += dx * f * 9 * dt * (2 + v0 * 0.3);
                m.vz += dz * f * 9 * dt * (2 + v0 * 0.3);
                G.sp1 *= Math.pow(0.5, dt);
              }
            }
        m.vx += (-m.ox * 1.6 - m.vx * 1.8) * dt;
        m.vz += (-m.oz * 1.6 - m.vz * 1.8) * dt;
        if (q < 30 && v0 > 7) {
          const f = v0 * 0.02 * Math.sin(t * 5 + m.r) * dt * (1 - q / 30) * 6;
          m.vx += f;
          m.vz += f;
        }
        m.ox = Math.max(-2.4, Math.min(2.4, m.ox + m.vx * dt));
        m.oz = Math.max(-2.4, Math.min(2.4, m.oz + m.vz * dt));
        m.far = Math.abs(m.ox) + Math.abs(m.oz) > 0.05;
        moorPose(m, t);
        O.updateMatrix();
        for (const g of mooring) g.setMatrixAt(i, O.matrix);
        stir = true;
      }
      if (stir) for (const g of mooring) g.instanceMatrix.needsUpdate = true;
      // wedged for a while with the engine running: float the boat back to open water
      if (up && !(G.mo && G.mo.d < 10) && Math.hypot(G.x - G.ux, G.z - G.uz) < 4) G.ut += dt;
      else {
        G.ut = 0;
        G.ux = G.x;
        G.uz = G.z;
      }
      if (G.ut > 3) {
        G.ut = 0;
        let k = cell(G.x, G.z);
        G.rn = Math.hypot(G.x - (G.rx ?? 1e9), G.z - (G.rz ?? 1e9)) < 45 ? (G.rn || 0) + 1 : 0;
        G.rx = G.x;
        G.rz = G.z;
        for (let j = 0; k >= 0 && j < G.rn * 8; j++) {
          let b = k;
          for (const o of NV.nb) if (NV.d[k + o] < NV.d[b]) b = k + o;
          if (b == k) break;
          k = b;
        }
        if (k >= 0) {
          const [x, z] = cellXY(k);
          for (let e = 0; e < 20; e++) {
            const a = (G.wa || 0) + (e % 2 ? 1 : -1) * (e >> 1) * 0.32;
            if (!G.stuck(x, z, a)) {
              G.x = x;
              G.z = z;
              G.a = a;
              G.sp1 = G.vx = G.vz = 0;
              G.say('Back in open water', 1.5);
              break;
            }
          }
        }
      }
      const v = Math.hypot(G.vx, G.vz),
        g = G.b.g;
      // engine: a 40 hp two-stroke idles near 1,000 rpm and runs 4,500 to 5,500 rpm flat out
      let R =
        up > 0
          ? 1000 + 4500 * Math.pow(Math.min(1, v / top0), 0.52) + (G.sp1 < cap - 2.5 ? 950 : 0)
          : up < 0
            ? G.sp1 > 1
              ? 1400
              : 2700
            : 1000 + v * 60;
      R = Math.min(5500, R + Math.abs(G.tr) * v * 20);
      G.rpm += (R - G.rpm) * Math.min(1, dt * (R > G.rpm ? 3.4 : 2.3));
      if (G.rpm > 5440) G.rpm -= Math.abs(Math.sin(t * 31)) * 70;
      G.gear = G.sp1 < -0.4 ? 'R' : up > 0 ? 'F' : 'N';
      // attitude: bow climbs as she gets onto the plane, then settles; leans into turns
      const pt =
        (up > 0 ? 0.085 * Math.exp(-Math.pow((v - 6) / 4, 2)) : 0) +
        Math.min(0.03, v * 0.002) +
        Math.max(-0.035, Math.min(0.03, acc * 0.004));
      G.pit += (pt - G.pit) * Math.min(1, dt * 3.5);
      G.float(dt, t, v, G.pit);
      g.motor.rotation.set(Math.sin(t * 90) * 0.004, -lr * 0.42 * Math.min(1, 1.2 - v * 0.025), Math.sin(t * 70) * 0.003);
      // spray and foam
      const S = G.sp,
        fast = v * 2, // for spray, foam and wind
        dim = 1 - night * 0.84,
        puff = (u, w, vx, vy, vz) => {
          const i = (S.i = (S.i + 1) % S.n);
          S.p[i * 3] = G.x + hx * u - hz * w;
          S.p[i * 3 + 1] = 0.25;
          S.p[i * 3 + 2] = G.z + hz * u + hx * w;
          S.v[i] = [vx, vy, vz];
          S.a[i * 2] = 0;
          S.a[i * 2 + 1] = Math.random();
        },
        em = (r, q = r * dt * 60 * (small ? 0.7 : 1)) => Math.floor(q) + (Math.random() < q % 1 ? 1 : 0);
      G.fm.color.setScalar(dim);
      if (fast > 5)
        for (let q = 0, n = em(fast > 25 ? 4.5 : 2.6); q < n; q++)
          puff(
            -4.9,
            (rnd() - 0.5) * 1.3,
            -hx * v * 0.1 + (rnd() - 0.5) * 2.4,
            1.4 + rnd() * Math.min(5, fast * 0.12),
            -hz * v * 0.1 + (rnd() - 0.5) * 2.4,
          );
      if (fast > 11)
        for (const s of [-1, 1])
          for (let q = 0, n = em(0.6 + fast * 0.055); q < n; q++) {
            const o = s * (2 + rnd() * fast * 0.09);
            puff(1.6 + rnd() * 1.6, s * 0.95, hx * v * 0.45 - hz * o, 0.8 + rnd() * Math.min(3.2, fast * 0.07), hz * v * 0.45 + hx * o);
          }
      for (let i = 0; i < S.n; i++)
        if (S.p[i * 3 + 1] > -1) {
          const u = S.v[i];
          S.p[i * 3] += u[0] * dt;
          S.p[i * 3 + 1] += u[1] * dt;
          S.p[i * 3 + 2] += u[2] * dt;
          u[1] -= 8.5 * dt;
          const k = 1 - dt * 0.9;
          u[0] *= k;
          u[2] *= k;
          S.a[i * 2] += dt;
        }
      S.g.attributes.position.needsUpdate = S.g.attributes.a.needsUpdate = true;
      {
        const F = G.foam,
          sx = G.x - hx * 4.3,
          sz = G.z - hz * 4.3,
          l = F[0];
        if (!l || Math.hypot(sx - l.x, sz - l.z) > (fast > 20 ? 2.6 : 1.5))
          F.unshift({ x: sx, z: sz, nx: -hz, nz: hx, s: Math.min(1, fast / 9), k: Math.min(1, fast / 50), t: 0, u: (l ? l.u : 0) + 0.4 });
        if (F.length > G.fn) F.length = G.fn;
        const p = G.fg.attributes.position.array,
          c = G.fg.attributes.color.array,
          u = G.fg.attributes.uv.array;
        for (let i = 0; i < G.fn; i++) {
          const f = F[Math.min(i, F.length - 1)];
          if (i < F.length) f.t += dt;
          const w = 0.75 + Math.min(8, f.t * (1 + f.s * 0.7 + f.k * 2.4)),
            al = i >= F.length - 1 ? 0 : f.s * Math.max(0, 1 - f.t / 4.2);
          [-1, -0.55, 0.55, 1].forEach((e, j) => {
            const q = i * 4 + j;
            p[q * 3] = f.x + f.nx * w * e;
            p[q * 3 + 1] = 0.1;
            p[q * 3 + 2] = f.z + f.nz * w * e;
            c[q * 4] = c[q * 4 + 1] = c[q * 4 + 2] = 1;
            c[q * 4 + 3] = al * (j % 3 ? 0.75 - 0.45 * Math.min(1, f.t / 1.3) : 0);
            u[q * 2] = f.u;
            u[q * 2 + 1] = (e + 1) * w * 0.16;
          });
        }
        for (const n in G.fg.attributes) G.fg.attributes[n].needsUpdate = true;
      }
      for (const m of G.junk) {
        m.position.y = 0.08 + waveH(m.position.x, m.position.z) + Math.sin(t * 2 + m.rotation.y * 9) * 0.05;
        if (Math.hypot(m.position.x - G.x - hx * 2, m.position.z - G.z - hz * 2) < 4.2) {
          G.trash++;
          G.pay(20, 0, 'Recycling');
          if (G.timed) G.time += 1;
          G.ding([900, 1200], 0.05);
          G.say(G.trash % 10 == 0 ? `${G.trash} pieces of rubbish out of the river!` : '+$0.20 for recycling', 1.4);
          let n = 0;
          do G.drop(m);
          while (n++ < 20 && Math.hypot(m.position.x - G.x, m.position.z - G.z) < 120);
        }
      }
      G.people(dt, t);
      if (!G.tour && !G.race) TX.step(dt, t);
      G.smoke(dt, t);
      if (G.fareT > 0 && (G.fareT -= dt) <= 0) $('fare').hidden = true;
      if (!G.tour) {
        G.moods(dt, t);
        if (!G.race && !G.busy() && !G.wet().length) {
          G.zones(v);
          if (G.paused) return;
        }
      }
      if (K.full && side < 9 && v > 10 && t > (G.warn || 0)) {
        G.warn = t + 5;
        if (!G.tour) G.spd++;
        G.say('“Perlahan!” Slow down near the houses', 2.4);
      }
      for (const s of G.goal) {
        if (!s.ring) break;
        s.ring.scale.set(1, 1, 1);
        s.ring.material.opacity = 0.7 + 0.25 * Math.sin(t * 4);
        s.man.arm.rotation.x = 0.35 + Math.sin(t * 9) * 0.45;
        s.beam.material.opacity = 0.2 + 0.08 * Math.sin(t * 4);
      }
      G.aimShow(t);
      if (G.pass) G.pass.t += dt;
      const s = G.near(),
        q = G.gap(s);
      const mine = !G.busy() && G.on && LIFE.docking.near(dt, v);
      if (!G.race && !G.tour && !G.auto && !SV.help) {
        if (!mine && !G.busy() && !G.wet().length && G.on) G.moor(dt, s, v);
      } else if (!G.race && q < s.R && !G.busy() && !G.wet().length) {
        if (v < 7) {
          if (G.tour) return G.arrive();
          G.pass ? G.land(s) : G.board(s);
        } else if (G.msgT < 0.3) G.say('Slow down to stop here', 0.6);
      }
      const w = TX.hunt() || G.way();
      G.far = w[2];
      const wa = -Math.atan2(w[1], w[0]);
      G.wa = wa;
      const av = G.view == 1 ? [13, 3.95] : [1.6, 4.5];
      G.arrow.position.set(G.x + hx * av[0], av[1] + Math.sin(t * 3) * 0.12, G.z + hz * av[0]);
      G.arrow.quaternion.setFromAxisAngle(dv.set(Math.sin(G.ca), 0, Math.cos(G.ca)), 0.62).multiply(tq.setFromAxisAngle(uy, wa));
      for (let i = 0; i < 26; i++) {
        const p = G.route[i * 2 + 1],
          y = p && Math.hypot(p[0] - G.x, p[1] - G.z) > 7;
        O.position.set(y ? p[0] : 0, y ? 0.24 : -50, y ? p[1] : 0);
        O.rotation.set(0, 0, 0);
        const z = y ? 1 + 0.25 * Math.sin(t * 6 - i * 0.7) : 1;
        O.scale.set(z, 1, z);
        O.updateMatrix();
        G.dots.setMatrixAt(i, O.matrix);
      }
      G.dots.instanceMatrix.needsUpdate = true;
      {
        const x = POST ? 1 / uP.ex.value : 1;
        G.dots.material.color.set(G.pass ? 0x57e08a : 0xffd34d).multiplyScalar(x);
        G.arrow.children[0].material.color.set(0xffd34d).multiplyScalar(x);
      }
      if (G.timed && !G.dk && !G.halt) {
        const o = Math.ceil(G.time);
        G.time -= dt;
        if (G.time < 10 && Math.ceil(G.time) < o && G.time > 0) G.ding([440], 0.05);
        if (G.time <= 0) return G.over();
      }
      if (G.msgT > 0 && (G.msgT -= dt) <= 0) $('msg').hidden = true;
      if (G.osc) {
        const f = G.rpm / 30;
        G.osc.frequency.value = f;
        G.osc2.frequency.value = f / 2;
        G.flt.frequency.value = 150 + G.rpm * 0.11;
        G.vol.gain.value = G.mute || LIFE.out ? 0 : 0.014 + (G.rpm / 5500) * 0.04; // engine off while ashore
        G.hiss.gain.value = G.mute ? 0 : Math.min(0.05, v * 0.0028);
      }
    },
    cam0() {
      if (G.cine) {
        const c = G.cine;
        if (c.b) {
          c.x = G.b.g.position.x;
          c.z = G.b.g.position.z;
        }
        if (!calm && !pts.size) c.a += 0.096 * (G.dt || 0.016);
        const b = c.a - G.look,
          R = c.r * (c.shop ? (narrow() ? 1.7 : VH < 520 ? 1.5 : 1.25) : narrow() ? 1.35 : 1);
        cam.position.set(c.x + Math.sin(b) * R, c.h, c.z + Math.cos(b) * R);
        const g = hAt(cam.position.x / M + OX, cam.position.z / M + OY);
        cam.position.y = Math.max(c.h, g + (c.r < 25 ? 3 : 12));
        cam.lookAt(c.x, c.y, c.z);
        V.x = c.x;
        V.z = c.z;
        cam.near = 2;
        cam.fov = 42;
        return;
      }
      const dt = G.dt || 0.016,
        n = narrow(),
        v = Math.abs(G.sp1),
        e = (x) => Math.min(1, dt * x);
      V.x = G.x;
      V.z = G.z;
      if (!pts.size) G.look *= Math.pow(0.04, dt);
      const s = G.shake > 0 ? (G.shake -= dt) * 0.5 : 0,
        j = Math.sin(G.clock * 70) * s;
      cam.fov += ((n ? 60 : 50) + v * (n ? 0.5 : 0.68) - cam.fov) * e(3);
      cam.near = G.view == 1 ? 0.18 : 0.5;
      if (G.view == 2) {
        cam.fov += ((n ? 62 : 44) - cam.fov) * e(9);
        G.ca += Math.atan2(Math.sin(G.a - G.ca), Math.cos(G.a - G.ca)) * e(5);
        const a = G.ca + G.look + G.sd * 1.95,
          cx = Math.cos(a),
          cz = -Math.sin(a),
          R = n ? 20 : 11.5;
        let f = R;
        for (let q = 5; q <= R; q += 0.8)
          if (room(G.x + cx * q, G.z + cz * q) < 0.5) {
            f = Math.max(5.5, q - 1);
            break;
          }
        G.camD += (f - G.camD) * e(f < G.camD ? 9 : 2.4);
        cam.position.set(G.x + cx * G.camD, 2.5 + (R - G.camD) * 0.3 + j * 0.3, G.z + cz * G.camD);
        cam.lookAt(G.x + Math.cos(G.ca) * 1.1, n ? 4.4 : 1.15, G.z - Math.sin(G.ca) * 1.1);
        return;
      }
      if (G.view) {
        G.ca += Math.atan2(Math.sin(G.a - G.ca), Math.cos(G.a - G.ca)) * e(11);
        const a = G.ca + G.look,
          y = G.b.g.position.y,
          c = Math.cos(G.a),
          z = Math.sin(G.a);
        cam.position.set(G.x - c * 0.5, y + 1.94 + G.pit * 0.6 + j * 0.4, G.z + z * 0.5);
        cam.lookAt(cam.position.x + Math.cos(a) * 20, cam.position.y - 2.6 + G.W.th * 7, cam.position.z - Math.sin(a) * 20);
        if (!calm) cam.rotateZ(-G.W.ph * 0.6);
        return;
      }
      G.ca += Math.atan2(Math.sin(G.a - G.ca), Math.cos(G.a - G.ca)) * e(3.4);
      const a = G.ca + G.look,
        bx = -Math.cos(a),
        bz = Math.sin(a),
        want = (n ? 17 : 14) + v * 0.1;
      // keep the camera out of people's houses: come closer and look down a little instead
      let free = want;
      for (let q = 4; q < want + 1; q += 0.8)
        if (room(G.x + bx * q, G.z + bz * q) < 0.6) {
          free = Math.max(5, q - 1.2);
          break;
        }
      G.camD += (free - G.camD) * e(free < G.camD ? 9 : 2.4);
      const D = G.camD;
      G.mk = (G.mk || 0) + ((G.mo && !G.busy() && G.mo.d < 20 && v < 9 ? 1 : 0) - (G.mk || 0)) * e(2);
      let h = (n ? 6.4 : 5.3) + (want - D) * 0.42 + G.mk * 3.6;
      const cx = G.x + bx * D * 0.5,
        cz = G.z + bz * D * 0.5;
      for (const m of humps)
        if (Math.hypot(m.x - cx, m.z - cz) < D * 0.5 + 3.5) {
          h = 3.5;
          break;
        }
      G.ch2 += (h - G.ch2) * e(4.5);
      cam.position.set(G.x + bx * D, G.ch2 + j, G.z + bz * D + j);
      cam.lookAt(G.x - bx * (15 - 7 * G.mk), 2.1 - 1.5 * G.mk, G.z - bz * (15 - 7 * G.mk));
      if (!calm) cam.rotateZ(-G.W.ph * 0.1);
    },
    hud() {
      const t = Math.max(0, Math.ceil(G.time));
      if (!G.race) txt('hT', G.timed ? `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}` : '');
      if (!G.race) cls('hT', 'low', G.timed && t <= 10);
      if (G.race) {
        const R = G.race;
        txt('hT', R.t < 0 ? 'Ready' : G.clk(R.t));
        cls('hT', 'low', false);
        txt('hS', ['1st', '2nd', '3rd', '4th'][R.rank - 1]);
        txt('hP', `${Math.min(R.g, R.K.g.length)}/${R.K.g.length}`);
        txt('hPl', 'gates');
      } else {
        txt('hS', money(SV.cash));
        txt('hP', G.done);
        txt('hPl', 'carried');
      }
      const r = Math.round(G.rpm / 20) * 20,
        n = (-130 + (260 * G.rpm) / 6000).toFixed(1);
      if (n != G.nd) $('ndl').setAttribute('transform', `rotate(${(G.nd = n)} 100 100)`);
      if (r != G.rv) {
        G.rv = r;
        txt('rpmv', r.toLocaleString('en') + ' rpm');
      }
      txt('kmh', Math.round(Math.abs(G.sp1) * 3.6));
      txt('gr', G.gear || 'N');
      txt('zone', G.slow ? 'Village speed' : G.keys.full ? 'Full power' : 'km/h');
      cls('gauge', 'slow', !!G.slow);
      G.gl = G.tour
        ? `Stop ${Math.min(TOUR.length, G.tour.i + 1)} of ${TOUR.length}: ${G.near().n} · ${Math.round(G.far / 10) * 10} m`
        : G.race
          ? `To ${G.goal[0].n} · ${Math.round(G.far / 10) * 10} m`
          : `Pick up at ${G.aim().n} · ${Math.round(G.far / 10) * 10} m`;
      G.mz += ((LIFE.out ? 1.15 : G.side < 10 ? 0.62 : 0.2) - G.mz) * (1 - Math.pow(0.96, (G.dt || 0.016) * 60));
      G.mT = (G.mT || 0) + (G.dt || 0.016);
      G.mNow = G.mT > 0.045;
      G.hud2();
      if (LIFE.out) G.gl = LIFE.hudline();
      else if (!G.tour && !G.race) G.gl = LIFE.missions.line() || G.gl;
      G.moorCard();
      goalPut(G.gl);
      if (!G.mNow) return;
      G.mT = 0;
      const c = $('mini'),
        q = (G.mq ??= c.getContext('2d')),
        w = c.width,
        me = LIFE.at || G,
        bx = me.x / M + OX,
        by = me.z / M + OY;
      const z = G.mz;
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.fillStyle = '#8fb4b8';
      q.fillRect(0, 0, w, w);
      q.setTransform(z * 3, 0, 0, z * 3, w / 2 - bx * z, w / 2 - by * z);
      q.drawImage(G.mini, 0, 0);
      q.setTransform(1, 0, 0, 1, w / 2, w / 2);
      if (G.route.length && !LIFE.out) {
        q.beginPath();
        q.moveTo(0, 0);
        for (const p of G.route) q.lineTo((p[0] / M + OX - bx) * z, (p[1] / M + OY - by) * z);
        q.lineWidth = 5;
        q.strokeStyle = G.pass ? '#1fa85a' : '#ffe27a';
        q.stroke();
      }
      for (const s of G.goal) {
        let x = (s.x / M + OX - bx) * z,
          y = (s.z / M + OY - by) * z;
        const m = Math.max(Math.abs(x), Math.abs(y)),
          L = w / 2 - 13;
        if (m > L) {
          x *= L / m;
          y *= L / m;
        }
        q.beginPath();
        q.arc(x, y, 8, 0, 7);
        q.fillStyle = G.pass ? '#1fa85a' : '#ffd34d';
        q.fill();
        q.lineWidth = 2.4;
        q.strokeStyle = '#12302f';
        q.stroke();
      }
      q.rotate(-me.a);
      q.beginPath();
      q.moveTo(13, 0);
      q.lineTo(-9, 8);
      q.lineTo(-9, -8);
      q.closePath();
      q.fillStyle = '#d8412f';
      q.fill();
      q.lineWidth = 2;
      q.strokeStyle = '#fff';
      q.stroke();
      G.dots2(q, w);
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.beginPath(); // north: an N in three strokes
      q.moveTo(w / 2 - 6, 24);
      q.lineTo(w / 2 - 6, 8);
      q.lineTo(w / 2 + 6, 24);
      q.lineTo(w / 2 + 6, 8);
      q.lineJoin = 'round';
      q.lineWidth = 8;
      q.strokeStyle = '#0b3050';
      q.stroke();
      q.lineWidth = 3.5;
      q.strokeStyle = '#fff';
      q.stroke();
    },
    hush() {
      if (G.vol) G.vol.gain.value = G.hiss.gain.value = 0;
    },
    setMute(v) {
      G.mute = v;
      $('mute').setAttribute('aria-pressed', !!v);
      store('ka-mute', v ? 1 : 0);
      if (v) G.hush();
    },
    // 0 quiet, 1 normal, 2 loud
    loud(v) {
      if (v != null) store('ka-vol', v);
      v = [0, 1, 2].includes(+(stored('ka-vol') ?? 1)) ? +(stored('ka-vol') ?? 1) : 1;
      if (G.all) G.all.gain.value = [0.35, 1, 1.7][v];
      return v;
    },
    // no shaking of the phone
    still(v) {
      G.shy = v;
      store('ka-shy', v ? 1 : 0);
    },
    shy: stored('ka-shy') == '1',
    buzz(ms) {
      if (!calm && !G.mute && !G.shy)
        try {
          navigator.vibrate?.(ms);
          // a game controller shakes too, if it was used last
          if (G.padT > performance.now() - 9000)
            [...navigator.getGamepads()]
              .find((p) => p?.connected)
              ?.vibrationActuator?.playEffect('dual-rumble', { duration: Math.min(400, Math.max(...[ms].flat()) * 2), strongMagnitude: 0.5, weakMagnitude: 0.4 })
              ?.catch?.(() => {});
        } catch (e) {}
    },
    pause(v) {
      if (!G.on || (v && (!$('gm').hidden || G.cine || !$('pc').hidden))) return;
      G.paused = v;
      G.keys = {};
      G.hush();
      LIFE.input.paused(v);
      if (!v) G.ac?.resume();
      if (v)
        G.card(
          'Paused',
          G.race
            ? 'The others won’t wait.'
            : G.timed
              ? 'Your shift is waiting.'
              : G.tour
                ? 'The next stop can wait.'
                : `You have ${money(SV.cash)}.${REV.avg(SV) ? ` Your passengers give you ${REV.avg(SV)} stars.` : ''} Your game saves by itself.`,
          [
            [
              'Carry on',
              () => {
                G.pause(false);
                cv.focus();
              },
            ],
            ...(LIFE.out
              ? [
                  [
                    'Go back to the boat',
                    () => {
                      G.pause(false);
                      TT.dip(() => LIFE.docking.recall());
                      cv.focus();
                    },
                  ],
                ]
              : []),
            ...(G.race
              ? [
                  [
                    'Start the race again',
                    () => {
                      const i = RACES.indexOf(G.race.r);
                      G.offRace();
                      G.pause(false);
                      G.startRace(i);
                    },
                  ],
                  [
                    'Give up the race',
                    () => {
                      G.offRace();
                      G.offer();
                      G.pause(false);
                      cv.focus();
                    },
                  ],
                ]
              : []),
            ...(G.tour
              ? [
                  [
                    G.auto ? 'I’ll drive' : 'Drive for me',
                    () => {
                      G.auto = !G.auto;
                      G.pause(false);
                      cv.focus();
                    },
                  ],
                ]
              : []),
            ...(touchy()
              ? [
                  [
                    'Change the camera',
                    () => {
                      G.setView();
                      G.pause(false);
                      cv.focus();
                    },
                  ],
                  ...(!fsOn() && !appMode() && (FS.m == 'bars' || FS.bad || !fsCan())
                    ? [
                        [
                          'Fill the screen',
                          async () => {
                            if (await FS.tap()) {
                              G.pause(false);
                              cv.focus();
                            }
                          },
                        ],
                      ]
                    : []),
                ]
              : []),
            ['Settings', () => TT.settings(() => G.pause(true))],
            ['How to play', () => TT.how(() => G.pause(true))],
            ['Main menu', () => G.menu()],
          ],
          '',
          {
            back: () => {
              G.pause(false);
              cv.focus();
            },
          },
        );
    },
    leave() {
      SV.hull = Math.max(1, G.hull);
      save();
      G.on = false;
      G.reset();
      G.mixT = 0;
      G.shotc = G.shotl = null;
      G.tour = null;
      G.auto = false;
      G.cine = null;
      $('tour').hidden = true;
      document.body.classList.remove('cine', 'touring');
      G.paused = false;
      G.set.visible = false;
      G.rider.visible = false;
      $('gm').hidden = true;
      $('msg').hidden = true;
      const b = boats[19];
      b.player = false;
      b.a = null;
      b.g.wake.visible = true;
      b.g.motor.rotation.set(0, 0, 0);
      cam.near = 2;
      cam.fov = 42;
      G.hush();
      G.ac?.suspend();
      G.toggle(false);
      setTimeout(() => {
        size();
        $('ride').focus({ preventScroll: true });
      });
    },
    sound() {
      if (G.ac) {
        G.ac.resume();
        return;
      }
      try {
        const c = (G.ac = new AudioContext()),
          all = (G.all = c.createGain());
        all.connect(c.destination);
        // everything that is connected to the loudspeaker goes through this one
        Object.defineProperty(c, 'destination', { value: all });
        G.loud(G.loud());
        const f = (G.flt = c.createBiquadFilter()),
          g = (G.vol = c.createGain());
        f.type = 'lowpass';
        g.gain.value = 0;
        f.connect(g).connect(c.destination);
        G.osc = c.createOscillator();
        G.osc.type = 'sawtooth';
        G.osc2 = c.createOscillator();
        G.osc2.type = 'square';
        const m = c.createGain();
        m.gain.value = 0.45;
        G.osc.connect(f);
        G.osc2.connect(m).connect(f);
        G.osc.start();
        G.osc2.start();
        const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
          d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const n = c.createBufferSource(),
          h = c.createBiquadFilter();
        n.buffer = b;
        n.loop = true;
        h.type = 'bandpass';
        h.frequency.value = 900;
        h.Q.value = 0.4;
        G.hiss = c.createGain();
        G.hiss.gain.value = 0;
        n.connect(h).connect(G.hiss).connect(c.destination);
        n.start();
      } catch (e) {
        G.ac = null;
        G.osc = G.vol = null;
      }
    },
    ding(n, v = 0.08, ty = 'sine') {
      if (!G.ac || G.mute) return;
      n.forEach((f, i) => {
        const o = G.ac.createOscillator(),
          g = G.ac.createGain(),
          t = G.ac.currentTime + i * 0.09;
        o.type = ty;
        o.frequency.value = f;
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.28);
        o.connect(g).connect(G.ac.destination);
        o.start(t);
        o.stop(t + 0.3);
      });
    },
  };
  // ---------- floppy physics (Jolt): people who fall overboard, the things they carry, broken planks and boats that get rammed
  // Everything still works without it: if jolt.js can't load, falls use the simple animation below in people().
  const PH = {
    J: null,
    go: 0,
    dolls: [],
    toys: [],
    rams: [],
    gid: 1,
    idle: 1,
    load() {
      if (PH.go) return;
      PH.go = 1;
      const run = () =>
        window
          .JoltLite()
          .then((J) => PH.init(J))
          .catch((e) => console.warn('No physics engine here, so falls use the simple animation.', e));
      if (window.JoltLite) run();
      else {
        const s = document.createElement('script');
        s.src = 'jolt.js';
        s.onload = run;
        s.onerror = () => {
          PH.go = 0;
        };
        document.head.append(s);
      }
    },
    init(J) {
      const V = (x = 0, y = 0, z = 0) => J.Vec3_Vec3_3(x, y, z),
        E = (n) => J[n]();
      // layers: 0 solid boats that are steered by the game, 1 loose things, 2 someone who has just left a seat, 3 boats knocked off course
      const L = J.ObjectLayerPairFilterTable_ObjectLayerPairFilterTable_1(4);
      for (const [a, b] of [
        [1, 0],
        [1, 1],
        [1, 3],
        [3, 0],
        [3, 3],
      ])
        J.ObjectLayerPairFilterTable_EnableCollision_2(L, a, b);
      const B = J.BroadPhaseLayerInterfaceTable_BroadPhaseLayerInterfaceTable_2(4, 2);
      for (let i = 0; i < 4; i++)
        J.BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer_2(B, i, J.BroadPhaseLayer_BroadPhaseLayer_1(i ? 1 : 0));
      const S = J.JoltSettings_JoltSettings_0();
      J.JoltSettings_set_mMaxBodies_1(S, 192);
      J.JoltSettings_set_mMaxBodyPairs_1(S, 1024);
      J.JoltSettings_set_mMaxContactConstraints_1(S, 512);
      J.JoltSettings_set_mObjectLayerPairFilter_1(S, L);
      J.JoltSettings_set_mBroadPhaseLayerInterface_1(S, B);
      J.JoltSettings_set_mObjectVsBroadPhaseLayerFilter_1(
        S,
        J.ObjectVsBroadPhaseLayerFilterTable_ObjectVsBroadPhaseLayerFilterTable_4(B, 2, L, 4),
      );
      PH.I = J.JoltInterface_JoltInterface_1(S);
      PH.P = J.JoltInterface_GetPhysicsSystem_0(PH.I);
      PH.BI = J.PhysicsSystem_GetBodyInterfaceNoLock_0(PH.P);
      PH.J = J;
      Object.assign(PH, {
        v: [V(), V(), V(), V()],
        q0: J.Quat_Quat_4(0, 0, 0, 1),
        q1: J.Quat_Quat_4(0, 0, 0, 1),
        up: V(0, 1, 0),
        still: V(),
        grav: V(0, -9.8, 0),
        ON: E('EActivation_Activate'),
        DYN: E('EMotionType_Dynamic'),
        KIN: E('EMotionType_Kinematic'),
        INE: E('EOverrideMassProperties_CalculateInertia'),
      });
      const ball = (r) => J.SphereShape_SphereShape_1(r),
        cap = (h, r) => J.CapsuleShape_CapsuleShape_2(h, r);
      // shapes measured from the same joints as the drawn figure: [shape, x, y, z]
      PH.sh = {
        body: PH.shape([PH.bx(0.12, 0.24, 0.15), 0, 0.27, 0]),
        head: PH.shape([ball(0.165), 0, 0.2, 0]),
        arm: PH.shape([cap(0.18, 0.055), 0, -0.28, 0]),
        leg: PH.shape([cap(0.13, 0.08), 0, -0.2, 0]),
        shin: PH.shape([cap(0.15, 0.065), 0, -0.21, 0], [PH.bx(0.1, 0.04, 0.05), 0.05, -0.42, 0]),
        boat: PH.shape(
          [PH.bx(4.8, 0.1, 0.9), 0, 0.12, 0],
          [PH.bx(4.6, 0.4, 0.07), 0, 0.68, 1.02],
          [PH.bx(4.6, 0.4, 0.07), 0, 0.68, -1.02],
          [PH.bx(0.45, 0.35, 0.6), 5, 0.9, 0],
          [PH.bx(0.1, 0.4, 0.9), -4.9, 0.7, 0],
          [PH.bx(3.9, 0.14, 1.12), -1.1, 2.62, 0],
        ),
        ram: PH.shape([PH.bx(4.3, 0.42, 0.95), 0, 0.42, 0], [PH.bx(3.2, 0.1, 1), -1, 2.4, 0]),
      };
      PH.gf = J.GroupFilterTable_GroupFilterTable_1(8);
      J.GroupFilterTable_AddRef_0(PH.gf);
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) J.GroupFilterTable_DisableCollision_2(PH.gf, i, j);
      // joints: where on the parent, where on the limb, which way it hangs, how far it swings
      const swing = (at, hang, a, b, tw, lim) => {
        const s = J.SwingTwistConstraintSettings_SwingTwistConstraintSettings_0(),
          k = 'SwingTwistConstraintSettings_set_m',
          l = Math.hypot(...hang),
          h = hang.map((v) => v / l),
          n = Math.abs(h[0]) < 0.9 ? [1 - h[0] * h[0], -h[0] * h[1], -h[0] * h[2]] : [0, 0, 1],
          m = Math.hypot(...n);
        J[k + 'Space_1'](s, 0);
        J[k + 'Position1_1'](s, V(...at));
        J[k + 'Position2_1'](s, V(...lim));
        J[k + 'TwistAxis1_1'](s, V(...h));
        J[k + 'TwistAxis2_1'](s, V(0, tw, 0));
        J[k + 'PlaneAxis1_1'](s, V(...n.map((v) => v / m)));
        J[k + 'PlaneAxis2_1'](s, V(1, 0, 0));
        J[k + 'NormalHalfConeAngle_1'](s, a);
        J[k + 'PlaneHalfConeAngle_1'](s, b);
        J[k + 'TwistMinAngle_1'](s, -0.7);
        J[k + 'TwistMaxAngle_1'](s, 0.7);
        J[k + 'MaxFrictionTorque_1'](s, 0.6);
        return [s, 'SwingTwist'];
      };
      const knee = () => {
        const s = J.HingeConstraintSettings_HingeConstraintSettings_0(),
          k = 'HingeConstraintSettings_set_m';
        J[k + 'Space_1'](s, 0);
        J[k + 'Point1_1'](s, V(0, -0.22, 0));
        J[k + 'Point2_1'](s, V(0, PH.cs, 0));
        for (const i of [1, 2]) {
          J[k + 'HingeAxis' + i + '_1'](s, V(0, 0, 1));
          J[k + 'NormalAxis' + i + '_1'](s, V(1, 0, 0));
        }
        J[k + 'LimitsMin_1'](s, -2.3);
        J[k + 'LimitsMax_1'](s, 0.05);
        J[k + 'MaxFrictionTorque_1'](s, 0.5);
        return [s, 'Hinge'];
      };
      // positions are measured from each part's centre of mass
      PH.cs = 0.237;
      const c = 0.27;
      PH.jt = [
        [0, 1, swing([0, 0.53 - c, 0], [0, 1, 0], 0.75, 0.75, 1, [0, -0.2, 0])],
        [0, 2, swing([0, 0.46 - c, 0.225], [0.25, -0.45, 0.8], 1.75, 1.75, -1, [0, 0.28, 0])],
        [0, 3, swing([0, 0.46 - c, -0.225], [0.25, -0.45, -0.8], 1.75, 1.75, -1, [0, 0.28, 0])],
        [0, 4, swing([0, -0.02 - c, 0.1], [0.6, -0.8, 0.12], 1.15, 0.6, -1, [0, 0.2, 0])],
        [0, 5, swing([0, -0.02 - c, -0.1], [0.6, -0.8, -0.12], 1.15, 0.6, -1, [0, 0.2, 0])],
        [4, 6, knee()],
        [5, 7, knee()],
      ];
      PH.me = PH.body(PH.sh.boat, pv.set(0, -50, 0), camQ.identity(), 0, 0, { kin: 1 });
    },
    bx(x, y, z) {
      return PH.J.BoxShape_BoxShape_2(PH.J.Vec3_Vec3_3(x, y, z), Math.min(0.02, x * 0.4, y * 0.4, z * 0.4));
    },
    shape(...l) {
      const J = PH.J,
        s = J.StaticCompoundShapeSettings_StaticCompoundShapeSettings_0();
      for (const [h, x, y, z] of l) J.StaticCompoundShapeSettings_AddShapeShape_4(s, J.Vec3_Vec3_3(x, y, z), PH.q0, h, 0);
      const r = J.StaticCompoundShapeSettings_Create_0(s),
        h = J.ShapeResult_Get_0(r);
      J.Shape_AddRef_0(h);
      return h;
    },
    set(i, x, y, z) {
      PH.J.Vec3_Set_3(PH.v[i], x, y, z);
      return PH.v[i];
    },
    quat(q) {
      PH.J.Quat_Set_4(PH.q1, q.x, q.y, q.z, q.w);
      return PH.q1;
    },
    body(sh, p, q, layer, mass, o = {}) {
      const J = PH.J,
        k = 'BodyCreationSettings_set_m',
        s = J.BodyCreationSettings_BodyCreationSettings_5(sh, PH.set(0, p.x, p.y, p.z), PH.quat(q), o.kin ? PH.KIN : PH.DYN, layer);
      if (mass) {
        J[k + 'OverrideMassProperties_1'](s, PH.INE);
        J.MassProperties_set_mMass_1(J.BodyCreationSettings_get_mMassPropertiesOverride_0(s), mass);
        J[k + 'InertiaMultiplier_1'](s, o.im || 1);
        J[k + 'AngularDamping_1'](s, o.ad ?? 0.15);
        J[k + 'Friction_1'](s, 0.45);
        J[k + 'Restitution_1'](s, o.re ?? 0.25);
        J[k + 'AllowSleeping_1'](s, 0);
      }
      if (o.v) J[k + 'LinearVelocity_1'](s, PH.set(1, ...o.v));
      if (o.w) J[k + 'AngularVelocity_1'](s, PH.set(2, ...o.w));
      if (o.g) J[k + 'CollisionGroup_1'](s, J.CollisionGroup_CollisionGroup_3(PH.gf, o.g[0], o.g[1]));
      const b = J.BodyInterface_CreateBody_1(PH.BI, s);
      J.BodyCreationSettings___destroy___0(s);
      if (!b) return null;
      const r = { b, id: J.Body_GetID_0(b), p: new T.Vector3(), q: new T.Quaternion(), f: o.f ?? 1, d: o.d ?? 1 };
      J.BodyInterface_AddBody_2(PH.BI, r.id, PH.ON);
      PH.read(r);
      return r;
    },
    read(r) {
      const J = PH.J,
        f = J.f32,
        a = J.Body_GetPosition_0(r.b) >> 2;
      r.p.set(f[a], f[a + 1], f[a + 2]);
      const c = J.Body_GetRotation_0(r.b) >> 2;
      r.q.set(f[c], f[c + 1], f[c + 2], f[c + 3]);
    },
    vel(r) {
      const f = PH.J.f32,
        a = PH.J.Body_GetLinearVelocity_0(r.b) >> 2;
      return [f[a], f[a + 1], f[a + 2]];
    },
    kick(r, x, y, z) {
      PH.J.BodyInterface_AddLinearVelocity_2(PH.BI, r.id, PH.set(0, x, y, z));
    },
    kill(r) {
      if (!r) return;
      PH.J.BodyInterface_RemoveBody_1(PH.BI, r.id);
      PH.J.BodyInterface_DestroyBody_1(PH.BI, r.id);
    },
    layer(r, l) {
      PH.J.BodyInterface_SetObjectLayer_2(PH.BI, r.id, l);
    },
    // ---- a person goes floppy, starting from exactly the pose they were in
    flop(p) {
      if (!PH.J || p.doll) return;
      const J = PH.J,
        g = PH.gid++,
        parts = [p.hip, p.head, p.arm[0], p.arm[1], p.leg[0], p.leg[1], p.shin[0], p.shin[1]],
        S = PH.sh,
        sh = [S.body, S.head, S.arm, S.arm, S.leg, S.leg, S.shin, S.shin],
        m = [24, 5, 3, 3, 6, 6, 4, 4],
        fl = [p.jacket ? 2.5 : 1.12, 1.2, 0.95, 0.95, 0.95, 0.95, 0.9, 0.9];
      p.root.updateMatrixWorld(true);
      const sp = p.sp * 0.55,
        w = [
          Math.cos(G.a) * sp * 0.6 + (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 5,
          -Math.sin(G.a) * sp * 0.6 + (Math.random() - 0.5) * 4,
        ],
        b = parts.map((o, i) => {
          o.getWorldPosition(pv);
          o.getWorldQuaternion(camQ);
          return PH.body(sh[i], pv, camQ, 2, m[i], {
            v: p.v,
            w: i < 2 ? w : [w[0] * 1.5, w[1], w[2] * 1.5],
            g: [g, i],
            f: fl[i],
            im: 1.6,
            ad: 0.3,
            d: i ? 0.9 : 1.3,
          });
        });
      if (b.some((x) => !x)) {
        b.forEach(PH.kill);
        return;
      }
      const c = PH.jt.map(([i, j, [s, k]]) => {
        const q = J[k + 'ConstraintSettings_Create_2'](s, b[i].b, b[j].b);
        J.PhysicsSystem_AddConstraint_1(PH.P, q);
        return q;
      });
      p.doll = { b, c, t: 0, wet: 0, ph: Math.random() * 6, l: 2, hv: PH.vel(b[1]), bk: 0 };
      PH.dolls.push(p);
      if (p.skirt) p.skirt.visible = false;
      p.mouth.scale.y = 0.075;
      PH.toy(p);
    },
    // what they were holding flies off by itself
    toy(p) {
      const m = p.prop;
      if (!m || p.loose || !m.visible) return;
      const g = m.geometry;
      g.computeBoundingBox();
      const B = g.boundingBox,
        c = B.getCenter(new T.Vector3()),
        h = B.getSize(new T.Vector3()).multiplyScalar(0.5),
        big = p.n == 'fridge',
        sh = PH.J && PH.shape([PH.bx(Math.max(0.03, h.x), Math.max(0.03, h.y), Math.max(0.03, h.z)), c.x, c.y, c.z]);
      m.updateWorldMatrix(true, false);
      const o = { m, par: m.parent, lp: m.position.clone(), lr: m.rotation.clone(), t: 0, l: 2 };
      G.set.attach(m);
      const r = PH.body(sh, m.position, m.quaternion, 2, big ? 38 : 1.6, {
        v: [p.v[0] * (1 + Math.random() * 0.5), p.v[1] * (big ? 0.8 : 1.35), p.v[2] * (1 + Math.random() * 0.5)],
        w: [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 9],
        f: p.n == 'office' ? 0.7 : big ? 1.9 : 1.7,
        re: 0.4,
      });
      if (!r) {
        o.par.add(m);
        m.position.copy(o.lp);
        m.rotation.copy(o.lr);
        return;
      }
      o.r = r;
      o.p = p;
      p.loose = o;
      PH.toys.push(o);
    },
    give(p) {
      const o = p.loose;
      if (!o) return;
      p.loose = null;
      PH.toys.splice(PH.toys.indexOf(o), 1);
      PH.kill(o.r);
      if (o.par) {
        o.par.add(o.m);
        o.m.position.copy(o.lp);
        o.m.rotation.copy(o.lr);
        o.m.scale.setScalar(1);
      }
    },
    drop(p) {
      const d = p.doll;
      if (!d) return;
      for (const c of d.c) PH.J.PhysicsSystem_RemoveConstraint_1(PH.P, c);
      d.b.forEach(PH.kill);
      p.doll = null;
      PH.dolls.splice(PH.dolls.indexOf(p), 1);
    },
    // copy the simulated parts onto the drawn figure
    show(p, dt) {
      const d = p.doll,
        b = d.b,
        r = p.root,
        q = camQ;
      r.position.copy(b[0].p);
      r.quaternion.copy(b[0].q);
      p.hip.rotation.set(0, 0, 0);
      const on = (o, c, a) => o.quaternion.copy(q.copy(a.q).invert().multiply(c.q));
      on(p.head, b[1], b[0]);
      for (const i of [0, 1]) {
        on(p.arm[i], b[2 + i], b[0]);
        on(p.leg[i], b[4 + i], b[0]);
        on(p.shin[i], b[6 + i], b[4 + i]);
      }
      p.mouth.scale.y = 0.05 + Math.abs(Math.sin(d.t * 17)) * 0.03;
      const h = waveH(r.position.x, r.position.z),
        low = r.position.y < h + 0.12;
      if (low) {
        if (!d.wet) {
          const v = PH.vel(b[0]);
          G.splash(r.position.x, r.position.z, (p.n == 'fridge' ? 1.5 : 0.8) + Math.min(0.9, Math.abs(v[1]) * 0.09));
        }
        d.wet += dt;
      }
      if ((d.wet > 1.25 && r.position.y > h - 0.75) || d.wet > 2.4 || d.t > 7) PH.swim(p);
    },
    // floppy to swimming: the last pose melts into the swimming one
    swim(p) {
      const r = p.root,
        v = PH.vel(p.doll.b[0]);
      p.bk = { k: 1, r: r.quaternion.clone(), j: [p.head, ...p.arm, ...p.leg, ...p.shin].map((o) => [o, o.quaternion.clone()]) };
      pv.set(1, 0, 0).applyQuaternion(r.quaternion);
      p.a = -Math.atan2(pv.z, pv.x);
      PH.drop(p);
      p.st = 'swim';
      p.t = 0;
      p.v = [v[0] * 0.6, 0, v[2] * 0.6];
      if (room(r.position.x, r.position.z) < 0.8) {
        const k = cell(r.position.x, r.position.z);
        if (k >= 0) [r.position.x, r.position.z] = cellXY(k);
      }
    },
    melt(p, dt) {
      const k = p.bk;
      k.k -= dt * 1.5;
      if (k.k <= 0) {
        p.bk = null;
        return;
      }
      const e = k.k * k.k * (3 - 2 * k.k);
      p.root.quaternion.slerp(k.r, e);
      for (const [o, q] of k.j) o.quaternion.slerp(q, e);
    },
    // ---- planks knocked off the boat
    plank(d) {
      const m = d.m;
      d.r = PH.body((PH.shs ??= PH.shape([PH.bx(0.2, 0.03, 0.07), 0, 0, 0])), m.position, m.quaternion, 2, 1.2, {
        v: d.v,
        w: [(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 16],
        f: 1.8,
        re: 0.35,
      });
      d.l = 0;
    },
    // ---- a boat rammed off its route: it spins and rocks for a while, then goes back to work
    ram(b, nx, nz, v) {
      if (!PH.J || b.ram || PH.rams.length > 3) return 0;
      const g = b.g,
        hx = Math.cos(g.rotation.y),
        hz = -Math.sin(g.rotation.y),
        tx = G.x - g.position.x,
        tz = G.z - g.position.z,
        off = Math.max(-3.5, Math.min(3.5, tx * hx + tz * hz)),
        cl = (x, m) => Math.max(-m, Math.min(m, x)),
        s = v * 0.7,
        av = cl(-(off * hx * nz - off * hz * nx) * v * 0.03, 3),
        ro = cl((nx * hz - nz * hx) * -v * 0.05, 1.5);
      const r = PH.body(PH.sh.ram, g.position, g.quaternion, 3, 650, {
        v: [hx * b.v * 0.5 + nx * s, 1 + Math.min(1.6, v * 0.05), hz * b.v * 0.5 + nz * s],
        w: [hx * ro, av, hz * ro],
        f: 5.4,
        d: 0.3,
        ad: 0.4,
        re: 0.3,
      });
      if (!r) return 0;
      b.ram = { r, t: 0 };
      PH.rams.push(b);
      G.splash((G.x + g.position.x) / 2, (G.z + g.position.z) / 2, 1.3);
      G.bc = 0;
      if (!b.who) {
        const o = new T.Object3D();
        o.position.set(-1.5, 2.2, 0);
        g.add(o);
        b.who = { root: g, head: o, n: 'driver', F: { p: 95 + Math.random() * 90 } };
      }
      G.talk(b.who, 'ram', 1);
      return 1;
    },
    sail(b, dt) {
      const m = b.ram,
        g = b.g;
      m.t += dt;
      g.visible = !G.race;
      g.position.copy(m.r.p);
      g.rotation.order = 'YXZ';
      g.quaternion.copy(m.r.q);
      if (m.t > 4.2) PH.free(b);
    },
    free(b) {
      const m = b.ram;
      if (!m) return;
      b.rk = 1;
      b.rp = b.g.position.clone();
      b.rq = b.g.quaternion.clone();
      PH.kill(m.r);
      b.ram = null;
      PH.rams.splice(PH.rams.indexOf(b), 1);
    },
    back(b, dt) {
      b.rk -= dt / 4.5;
      if (b.rk <= 0) {
        b.rk = 0;
        return;
      }
      const e = b.rk * b.rk * (3 - 2 * b.rk);
      b.g.position.lerp(b.rp, e);
      b.g.quaternion.slerp(b.rq, e);
    },
    clear() {
      if (!PH.J) return;
      while (PH.dolls.length) PH.drop(PH.dolls[0]);
      while (PH.toys.length) PH.give(PH.toys[0].p);
      while (PH.rams.length) PH.free(PH.rams[0]);
      for (const b of boats) b.rk = 0;
      for (const d of G.deb)
        if (d.r) {
          PH.kill(d.r);
          d.r = null;
        }
      for (const p of [...G.ppl, G.skp]) if (p) p.bk = null;
    },
    // ---- one frame: move the solid boat, float everything, keep it out from under the houses
    step(dt) {
      const J = PH.J;
      if (!J || !(dt > 0)) return;
      const loose = (PH.bods ??= []);
      loose.length = 0;
      for (const p of PH.dolls) loose.push(...p.doll.b);
      for (const o of PH.toys) loose.push(o.r);
      for (const b of PH.rams) loose.push(b.ram.r);
      for (const d of G.deb) if (d.r) loose.push(d.r);
      if (!loose.length) {
        PH.idle = 1;
        return;
      }
      const g = G.bo,
        n = Math.max(1, Math.min(4, Math.ceil(dt * 60 - 0.2))),
        h = dt / n,
        gp = g.position,
        BI = PH.BI;
      if (PH.idle || PH.me.p.distanceTo(gp) > 6) {
        J.BodyInterface_SetPositionAndRotation_4(BI, PH.me.id, PH.set(0, gp.x, gp.y, gp.z), PH.quat(g.quaternion), PH.ON);
        PH.idle = 0;
      }
      PH.me.p.copy(gp);
      for (const p of PH.dolls) {
        const d = p.doll;
        d.t += dt;
        const b = d.b;
        // clear of the boat's inside: from here on they can bounce off it
        if (d.l == 2 && d.t > 0.12) {
          pv.copy(b[0].p).sub(gp).applyQuaternion(camQ.copy(g.quaternion).invert());
          if (Math.abs(pv.z) > 1.5 || Math.abs(pv.x) > 5.8 || pv.y > 3.1 || pv.y < -0.6 || d.t > 1.1) {
            d.l = 1;
            b.forEach((r) => PH.layer(r, 1));
          }
        }
        // arms and legs thrash until they have been in the water for a moment
        if (d.wet < 0.7) {
          const s = Math.sin(d.t * 21 + d.ph) * 7 * dt,
            z = pv.set(0, 0, 1).applyQuaternion(b[0].q);
          for (const [i, k] of [
            [2, 1],
            [3, -1],
            [4, 1.3],
            [5, -1.3],
          ])
            J.BodyInterface_AddAngularImpulse_2(BI, b[i].id, PH.set(0, z.x * s * k, z.y * s * k, z.z * s * k));
        }
        // a hard knock on the way down
        const v = PH.vel(b[1]),
          e = Math.hypot(v[0] - d.hv[0], v[1] - d.hv[1], v[2] - d.hv[2]);
        d.hv = v;
        if (e > 4.5 && !d.wet && d.t > 0.15 && !d.bk) {
          d.bk = 1;
          G.ding([240, 150], 0.09, 'triangle');
          G.noise(0.09, 500, 0.12);
          G.buzz(30);
          G.talk(p, 'aduh', 1);
        }
      }
      for (const o of PH.toys) {
        o.t += dt;
        if (o.l == 2 && o.t > 0.45) {
          o.l = 1;
          PH.layer(o.r, 1);
        }
      }
      for (const d of G.deb)
        if (d.r && (d.l += dt) > 0.3 && d.l < 9) {
          PH.layer(d.r, 1);
          d.l = 9;
        }
      for (const r of loose) {
        const q = room(r.p.x, r.p.z);
        if (q < 1.6 && r.p.y < 2) {
          const e = 1.4,
            x = room(r.p.x + e, r.p.z) - room(r.p.x - e, r.p.z),
            z = room(r.p.x, r.p.z + e) - room(r.p.x, r.p.z - e),
            l = Math.hypot(x, z);
          if (l > 0.01) {
            const k = ((1.6 - q) * 9 * dt) / l;
            PH.kick(r, x * k, 0, z * k);
          }
        }
      }
      for (let i = 0; i < n; i++) {
        J.BodyInterface_MoveKinematic_4(BI, PH.me.id, PH.set(0, gp.x, gp.y, gp.z), PH.quat(g.quaternion), h * (n - i));
        for (const r of loose) {
          const w = waveH(r.p.x, r.p.z);
          if (r.p.y < w + 1.2)
            J.BodyInterface_ApplyBuoyancyImpulse_9(
              BI,
              r.id,
              PH.set(0, r.p.x, w, r.p.z),
              PH.up,
              r.f,
              1.1 * r.d,
              0.35 * r.d,
              PH.still,
              PH.grav,
              h,
            );
        }
        J.JoltInterface_Step_2(PH.I, h, 1);
        for (const r of loose) PH.read(r);
      }
      if (loose.some((r) => !Number.isFinite(r.p.x + r.p.y + r.q.w) || r.p.y < -40)) {
        console.warn('Physics reset');
        PH.clear();
      }
    },
    // drawn things follow their bodies
    toysShow() {
      for (const o of PH.toys) {
        o.m.position.copy(o.r.p);
        o.m.quaternion.copy(o.r.q);
      }
    },
  };
  // ---------- the passenger game: boarding, wobbling, falling in, life jackets, damage and the marine police
  const NOK = {},
    SEAT = [
      [2.28, 0.42],
      [2.28, -0.42],
      [0.75, 0.42],
      [0.75, -0.42],
    ],
    HIP = 0.87,
    JFINE = 500,
    pv = new T.Vector3(),
    pv2 = new T.Vector3(),
    camQ = new T.Quaternion(),
    camP = new T.Vector3(),
    pick1 = (l) => l[(Math.random() * l.length) | 0],
    angD = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  Object.assign(G, {
    ppl: [],
    W: { ph: 0, pr: 0, th: 0, tv: 0, y: 0, yv: 0, jolt: 0 },
    bub: [],
    fj: [],
    deb: [],
    trail: [],
    hull: 100,
    busy() {
      return !!(G.dk || G.wk || G.halt || LIFE.out || LIFE.docking.busy || (G.race && G.race.t < 0));
    },
    crew() {
      return G.pass ? G.pass.crew : [];
    },
    fancy() {
      const f = SV.fit;
      return f.boat || f.paint || f.engine > 1;
    },
    wet() {
      if (G.wk || G.tour || !G.pass) return [];
      const l = G.pass.crew.filter((p) => p.st == 'swim' || p.st == 'fall'),
        d = (p) => (p.root.position.x - G.x) ** 2 + (p.root.position.z - G.z) ** 2;
      return l.length > 1 ? l.sort((a, b) => d(a) - d(b)) : l;
    },
    init2() {
      const g = boats[19].g;
      G.bo = g;
      G.cop = makeCop();
      G.cop.g.visible = false;
      sc.add(G.cop.g);
      for (const s of G.stops) {
        wavy(s.ring.material);
        s.ring.position.y = 0.36;
      }
      wavy(G.dots.material);
      wavy(G.fm);
      G.bilge = new T.Mesh(
        new T.PlaneGeometry(6.6, 1.5).rotateX(-Math.PI / 2),
        mat(0x6d5c40, { roughness: 0.12, transparent: true, opacity: 0.86 }),
      );
      G.bilge.position.set(0.3, 0.3, 0);
      G.bilge.visible = false;
      g.add(G.bilge);
      G.cargo = new T.Mesh(fridgeG(), (rigM ??= painted({ roughness: 0.72 })));
      G.cargo.castShadow = true;
      G.cargo.visible = false;
      g.add(G.cargo);
      const L = [0x8a4327, 0xe5ad4e, 0x5d2818, 0xc58a2e].map((c) => mat(c));
      for (let i = 0; i < 18; i++) {
        const m = new T.Mesh(box, L[i % 4]);
        m.scale.set(0.2 + (0.35 * (i % 3)) / 2, 0.04, 0.1 + 0.04 * (i % 2));
        m.visible = false;
        G.set.add(m);
        G.deb.push({ m, v: [0, 0, 0], t: 9 });
      }
      vestG ??= vestGeo();
      for (let i = 0; i < 4; i++) {
        const m = new T.Mesh(vestG, rigM);
        m.visible = false;
        G.set.add(m);
        G.fj.push({ m, t: 9 });
      }
      G.fitInit();
      G.shopInit();
      G.raceInit();
      TX.init();
      G.dmgInit();
      G.signs();
      G.ring0();
      G.helm();
      G.skp = mkP('skip');
      G.skp.vest.visible = true;
      G.skp.jacket = true;
      G.skp.root.visible = false;
      G.set.add(G.skp.root);
      G.ppl0 = [G.skp];
    },
    reset() {
      LIFE.reset();
      PH.clear();
      TX.reset();
      for (const p of G.ppl) p.root.removeFromParent();
      G.ppl = [];
      for (const s of G.stops) {
        s.crew = null;
        s.job = null;
      }
      $('fare').hidden = true;
      $('pop').hidden = true;
      Object.assign(G.W, { ph: 0, pr: 0, th: 0, tv: 0, y: 0, yv: 0, jolt: 0 });
      G.offRace?.();
      if (G.shop) G.closeShop();
      Object.assign(G, {
        hull: SV.hull,
        dk: null,
        wk: null,
        halt: null,
        fell: 0,
        caps: 0,
        sunk: 0,
        fines: 0,
        resc: 0,
        spd: 0,
        run: 0,
        slowT: 0,
        fastT: 0,
        diz: 0,
        swT: 18,
        bc: 0,
        hitT: 0,
        mixT: 0,
        hint: 0,
        cg: 0,
      });
      G.trail.length = 0;
      G.skp.root.visible = false;
      G.skp.st = 'off';
      G.cargo.visible = G.bilge.visible = false;
      G.bub.forEach((b) => b.e.remove());
      G.bub = [];
      G.deb.forEach((d) => {
        d.t = 9;
        d.m.visible = false;
      });
      G.fj.forEach((d) => {
        d.t = 9;
        d.m.visible = false;
      });
      G.cop.car.forEach((q) => q.root.removeFromParent());
      G.cop.car = [];
      G.cop.k = 'off';
      G.cop.g.visible = false;
      $('act').hidden = true;
      WV.sw = 0;
      for (const r of WV.r) r.w = 0;
    },
    // ---- talking: a bubble in Brunei Malay with the English under it, and a silly voice
    talk(p, k, force = 0, rep = {}) {
      if (!p || !p.root.visible) return;
      const t = G.clock;
      if (!force && (t < G.bc || G.bub.length > 1)) return;
      if (p.bb && !force) return;
      const own = OWN[p.n]?.[k],
        l = own && Math.random() < 0.62 ? own : LINES[k];
      if (!l) return;
      let i = 0,
        q;
      const R = (G.said ??= []);
      do q = pick1(l);
      while (R.includes(q) && i++ < 8);
      R.push(q);
      if (R.length > 9) R.shift();
      const f = (s) => s.replace('{to}', G.pass?.to.n || '').replace('{fare}', money((G.pass?.each || 0) * (G.pass?.crew.length || 1)));
      if (p.bb) {
        p.bb.e.remove();
        G.bub.splice(G.bub.indexOf(p.bb), 1);
      }
      while (G.bub.length > 2) G.bub.shift().e.remove();
      const e = document.createElement('div'),
        b = document.createElement('b'),
        s = document.createElement('span');
      b.lang = 'ms';
      b.textContent = f(q[0]);
      s.textContent = f(q[1]);
      e.append(b);
      if (q[1] != q[0]) e.append(s);
      e.className = 'bub' + (p.n == 'polis' ? ' law' : p.n == 'potong' ? ' pot' : '');
      e.style.transform = 'translate(-999px,0)';
      $('bubs').append(e);
      const n = q[0].length;
      p.bb = { e, p, t: t + 1.5 + n * 0.055 };
      G.bub.push(p.bb);
      G.bc = t + 2.2 + Math.random() * 1.6;
      G.babble(p, q[0]);
    },
    babble(p, s) {
      if (!G.ac || G.mute) return;
      const n = Math.min(13, Math.max(2, (s.length / 3) | 0)),
        c = G.ac,
        B = p.F.p,
        loud = /[!A-Z]{3}|!/.test(s) ? 1.25 : 1;
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + i * 0.088 + Math.random() * 0.02,
          o = c.createOscillator(),
          f = c.createBiquadFilter(),
          g = c.createGain(),
          h = B * loud * (0.82 + Math.random() * 0.42);
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(h, t);
        o.frequency.linearRampToValueAtTime(h * (0.85 + Math.random() * 0.3), t + 0.07);
        f.type = 'bandpass';
        f.frequency.value = [700, 1150, 420, 1700][(Math.random() * 4) | 0];
        f.Q.value = 3.2;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.012);
        g.gain.linearRampToValueAtTime(0, t + 0.075);
        o.connect(f).connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.09);
      }
    },
    noise(d, f, v) {
      if (!G.ac || G.mute) return;
      const c = G.ac;
      if (!G.nb) {
        G.nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const a = G.nb.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      const s = c.createBufferSource(),
        q = c.createBiquadFilter(),
        g = c.createGain(),
        t = c.currentTime;
      s.buffer = G.nb;
      s.loop = true;
      q.type = 'bandpass';
      q.Q.value = 0.6;
      q.frequency.setValueAtTime(f, t);
      q.frequency.exponentialRampToValueAtTime(f * 0.35, t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0006, t + d);
      s.connect(q).connect(g).connect(c.destination);
      s.start(t, Math.random() * 0.5);
      s.stop(t + d);
    },
    splash(x, z, s = 1) {
      ringAt(x, z, 0.34 * s);
      G.noise(0.35 + 0.3 * s, 900, 0.13 * Math.min(1.6, s));
      const S = G.sp,
        n = Math.round(16 * s);
      for (let k = 0; k < n; k++) {
        const i = (S.i = (S.i + 1) % S.n),
          a = Math.random() * 6.283,
          r = (1 + Math.random() * 2.6) * Math.sqrt(s);
        S.p[i * 3] = x + Math.cos(a) * 0.35;
        S.p[i * 3 + 1] = 0.3;
        S.p[i * 3 + 2] = z + Math.sin(a) * 0.35;
        S.v[i] = [Math.cos(a) * r, 2.4 + Math.random() * 3.8 * Math.sqrt(s), Math.sin(a) * r];
        S.a[i * 2] = 0;
        S.a[i * 2 + 1] = Math.random();
      }
    },
    // ---- a board with its name at every stop
    signs() {
      const l = G.stops.filter((s) => !s.only),
        nc = 6,
        nr = Math.ceil(l.length / nc),
        st = tex(nc * 340, nr * 110, (c, w, h) => {
          l.forEach((s, i) => {
            const x = (i % nc) * 340,
              y = ((i / nc) | 0) * 110;
            c.fillStyle = '#12508f';
            c.fillRect(x, y, 340, 110);
            c.fillStyle = '#ffd34d';
            c.fillRect(x, y + 84, 340, 26);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#fff';
            let z = 46;
            do c.font = `700 ${z}px "Barlow Semi Condensed",Arial,sans-serif`;
            while (c.measureText(s.n).width > 312 && (z -= 2) > 16);
            c.fillText(s.n, x + 170, y + 44);
            c.fillStyle = '#12302f';
            c.font = '800 19px "Barlow Semi Condensed",Arial,sans-serif';
            c.fillText('TEKSI AIR  ·  WATER TAXI', x + 170, y + 98);
          });
        }),
        p = [],
        u = [],
        n = [],
        L = [];
      l.forEach((s, i) => {
        const q = G.quay(s),
          a = q.pts[0],
          b = q.u || [0, 1],
          x = a[0] - b[0] * 0.1 + b[1] * 1.55,
          z = a[2] - b[1] * 0.1 - b[0] * 1.55,
          y = a[1],
          X0 = (i % nc) / nc,
          Y0 = 1 - ((i / nc) | 0) / nr,
          X1 = X0 + 1 / nc,
          Y1 = Y0 - 1 / nr,
          W = 0.98,
          H = 0.32;
        L.push([cyl(0.05, 0.06, 2.5, 6), '#e9e4d6', x, y + 1.25, z]);
        for (const f of [1, -1]) {
          const nx = b[0] * f,
            nz = b[1] * f,
            rx = nz,
            rz = -nx,
            o = 0.045,
            P = (e, v) => [x + nx * o + rx * e * W, y + 2.42 + v * H, z + nz * o + rz * e * W],
            Q = [P(-1, 1), P(-1, -1), P(1, -1), P(1, 1)],
            V = [
              [X0, Y0],
              [X0, Y1],
              [X1, Y1],
              [X1, Y0],
            ];
          for (const k of [0, 1, 2, 0, 2, 3]) {
            p.push(...Q[k]);
            u.push(...V[k]);
            n.push(nx, 0, nz);
          }
        }
        L.push([box, '#0f3d6e', x, y + 2.42, z, 0.07, 0.7, 2.02, 0, -Math.atan2(b[1], b[0]), 0]);
      });
      const g = new flat();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      const m = new T.Mesh(
        g,
        glow(new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }), 0.5),
      );
      sc.add(m);
      const o = new T.Mesh(fuse(L), (rigM ??= painted({ roughness: 0.72 })));
      o.castShadow = true;
      sc.add(o);
    },
    // ---- where passengers wait at each stop and the way down to the water
    quay(s) {
      if (s.qp) return s.qp;
      if (s.q) return (s.qp = s.q);
      const e = s.e,
        F = DECK + 0.17,
        P = (x, y) => {
          const q = jw(e, x, 0);
          return [q[0], y, q[1]];
        };
      let pts,
        u = null;
      if (e && e.k == 1) {
        pts = (
          e.s.w
            ? [
                [1.3, 0],
                [3, 0],
                [6.35, -2.82],
              ]
            : [
                [1.3, 0],
                [3, 0],
                [3.6, -0.6],
                [6, -0.68],
                [8.15, -2.87],
              ]
        ).map(([x, y]) => P(x, F + y));
        u = [Math.cos(e.b), -Math.sin(e.b)];
      } else if (e && e.k == 2) {
        pts = [P(10.4, 0.64), P(14.6, 0.64)];
        u = [Math.cos(e.b), -Math.sin(e.b)];
      } else if (e && e.k === 0) {
        pts = [P(0.3, F), P(1.5, F), P(4.4, F - 2.75)];
        u = [Math.cos(e.b), -Math.sin(e.b)];
      } else if (s.ld) {
        const [x, y, z] = s.ld,
          d = Math.hypot(s.x - x, s.z - z) || 1;
        u = [(s.x - x) / d, (s.z - z) / d];
        pts = [
          [x, y, z],
          [x + u[0] * 1.15, y, z + u[1] * 1.15],
          [x + u[0] * 1.5, 0.5, z + u[1] * 1.5],
        ];
        const a = -Math.atan2(u[1], u[0]),
          g = new T.Group();
        g.position.set(x - s.x, 0, z - s.z);
        g.rotation.y = a;
        s.g.add(g);
        const w = '#8b7355',
          L = [];
        for (const v of [0.3, -0.3]) L.push([box, w, 1.36, y / 2 + 0.1, v, 0.07, y + 1, 0.07]);
        for (let i = 0; i < 9; i++) L.push([box, '#a58c68', 1.36, 0.25 + i * 0.37, 0, 0.06, 0.05, 0.6]);
        const m = new T.Mesh(fuse(L), rigM);
        m.castShadow = true;
        g.add(m);
      } else pts = [[s.x, 0.64, s.z]];
      return (s.qp = { pts, u });
    },
    folk(s) {
      if (s.crew) return;
      const q = G.quay(s),
        r = Math.random(),
        n = r < 0.4 ? 1 : r < 0.76 ? 2 : 3,
        pool = [...TYPES8].sort(() => Math.random() - 0.5),
        l = pool.slice(0, n);
      if (l.includes('fridge') && n > 2)
        l.splice(
          l.findIndex((x) => x != 'fridge'),
          1,
        );
      const a = q.u ? -Math.atan2(q.u[1], q.u[0]) : Math.random() * 6.3;
      s.crew = l.map((t, i) => {
        const p = mkP(t),
          o = (i - (l.length - 1) / 2) * 0.95,
          c = q.pts[0];
        p.wx = [c[0] + Math.sin(a) * o, c[1] + HIP, c[2] + Math.cos(a) * o];
        p.root.position.set(...p.wx);
        p.root.rotation.y = a;
        p.a = a;
        p.s = s;
        p.seat = i;
        p.mine = 0;
        p.grip = 1;
        G.set.add(p.root);
        G.ppl.push(p);
        return p;
      });
    },
    unfolk(s) {
      s.crew?.forEach((p) => {
        if (!p.mine) {
          p.root.removeFromParent();
          G.ppl.splice(G.ppl.indexOf(p), 1);
        }
      });
      s.crew = null;
    },
    mark() {
      G.stops.forEach((s) => {
        const v = G.goal.includes(s);
        s.g.visible = !s.only || !!G.tour;
        s.beam.visible = s.ring.visible = v;
        s.man.visible = false;
        const c = G.pass ? 0x57e08a : 0xffd34d;
        s.beam.material.color.set(c);
        s.ring.material.color.set(c);
      });
      G.arrow.children.forEach((m) => m.material.color.set(G.pass ? 0x57e08a : 0xffd34d));
    },
    // ---- coming alongside
    dockAt(k, s) {
      const b = G.berth(s),
        q = G.quay(s),
        Q = G.hand,
        { E, u } = b,
        me = [G.x, G.z, G.a],
        to = Q ? Q.to : [b.x, b.z, b.a],
        kf = !to ? null : Q ? [me, to] : G.slide(me, b) || [me, to],
        tm = kf && G.timing(kf);
      G.push = 0;
      G.dk = { k, s, u, E, pts: q.u ? q.pts : [q.pts[0], E], t: 0, to, kf, tm, dur: tm ? tm.reduce((a, b) => a + b, 0) : 0 };
      G.mo = null;
      {
        const w = Q?.miss || 0,
          C = G.crew();
        C.forEach((p, i) => {
          p.slip = w && Math.random() < (i ? w : Math.max(w * 1.25, 0.4)) ? (k == 'land' ? 'out' : 'in') : 0;
        });
        if (Q?.best && G.pass) {
          G.pass.mood = Math.min(100, G.pass.mood + 8);
          G.pay(50, 0, 'Tip for tidy parking');
          G.ding([700, 900, 1100], 0.07);
          G.say('Bisai! Perfect parking, tip $0.50', 2.2);
        }
      }
      // watch from the side, where the bow meets the jetty
      const c = [E[0] + u[0] * 2.4, E[2] + u[1] * 2.4],
        R = narrow() ? 14 : 9.5,
        A0 = Math.atan2(u[1], u[0]);
      let v = null;
      for (const o of [1.05, -1.05, 0.75, -0.75, 1.35, -1.35, 0.45, -0.45, 1.7, -1.7]) {
        const x = c[0] + Math.cos(A0 + o) * R,
          z = c[1] + Math.sin(A0 + o) * R;
        if (room(x, z) > 0.8 && room(c[0] + Math.cos(A0 + o) * R * 0.55, c[1] + Math.sin(A0 + o) * R * 0.55) > 0.3) {
          v = [x, narrow() ? 5.2 : 3.7, z];
          break;
        }
      }
      G.shotc = v ? { p: v, l: [c[0], narrow() ? 2.7 : 1.6, c[1]] } : null;
    },
    land(s) {
      if (G.dk) return;
      G.dockAt('land', s);
      G.crew().forEach((p, i) => {
        p.d = G.dk.dur + 0.2 + i * 0.8;
      });
      const p = G.pass,
        m = p.mood;
      G.talk(p.crew[0], m > 68 ? 'ok' : m > 36 ? 'meh' : 'angry', 1);
    },
    dock(dt) {
      const D = G.dk;
      D.t += dt;
      G.sp1 = G.vx = G.vz = 0;
      G.tr = (G.tr || 0) * Math.pow(0.8, dt * 60);
      if (D.kf && !D.in) {
        [G.x, G.z, G.a] = G.along(D, Math.min(D.t, D.dur));
        if (D.t >= D.dur) {
          D.in = 1;
          G.W.tv += 0.3;
          ringAt(D.E[0], D.E[2], 0.05);
        }
      }
      const C = G.crew();
      if (D.k == 'board') {
        const wet = (p) => p.st == 'fall' || p.st == 'swim';
        if (C.every((p) => p.st == 'sit' || wet(p)) || D.t > 24) {
          for (const p of C) if (p.st != 'sit' && !wet(p)) G.seatIn(p);
          G.push = G.auto ? 2.2 : 1.5;
          G.off0 = [G.x, G.z];
          G.dk = null;
          G.shotc = null;
          if (!G.hint && SV.met) {
            G.hint = 1;
            G.say(
              matchMedia('(pointer:coarse)').matches
                ? 'Tap “Give life jackets” before you go!'
                : 'Press J to hand out life jackets before you go!',
              5,
            );
          }
          if (SV.ex.auto) G.jackets();
        }
      } else {
        for (const p of C)
          if (p.st == 'sit' && (p.d -= dt) < 0) {
            p.go = 'out';
            p.path = [...D.pts].reverse().map((q) => [...q]);
            const l = p.path[p.path.length - 1];
            l[0] += (p.seat - 0.5) * 0.7;
            if (p.n == 'fridge') {
              G.cargo.visible = false;
              p.prop.visible = true;
            }
            p.st = 'deck';
            p.dir = 1;
            p.dx = (SEAT[p.seat] || SEAT[3])[0] + 0.5;
          }
        if (C.every((p) => p.st != 'sit' && p.st != 'deck' && p.st != 'hop' && p.st != 'fall' && p.st != 'swim') || D.t > 26) {
          const s = D.s;
          G.push = G.auto ? 2.2 : 1.5;
          G.off0 = [G.x, G.z];
          G.dk = null;
          G.shotc = null;
          C.forEach((p) => {
            p.mine = 0;
            p.gone = 1;
          });
          G.paid(s);
        }
      }
    },
    out(p) {
      if (p.root.parent !== G.set) {
        G.bo.updateMatrixWorld();
        p.root.getWorldPosition(pv);
        G.set.add(p.root);
        p.root.position.copy(pv);
        p.a = G.a;
        p.root.rotation.set(0, p.a, 0);
      }
    },
    hop(p, to, dur = 0.62) {
      G.out(p);
      p.st = 'hop';
      p.ht = 0;
      p.h = p.root.position.toArray();
      p.hto = to;
      p.hd = dur;
      G.ding([300 + p.F.p * 0.3, 420 + p.F.p * 0.4], 0.035);
    },
    seatIn(p) {
      p.st = 'sit';
      p.t = 0;
      p.grip = 1;
      G.bo.add(p.root);
      const s = SEAT[p.seat] || SEAT[3];
      p.root.position.set(s[0], 0.79, s[1]);
      p.root.rotation.set(0, 0, 0);
      if (p.n == 'fridge') {
        p.prop.visible = false;
        const c = SEAT[Math.min(3, G.crew().length)];
        G.cargo.position.set(c[0], 1.02, c[1]);
        G.cargo.visible = true;
      }
    },
    // ---- life jackets
    need() {
      return G.crew().filter((p) => p.st == 'sit' && !p.jacket && !p.jw);
    },
    jackets() {
      const l = G.need();
      if (!l.length || G.busy()) return;
      l.forEach((p, i) => {
        const f = G.fj.find((f) => f.t >= 1 && !f.p);
        if (!f) return;
        p.jw = 1;
        f.p = p;
        f.t = -i * 0.22;
        f.m.visible = false;
      });
      G.pass.nj = 0;
      G.ding([560, 700], 0.05);
    },
    act() {
      if (!G.on || G.paused) return;
      if (G.wk) G.tap();
      else if (!TX.win()) G.jackets();
    },
    // ---- the boat on the water: a heavy spring for roll, pitch and heave
    float(dt, t, v, pt) {
      const W = G.W,
        g = G.bo,
        c = Math.cos(G.a),
        s = -Math.sin(G.a);
      if (G.wk) return G.wreck(dt, t);
      const H = (u, w) => waveH(G.x + c * u - s * w, G.z + s * u + c * w),
        b = H(3.8, 0),
        st = H(-3.8, 0),
        p = H(0, 1),
        l = H(0, -1),
        f = 1 / (1 + v * 0.06),
        C = G.crew(),
        n = C.filter((q) => q.st == 'sit').length;
      let bias = 0;
      for (const q of C) if (q.st == 'sit') bias += (SEAT[q.seat]?.[1] || 0) * 0.045;
      if (G.cargo.visible) bias += G.cargo.position.z * 0.2;
      bias += (1 - G.hull / 100) * 0.1;
      const eY = (b + st + p + l) / 4,
        eP = Math.atan2(b - st, 7.6) * f + pt,
        eR = -Math.atan2(p - l, 2) * 0.8 * f,
        load = 1 + 0.06 * n + (G.cargo.visible ? 0.14 : 0),
        k = calm ? 0.55 : 1,
        m = (G.tour ? 0.005 : 0.0135) * G.tr * v * load * k * G.sp0.sta + bias * 0.35,
        wr = 8.6,
        z = G.tour ? 0.4 : calm ? 0.3 : 0.115;
      let h = dt;
      while (h > 0) {
        const d = Math.min(h, 1 / 90);
        h -= d;
        W.pr += (wr * (m - Math.sin(2.6 * (W.ph - eR)) / 2.6) - 2 * z * 2.93 * W.pr) * d;
        W.ph += W.pr * d;
        W.tv += (13 * (eP - W.th) - 1.25 * W.tv) * d;
        W.th += W.tv * d;
        W.yv += (22 * (eY - W.y) - 2.1 * W.yv) * d;
        W.y += W.yv * d;
      }
      W.th = Math.max(-0.42, Math.min(0.42, W.th));
      W.y = Math.max(-0.7, Math.min(1.1, W.y));
      W.jolt *= Math.exp(-3.2 * dt);
      if (!G.tour && !calm && v > 8 && Math.random() < dt * (v - 6.5) * WV.A * 0.3) {
        W.tv += 0.55 + Math.random() * 0.5;
        W.yv += 1.3 + v * 0.05;
        W.pr += (Math.random() - 0.5) * 1.1;
        W.jolt = Math.max(W.jolt, 0.13);
        G.noise(0.18, 320, 0.06);
      }
      if (G.tour) W.ph = Math.max(-0.2, Math.min(0.2, W.ph));
      else if (Math.abs(W.ph) > 1.24) return G.capsize();
      g.position.set(G.x, -0.06 + W.y + Math.min(0.22, v * 0.011) + 0.42 * Math.abs(Math.sin(W.ph)) - (1 - G.hull / 100) * 0.16, G.z);
      g.rotation.order = 'YXZ';
      g.rotation.set(W.ph, G.a, W.th);
      const wet = Math.max(0, 45 - G.hull) / 45;
      G.bilge.visible = wet > 0.03;
      if (wet > 0.03) {
        G.bilge.position.y = 0.2 + wet * 0.34;
        G.bilge.rotation.set(-W.ph * 0.8, 0, -W.th * 0.8);
      }
    },
    hit(v, k = 1, u = null, sd = 0) {
      if (G.tour || G.clock < G.hitT) return;
      G.hitT = G.clock + 0.55;
      const W = G.W,
        s = Math.random() < 0.5 ? -1 : 1;
      W.pr += s * v * 0.062 * k;
      W.tv += (Math.random() - 0.3) * v * 0.05;
      W.yv += v * 0.05;
      W.jolt = Math.min(1.1, v * 0.05 * k);
      const d = Math.max(0, (v - 3.5) * 1.7 * k) * G.sp0.arm * (G.race ? 0.6 : 1);
      G.hull = Math.max(0, G.hull - d);
      SV.hull = Math.max(1, G.hull);
      G.showScars(u, sd);
      G.noise(0.3, 260, 0.16);
      G.buzz(Math.min(90, (20 + v * 2) | 0));
      if (G.pass) {
        G.pass.mood -= 4 + v * 0.9;
        G.talk(pick1(G.crew()), 'bump', 1);
      }
      let n = Math.min(9, (d / 2.5) | 0);
      for (const q of G.deb) {
        if (n <= 0) break;
        if (q.t < 2) continue;
        n--;
        q.t = 0;
        q.m.visible = true;
        q.m.position.set(G.x + Math.cos(G.a) * 4, 0.9, G.z - Math.sin(G.a) * 4);
        q.v = [(Math.random() - 0.5) * 7, 3 + Math.random() * 5, (Math.random() - 0.5) * 7];
      }
      ringAt(G.x, G.z, 0.2);
      if (G.hull <= 0) G.sink();
      else if (v > 14 && k == 1 && !G.race && !G.busy() && Math.random() < 0.55 && G.crew().some((p) => p.st == 'sit'))
        G.over1(pick1(G.crew().filter((p) => p.st == 'sit')), 4.5);
      else if (d > 3) G.say(G.hull < 30 ? 'She’s falling apart! Find a workshop' : `Crunch! Hull ${Math.round(G.hull)}%`, 1.8);
    },
    // ---- overboard
    fallOff(p, up = 1, fw = 0) {
      const W = G.W,
        s = Math.sign(W.ph) || (Math.random() < 0.5 ? -1 : 1),
        rx = Math.sin(G.a),
        rz = Math.cos(G.a);
      G.out(p);
      if (p.n == 'fridge') {
        G.cargo.visible = false;
        p.prop.visible = true;
      }
      p.st = 'fall';
      p.t = 0;
      p.v = [
        G.vx * 0.5 + rx * s * (2.6 + Math.random() * 1.6),
        (3.4 + Math.random() * 1.4) * up,
        G.vz * 0.5 + rz * s * (2.6 + Math.random() * 1.6),
      ];
      p.sp = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 4);
      p.bt = Math.random() * 3;
      if (fw) p.v = [Math.cos(G.a) * fw + rx * s * 1.4, 5.6, -Math.sin(G.a) * fw + rz * s * 1.4];
      PH.flop(p);
    },
    over1(p, fw = 0) {
      G.fell++;
      G.pass.fell++;
      G.pass.mood -= 22;
      G.fallOff(p, 1, fw);
      G.talk(p, 'fall', 1);
      G.shake = Math.max(G.shake, 0.25);
      const n = G.wet().length;
      G.say(n > 1 ? `${n} passengers overboard! Go back!` : 'Passenger overboard! Go back!', 2.6);
    },
    capsize() {
      if (G.wk || G.tour) return;
      const s = Math.sign(G.W.ph) || 1;
      G.caps++;
      G.pay(-100, 0, 'Flipped the boat');
      G.hull = Math.max(8, G.hull - 14 * G.sp0.arm);
      G.showScars();
      if (G.pass) G.pass.mood -= 24;
      G.wk = { k: 'flip', ph: 'roll', t: 0, n: 0, s, j: 0 };
      G.dump();
      G.splash(G.x, G.z, 2.4);
      G.say('Tabalik! There go your coins', 2.6);
    },
    sink() {
      if (G.wk) return;
      G.sunk++;
      if (G.pass) G.pass.mood -= 30;
      G.wk = { k: 'sink', ph: 'down', t: 0, s: 1, n: 0, j: 0 };
      G.dump();
      G.splash(G.x, G.z, 1.6);
      G.say('She’s going down! Glug glug…', 2.6);
    },
    dump() {
      G.bub.forEach((b) => {
        b.e.remove();
        b.p.bb = null;
      });
      G.bub = [];
      for (const p of G.crew()) if (p.st == 'sit') G.fallOff(p, 1.15);
      const k = G.skp;
      k.root.visible = true;
      G.bo.add(k.root);
      k.root.position.set(-3.42, 0.85, -0.5);
      k.st = 'sit';
      G.fallOff(k, 1.3);
      G.sp1 = G.vx = G.vz = 0;
      G.wk.u = !!(G.keys.up || G.padUp);
      G.buzz([90, 50, 140]);
      setTimeout(() => G.wk && G.talk(pick1([...G.crew(), k]), 'flip', 1), 1500);
      G.splash(G.x + 1.5, G.z + 1, 1);
    },
    tap() {
      const w = G.wk;
      if (!w || w.ph != 'up') return;
      w.n++;
      w.j = 0.34;
      G.ding([240 + w.n * 60], 0.09, 'triangle');
      ringAt(G.x, G.z, 0.16);
    },
    wreck(dt, t) {
      const w = G.wk,
        W = G.W,
        g = G.bo;
      w.t += dt;
      w.j *= Math.exp(-5 * dt);
      let y = waveH(G.x, G.z),
        th = 0;
      const ez = (k) => k * k * (3 - 2 * k);
      if (w.k == 'flip') {
        if (w.ph == 'roll') {
          W.ph += (Math.PI * w.s - W.ph) * Math.min(1, dt * 4.6);
          y += 0.5 * Math.min(1, w.t);
          if (w.t > 1.2) {
            w.ph = 'up';
            w.t = 0;
          }
        } else if (w.ph == 'up') {
          W.ph = Math.PI * w.s + Math.sin(t * 1.9) * 0.07 + w.j * w.s * 1.6;
          y += 0.5 + w.j * 0.5;
          th = Math.sin(t * 1.4) * 0.05;
          const u = !!(G.keys.up || G.padUp);
          if (u && !w.u) G.tap();
          w.u = u;
          if (w.n >= 6 || w.t > 18) {
            w.ph = 'back';
            w.t = 0;
            G.ding([400, 600, 900], 0.08);
            G.splash(G.x, G.z, 1.8);
          }
        } else if (w.ph == 'back') {
          const k = Math.min(1, w.t / 0.8);
          W.ph = Math.PI * w.s * (1 + ez(k));
          y += 0.5 * (1 - k) + Math.sin(k * Math.PI) * 1.5;
          if (k >= 1) {
            W.ph = 0;
            W.pr = -w.s * 3.4;
            W.y = y;
            w.ph = 'climb';
            w.t = 0;
            w.cl = 0.35;
            G.splash(G.x, G.z, 1.4);
          }
        }
      } else {
        if (w.ph == 'down') {
          const k = Math.min(1, w.t / 2.6);
          th = 0.62 * ez(Math.min(1, k * 1.6));
          y -= 4.4 * k * k;
          if (Math.random() < dt * 14) G.splash(G.x + (Math.random() - 0.5) * 4, G.z + (Math.random() - 0.5) * 4, 0.25);
          if (k >= 1 && !w.c) {
            w.c = 1;
            G.paused = true;
            G.hush();
            G.card(
              'Karam tia! Your boat sank',
              'A boat maker paddles over with a hammer, a roll of tape and a very long lecture about steering.',
              [
                [
                  SV.cash >= 1000
                    ? 'Tow and tape: $10.00'
                    : SV.cash
                      ? `Tow and tape: all you have, ${money(SV.cash)}`
                      : 'Tow and tape: on the house',
                  () => {
                    G.paused = false;
                    cv.focus();
                    G.pay(-1000, 0, 'Tow and tape');
                    G.hull = SV.hull = 55;
                    G.showScars();
                    G.tape();
                    w.ph = 'rise';
                    w.t = 0;
                    G.splash(G.x, G.z, 2);
                    G.ding([300, 450, 700], 0.1);
                  },
                ],
              ],
              `Boats sunk today: ${G.sunk}`,
            );
            $('gk').hidden = true;
          }
        } else if (w.ph == 'rise') {
          const k = Math.min(1, w.t / 0.8);
          y += -4.4 * (1 - ez(k)) + Math.sin(k * Math.PI) * 1.1;
          W.ph = 0;
          if (k >= 1) {
            W.pr = 2.4;
            W.y = y;
            w.ph = 'climb';
            w.t = 0;
            w.cl = 0.35;
          }
        }
      }
      if (w.ph == 'climb') {
        const o = G.wk;
        G.wk = null;
        const pr = W.pr;
        G.float(dt, t, 0, 0);
        W.pr = Math.abs(W.ph) > 0.8 ? pr * 0.3 : W.pr;
        G.wk = o;
        w.cl -= dt;
        if (w.cl < 0) {
          const n = [G.skp, ...G.crew()].find((p) => p.st == 'swim');
          if (n) {
            w.cl = 0.42;
            G.haul(n);
          } else if (![G.skp, ...G.crew()].some((p) => p.st == 'fall' || p.st == 'hop' || p.st == 'swim') || w.t > 12) {
            for (const p of G.crew()) if (p.st != 'sit') G.seatIn(p);
            G.skp.root.visible = false;
            G.skp.st = 'off';
            G.wk = null;
            G.say(G.crew().length ? 'Everyone back aboard. Nobody saw that, right?' : 'Back on your feet. Nobody saw that, right?', 3);
            if (G.crew()[0]) G.talk(pick1(G.crew()), 'back', 1);
            else G.bc = 0;
          }
        }
        return;
      }
      g.position.set(G.x, -0.06 + y, G.z);
      g.rotation.order = 'YXZ';
      g.rotation.set(W.ph, G.a, th);
      G.bilge.visible = false;
    },
    haul(p) {
      p.go = 'seat';
      G.hop(p, null, 0.7);
      G.splash(p.root.position.x, p.root.position.z, 0.4);
    },
    // ---- everyone's movements, every frame
    people(dt, t) {
      PH.step(dt);
      PH.toysShow();
      const W = G.W,
        v = Math.hypot(G.vx, G.vz),
        eff = G.wk ? 0 : Math.abs(W.ph) * 0.95 + Math.abs(W.pr) * 0.17 + W.jolt;
      G.eff = eff;
      for (const p of [...G.ppl, G.skp]) {
        if (p.doll && p.st != 'fall') PH.drop(p);
        if (p.loose && p.st != 'fall' && p.st != 'swim') PH.give(p);
        if (p.st == 'off') continue;
        const r = p.root;
        if (p.st == 'wait') {
          const far = (r.position.x - cam.position.x) ** 2 + (r.position.z - cam.position.z) ** 2 > (small ? 2.9e4 : 6.8e4);
          r.visible = !far;
          if (far) continue;
        } else if (!r.visible && p !== G.skp) r.visible = true;
        const k = Math.min(1, dt * 10),
          q = t * 1.9 + p.sd;
        p.t += dt;
        if (p.vt > 0) {
          p.vt = Math.max(0, p.vt - dt * 2.4);
          p.vest.scale.setScalar(1 + Math.sin(p.vt * Math.PI * 3) * 0.35 * p.vt);
        }
        if (p.st == 'wait') {
          const d = Math.hypot(G.x - r.position.x, G.z - r.position.z),
            near = d < 75 && !G.pass,
            j = near ? Math.abs(Math.sin(t * 5 + p.sd)) * 0.12 : 0;
          r.position.y = p.wx[1] + j;
          pose(
            p,
            p.n == 'fridge'
              ? { a0: 2.95, a1: 2.95, o0: 0.22, o1: 0.22, sd: Math.sin(q) * 0.07 }
              : near
                ? { a1: 2.75 + Math.sin(t * 9 + p.sd) * 0.35, o1: 0.35, m: 0.03, ht: Math.sin(q) * 0.2 }
                : { ht: Math.sin(q * 0.6) * 0.5, a1: p.n == 'office' ? 0.1 : 0.05, a0: p.n == 'office' ? 2.35 : 0.1, ln: 0.02 },
            k,
          );
          if (near && d < 40 && p.seat == 0 && Math.random() < dt * 0.22) G.talk(p, 'wait');
        } else if (p.st == 'queue') {
          if ((p.d -= dt) < 0) {
            p.st = 'walk';
            p.go = 'in';
            p.path = G.dk ? G.dk.pts.map((q) => [...q]) : [];
            p.i = 1;
            if (p.path.length < 2) p.i = 0;
          }
          pose(p, { m: 0.02 }, k);
        } else if (p.st == 'walk') {
          const g = p.path[p.i];
          if (!g) {
            if (p.go == 'in' && p.slip && G.dk) {
              p.go = 'miss';
              const u = G.dk.u;
              G.hop(p, [r.position.x + u[0] * 1.7, 0.35, r.position.z + u[1] * 1.7], 0.5);
            } else if (p.go == 'in') ((p.go = 'bow'), G.hop(p, null, 0.5));
            else {
              p.st = 'bye';
              p.t = 0;
            }
          } else {
            const tx = g[0],
              ty = g[1] + HIP,
              tz = g[2],
              dx = tx - r.position.x,
              dy = ty - r.position.y,
              dz = tz - r.position.z,
              hz = Math.hypot(dx, dz),
              L = Math.hypot(hz, dy),
              cl = Math.abs(dy) > hz * 1.6 && Math.abs(dy) > 0.4,
              sp = (cl ? 2.5 : p.n == 'nini' ? 2.7 : 3.3) * (p.n == 'fridge' ? 0.8 : 1) * dt;
            if (L <= sp) {
              r.position.set(tx, ty, tz);
              p.i++;
            } else {
              const f = sp / L;
              r.position.x += dx * f;
              r.position.y += dy * f;
              r.position.z += dz * f;
            }
            if (hz > 0.05 && !cl) p.a += angD(p.a, -Math.atan2(dz, dx)) * Math.min(1, dt * 9);
            r.rotation.set(0, p.a, 0);
            const w = p.t * 11,
              s = Math.sin(w),
              fr = p.n == 'fridge';
            pose(
              p,
              cl
                ? { a0: 2.5 + s * 0.5, a1: 2.5 - s * 0.5, l0: 0.7 + s * 0.5, l1: 0.7 - s * 0.5, s0: -1, s1: -1, ln: -0.1 }
                : {
                    l0: s * 0.75,
                    l1: -s * 0.75,
                    s0: -Math.max(0, -Math.cos(w)) * 1.1,
                    s1: -Math.max(0, Math.cos(w)) * 1.1,
                    a0: fr ? 2.95 : -s * 0.7,
                    a1: fr ? 2.95 : s * 0.7,
                    o0: fr ? 0.22 : 0.1,
                    o1: fr ? 0.22 : 0.1,
                    sd: Math.sin(w) * (fr ? 0.16 : 0.06),
                    ln: -0.08,
                  },
              Math.min(1, dt * 18),
            );
          }
        } else if (p.st == 'hop') {
          p.ht = Math.min(1, p.ht + dt / p.hd);
          if (p.go == 'miss' && p.ht > 0.6) {
            G.miss(p);
            continue;
          }
          const u = p.ht;
          let T0;
          if (p.go == 'seat') {
            const s = SEAT[p.seat] || SEAT[3];
            G.bo.updateMatrixWorld();
            if (p === G.skp) pv.set(-3.42, 0.85, -0.5);
            else pv.set(s[0], 0.79, s[1]);
            G.bo.localToWorld(pv);
            T0 = [pv.x, pv.y, pv.z];
          } else if (p.go == 'bow') {
            G.bo.updateMatrixWorld();
            pv.set(BOW, G.deckY(BOW, SV.fit.boat) + HIP, 0);
            G.bo.localToWorld(pv);
            T0 = [pv.x, pv.y, pv.z];
          } else T0 = p.hto;
          const h = p.h,
            ar = 0.75 + Math.hypot(T0[0] - h[0], T0[2] - h[2]) * 0.13;
          r.position.set(h[0] + (T0[0] - h[0]) * u, h[1] + (T0[1] - h[1]) * u + ar * 4 * u * (1 - u), h[2] + (T0[2] - h[2]) * u);
          if (Math.hypot(T0[0] - h[0], T0[2] - h[2]) > 0.4)
            p.a += angD(p.a, -Math.atan2(T0[2] - h[2], T0[0] - h[0])) * Math.min(1, dt * 12);
          r.rotation.set(0, p.a, 0);
          pose(p, { a0: 2.5, a1: 2.5, o0: 0.6, o1: 0.6, l0: 1.1, l1: 0.5, s0: -1.3, s1: -0.9, m: 0.05 }, Math.min(1, dt * 16));
          if (u >= 1) {
            if (p.go == 'seat') {
              if (p === G.skp) {
                p.st = 'off';
                r.visible = false;
              } else {
                const back = p.was;
                G.seatIn(p);
                p.was = 0;
                if (back && !G.wk) {
                  G.talk(p, 'back', 1);
                  G.ding([500, 700], 0.06);
                }
              }
              W.pr += (SEAT[p.seat]?.[1] > 0 ? 1 : -1) * (p.n == 'fridge' ? 1.5 : 0.75);
              W.yv -= 0.9;
              ringAt(G.x, G.z, 0.07);
            } else if (p.go == 'bow') {
              p.st = 'deck';
              p.dir = -1;
              p.dx = BOW;
              G.bo.add(r);
              W.tv -= 0.3;
              G.ding([180], 0.03, 'triangle');
            } else {
              p.st = 'walk';
              p.i = 1;
            }
          }
        } else if (p.st == 'deck') {
          if (G.deck(p, dt, SV.fit.boat)) {
            if (p.dir < 0) {
              p.go = 'seat';
              G.hop(p, null, 0.34);
            } else {
              const E = G.dk?.E || [r.position.x, 1, r.position.z];
              if (p.slip == 'out') {
                G.bo.updateMatrixWorld();
                pv.set(BOW + 1.3, 0.3, 0);
                G.bo.localToWorld(pv);
                p.go = 'miss';
                G.hop(p, [pv.x, 0.3, pv.z], 0.55);
              } else {
                p.go = 'out';
                G.hop(p, [E[0], E[1] + HIP, E[2]], 0.45);
              }
              W.tv += 0.25;
            }
          }
        } else if (p.st == 'sit') {
          const e = Math.max(0, Math.min(1, (eff - 0.2) / 0.42)),
            sh = Math.sin(t * 19 + p.sd) * 0.07 * e;
          p.fr = e;
          const dz = G.diz > 7 ? 1 : 0;
          pose(
            p,
            {
              l0: 1.45,
              l1: 1.45,
              s0: -1.45,
              s1: -1.4,
              a0: 0.75 + e * 1.95 + sh * 3,
              a1: 0.75 + e * 1.95 - sh * 3,
              o0: 0.12 + e * 0.5,
              o1: 0.12 + e * 0.5,
              sd: -W.ph * 0.55 + sh,
              ln: -W.th * 0.7 + (dz ? -0.35 : 0.03) + Math.sin(q * 0.7) * 0.03,
              ht: e ? sh * 3 : Math.sin(q * 0.55) * 0.55,
              hd: dz ? -0.3 : 0,
              m: p.bb ? 0.018 + Math.abs(Math.sin(t * 15)) * 0.045 : e > 0.45 ? 0.062 : 0.012,
            },
            Math.min(1, dt * 13),
          );
          if (p.prop && p.n == 'ayam') {
            p.prop.rotation.z = Math.sin(t * (3 + e * 22)) * (0.08 + e * 0.4);
            p.prop.position.y = 0.18 + Math.abs(Math.sin(t * (2 + e * 13))) * (0.02 + e * 0.14);
          }
          if (p.n == 'nelayan') p.prop.rotation.z = Math.sin(t * (2 + e * 20)) * (0.06 + e * 0.5);
          if (!G.busy() && !G.tour) {
            const th = 0.77 + (p.sd % 0.1);
            p.grip = Math.min(1, p.grip + (eff > th ? -dt * (1.1 + (eff - th) * 6) : dt * 0.3));
            if (p.grip <= 0) G.over1(p);
          }
        } else if (p.st == 'fall' && p.doll) PH.show(p, dt);
        else if (p.st == 'fall') {
          const a = p.v;
          a[1] -= 9.8 * dt;
          r.position.x += a[0] * dt;
          r.position.y += a[1] * dt;
          r.position.z += a[2] * dt;
          r.rotation.set(0, p.a, r.rotation.z + p.sp * dt);
          pose(
            p,
            {
              a0: 2.7 + Math.sin(t * 28) * 0.5,
              a1: 2.7 - Math.sin(t * 28) * 0.5,
              o0: 0.7,
              o1: 0.7,
              l0: 0.6 + Math.sin(t * 22) * 0.7,
              l1: 0.6 - Math.sin(t * 22) * 0.7,
              s0: -0.8,
              s1: -0.8,
              m: 0.075,
            },
            Math.min(1, dt * 20),
          );
          if (r.position.y < waveH(r.position.x, r.position.z) + 0.1 && a[1] < 0) {
            p.st = 'swim';
            p.t = 0;
            G.splash(r.position.x, r.position.z, p.n == 'fridge' ? 1.7 : 1);
            if (room(r.position.x, r.position.z) < 0.8) {
              let k = cell(r.position.x, r.position.z);
              if (k >= 0) {
                const [x, z] = cellXY(k);
                r.position.x = x;
                r.position.z = z;
              }
            }
          }
        } else if (p.st == 'swim') {
          const J = p.jacket,
            h = waveH(r.position.x, r.position.z);
          p.v[0] *= Math.exp(-2 * dt);
          p.v[2] *= Math.exp(-2 * dt);
          if (p.mine && !G.wk) {
            const dx = G.x - r.position.x,
              dz = G.z - r.position.z,
              d = Math.hypot(dx, dz);
            if (d < 26 && d > 3) {
              const f = ((J ? 2.2 : 1.3) * dt) / d;
              p.v[0] += dx * f;
              p.v[2] += dz * f;
            }
          }
          const nx = r.position.x + p.v[0] * dt,
            nz = r.position.z + p.v[2] * dt;
          if (room(nx, nz) > 0.6) {
            r.position.x = nx;
            r.position.z = nz;
          }
          const y = h - (J ? 0.3 : 0.52 + 0.2 * Math.sin(t * 2.7 + p.sd));
          r.position.y += (y - r.position.y) * Math.min(1, dt * 6);
          p.a += angD(p.a, -Math.atan2(G.z - r.position.z, G.x - r.position.x)) * Math.min(1, dt * 3);
          r.rotation.set(Math.sin(t * 2 + p.sd) * 0.16, p.a, Math.sin(t * 2.6 + p.sd) * 0.12);
          const s = Math.sin(t * (J ? 6 : 13) + p.sd);
          pose(
            p,
            {
              a0: J ? 2.6 + s * 0.4 : 2.5 + s * 0.8,
              a1: J ? 1.1 + s * 0.25 : 2.5 - s * 0.8,
              o0: 0.45,
              o1: J ? 0.9 : 0.45,
              l0: s * 0.5,
              l1: -s * 0.5,
              s0: -0.5,
              s1: -0.5,
              m: p.bb ? 0.02 + Math.abs(Math.sin(t * 15)) * 0.05 : J ? 0.02 : 0.055,
              ht: s * 0.2,
            },
            Math.min(1, dt * 12),
          );
          if (p.bk) PH.melt(p, dt);
          if (p.slip == 'out' && G.dk) {
            if (p.t > 1.3) {
              const E = G.dk.E;
              p.slip = 0;
              p.go = 'out';
              p.mad = 1;
              G.splash(r.position.x, r.position.z, 0.5);
              G.hop(p, [E[0], E[1] + HIP, E[2]], 0.9);
            }
            continue;
          }
          p.slip = 0;
          if (p.mine && !G.wk) {
            const d = Math.hypot(G.x - r.position.x, G.z - r.position.z);
            if (Math.random() < dt * 0.4) G.talk(p, J ? 'swim' : Math.random() < 0.5 ? 'glug' : 'swim');
            if (!G.busy() && d < 5.4 && v < 8 && !G.crew().some((o) => o.st == 'hop')) {
              p.was = 1;
              G.haul(p);
            } else if (d < 14 && v >= 8 && G.msgT < 0.2) G.say('Slow down to pull them in', 0.6);
            if (p.t > (J ? 55 : 32) && G.cop.k != 'fetch' && !G.busy()) G.fetch();
          }
        } else if (p.st == 'bye') {
          const an = p.mad;
          p.a += dt * (p.t < 0.5 ? 6 : 0);
          r.rotation.y = p.a;
          pose(
            p,
            p.n == 'fridge' ? { a0: 2.95, a1: 2.95 } : { a1: 2.6 + Math.sin(t * (an ? 16 : 8)) * 0.4, o1: 0.3, m: an ? 0.05 : 0.02 },
            k,
          );
          if (p.t > 4.5) {
            r.removeFromParent();
            G.ppl.splice(G.ppl.indexOf(p), 1);
          }
        } else if (p.st == 'rescued') {
          pose(p, { l0: 1.45, l1: 1.45, s0: -1.45, s1: -1.45, a0: 0.7, a1: 0.7 }, k);
        }
      }
      // jackets in the air
      for (const f of G.fj)
        if (f.p) {
          f.t += dt * 1.9;
          if (f.t < 0) continue;
          const p = f.p;
          if (p.st != 'sit') {
            f.p = null;
            f.t = 9;
            f.m.visible = false;
            p.jw = 0;
            continue;
          }
          f.m.visible = true;
          G.bo.updateMatrixWorld();
          pv.set(-0.75, 0.95, 0);
          G.bo.localToWorld(pv);
          p.root.getWorldPosition(pv2);
          const u = Math.min(1, f.t);
          f.m.position.lerpVectors(pv, pv2, u);
          f.m.position.y += 1.5 * 4 * u * (1 - u) * 0.6;
          f.m.rotation.set(u * 9, G.a, u * 6);
          if (u >= 1) {
            f.m.visible = false;
            f.p = null;
            f.t = 9;
            p.jacket = 1;
            p.jw = 0;
            p.vest.visible = true;
            p.vt = 1;
            G.ding([700, 940], 0.05);
            if (!G.need().length) {
              G.pass.mood = Math.min(100, G.pass.mood + 6);
              G.talk(p, 'jkt', 1);
            }
          }
        }
      for (const d of G.deb)
        if (d.t < 8 && PH.J) {
          if (!d.r) PH.plank(d);
          d.t += dt * 0.7;
          if (!d.r) {
            d.t = 9;
            d.m.visible = false;
            continue;
          }
          d.m.position.copy(d.r.p);
          d.m.quaternion.copy(d.r.q);
          if (d.t >= 8) {
            PH.kill(d.r);
            d.r = null;
            d.m.visible = false;
          }
        } else if (d.t < 8) {
          d.t += dt;
          const m = d.m,
            h = waveH(m.position.x, m.position.z);
          d.v[1] -= 9.8 * dt;
          m.position.x += d.v[0] * dt;
          m.position.y += d.v[1] * dt;
          m.position.z += d.v[2] * dt;
          if (m.position.y < h + 0.05) {
            m.position.y = h + 0.05;
            const w = Math.pow(0.94, dt * 60),
              r = Math.pow(0.9, dt * 60);
            d.v = [d.v[0] * w, 0, d.v[2] * w];
            m.rotation.x *= r;
            m.rotation.z *= r;
          } else {
            m.rotation.x += dt * 9;
            m.rotation.z += dt * 7;
          }
          if (d.t >= 8) m.visible = false;
        }
    },
    // ---- moods and complaints
    moods(dt, t) {
      const P = G.pass,
        v = Math.hypot(G.vx, G.vz),
        W = G.W;
      if (!P || G.busy()) return;
      const C = P.crew.filter((p) => p.st == 'sit');
      if (!P.say && P.t > 3.4 && C.length) {
        P.say = 1;
        G.talk(pick1(C), G.fancy() && Math.random() < 0.4 ? 'bling' : 'price', 1);
      }
      P.mood = Math.max(
        0,
        Math.min(
          100,
          P.mood + (SV.ex.karaoke ? dt * 1.1 : 0) + dt * (G.eff < 0.22 && v > 4 ? 1.1 : 0) - dt * Math.max(0, G.eff - 0.34) * 22,
        ),
      );
      G.fastT = v > 17 || G.eff > 0.4 ? G.fastT + dt : Math.max(0, G.fastT - dt * 2);
      G.slowT = v < 3.5 && !G.wet().length ? G.slowT + dt : 0;
      G.diz = Math.max(0, G.diz + dt * (Math.abs(W.pr) > 0.75 ? 1.6 : -0.5));
      if (!C.length) return;
      const p = pick1(C);
      if (G.eff > 0.52) G.talk(p, 'tip');
      else if (G.need().length && v > 3 && Math.random() < dt * 0.7) G.talk(pick1(G.need()), 'nojkt');
      else if (G.hull < 52 && Math.random() < dt * 0.3) G.talk(p, 'hull');
      else if (SV.ex.karaoke && P.mood > 45 && Math.random() < dt * 0.07) G.talk(p, 'karaoke');
      else if (G.diz > 8 && Math.random() < dt * 0.5) {
        G.talk(p, 'dizzy');
        P.mood -= dt * 4;
      } else if (WV.sw > 1 && Math.random() < dt * 1.2) G.talk(p, 'wave');
      else if (G.fastT > 1.6 && Math.random() < dt * 0.75) {
        G.talk(p, 'fast');
        P.mood -= 1.5;
      } else if (G.slowT > 8 && Math.random() < dt * 0.6) {
        G.talk(p, 'slow');
        G.slowT = 2;
      }
      if ((G.swT -= dt) < 0) {
        G.swT = 26 + Math.random() * 26;
        if (G.side > 11) {
          WV.sw = 5.5;
          G.say('Ombak! Big wake coming through', 2.2);
          G.noise(1.2, 240, 0.09);
        }
      }
    },
    // ---- marine police
    law(dt, t) {
      const c = G.cop,
        P = G.pass,
        v = Math.hypot(G.vx, G.vz),
        T0 = G.trail,
        l = T0[T0.length - 1];
      if (!l || Math.hypot(G.x - l[0], G.z - l[1]) > 3) {
        T0.push([G.x, G.z]);
        if (T0.length > 130) {
          T0.shift();
          if (c.i > 0) c.i--;
        }
      }
      if (G.tour || G.race) return;
      const nj = P ? P.crew.filter((p) => p.st == 'sit' && !p.jacket && !p.jw).length : 0;
      if (P && !G.busy() && nj && v > 5) P.nj += dt;
      if (!G.busy() && (c.k == 'off' || c.k == 'pat')) {
        const d = c.k == 'pat' ? Math.hypot(c.x - G.x, c.z - G.z) : 1e9;
        if (P && nj && (P.nj > P.lim || (P.nj > 2.5 && d < 75))) G.chase('jacket');
        else if (G.spd >= 3) G.chase('speed');
        else if (P && !nj && P.crew.length && d < 48 && !G.nice) {
          G.nice = 1;
          P.mood = Math.min(100, P.mood + 8);
          G.talk(c.off, 'good', 1);
          G.say('The police like your life jackets', 2.4);
        }
      }
      if (c.k == 'off' && T0.length > 40 && (G.cpT = (G.cpT || 0) + dt) > 9) {
        G.cpT = 0;
        const b = boats.find((b) => !b.player && !b.r.inner);
        if (b) {
          c.k = 'pat';
          c.r = b.r;
          c.s = Math.random() * b.r.d * 2;
        }
      }
      c.g.visible = c.k != 'off';
      if (c.k == 'off') return;
      let tx,
        tz,
        sp = 0;
      const d = Math.hypot(G.x - c.x, G.z - c.z);
      if (c.k == 'pat') {
        c.s = (c.s + 6 * dt) % (2 * c.r.d);
        const bk = c.s > c.r.d,
          u = Math.min(0.999, Math.max(0.001, (bk ? 2 * c.r.d - c.s : c.s) / c.r.d)),
          p = c.r.c.getPointAt(u),
          q = c.r.c.getTangentAt(u);
        if (bk) q.negate();
        c.x = p.x - q.z * 13;
        c.z = p.z + q.x * 13;
        c.a = -Math.atan2(q.z, q.x);
        c.v = 6;
        if (room(c.x, c.z) < 3) {
          c.x = p.x;
          c.z = p.z;
        }
      } else if (c.k == 'chase') {
        c.t += dt;
        const L = seen(c.x, c.z, G.x, G.z) && d < 70;
        if (L || c.i >= T0.length - 2) {
          const o = c.sd * 3.7;
          tx = G.x + Math.sin(G.a) * o;
          tz = G.z + Math.cos(G.a) * o;
        } else {
          const q = T0[c.i];
          tx = q[0];
          tz = q[1];
          if (Math.hypot(tx - c.x, tz - c.z) < 4) c.i++;
        }
        sp = Math.min(34, Math.max(v + 3.5, 9) + Math.max(0, d - 25) * 0.2);
        if (d < 9) sp = v + Math.hypot(tx - c.x, tz - c.z) * 2.2;
        if (c.t > 1 && (c.hl = (c.hl || 0) - dt) < 0 && d < 60) {
          c.hl = 4.2;
          G.talk(c.off, 'siren', 1);
        }
        if ((c.sr = (c.sr || 0) - dt) < 0) {
          c.sr = 0.42;
          c.sn = !c.sn;
          G.ding([c.sn ? 640 : 480], Math.min(0.05, 2.2 / Math.max(20, d)), 'triangle');
        }
        if (d < 45 && v > 6) {
          G.run += dt * (c.t > 7 ? 1.5 : 0);
          if (G.msgT < 0.2) G.say(c.t > 8 ? 'Stop running! The fine is going up' : 'Police! Stop your boat', 0.8);
        }
        if (d < 11 && v < 5 && !G.busy() && !G.wet().length) {
          G.halt = { t: 0 };
          G.shotc = null;
          const A = G.a + (Math.PI / 2) * c.sd,
            R = narrow() ? 14 : 10;
          for (const o of [0, 0.5, -0.5, 1, -1, Math.PI, 2.4]) {
            const x = G.x + Math.cos(A + o) * -R,
              z = G.z - Math.sin(A + o) * -R;
            if (room(x, z) > 1) {
              G.shotc = { p: [x, narrow() ? 5.4 : 3.8, z], l: [(G.x + c.x) / 2, 1.4, (G.z + c.z) / 2] };
              break;
            }
          }
        }
      } else if (c.k == 'bust') {
        c.t += dt;
        const B = c.bd,
          o = c.sd * 3.6;
        tx = B.x + Math.sin(B.a) * o;
        tz = B.z + Math.cos(B.a) * o;
        const D = Math.hypot(tx - c.x, tz - c.z);
        sp = D < 14 ? D * 2.2 : Math.min(36, D * 1.6);
        c.hd = Math.hypot(B.x - c.x, B.z - c.z) < 7.5 ? c.hd + dt : 0;
        if (!c.hd && (c.sr = (c.sr || 0) - dt) < 0) {
          c.sr = 0.42;
          c.sn = !c.sn;
          G.ding([c.sn ? 640 : 480], Math.min(0.05, 2.2 / Math.max(20, d)), 'triangle');
        }
        if (c.t > 24) {
          c.k = 'leave';
          c.t = 0;
        }
      } else if (c.k == 'stop') {
        const o = c.sd * 3.4;
        tx = G.x + Math.sin(G.a) * o;
        tz = G.z + Math.cos(G.a) * o;
        sp = Math.hypot(tx - c.x, tz - c.z) * 2.4;
      } else if (c.k == 'fetch') {
        c.t += dt;
        const p = G.wet()[0];
        if (!p) {
          c.k = 'leave';
          c.t = 0;
        } else {
          tx = p.root.position.x;
          tz = p.root.position.z;
          const D = Math.hypot(tx - c.x, tz - c.z);
          sp = Math.max(7, Math.min(40, D));
          if (!seen(c.x, c.z, tx, tz) && c.i < T0.length - 1) {
            const q = T0[c.i];
            tx = q[0];
            tz = q[1];
            if (Math.hypot(tx - c.x, tz - c.z) < 4) c.i++;
          }
          if (D < 5 || c.t > 18) {
            const lost = G.wet();
            for (const q of lost) {
              q.st = 'rescued';
              q.mine = 0;
              c.g.add(q.root);
              q.root.position.set(-1.2 - lost.indexOf(q) * 0.8, 0.8, 0);
              q.root.rotation.set(0, 0, 0);
              G.pass.crew.splice(G.pass.crew.indexOf(q), 1);
              c.car.push(q);
            }
            const f = G.pass.spilt ? 0 : 300 * lost.length;
            G.pay(-f, 0, 'Rescue by the police');
            G.resc++;
            G.talk(c.off, 'got', 1);
            G.say(`The police rescued ${lost.length > 1 ? 'your passengers' : 'your passenger'}.${f ? ` That’s ${money(f)}` : ''}`, 3.5);
            if (!G.pass.crew.length) {
              G.pass = null;
              G.offer();
            }
            c.k = 'leave';
            c.t = 0;
          }
        }
      } else if (c.k == 'leave') {
        c.t += dt;
        tx = c.x + Math.cos(c.a) * 20;
        tz = c.z - Math.sin(c.a) * 20;
        sp = Math.min(16, c.t * 7);
        if (room(c.x + Math.cos(c.a) * 8, c.z - Math.sin(c.a) * 8) < 2.5) c.a += dt * 1.6;
        if (c.t > 8 || d > 120) {
          c.car.forEach((q) => {
            q.root.removeFromParent();
            G.ppl.splice(G.ppl.indexOf(q), 1);
          });
          c.car = [];
          c.k = 'off';
          G.cpT = 0;
        }
      }
      if (tx != null) {
        const dx = tx - c.x,
          dz = tz - c.z,
          D = Math.hypot(dx, dz);
        c.v += (sp - c.v) * Math.min(1, dt * 3.2);
        const mv = Math.min(D, c.v * dt);
        if (D > 0.01) {
          const ux = (dx / D) * mv,
            uz = (dz / D) * mv,
            ok = (x, z) => room(x, z) > 0.6 || room(c.x, c.z) <= 0.6;
          if (ok(c.x + ux, c.z + uz)) {
            c.x += ux;
            c.z += uz;
            c.jam = 0;
          } else {
            if (ok(c.x + ux, c.z)) c.x += ux;
            else if (ok(c.x, c.z + uz)) c.z += uz;
            c.jam = (c.jam || 0) + dt;
            if (c.k == 'leave') c.a += dt * 2.4;
            else if (c.jam > 1.5 && T0.length > 3 && c.k != 'bust') {
              c.jam = 0;
              let b = 0,
                m = 1e9;
              const w = c.k == 'fetch' && G.wet()[0],
                gx = w ? w.root.position.x : G.x,
                gz = w ? w.root.position.z : G.z;
              T0.forEach((q, i) => {
                const e = Math.hypot(q[0] - gx, q[1] - gz);
                if (e < m) {
                  m = e;
                  b = i;
                }
              });
              c.i = Math.max(0, b - 4);
              c.x = T0[c.i][0];
              c.z = T0[c.i][1];
            }
          }
        }
        const wa =
          c.k == 'bust' && D < 5 ? c.bd.a : c.k != 'leave' && c.k != 'bust' && d < 12 && c.k != 'fetch' ? G.a : -Math.atan2(dz, dx);
        if (D > 0.3 || d < 12) c.a += angD(c.a, wa) * Math.min(1, dt * 3.5);
        if (d < 3.1 && c.k != 'pat') {
          const q = 3.1 / Math.max(0.2, d),
            x = G.x + (c.x - G.x) * q,
            z = G.z + (c.z - G.z) * q;
          if (room(x, z) > 0.6) {
            c.x = x;
            c.z = z;
          }
        }
      }
      const h = waveH(c.x, c.z),
        hx = Math.cos(c.a),
        hz = -Math.sin(c.a);
      c.g.position.set(c.x, -0.03 + h + Math.min(0.25, c.v * 0.008) + Math.min(0.1, c.v * 0.003) * 3.6, c.z);
      c.g.rotation.order = 'YXZ';
      c.g.rotation.set(
        -(waveH(c.x + Math.sin(c.a), c.z + Math.cos(c.a)) - h) * 0.8,
        c.a,
        Math.min(0.1, c.v * 0.003) + (waveH(c.x + hx * 3, c.z + hz * 3) - h) * 0.3,
      );
      c.g.wake.visible = c.v > 4;
      const on = c.k == 'chase' || c.k == 'stop' || c.k == 'fetch' || c.k == 'bust',
        f = Math.sin(t * 7) > 0;
      c.lr.material.emissiveIntensity = on && f ? 3 : 0.15;
      c.lb.material.emissiveIntensity = on && !f ? 3.4 : 0.15;
      for (const o of [c.off, c.drv]) {
        const sh = o === c.off;
        pose(
          o,
          sh
            ? {
                l0: 0.12,
                l1: -0.12,
                a0: on ? 2.2 + Math.sin(t * 6) * 0.5 : 0.1,
                o0: 0.3,
                a1: on ? 1.5 : 0.15,
                m: o.bb ? 0.02 + Math.abs(Math.sin(t * 15)) * 0.045 : 0.012,
                ht: sh && d < 25 && on ? angD(c.a, -Math.atan2(G.z - c.z, G.x - c.x)) : 0,
              }
            : { l0: 1.45, l1: 1.45, s0: -1.45, s1: -1.45, a0: 1.2, a1: 0.7 },
          Math.min(1, dt * 8),
        );
      }
      if (G.halt) {
        G.halt.t += dt;
        c.k = 'stop';
        G.sp1 = G.vx = G.vz = 0;
        if (G.halt.t > 1.7 && !G.halt.c) G.ticket();
      }
    },
    chase(why) {
      const c = G.cop,
        T0 = G.trail,
        far = c.k != 'pat' || Math.hypot(c.x - G.x, c.z - G.z) > 95 || !seen(c.x, c.z, G.x, G.z);
      if (far) {
        c.i = Math.max(0, T0.length - 26);
        const q = T0[c.i] || [G.x, G.z];
        c.x = q[0];
        c.z = q[1];
        const n = T0[c.i + 1] || [G.x + 1, G.z];
        c.a = -Math.atan2(n[1] - q[1], n[0] - q[0]);
        c.v = 9;
      } else c.i = T0.length;
      Object.assign(c, { k: 'chase', t: 0, why, hl: 0.2 });
      c.sd = room(G.x + Math.sin(G.a) * 4, G.z + Math.cos(G.a) * 4) > room(G.x - Math.sin(G.a) * 4, G.z - Math.cos(G.a) * 4) ? 1 : -1;
      G.spd = 0;
      G.run = 0;
      if (G.crew()[0]) setTimeout(() => G.on && G.talk(pick1(G.crew()), 'cop'), 2600);
    },
    fetch() {
      const c = G.cop,
        p = G.wet()[0];
      if (!p) return;
      let b = 0,
        m = 1e9;
      G.trail.forEach((q, i) => {
        const d = Math.hypot(q[0] - p.root.position.x, q[1] - p.root.position.z);
        if (d < m) {
          m = d;
          b = i;
        }
      });
      c.i = Math.max(0, b - 22);
      const q = G.trail[c.i];
      c.x = q[0];
      c.z = q[1];
      Object.assign(c, { k: 'fetch', t: 0, v: 14, sd: 1 });
      G.say('The police are going to fetch your passenger', 2.5);
    },
    ticket() {
      const c = G.cop,
        H = G.halt;
      H.c = 1;
      const nj = G.crew().filter((p) => !p.jacket),
        ram = c.why == 'ram',
        sp = c.why == 'speed' || ram,
        run = Math.min(20, Math.round(G.run)) * 50,
        late = !sp && !nj.length,
        base = late ? 300 : nj.length * JFINE + (sp ? 800 : 0),
        f = base + run;
      G.paused = true;
      G.hush();
      const done = (x, ms, en) => {
        x = -G.pay(-x, 0, 'Police fine');
        if (x) {
          G.fines++;
          G.buzz([60, 60, 60]);
        }
        G.paused = false;
        cv.focus();
        if (G.pass) {
          G.pass.nj = 0;
          G.pass.lim = 20 + Math.random() * 12;
          G.pass.mood -= 8;
          nj.forEach((p, i) => {
            if (p.st == 'sit') {
              p.jacket = 1;
              p.vest.visible = true;
              p.vt = 1;
            }
          });
        }
        G.halt = null;
        G.shotc = null;
        c.k = 'leave';
        c.t = 0;
        c.why = '';
        LINES._ = [[ms, en]];
        G.talk(c.off, '_', 1);
        G.say(
          x ? `You paid ${money(x)}.${nj.length ? ' The officer put the jackets on them for you' : ''}` : 'Let off with a warning!',
          3.5,
        );
        G.ding(x ? [300, 220] : [600, 800], 0.09);
      };
      G.card(
        'Kana saman!',
        `${nj.length ? `“Mana jaket penumpang kita?” Where ${nj.length > 1 ? `are your ${nj.length} passengers’ life jackets` : 'is your passenger’s life jacket'}? ` : ''}${late ? '“Baru tah kan pakai?” Oh, so NOW you give them life jackets? ' : ''}${ram ? '“Parahu polis pun kita langgar?” You even hit the police boat? ' : sp ? '“Laju banar kita di kampung ani.” You were speeding between the houses. ' : ''}${run ? `Running away added ${money(run)}.` : ''}`,
        [
          [`Pay the fine: ${money(f)}`, () => done(f, 'Bah, hati-hati ah.', 'Right then, take care.')],
          [
            'Beg: “Kesian ku bah!”',
            () => {
              const r = Math.random();
              r < 0.4
                ? done(Math.round(f / 100) * 50, 'Kesian jua… bah, separuh saja.', 'Poor thing… fine, half price.')
                : r < 0.52
                  ? done(0, 'Muka kita ani… bah, jalan tah.', 'That face… go on, off you go.')
                  : r < 0.8
                    ? done(f, 'Inda ku mau dangar bah.', 'I don’t want to hear it.')
                    : done(f + 200, 'Drama! Tambah dua ringgit.', 'So dramatic! Two dollars more.');
            },
          ],
        ],
        nj.length || late ? 'True in real life too: water taxi passengers in Brunei must wear life jackets.' : `You have ${money(SV.cash)}`,
      );
      $('gk').hidden = true;
    },
    // ---- the picture: a close side view for boarding, police stops and swims
    cam1() {
      G.cam0();
      if (G.cine) return;
      const W = G.wk,
        dt = G.dt || 0.016;
      let S = G.shotc;
      if (W) {
        G.cg += dt * 0.25;
        const R = narrow() ? 17 : 12.5;
        S = { p: [G.x + Math.cos(G.cg) * R, 5.4, G.z + Math.sin(G.cg) * R], l: [G.x, 0.7, G.z] };
      }
      G.mixT += ((S ? 1 : 0) - G.mixT) * Math.min(1, dt * (S ? 3.6 : 4.5));
      if (S) G.shotl = S;
      if (G.mixT < 0.004 || !G.shotl) return;
      const k = G.mixT * G.mixT * (3 - 2 * G.mixT);
      camP.copy(cam.position);
      camQ.copy(cam.quaternion);
      cam.position.set(...G.shotl.p);
      cam.lookAt(...G.shotl.l);
      cam.quaternion.slerpQuaternions(camQ, cam.quaternion.clone(), k);
      cam.position.lerpVectors(camP, pv2.set(...G.shotl.p), k);
    },
    hud2() {
      const P = G.pass,
        w = VW,
        h = VH,
        wet = G.wet(),
        bar = (i, v, on = 1) => {
          v = Math.round(v);
          const K = v + '|' + on,
            B = (G.bars ??= {});
          if (B[i] === K) return;
          B[i] = K;
          const e = $(i);
          e.style.width = Math.max(0, v) + '%';
          e.style.background = v < 35 ? 'var(--bad)' : v < 65 ? '#ffc72e' : '#5fd0a0';
          e.parentNode.setAttribute('aria-label', `${i == 'hH' ? 'Boat condition' : 'Passenger mood'}: ${Math.max(0, v)} percent`);
          e.parentNode.parentNode.style.opacity = on ? 1 : 0.45;
        };
      bar('hH', G.hull);
      bar('hM', P ? P.mood : 100, !!P);
      cls('hud', 'racing', !!G.race);
      if (!G.tour) {
        if (G.wk) G.gl = G.wk.k == 'flip' ? 'Boat upside down' : 'Boat sinking';
        else if (wet.length)
          G.gl = `Rescue ${wet.length} ${wet.length > 1 ? 'passengers' : 'passenger'} · ${Math.round(Math.hypot(wet[0].root.position.x - G.x, wet[0].root.position.z - G.z))} m`;
        else if (G.cop.k == 'chase') G.gl = 'Stop for the police';
        else if (G.dk) G.gl = G.dk.k == 'board' ? 'Passengers boarding' : 'Passengers getting off';
        else if (TX.hot) G.gl = `Catch Kapten Potong · ${Math.round(TX.pot.dp / 10) * 10} m`;
        else if (P)
          G.gl = `Take ${P.crew.length > 1 ? P.crew.length + ' passengers' : 'passenger'} to ${P.to.n} · ${Math.round(G.far / 10) * 10} m · ${money(P.each * P.crew.length)}`;
      }
      {
        const q = !G.busy();
        G.arrow.visible = q && !G.aimer.visible && !(TX.hot && TX.pot.dp < 24);
        G.dots.visible = q;
      }
      const a = $('act'),
        nd = G.need().length,
        up = G.wk && G.wk.ph == 'up',
        tx = !up && !nd && TX.can(TX.pot),
        sh = !G.paused && (up || tx || (nd && !G.busy()));
      a.hidden = !sh;
      if (sh) {
        const s = up ? `Flip it back! ${G.wk.n}/6` : tx ? 'Win them back!' : `Give life jackets (${nd})`;
        if (a.firstChild.textContent != s) a.firstChild.textContent = s;
        cls('act', 'flip', !!up);
      }
      G.tags();
      TX.tags();
      for (let i = G.bub.length - 1; i >= 0; i--) {
        const b = G.bub[i];
        if (G.clock > b.t || !b.p.root.parent || !b.p.root.visible) {
          b.e.remove();
          b.p.bb = null;
          G.bub.splice(i, 1);
          continue;
        }
        b.p.head.getWorldPosition(pv);
        pv.y += 0.55;
        pv.project(cam);
        let x = ((pv.x + 1) / 2) * w,
          y = ((1 - pv.y) / 2) * h;
        if (pv.z > 1) {
          x = w - x;
          y = h * 0.55;
        }
        b.w ??= b.e.offsetWidth;
        b.h ??= b.e.offsetHeight;
        x = Math.max(b.w / 2 + 8, Math.min(w - b.w / 2 - 8, x));
        y = Math.max(b.h + (small ? 150 : 64), Math.min(h * 0.72, y));
        for (let j = i + 1; j < G.bub.length; j++) {
          const o = G.bub[j];
          if (o.y && Math.abs(o.y - y) < b.h + 6 && Math.abs(o.x - x) < (o.w + b.w) / 2) y = o.y - o.h - 8;
        }
        {
          const R = G.tR;
          if (R && R.height > 4 && y > R.top - 10 && y - b.h < R.bottom + 6 && x + b.w / 2 > R.left && x - b.w / 2 < R.right)
            y = R.top - 12 - b.h > (small ? 150 : 64) ? R.top - 12 : R.bottom + b.h + 8;
        }
        for (let j = i + 1; j < G.bub.length; j++) {
          const o = G.bub[j];
          if (o.y && y > o.y - o.h - 4 && y - b.h < o.y + 4 && Math.abs(o.x - x) < (o.w + b.w) / 2) y = o.y + b.h + 8;
        }
        b.x = x;
        b.y = y;
        b.e.style.transform = `translate(${(x - b.w / 2).toFixed(1)}px,${(y - b.h).toFixed(1)}px)`;
      }
    },
    // extra dots on the small map: people in the water, the police, the boat maker when you need one
    dots2(q, W) {
      const wet = G.wet(),
        z = G.mz / M,
        me = LIFE.at || G,
        dot = (x, y, col, r) => {
          let u = (x - me.x) * z,
            v = (y - me.z) * z;
          const m = Math.max(Math.abs(u), Math.abs(v)),
            L = W / 2 - 12;
          if (m > L) {
            u *= L / m;
            v *= L / m;
          }
          G.edge = [u, v];
          q.setTransform(1, 0, 0, 1, W / 2, W / 2);
          q.beginPath();
          q.arc(u, v, r, 0, 7);
          q.fillStyle = col;
          q.fill();
          q.lineWidth = 2.4;
          q.strokeStyle = '#fff';
          q.stroke();
        };
      for (const p of wet) dot(p.root.position.x, p.root.position.z, '#ff7a1f', 8);
      if (!G.race)
        for (const d of TX.all) {
          if (d.st == 'off') continue;
          const P = d === TX.pot;
          if (P || Math.max(Math.abs(d.x - me.x), Math.abs(d.z - me.z)) * z < W / 2 - 12)
            dot(d.x, d.z, d.col, P ? 9 + 2 * Math.sin(G.clock * 7) : 6);
        }
      if (G.cop.k != 'off') dot(G.cop.x, G.cop.z, '#2459c9', 7);
      if (!G.race && !G.tour) LIFE.house.pin(dot, q, G);
      if (!G.race) {
        const s = G.nearShop();
        dot(s.x, s.z, G.hull < 60 ? '#cb3927' : '#d9851c', 10);
        const e = G.edge;
        q.strokeStyle = '#fff';
        q.lineWidth = 2.6;
        q.lineCap = 'round';
        q.beginPath();
        q.moveTo(e[0] - 3.4, e[1] + 3.4);
        q.lineTo(e[0] + 1, e[1] - 1);
        q.stroke();
        q.beginPath();
        q.arc(e[0] + 2.6, e[1] - 2.6, 2.6, 0.2, 4.5);
        q.stroke();
        for (const r of G.starts)
          if (Math.abs((r.x - me.x) * z) < W / 2 - 12 && Math.abs((r.z - me.z) * z) < W / 2 - 12) {
            dot(r.x, r.z, '#15161a', 6);
            dot(r.x, r.z, '#fff', 2);
          }
      } else for (const v of G.rivals) dot(v.x || 0, v.z || 0, v.col, 6);
    },
    title() {
      return G.caps >= 2
        ? ['Kapten Tabalik', 'Captain Upside-Down']
        : G.sunk
          ? ['Kapten Karam', 'Captain Sunk']
          : G.fines >= 2
            ? ['Kapten Saman', 'Captain Ticket']
            : G.fell >= 3
              ? ['Kapten Basah', 'Captain Soggy']
              : G.done >= 6 && !G.fell && !G.fines
                ? ['Kapten Bisai', 'Captain Classy']
                : G.done
                  ? ['Kapten Bulih Tah', 'Captain Good Enough']
                  : ['Kapten Sasat', 'Captain Lost'];
    },
    over() {
      G.paused = true;
      G.hush();
      const best = G.score > SV.shift;
      if (best) {
        SV.shift = G.score;
      }
      G.ding(best ? [520, 660, 780, 1040] : [520, 440, 350], 0.1);
      const T0 = G.title();
      G.card(
        T0[0],
        `“${T0[1]}”`,
        [
          ['Play again', () => G.start(true)],
          [
            'Boat workshop',
            () => {
              G.start(false);
              G.openShop();
            },
          ],
          ['Main menu', () => G.menu()],
        ],
        best && G.score > 0 ? 'New best shift!' : `Best shift: ${money(SV.shift)}. You missed it by ${money(Math.max(0, SV.shift - G.score))}`,
        {
          rows: [
            ['Earned', money(G.score)],
            ['Carried', G.done],
            ['Fell in', G.fell],
            ...(G.caps ? [['Flipped the boat', G.caps]] : []),
            ...(G.sunk ? [['Sank the boat', G.sunk]] : []),
            ...(G.resc ? [['Police rescues', G.resc]] : []),
            ['Police fines', G.fines],
            ...(TX.stole ? [['Stolen by Kapten Potong', TX.stole]] : []),
            ...(TX.won ? [['Won back from him', TX.won]] : []),
          ],
        },
      );
    },
  });
  // ---------- workshops on the river, and the garage where you spend your fares
  const SHOPS = [
    [1478, 908, -1.57],
    [1918, 1484, 3.14],
    [664, 1652, 0.75],
    [2084, 2192, 3.5],
    [2566, 3812, 1.57],
  ]; // px, py, which way the slip faces
  Object.assign(G, {
    // ---- a painted side for the first boat
    livery(i) {
      const C = (G.liv ??= {});
      if (C[i]) return C[i];
      const p = PARTS.paint[i],
        R = (
          (s) => () =>
            (s = (s * 16807) % 2147483647) / 2147483647
        )(77 + i),
        W = 2048,
        H = 256;
      return (C[i] = tex(W, H, (c, w, h) => {
        c.fillStyle = p.a;
        c.fillRect(0, 0, w, h);
        c.fillStyle = c.strokeStyle = p.b;
        c.lineCap = 'round';
        if (p.k == 'stripe')
          for (const [y, t] of [
            [0.3, 10],
            [0.4, 22],
            [0.55, 6],
          ]) {
            c.lineWidth = t;
            c.beginPath();
            c.moveTo(-20, h * (y - 0.12));
            c.bezierCurveTo(w * 0.18, h * y, w * 0.4, h * y, w + 20, h * (y + 0.02));
            c.stroke();
          }
        if (p.k == 'wave')
          for (let r = 0; r < 3; r++) {
            c.lineWidth = 12 - r * 3;
            c.beginPath();
            for (let x = -10; x <= w + 10; x += 8)
              c[x < 0 ? 'moveTo' : 'lineTo'](x, h * (0.32 + r * 0.15) + Math.abs(Math.sin(x * 0.012 + r)) * -22);
            c.stroke();
          }
        if (p.k == 'diamond') {
          c.fillRect(0, h * 0.2, w, 6);
          c.fillRect(0, h * 0.64, w, 6);
          for (let x = 20; x < w; x += 92) {
            c.beginPath();
            c.moveTo(x, h * 0.43);
            c.lineTo(x + 38, h * 0.27);
            c.lineTo(x + 76, h * 0.43);
            c.lineTo(x + 38, h * 0.59);
            c.fill();
            c.save();
            c.fillStyle = p.a;
            c.beginPath();
            c.moveTo(x + 20, h * 0.43);
            c.lineTo(x + 38, h * 0.35);
            c.lineTo(x + 56, h * 0.43);
            c.lineTo(x + 38, h * 0.51);
            c.fill();
            c.restore();
          }
        }
        if (p.k == 'flower')
          for (let k = 0; k < 46; k++) {
            const x = (k * w) / 45 + R() * 20,
              y = h * (0.24 + R() * 0.42),
              r = 12 + R() * 12;
            for (let a = 0; a < 5; a++) {
              c.beginPath();
              c.ellipse(x + Math.cos(a * 1.257) * r, y + Math.sin(a * 1.257) * r, r * 0.8, r * 0.5, a * 1.257, 0, 7);
              c.fill();
            }
            c.save();
            c.fillStyle = '#f2b632';
            c.beginPath();
            c.arc(x, y, r * 0.4, 0, 7);
            c.fill();
            c.restore();
          }
        if (p.k == 'check') {
          const q = 32;
          for (let x = 0; x < w; x += q)
            for (let r = 0; r < 4; r++)
              if ((x / q + r) % 2 < 1 && R() < 0.35 + (0.75 * x) / w) c.fillRect(x, h * 0.18 + r * q * 0.8, q, q * 0.8);
          c.fillRect(0, h * 0.62, w, 8);
        }
        // the wet part and a few scratches
        c.fillStyle = '#2a1710cc';
        c.fillRect(0, h * 0.78, w, h);
        c.fillStyle = '#ffffff30';
        c.fillRect(0, h * 0.775, w, 3);
        for (let k = 0; k < 120; k++) {
          c.globalAlpha = 0.05 + R() * 0.12;
          c.fillStyle = R() < 0.5 ? '#fff' : '#000';
          c.fillRect(R() * w, h * (0.1 + R() * 0.7), 12 + R() * 70, 1);
        }
        c.globalAlpha = 1;
      }));
    },
    // ---- put the chosen parts on the boat
    fitInit() {
      const g = G.bo,
        K = (G.kb = { std: new T.Group(), roof: new T.Group(), alt: [], m0: g.M.hull.map, n0: g.M.hull.normalMap, c0: g.M.top.map }),
        keep = new Set([g.motor, g.wake, g.fine[g.fine.length - 1], G.bilge, G.cargo]);
      const roof = new Set([g.fine[1], ...g.can.flat()]);
      for (const o of [...g.children]) if (!keep.has(o)) (roof.has(o) ? K.roof : K.std).add(o);
      g.add(K.std, K.roof);
      const c = K.c0.image,
        d = document.createElement('canvas');
      d.width = c.width;
      d.height = c.height;
      const x = d.getContext('2d');
      x.drawImage(c, 0, 0);
      const q = x.getImageData(0, 0, d.width, d.height),
        a = q.data;
      for (let i = 0; i < a.length; i += 4) {
        const l = Math.min(255, 150 + (a[i] * 0.3 + a[i + 1] * 0.6 + a[i + 2] * 0.1 - 62) * 1.5);
        a[i] = a[i + 1] = a[i + 2] = l;
      }
      x.putImageData(q, 0, 0);
      K.c1 = new T.CanvasTexture(d);
      K.c1.colorSpace = K.c0.colorSpace;
      K.c1.wrapS = K.c0.wrapS;
      K.c1.wrapT = K.c0.wrapT;
      K.c1.anisotropy = K.c0.anisotropy;
      // extras that bolt on
      const P = (L, m = (rigM ??= painted({ roughness: 0.72 }))) => {
          const o = new T.Mesh(fuse(L), m);
          o.castShadow = true;
          o.visible = false;
          g.add(o);
          return o;
        },
        ty = [],
        pl = [],
        fl = [];
      for (const s of [1, -1]) {
        for (const x of [-3.3, -1.2, 0.9, 2.8]) {
          const w = x > 2 ? 1.12 : 1.3;
          ty.push(
            [new T.TorusGeometry(0.27, 0.115, 8, 16), '#191b1d', x, 0.66, s * w],
            [cyl(0.018, 0.018, 0.42, 5), '#cbb98a', x, 1, s * (w - 0.03)],
          );
        }
        for (const [x, w, r] of [
          [-3.4, 1.1, 0.02],
          [-1.5, 1.13, 0],
          [0.4, 1.12, -0.03],
          [2.2, 1, -0.14],
        ]) {
          pl.push([box, '#8b959b', x, 0.6, s * (w + 0.04), 1.6, 0.5, 0.03, s * -0.2, -r * s, 0]);
          for (const u of [-0.7, 0, 0.7])
            for (const v of [-0.18, 0.18]) pl.push([ball, '#c9d1d5', x + u, 0.6 + v, s * (w + 0.065 + v * 0.2), 0.03]);
        }
        pl.push([box, '#8b959b', 4.05, 0.92, s * 0.6, 1.5, 0.42, 0.03, s * -0.35, s * 0.32, 0]);
        for (const x of [-2.6, 0.2, 3])
          fl.push(
            [cyl(0.3, 0.3, 1.9, 12).rotateZ(Math.PI / 2), '#2d6fb3', x, 0.12, s * 1.95],
            [cyl(0.31, 0.31, 0.05, 12).rotateZ(Math.PI / 2), '#1f528a', x - 0.5, 0.12, s * 1.95],
            [cyl(0.31, 0.31, 0.05, 12).rotateZ(Math.PI / 2), '#1f528a', x + 0.5, 0.12, s * 1.95],
          );
        fl.push([cyl(0.05, 0.05, 7.4, 6).rotateZ(Math.PI / 2), '#c9ad6a', 0.2, 0.48, s * 1.95]);
      }
      for (const x of [-3, 2.4]) fl.push([cyl(0.055, 0.055, 4.3, 6).rotateX(Math.PI / 2), '#c9ad6a', x, 1.1, 0]);
      K.ty = P(ty);
      K.pl = P(pl, painted({ roughness: 0.35, metalness: 0.55 }));
      K.fl = P(fl);
      K.kar = P([
        [box, '#1b1e22', -1.95, 1.24, 0.42, 0.42, 0.62, 0.5],
        [cyl(0.17, 0.17, 0.03, 16).rotateZ(Math.PI / 2), '#4a525a', -1.73, 1.12, 0.42],
        [cyl(0.09, 0.09, 0.04, 14).rotateZ(Math.PI / 2), '#8a949c', -1.72, 1.4, 0.42],
        [box, '#e0457a', -1.73, 1.52, 0.42, 0.02, 0.03, 0.44],
        [cyl(0.02, 0.02, 0.3, 6), '#c9ced0', -2.3, 1.1, 0.2, 1, 1, 1, 0, 0, 0.3],
        [ball, '#2a2f34', -2.35, 1.26, 0.2, 0.06],
      ]);
      K.pole = P([
        [cyl(0.025, 0.03, 2.1, 6), '#d8dcdc', -4.62, 1.95, -0.72],
        [ball, '#e8c25a', -4.62, 3.03, -0.72, 0.05],
      ]);
      const fg = new T.PlaneGeometry(1.25, 0.62, 8, 1).translate(0.625, 0, 0);
      K.flag = new T.Mesh(fg, new T.MeshStandardMaterial({ map: flagT, side: T.DoubleSide, roughness: 0.8 }));
      K.flag.position.set(-4.62, 2.68, -0.72);
      K.flag.rotation.y = Math.PI;
      K.flag.visible = false;
      g.add(K.flag);
      const gt = tex(128, 64, (c, w, h) => {
        const r = c.createRadialGradient(64, 64, 4, 64, 64, 62);
        r.addColorStop(0, '#fff');
        r.addColorStop(0.45, '#ffffff90');
        r.addColorStop(1, '#fff0');
        c.save();
        c.scale(1, 0.5);
        c.fillStyle = r;
        c.fillRect(0, 0, w, h * 2);
        c.restore();
      });
      K.glow = new T.Mesh(
        new T.PlaneGeometry(15, 7).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({
          map: gt,
          color: 0x22b8ff,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      K.glow.position.y = 0.2;
      K.glow.visible = false;
      K.glow.renderOrder = 2;
      g.add(K.glow);
      hideInMirror.push(K.glow);
      K.tw = new T.Mesh(g.motor.geometry, g.motor.material);
      K.tw.position.z = -0.62;
      K.tw.visible = false;
      g.motor.add(K.tw);
      G.fitBoat();
    },
    fitBoat(f = SV.fit, ex = SV.ex) {
      const g = G.bo,
        K = G.kb,
        p = PARTS.paint[f.paint],
        M = g.M.hull;
      K.std.visible = !f.boat;
      if (f.boat && !K.alt[f.boat]) g.add((K.alt[f.boat] = makeAlt(f.boat)));
      K.alt.forEach((a, i) => {
        a.visible = i == f.boat;
        a.A.color.set(f.paint ? p.a : i == 1 ? '#f4f6f4' : '#c62828');
        a.B.color.set(f.paint ? p.b : i == 1 ? '#138074' : '#fff6e8');
      });
      const m = f.paint ? G.livery(f.paint) : K.m0;
      if (M.map !== m) {
        M.map = m;
        M.normalMap = f.paint ? null : K.n0;
        M.needsUpdate = true;
      }
      const r = PARTS.roof[f.roof].a;
      K.roof.visible = r != 'none';
      g.M.top.map = r && r != 'none' ? K.c1 : K.c0;
      g.M.top.color.set(r && r != 'none' ? r : '#ffffff');
      g.M.hem.color.set(r && r != 'none' ? r : '#163c56');
      if (r && r != 'none') g.M.hem.color.multiplyScalar(0.7);
      const e = f.engine,
        z = [1, 1.1, 1.2, 1.16][e];
      g.motor.scale.setScalar(z);
      g.motor.position.z = e == 3 ? 0.31 * z : 0;
      K.tw.visible = e == 3;
      K.ty.visible = f.hull == 1 || f.hull == 3;
      K.pl.visible = f.hull >= 2;
      K.fl.visible = f.keel == 2;
      K.pole.visible = K.flag.visible = !!ex.flag;
      K.glow.visible = !!ex.glow;
      K.kar.visible = !!ex.karaoke;
      G.nameShow();
      G.sp0 = spec(f);
      if (G.scars) G.showScars();
    },
    // ---- the buildings, each with a ring on the water in front
    shopInit() {
      $('shopx').onclick = () => G.closeShop();
      G.shops = SHOPS.map(([px, py, a]) => {
        const x = X(px),
          z = Z(py),
          g = makeShop();
        g.position.set(x, 0, z);
        g.rotation.y = a;
        sc.add(g);
        g.updateMatrixWorld(true);
        const c = Math.cos(a),
          s = -Math.sin(a),
          m = new T.Mesh(
            new T.RingGeometry(6.4, 7.3, 48).rotateX(-Math.PI / 2),
            wavy(new T.MeshBasicMaterial({ color: 0xff9a2c, transparent: true, opacity: 0.85, depthWrite: false })),
          );
        m.position.set(x + c * 13.5, 0.36, z + s * 13.5);
        G.set.add(m);
        return { x: m.position.x, z: m.position.z, R: 8, g, ring: m, n: 'Workshop' };
      });
    },
    nearShop() {
      let b = null,
        m = 1e9;
      for (const s of G.shops) {
        const q = Math.hypot(s.x - G.x, s.z - G.z);
        if (q < m) {
          m = q;
          b = s;
        }
      }
      return b;
    },
    // ---- drive into a ring slowly to go in; leave it before it opens again
    zones(v) {
      for (const l of [G.shops, G.starts])
        for (const s of l) {
          const q = Math.hypot(s.x - G.x, s.z - G.z);
          if (q > s.R + 5) s.in = 0;
          else if (q < s.R && !s.in) {
            if (v < 6) {
              if (s.race != null && G.pass) {
                if (G.msgT < 0.3) G.say('Drop your passengers off before you race', 1.6);
                continue;
              }
              s.in = 1;
              s.race != null ? G.raceMenu(s.race) : G.openShop(null, s);
              return;
            } else if (G.msgT < 0.3) G.say(s.race != null ? 'Slow down to enter the race' : 'Slow down to visit the workshop', 0.7);
          }
        }
    },
    openShop(tab, st) {
      if (G.shop) return;
      G.shop = { tab: tab || (G.hull < 95 ? 'fix' : 'boat'), pick: { ...SV.fit }, ex: { ...SV.ex }, sel: null };
      G.paused = true;
      G.keys = {};
      G.sp1 = G.vx = G.vz = 0;
      G.hush();
      $('msg').hidden = true;
      $('fare').hidden = true;
      G.cine = {
        x: G.x,
        z: G.z,
        r: 11,
        h: 4.2,
        y: 0.9,
        a: st ? Math.atan2(G.x - st.g.position.x, G.z - st.g.position.z) + 0.35 : G.a + 0.7,
        b: 1,
        shop: 1,
      };
      document.body.classList.add('cine', 'shopping');
      G.set.visible = false;
      $('shop').hidden = false;
      G.shopUI();
      $('shopx').focus({ preventScroll: true });
      G.babbleBy('shop');
    },
    closeShop() {
      if (!G.shop) return;
      G.shop = null;
      G.cine = null;
      G.fitBoat();
      $('shop').hidden = true;
      document.body.classList.remove('cine', 'shopping');
      if (G.shopHome && G.on) {
        G.paused = false;
        save();
        G.menu();
        return;
      }
      G.set.visible = true;
      G.paused = false;
      dirty = 1;
      save();
      cv.focus();
      G.say(
        pick1(['“Bah, jalan tah!” Off you go', '“Jaga parahu atu!” Look after that boat', '“Jumpa lagi!” See you soon… very soon']),
        2.6,
      );
    },
    babbleBy(k) {
      const q = pick1(LINES[k]);
      $('shopq').replaceChildren(Object.assign(document.createElement('b'), { lang: 'ms', textContent: `“${q[0]}”` }), ` ${q[1]}`);
      G.babble({ F: { p: 140 } }, q[0]);
    },
    fixCost() {
      return Math.max(50, Math.round(((100 - G.hull) * 12) / 50) * 50);
    },
    fix() {
      const c = G.fixCost(),
        h = G.hull;
      if (SV.cash >= c) {
        G.pay(-c, 0, 'Boat repair');
        G.hull = 100;
      } else {
        G.pay(-SV.cash, 0, 'Boat repair');
        G.hull = Math.max(h, 60);
      }
      SV.hull = G.hull;
      G.showScars();
      G.ding([400, 500, 400, 620], 0.08);
      G.noise(0.25, 1500, 0.08);
      save();
      G.babbleBy('shop');
    },
    own(k, i) {
      return k == 'extra' ? !!SV.own['x' + PARTS.extra[i].id] : !PARTS[k][i].c || !!SV.own[k + i];
    },
    buy() {
      const S = G.shop,
        k = S.tab,
        i = S.sel;
      if (i == null) return;
      const p = PARTS[k][i];
      if (!G.own(k, i)) {
        if (SV.cash < p.c) return;
        G.pay(-p.c, 1, `Workshop: ${p.n}`);
        SV.own[k == 'extra' ? 'x' + p.id : k + i] = 1;
        if (k == 'extra') SV.ex[p.id] = 1;
        else SV.fit[k] = i;
        G.ding([520, 660, 780, 1040], 0.09);
        G.babbleBy('shop');
      } else if (k == 'extra') SV.ex[p.id] = SV.ex[p.id] ? 0 : 1;
      else SV.fit[k] = i;
      S.pick = { ...SV.fit };
      S.ex = { ...SV.ex };
      G.fitBoat();
      save();
      G.shopUI();
    },
    shopUI() {
      const S = G.shop,
        h = Math.round(G.hull),
        B = (n, f, c) => {
          const e = document.createElement('button');
          e.type = 'button';
          e.textContent = n;
          if (c) e.className = c;
          e.onclick = f;
          return e;
        };
      const inTabs = $('tabs').contains(document.activeElement);
      $('cash').textContent = money(SV.cash);
      $('tabs').replaceChildren(
        ...[['fix', 'Repair'], ...TABS].map(([k, n]) => {
          const b = B(n, () => {
            S.tab = k;
            S.sel = null;
            S.pick = { ...SV.fit };
            S.ex = { ...SV.ex };
            G.fitBoat();
            G.shopUI();
          });
          b.setAttribute('aria-pressed', S.tab == k);
          return b;
        }),
      );
      const now = $('tabs').querySelector('[aria-pressed=true]');
      if (inTabs) now?.focus({ preventScroll: true });
      now?.scrollIntoView({ block: 'nearest', inline: 'center' });
      const L = $('parts'),
        D = $('buyb'),
        k = S.tab;
      if (k == 'fix') {
        const c = G.fixCost(),
          p = document.createElement('div');
        p.className = 'fixbox';
        const poor = SV.cash < c;
        p.innerHTML = `<b>${h}%</b><span>${h >= 99 ? 'Not a scratch. For now.' : h > 70 ? 'A few scrapes and dents.' : h > 45 ? 'Cracked planks. Water is getting in.' : h > 20 ? 'Holes, a torn roof and a smoking engine.' : 'Mostly tape.'}</span>`;
        L.replaceChildren(p);
        D.hidden = false;
        D.disabled = h >= 99;
        D.textContent = h >= 99 ? 'Nothing to fix' : poor ? `Patch it with tape for ${money(SV.cash)}` : `Repair for ${money(c)}`;
        D.onclick = () => {
          G.fix();
          G.shopUI();
        };
      } else {
        L.replaceChildren(
          ...PARTS[k].map((p, i) => {
            const own = G.own(k, i),
              on = k == 'extra' ? SV.ex[p.id] : SV.fit[k] == i,
              b = B(
                '',
                () => {
                  S.sel = i;
                  if (k == 'extra') S.ex = { ...SV.ex, [p.id]: 1 };
                  else S.pick = { ...SV.fit, [k]: i };
                  G.fitBoat(S.pick, S.ex);
                  G.shopUI();
                  [...L.children][i].focus({ preventScroll: true });
                  if (p.id == 'ayam') G.toot(1);
                },
                'part',
              );
            b.setAttribute('aria-pressed', S.sel == i);
            const t = document.createElement('span'),
              n = document.createElement('b'),
              d = document.createElement('small'),
              v = document.createElement('i');
            n.textContent = p.n + (k == 'engine' || k == 'boat' ? ` · ${Math.round(kmh({ ...S.pick, [k]: i }))} km/h` : '');
            d.textContent = p.d;
            v.textContent = on ? 'On' : own ? 'Yours' : money(p.c);
            if (on) v.className = 'on';
            if (p.a && p.a != 'none') {
              const s = document.createElement('u');
              s.style.background = p.b ? `linear-gradient(135deg,${p.a} 55%,${p.b} 55%)` : p.a;
              b.append(s);
            }
            t.append(n, d);
            b.append(t, v);
            return b;
          }),
        );
        const i = S.sel,
          p = i != null && PARTS[k][i];
        D.hidden = !p;
        if (p) {
          const own = G.own(k, i),
            on = k == 'extra' ? SV.ex[p.id] : SV.fit[k] == i;
          D.disabled = (!own && SV.cash < p.c) || (own && on && k != 'extra');
          D.textContent = !own
            ? SV.cash < p.c
              ? `You need ${money(p.c - SV.cash)} more`
              : `Buy for ${money(p.c)}`
            : on
              ? k == 'extra'
                ? 'Take it off'
                : 'Already on your boat'
              : 'Put it on';
          D.onclick = () => G.buy();
        }
      }
      const a = spec(),
        b = spec(S.pick);
      for (const [id, q, f] of [
        ['s1', 'top', (v) => (v - 0.8) / 0.85],
        ['s2', 'acc', (v) => (v - 0.6) / 1.8],
        ['s3', 'arm', (v) => 1.12 - v * 0.75],
        ['s4', 'sta', (v) => 1.3 - v * 0.85],
      ]) {
        const e = $(id);
        e.style.width = clamp01(f(b[q])) * 100 + '%';
        const m = $(id + 'b');
        m.style.left = clamp01(f(a[q])) * 100 + '%';
      }
    },
    toot(v) {
      if (!v) {
        G.ding([330, 415], 0.11, 'square');
        return;
      }
      if (!G.ac || G.mute) return;
      const c = G.ac;
      for (const [d, f] of [
        [0, 520],
        [0.16, 560],
        [0.32, 520],
        [0.5, 880],
      ]) {
        const o = c.createOscillator(),
          g = c.createGain(),
          q = c.createBiquadFilter(),
          t = c.currentTime + d;
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * (d > 0.4 ? 1.5 : 0.7), t + (d > 0.4 ? 0.12 : 0.08));
        if (d > 0.4) o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.34);
        q.type = 'bandpass';
        q.frequency.value = 1500;
        q.Q.value = 2.4;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0006, t + (d > 0.4 ? 0.4 : 0.11));
        o.connect(q).connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.45);
      }
    },
    // money in and out; you can never owe more than you have. big: a purchase, not part of the day's takings
    // why: how the bank's list names it
    pay(c, big, why) {
      c = Math.max(-SV.cash, Math.round(c));
      SV.cash += c;
      if (why) LIFE.bank.why = why;
      LIFE.bank.note(c, big);
      if (!big) G.score += c;
      if (c && G.on) {
        const e = $('pop');
        e.textContent = (c > 0 ? '+' : '') + money(c);
        e.className = c > 0 ? 'up' : 'down';
        e.hidden = false;
        e.style.animation = 'none';
        void e.offsetWidth;
        e.style.animation = '';
      }
      save();
      return c;
    },
  });
  // ---------- damage you can see: scrapes, cracked planks, holes, a torn roof, smoke, and tape over the worst of it
  Object.assign(G, {
    dmgInit() {
      const g = G.bo,
        S = [
          [-5.2, 1, 0.76],
          [-3.2, 1.13, 0.85],
          [-0.5, 1.2, 0.83],
          [2, 1.1, 0.63],
          [3.7, 0.79, 0.33],
          [5, 0.42, 0.11],
        ],
        Y = [
          [-5.2, 0.93],
          [-3.2, 0.95],
          [2, 1.04],
          [3.7, 1.15],
          [5, 1.28],
        ],
        lp = (A, x, i) => {
          for (let k = 1; k < A.length; k++)
            if (x <= A[k][0] || k == A.length - 1) {
              const a = A[k - 1],
                b = A[k],
                t = (x - a[0]) / (b[0] - a[0]);
              return a[i] + (b[i] - a[i]) * t;
            }
        },
        W = (x, t) => lp(S, x, 1) * (1 - t) + lp(S, x, 2) * t + 0.075 * Math.sin(Math.PI * t);
      const R = (
          (s) => () =>
            (s = (s * 16807) % 2147483647) / 2147483647
        )(99),
        wd = ['#d8bf93', '#c7a877', '#b8935f', '#e2cda6'],
        geo = [[], [], [], []];
      for (let v = 0; v < 3; v++) {
        const a = [],
          b = [],
          c = [],
          d = [];
        for (let i = 0; i < 13; i++)
          a.push([
            box,
            i % 4 == 3 ? '#3a2417' : wd[i % 4],
            (R() - 0.5) * 0.5,
            (R() - 0.5) * 0.36,
            (0.004 * i) % 0.02,
            0.35 + R() * 0.75,
            0.012 + R() * 0.03,
            0.012,
            0,
            0,
            (R() - 0.5) * 0.25,
          ]);
        for (let i = 0; i < 9; i++)
          b.push([
            box,
            i % 3 ? '#160d08' : wd[i % 4],
            (R() - 0.5) * 0.8,
            (R() - 0.5) * 0.34,
            0.006,
            0.18 + R() * 0.62,
            0.025 + R() * 0.055,
            0.016,
            0,
            0,
            (R() - 0.5) * 1.1,
          ]);
        b.push(
          [box, wd[v], 0.1, 0.02, 0.035, 0.75, 0.1, 0.03, 0, 0.16, 0.12],
          [box, wd[v + 1], -0.25, -0.13, 0.03, 0.5, 0.08, 0.03, 0, -0.2, -0.16],
        );
        {
          const jag = (a, b, n, k) => {
            const q = new T.Shape();
            for (let i = 0; i < n; i++) {
              const w = (i / n) * 6.283,
                r = i % 2 ? 1 : k + R() * 0.2;
              q[i ? 'lineTo' : 'moveTo'](Math.cos(w) * a * r, Math.sin(w) * b * r);
            }
            return new T.ShapeGeometry(q);
          };
          c.push(
            [jag(0.66, 0.3, 22, 0.62), wd[(v + 1) % 4], 0, 0, 0.006],
            [jag(0.5, 0.22, 16, 0.66), '#5a3018', 0, 0, 0.012],
            [jag(0.42, 0.18, 14, 0.7), '#040303', 0.01, 0, 0.018],
          );
          for (const [x, y, l, a] of [
            [-0.52, 0.11, 0.4, 0.06],
            [-0.5, -0.08, 0.5, -0.05],
            [0.5, 0.1, 0.46, -0.08],
            [0.55, -0.05, 0.36, 0.1],
            [0.44, -0.17, 0.4, 0.02],
          ])
            c.push([box, wd[((v + l * 10) | 0) % 4], x + (R() - 0.5) * 0.08, y, 0.04, l, 0.075, 0.03, 0, (x < 0 ? -1 : 1) * -0.22, a]);
          c.push([box, wd[2], 0.05, 0.02, 0.035, 0.7, 0.05, 0.025, 0, 0.2, 0.32]);
          for (let i = 0; i < 4; i++)
            c.push([box, '#140b06', (R() - 0.5) * 1.3, (R() - 0.5) * 0.5, 0.008, 0.4 + R() * 0.5, 0.018, 0.012, 0, 0, (R() - 0.5) * 0.12]);
        }
        d.push(
          [box, '#c9a878', 0, 0, 0.03, 1.15, 0.17, 0.035, 0, 0, 0.42],
          [box, '#b8935f', 0, 0, 0.05, 1.15, 0.17, 0.035, 0, 0, -0.38],
          [box, '#c4c9cc', 0.1, 0.02, 0.075, 0.95, 0.11, 0.006, 0, 0, 0.08],
          [box, '#b4babd', -0.1, -0.08, 0.08, 0.85, 0.1, 0.006, 0, 0, -0.2],
        );
        for (const [x, y] of [
          [-0.45, -0.2],
          [0.45, 0.2],
          [-0.45, 0.17],
          [0.45, -0.17],
        ])
          d.push([ball, '#4a4f52', x, y, 0.075, 0.022]);
        geo[0].push(fuse(a));
        geo[1].push(fuse(b));
        geo[2].push(fuse(c));
        geo[3].push(fuse(d));
      }
      const m = painted({ roughness: 0.85, side: T.DoubleSide });
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      G.sgeo = geo;
      G.scars = [];
      const X3 = new T.Vector3(),
        Y3 = new T.Vector3(),
        N = new T.Vector3(),
        B = new T.Matrix4();
      for (const s of [1, -1])
        for (const [x, t, z] of [
          [4.15, 0.34, 0.72],
          [3.1, 0.52, 0.9],
          [1.9, 0.4, 1],
          [0.5, 0.6, 1.05],
          [-0.9, 0.36, 1.1],
          [-2.2, 0.58, 1],
          [-3.6, 0.4, 1],
        ]) {
          const y0 = lp(Y, x, 1),
            y = y0 + (-0.12 - y0) * t,
            e = 0.05,
            dx = (W(x + e, t) - W(x - e, t)) / (2 * e),
            dy = (W(x, t - 0.05) - W(x, t + 0.05)) / (0.1 * (y0 + 0.12)),
            o = new T.Mesh(geo[0][0], m);
          N.set(-dx, -dy, 1).normalize();
          X3.set(1, 0, dx).normalize();
          Y3.crossVectors(N, X3);
          if (s < 0) {
            N.z *= -1;
            X3.set(-1, 0, dx).normalize();
            Y3.crossVectors(N, X3);
          }
          B.makeBasis(X3, Y3, N);
          o.quaternion.setFromRotationMatrix(B);
          o.position.set(x, y, s * (W(x, t) + 0.022));
          o.scale.setScalar(z);
          o.visible = false;
          g.add(o);
          G.scars.push({ o, x, s, k: -1, v: G.scars.length % 3 });
        }
      // rags where the back roof used to be, a loose plank, flames and smoke at the engine
      const rg = new T.PlaneGeometry(0.34, 1, 1, 5).translate(0, -0.5, 0),
        rm = new T.MeshStandardMaterial({ color: 0x1d4a68, side: T.DoubleSide, roughness: 0.95 });
      G.rags = [];
      for (let i = 0; i < 9; i++) {
        const o = new T.Mesh(rg, rm);
        o.position.set(-1.3 - (i % 3) * 1.5, 2.74, (((i / 3) | 0) - 1) * 0.95);
        o.scale.set(0.6 + R() * 0.9, 0.4 + R() * 0.7, 1);
        o.visible = false;
        o.sd = R() * 9;
        g.add(o);
        G.rags.push(o);
      }
      G.ragM = rm;
      G.plank = new T.Mesh(
        fuse([
          [box, '#97482a', 0, -0.35, 0, 1.5, 0.16, 0.04, 0, 0, 0.3],
          [box, '#c7a877', 0.7, -0.12, 0, 0.2, 0.12, 0.05, 0, 0, 0.3],
        ]),
        m,
      );
      G.plank.position.set(0.4, 0.98, 1.2);
      G.plank.visible = false;
      g.add(G.plank);
      G.fire = new T.Group();
      for (const [r, h, c] of [
        [0.2, 0.75, 0xff6a1a],
        [0.12, 0.5, 0xffd34d],
      ]) {
        const f = new T.Mesh(
          new T.ConeGeometry(r, h, 8).translate(0, h / 2, 0),
          new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.86, depthWrite: false, fog: false }),
        );
        G.fire.add(f);
      }
      G.fire.position.set(-4.55, 1.35, 0);
      G.fire.visible = false;
      g.add(G.fire);
      const st = tex(64, 64, (c) => {
        const q = c.createRadialGradient(32, 32, 2, 32, 32, 31);
        q.addColorStop(0, '#ffffffd0');
        q.addColorStop(0.5, '#ffffff70');
        q.addColorStop(1, '#fff0');
        c.fillStyle = q;
        c.fillRect(0, 0, 64, 64);
      });
      G.puffs = Array.from({ length: small ? 10 : 18 }, () => {
        const o = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 }));
        o.visible = false;
        o.t = 9;
        G.set.add(o);
        hideInMirror.push(o);
        return o;
      });
      G.showScars();
    },
    // how many marks for this much damage, and how bad they are; u, w: where the last knock came from (bow positive, right positive)
    showScars(u = null, w = 0) {
      const n = Math.min(G.scars.length, Math.ceil((100 - G.hull) / 6 - 0.3)),
        on = () => G.scars.filter((s) => s.k >= 0);
      if (G.hull >= 99.5) for (const s of G.scars) s.k = -1;
      while (on().length < n) {
        const l = G.scars.filter((s) => s.k < 0),
          d = (s) => (u == null ? Math.random() : Math.abs(s.x / 4.2 - u) + (s.s == w ? 0 : 1.1) + Math.random() * 0.35);
        l.sort((a, b) => d(a) - d(b));
        l[0].k = G.hull > 74 ? 0 : G.hull > 48 ? 1 : 2;
      }
      while (on().length > Math.max(0, n)) {
        const l = on();
        l[(Math.random() * l.length) | 0].k = -1;
      }
      const bad = on(),
        holes = G.hull < 48 ? Math.ceil((48 - G.hull) / 9) : 0;
      for (let i = 0; i < bad.length; i++) {
        if (i < holes && bad[i].k < 2) bad[i].k = 2;
        else if (G.hull < 70 && bad[i].k == 0 && i % 2) bad[i].k = 1;
      }
      for (const s of G.scars) {
        s.o.visible = s.k >= 0;
        if (s.k >= 0) s.o.geometry = G.sgeo[s.k][s.v];
      }
      const roof = PARTS.roof[SV.fit.roof].a != 'none',
        h = G.hull,
        can = G.bo.can;
      can[1].forEach((o) => (o.visible = h >= 40));
      can[0].forEach((o) => {
        o.rotation.set(h < 20 ? 0.1 : 0, 0, h < 20 ? 0.05 : 0);
        o.position.y = h < 20 ? -0.16 : 0;
      });
      G.rags.forEach((o) => (o.visible = roof && h < 40));
      G.ragM.color.copy(G.bo.M.hem.color).multiplyScalar(1.25);
      G.plank.visible = h < 56;
      G.fire.visible = h < 16;
    },
    tape() {
      for (const s of G.scars) if (s.k >= 1) s.k = 3;
      for (const s of G.scars) {
        s.o.visible = s.k >= 0;
        if (s.k >= 0) s.o.geometry = G.sgeo[s.k][s.v];
      }
    },
    wear() {
      return G.hull > 60 ? 1 : 0.62 + (0.38 * G.hull) / 60;
    },
    smoke(dt, t) {
      const h = G.hull,
        K = G.kb;
      for (const o of G.rags)
        if (o.visible)
          o.rotation.set(Math.sin(t * 5 + o.sd) * 0.35, 0, -Math.min(1.3, Math.abs(G.sp1) * 0.05) + Math.sin(t * 7 + o.sd) * 0.2);
      if (G.plank.visible) G.plank.rotation.x = Math.sin(t * 9) * (0.08 + Math.min(0.5, Math.abs(G.sp1) * 0.02)) - 0.12;
      if (G.fire.visible)
        G.fire.children.forEach((f, i) =>
          f.scale.set(1 + Math.sin(t * 23 + i) * 0.25, 1 + Math.sin(t * 31 + i * 2) * 0.35, 1 + Math.cos(t * 19) * 0.25),
        );
      if (K.flag.visible) {
        K.flag.rotation.y = Math.PI + Math.sin(t * 4) * 0.12;
        const p = K.flag.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 - t * 9) * 0.09 * p.getX(i));
        p.needsUpdate = true;
      }
      if (K.glow.visible) K.glow.material.opacity = (0.16 + night * 0.62) * (1 + Math.sin(t * 3) * 0.08);
      if (h < 55 && !G.wk && Math.random() < dt * (h < 28 ? 16 : 6)) {
        const o = G.puffs.find((o) => o.t >= 1);
        if (o) {
          o.t = 0;
          pv.set(-4.6, 1.55, 0);
          G.bo.updateMatrixWorld();
          G.bo.localToWorld(pv);
          o.position.copy(pv);
          o.v = [G.vx * 0.25 + (Math.random() - 0.5), 1.6 + Math.random(), G.vz * 0.25 + (Math.random() - 0.5)];
          o.material.color.setScalar(h < 28 ? 0.09 : 0.45);
          o.visible = true;
          o.s = 0.5 + Math.random() * 0.4;
        }
      }
      for (const o of G.puffs)
        if (o.t < 1) {
          o.t += dt * 0.55;
          o.position.x += o.v[0] * dt;
          o.position.y += o.v[1] * dt;
          o.position.z += o.v[2] * dt;
          const s = o.s + o.t * 3.2;
          o.scale.set(s, s, 1);
          o.material.opacity = Math.max(0, 0.62 * (1 - o.t)) * Math.min(1, o.t * 8);
          if (o.t >= 1) o.visible = false;
        }
    },
  });
  // ---------- fares: who is waiting where, how far they want to go and what it costs
  const kmT = (m) => (m < 950 ? `${Math.max(50, Math.round(m / 50) * 50)} m` : `${(m / 1000).toFixed(1)} km`);
  Object.assign(G, {
    // metres by water from one stop to all the others; worked out once for each stop
    row(s) {
      if (s.row) return s.row;
      const { d, len: l, s: o } = NV;
      NV.d = G.td ??= new Int32Array(d.length);
      NV.len = G.tl ??= new Float32Array(d.length);
      NV.s = G.ts ??= new Uint8Array(d.length);
      flood([[s.x, s.z]]);
      s.row = G.stops.map((q) => {
        const k = cell(q.x, q.z);
        return k < 0 || NV.d[k] >= 1e9 ? 0 : Math.max(NV.len[k], Math.hypot(q.x - s.x, q.z - s.z));
      });
      NV.d = d;
      NV.len = l;
      NV.s = o;
      return s.row;
    },
    fareFor(m) {
      return Math.max(MINFARE, Math.round(((m / 1000) * RATE) / 50) * 50);
    },
    job(s) {
      if (s.job) return s.job;
      const r = G.row(s),
        far = G.timed ? 1000 : 2400,
        ok = [];
      G.stops.forEach((q, i) => {
        if (q != s && !q.only && r[i] > 300 && r[i] < far)
          for (let k = r[i] < 900 ? 4 : r[i] < 1600 ? 2 : 1; k > 0; k--) ok.push(i);
      });
      const i = ok.length ? pick1(ok) : 1,
        m = r[i] || 500,
        each = G.fareFor(m);
      return (s.job = { to: G.stops[i], m, each });
    },
    // the waiting stop that the marked route leads to, which is not always the closest one in a straight line
    aim() {
      if (G.goal.length < 2) return G.goal[0];
      const k = cell(G.x, G.z);
      return (k >= 0 && NV.d[k] < 1e9 && G.goal[NV.s[k]]) || G.near();
    },
    // keep people waiting all over the map, with a few always close by
    offer() {
      const N = G.timed ? 12 : small ? 10 : 15,
        D = (s) => Math.hypot(s.x - G.x, s.z - G.z),
        wait = () => G.stops.filter((s) => s.crew),
        free = () => G.stops.filter((s) => !s.only && !s.crew && D(s) > 75).sort((a, b) => D(a) - D(b));
      for (let g = 0; g < 6 && wait().filter((s) => D(s) < 520).length < 3; g++) {
        const f = free();
        if (!f.length) break;
        G.folk(f[(Math.random() * Math.min(5, f.length)) | 0]);
      }
      while (wait().length < N) {
        const f = free();
        if (!f.length) break;
        G.folk(pick1(f));
      }
      G.goal = wait();
      G.mark();
      flood(G.goal.map((s) => [s.x, s.z]));
    },
    board(s) {
      if (G.dk || !s.crew) return;
      const J = G.job(s),
        to = J.to,
        crew = s.crew;
      crew.forEach((p) => (p.mine = 1));
      s.crew = null;
      s.job = null;
      G.goal = [to];
      flood([[to.x, to.z]]);
      const k = cell(G.x, G.z),
        tm = Math.max(6, (k < 0 || NV.d[k] >= 1e9 ? J.m * 0.8 : NV.d[k]) * PAR);
      G.pass = {
        to,
        crew,
        n: crew.length,
        mood: 100,
        fell: 0,
        tm,
        t: 0,
        nj: 0,
        bump: 0,
        lim: 20 + Math.random() * 14, // seconds under way without life jackets before the police notice
        each: J.each,
        m: J.m,
        say: 0,
      };
      if (G.timed) G.time += tm * Math.max(0.55, 1.7 - 0.05 * G.done) + (SV.help ? 5 : 13);
      G.mark();
      G.dockAt('board', s);
      $('msg').hidden = true;
      G.msgT = 0;
      crew.forEach((p, i) => {
        p.st = 'queue';
        p.d = Math.max(0, G.dk.dur - 1.5) + 0.25 + i * 0.8;
        p.seat = i;
      });
      G.talk(crew[0], 'hello', 1);
      G.ding([520, 700]);
      G.ticketCard();
    },
    // the price, before they sit down
    ticketCard() {
      const P = G.pass,
        n = P.crew.length,
        e = $('fare');
      $('f1').textContent = `To ${P.to.n}`;
      $('f2').textContent = `${kmT(P.m)} at ${money(RATE)} a km${P.each == MINFARE && P.m < 475 ? `, ${money(MINFARE)} minimum` : ''}`;
      $('f3').textContent = n > 1 ? `${n} passengers × ${money(P.each)}` : '1 passenger';
      $('f4').textContent = money(P.each * n);
      e.hidden = false;
      G.fareT = 7;
    },
    paid(s) {
      const p = G.pass,
        m = p.mood,
        n = p.crew.length,
        base = p.each * n,
        quick = p.t < p.tm * 1.7 + 4 && !p.fell,
        tip = m > 68 ? Math.max(10, Math.round((base * (quick ? 0.3 : 0.12)) / 10) * 10) : 0,
        cut = Math.min(
          Math.round(base * 0.075) * 10,
          (m <= 36 ? Math.round(base / 20) * 10 : 0) + Math.round((((p.slips || 0) / n) * base) / 40) * 10,
        );
      SV.car += n;
      REV.ride(p);
      G.pay(base - cut + tip, 0, 'Taxi fare');
      G.done += n;
      LIFE.emit('carried', n);
      G.ding(cut ? [300, 240] : [620, 780, 1040]);
      G.say(
        cut
          ? `${money(base - cut)}. ${p.slips ? 'Wet passengers pay less!' : 'They were so upset they paid half!'}`
          : `Fare ${money(base)}${tip ? `, tip ${money(tip)}${quick ? ' for a quick, happy ride' : ''}` : ''}.${s.fact ? ' ' + s.fact : ''}`,
        s.fact ? 6 : 3.5,
      );
      G.pass = null;
      G.nice = 0;
      G.fareT = 0;
      $('fare').hidden = true;
      G.offer();
    },
    // name, distance and price over the heads of people waiting nearby
    tags() {
      const T0 = (G.tagE ??= Array.from({ length: small ? 2 : 4 }, () => {
          const e = document.createElement('div'),
            b = document.createElement('b'),
            s = document.createElement('span'),
            i = document.createElement('i');
          e.className = 'tag';
          e.append(b, s, i);
          e.hidden = true;
          $('bubs').append(e);
          return { e, b, s, i };
        })),
        w = VW,
        h = VH,
        on = !G.pass && !G.busy() && !G.tour && !G.race && !G.paused && !(G.mo && !SV.help && !G.auto),
        l = on
          ? G.goal
              .filter((s) => s.crew)
              .map((s) => [Math.hypot(s.x - G.x, s.z - G.z), s])
              .filter((q) => q[0] < 210)
              .sort((a, b) => a[0] - b[0])
          : [],
        put = [];
      let k = 0;
      for (const [d, s] of l) {
        if (k >= T0.length) break;
        const c = s.crew[0].root.position;
        pv.set(c.x, c.y + 2.2, c.z).project(cam);
        if (pv.z > 1 || Math.abs(pv.x) > 1.02) continue;
        const J = G.job(s),
          t = T0[k++],
          n = s.crew.length,
          K = s.n + J.to.n + J.each + n;
        if (t.k != K) {
          t.k = K;
          t.b.textContent = 'To ' + J.to.n;
          t.s.textContent = `${kmT(J.m)} · ${n} ${n > 1 ? 'people' : 'person'}`;
          t.i.textContent = money(J.each * n);
          t.w = 0;
        }
        t.e.hidden = false;
        t.w ||= t.e.offsetWidth;
        t.h ||= t.e.offsetHeight;
        let y = ((1 - pv.y) / 2) * h;
        let x = Math.max(t.w / 2 + 6, Math.min(w - t.w / 2 - 6, ((pv.x + 1) / 2) * w));
        if (!(G.clock - G.tBt < 0.4 && G.clock >= G.tBt)) {
          G.tBt = G.clock;
          G.tB = $('topc').getBoundingClientRect().bottom;
        }
        y = Math.max(t.h + 68, G.tB + t.h + 6, Math.min(h * 0.62, y));
        if (s.crew.some((p) => p.bb)) y = Math.max(t.h + 8, y - 58);
        {
          const R = G.msgT > 0 && !$('msg').hidden ? (G.msgR ??= $('msg').getBoundingClientRect()) : null;
          if (R && y > R.top - 6 && y - t.h < R.bottom + 4 && x + t.w / 2 > R.left && x - t.w / 2 < R.right) y = R.bottom + t.h + 6;
        }
        {
          if (!G.gR || G.gW != w + h) {
            G.gW = w + h;
            G.gR = ['side', 'gauge'].map((i) => $(i).getBoundingClientRect());
          }
          for (const g of G.gR)
            if (y > g.top - 4 && y - t.h < g.bottom + 4 && x + t.w / 2 > g.left - 6 && x - t.w / 2 < g.right)
              x = Math.max(t.w / 2 + 6, g.left - t.w / 2 - 6);
          for (const o of put)
            if (Math.abs(o[0] - x) < (o[2] + t.w) / 2 + 5 && y > o[1] - o[3] - 5 && y - t.h < o[1] + 5) y = o[1] + t.h + 6;
          put.push([x, y, t.w, t.h]);
        }
        t.e.style.transform = `translate(${(x - t.w / 2).toFixed(1)}px,${(y - t.h).toFixed(1)}px)`;
        t.e.style.opacity = Math.min(1, (215 - d) / 50).toFixed(2);
      }
      for (; k < T0.length; k++) T0[k].e.hidden = true;
    },
  });
  // ---------- the other taxi drivers: what they shout. Kapten Potong is the one who cuts in ("potong" means to cut)
  Object.assign(LINES, {
    pgo: [
      ['Murah! Murah! Sini bah!', 'Cheap! Cheap! Over here!'],
      ['Penumpang siapa ani? Penumpang ku!', 'Whose passengers are these? Mine!'],
      ['Ke tepi! Teksi nombor satu kan lalu!', 'Move over! Taxi number one coming through!'],
      ['Jangan naik dengan ia, bocor parahunya!', 'Don’t ride with that one, the boat leaks!'],
      ['Aircond ada! …Angin bah.', 'I have air-con! …It’s the wind.'],
      ['Lambat kita! Lambat!', 'You’re slow! So slow!'],
    ],
    pwin: [
      ['Lambat kita, bos! Bah bye!', 'Too slow, boss! Bye bye!'],
      ['Terima kasih jagakan penumpang ku!', 'Thanks for looking after my passengers!'],
      ['Nama pun Potong, bos.', 'The name’s Potong, boss. It means “cut in”.'],
      ['Jangan nangis, basah karang.', 'Don’t cry, you’ll get wet.'],
      ['Rezeki jangan ditolak!', 'Never say no to good luck!'],
      ['Esok ku datang lagi ah!', 'I’ll be back tomorrow!'],
    ],
    plose: [
      ['Eh! Penumpang ku tu!', 'Eh! Those were MY passengers!'],
      ['Tipu! Kita curi start!', 'Cheating! You started early!'],
      ['Ku lapur ke ketua kampung!', 'I’m telling the village head!'],
      ['Mama! Ia ambil penumpang ku!', 'Mum! They took my passengers!'],
      ['Rambut ku kusut pasal kita!', 'You’ve messed up my hair!'],
      ['Ku biarkan saja bah tadi.', 'I let you have that one.'],
    ],
    pback: [
      ['Oi! Pencuri! …Eh.', 'Oi! Thief! …Oh, wait.'],
      ['Balik! Ku bagi gula-gula!', 'Come back! I’ll give you sweets!'],
      ['Inda aci! INDA ACI!', 'No fair! NO FAIR!'],
      ['Nanti kita! Ku panggil mama ku!', 'Just you wait! I’m calling my mum!'],
    ],
    plook: [
      ['Tengok ku! Inda payah pagang!', 'Look at me! No hands!'],
      ['Selfie dulu! Kapten paling ensem!', 'Selfie time! Handsomest captain ever!'],
      ['Bah, tengok ku laju…', 'Now watch how fast I…'],
    ],
    pcrash: [
      ['Siapa letak tiang di sini?!', 'Who put a post here?!'],
      ['Cermin mata ku! Mahal tu!', 'My sunglasses! Those were expensive!'],
      ['ADUI! Inda sakit pun.', 'OW! Didn’t even hurt.'],
    ],
    pbust: [
      ['Jaket? Habis stok, tuan.', 'Life jackets? Out of stock, officer.'],
      ['Ani semua keluarga ku, tuan!', 'They’re all my family, officer!'],
      ['Ku pun baru jumpa parahu ani, tuan.', 'I only just found this boat, officer.'],
    ],
    pask: [
      ['Potong! Kita lagi! Mana jaket?', 'Potong! You again! Where are the jackets?'],
      ['Lesen? Ani kad perpustakaan bah.', 'Licence? This is a library card.'],
    ],
    pbuzz: [
      ['Potong sikit, bos!', 'Just cutting in, boss!'],
      ['Cuci parahu parcuma!', 'Free boat wash!'],
      ['Laju sikit, nini!', 'Speed up, grandma!'],
      ['Tid tid! Sori, inda nampak!', 'Beep beep! Sorry, didn’t see you!'],
    ],
    phorn: [
      ['Hon saja kuat!', 'All horn, no speed!'],
      ['Apa pandang-pandang?', 'What are you looking at?'],
      ['Hon ku lagi sadap!', 'My horn sounds better!'],
    ],
    left: [
      ['Sori bos, ia lagi murah!', 'Sorry boss, he’s cheaper!'],
      ['Ia janji bagi air kotak!', 'He promised us a juice box!'],
      ['Inda sanggup menunggu bah!', 'We couldn’t wait any longer!'],
    ],
    regret: [
      ['Tulung! Ia membawa pakai lutut!', 'Help! He’s steering with his knees!'],
      ['Bos! Ambil kami balik!', 'Boss! Take us back!'],
      ['Ia menyanyi dari tadi!', 'He hasn’t stopped singing!'],
      ['Jaket pun indada!', 'He doesn’t even have life jackets!'],
      ['Menyesal ku bah!', 'I regret this so much!'],
    ],
    again: [
      ['Syukur! Parahu kita wangi.', 'Thank goodness! Your boat smells nice.'],
      ['Inda lagi ku naik dengan ia!', 'I’m never riding with him again!'],
      ['Ia suruh kami menolak parahunya!', 'He made us push his boat!'],
      ['Air kotak pun indada…', 'There wasn’t even any juice…'],
    ],
    soak: [
      ['Basah bah! Siapa tu?!', 'We’re soaked! Who was that?!'],
      ['Kapten Potong lagi…', 'Kapten Potong again…'],
      ['Baju raya ku!', 'My Raya clothes!'],
    ],
    hey: [
      ['Bah, hati-hati!', 'Go carefully!'],
      ['Awal kita hari ani!', 'You’re out early today!'],
      ['Banyak penumpang kah?', 'Many passengers today?'],
    ],
    robbed: [
      ['Eh! Penumpang ku tu!', 'Eh! Those are my passengers!'],
      ['Kita pun jadi Potong kah?', 'So you’re a Potong now too?'],
    ],
    rest: [
      ['Kopi dulu bah. Lima minit.', 'Coffee first. Five minutes.'],
      ['Alum habis cawan ani.', 'I haven’t finished this cup.'],
    ],
    stuck: [
      ['Bang, jalan tah bah!', 'Come on, let’s GO!'],
      ['Sudah tiga cawan!', 'That’s his third cup!'],
    ],
  });
  {
    const o = {
      nini: {
        hey: [
          ['Hati-hati, cucu!', 'Careful, dear!'],
          ['Ke tepi, cucu! Nini kan lalu!', 'Move over, dear! Grandma’s coming through!'],
        ],
        robbed: [['Eh, cucu! Penumpang nini tu!', 'Eh, dear! Those are Grandma’s passengers!']],
        kuih: [['Nah, kuih. Makan dulu.', 'Here, have some kuih. Eat first.']],
      },
      office: {
        hey: [
          ['Kopi?', 'Coffee?'],
          ['Santai saja, bos.', 'Take it easy, boss.'],
        ],
        robbed: [['Bah, ambil tah. Ku masih minum.', 'Fine, take them. I’m still drinking.']],
      },
      ayam: {
        hey: [
          ['Bok bok! Ke tepi!', 'Bok bok! Out of the way!'],
          ['Ayam ku yang membawa ani!', 'My chicken is the one driving!'],
        ],
        robbed: [['Ayam ku marah tu!', 'My chicken is furious!']],
      },
    };
    for (const n in o)
      for (const k in o[n]) {
        const w = (OWN[n] ??= {});
        w[k] = (w[k] || []).concat(o[n][k]);
      }
    LINES.kuih = o.nini.kuih;
  }
  // ---------- what passengers write after a ride
  const REVS = {
    5: [
      ['Inda karam. Lima bintang!', 'Didn’t sink. Five stars!'],
      ['Rambut ku masih kamas!', 'My hair is still neat!'],
      ['Sampai sebelum nasi ku sajuk.', 'Got here before my rice went cold.'],
      ['Tidur ku sekajap. Bangun, sudah sampai.', 'I dozed off and woke up there.'],
      ['Parahu wangi. Skipper pun wangi.', 'The boat smells nice. So does the skipper.'],
    ],
    4: [
      ['Bagus. Cuma indada wifi.', 'Good. No wifi, though.'],
      ['Siuk! Tapi ombak masuk mulut ku.', 'Fun! But a wave went in my mouth.'],
      ['Bulih tahan, macam masakan laki ku.', 'Not bad, like my husband’s cooking.'],
    ],
    3: [
      ['Sampai jua. Jantung ku alum.', 'I’ve arrived. My heart hasn’t yet.'],
      ['Bulih tah. Mama ku lagi laju.', 'It’ll do. My mum is faster.'],
      ['Tiga bintang. Dua untuk pemandangan.', 'Three stars. Two are for the view.'],
    ],
    2: [
      ['Satu untuk jaket, satu pasal inda karam.', 'One for the jacket, one for not sinking.'],
      ['Pinggang ku pun kan ke bengkel.', 'My back needs the workshop too.'],
    ],
    1: [
      ['Satu bintang pasal inda bulih kosong.', 'One star, because zero isn’t allowed.'],
      ['Basah. Takut. Lapar.', 'Wet. Scared. Hungry.'],
      ['Ayam ku pun inda mau naik lagi.', 'Even my chicken won’t ride again.'],
    ],
    wet: [
      ['Mandi sungai parcuma!', 'Free river bath included!'],
      ['Naik parahu, turun beranang.', 'Got on a boat, got off swimming.'],
      ['Jumpa ikan. Ikan kirim salam.', 'Met a fish. The fish says hello.'],
    ],
    pot: [
      ['Skipper ani kacau periuk nasi ku.', 'This skipper is messing with my rice pot.'],
      ['Parahu lambat. Skipper inda ensem.', 'Slow boat. Skipper not handsome.'],
      ['Kapten Potong lagi bagus. Yang banar, urang biasa.', 'Kapten Potong is much better. Signed, a normal person.'],
      ['Ku nangis di rumah pasal kita.', 'I cried at home because of you.'],
    ],
  };
  const REV = {
    h: 0,
    show(n, q, who, bad) {
      const e = $('rev'),
        s = e.children;
      s[0].textContent = '★'.repeat(n) + '☆'.repeat(5 - n);
      s[0].setAttribute('aria-label', `${n} out of 5 stars`);
      s[1].textContent = q[0];
      s[2].textContent = q[1];
      s[3].textContent = who;
      e.classList.toggle('bad', !!bad);
      e.hidden = false;
      REV.h = G.clock + 6;
    },
    // how the ride went, in stars
    ride(p) {
      const m = p.mood,
        n = Math.max(1, Math.min(5, (m > 84 ? 5 : m > 64 ? 4 : m > 44 ? 3 : m > 24 ? 2 : 1) - (p.fell || p.slips ? 1 : 0))),
        l = (p.fell || p.slips) && Math.random() < 0.6 ? REVS.wet : REVS[n];
      SV.rv[0]++;
      SV.rv[1] += n;
      save();
      const q = pick1(l.filter((q) => q !== REV.l)),
        who =
          {
            nini: 'somebody’s nini',
            cikgu: 'a teacher',
            office: 'an office worker',
            tourist: 'a tourist',
            nelayan: 'a fisherman',
            fridge: 'the man with the fridge',
            student: 'a student',
            ayam: 'the lady with the chicken',
          }[p.crew[0]?.n] || 'a passenger';
      REV.l = q;
      TX.after(2.8, () => REV.show(n, q, who));
    },
    avg: (s) => (s.rv[0] ? (s.rv[1] / s.rv[0]).toFixed(1) : ''),
    step() {
      if (REV.h && (G.clock > REV.h || G.clock < REV.h - 9)) {
        REV.h = 0;
        $('rev').hidden = true;
      }
    },
  };
  // ---------- the other taxi drivers. Three honest ones work all day; Kapten Potong turns up to steal whoever you were about to pick up
  const TX = {
    up: 0,
    all: [],
    on: [],
    q: [],
    wait: [],
    hot: null,
    hotT: 0,
    next: 0,
    nb: 0,
    ease: 0,
    stole: 0,
    won: 0,
    beat: 0,
    tries: 0,
    job: null,
    init() {
      const v = makeRival('potong', '#efb51d', '#5a1c96');
      sc.add(v.g);
      TX.dress(v.g);
      const D = (r, id, nm, top, col) => ({
        id,
        nm,
        top,
        col,
        g: r.g,
        p: r.p,
        who: r.p,
        crew: [],
        st: 'off',
        x: 0,
        z: 0,
        a: 0,
        v: 0,
        rk: 0,
        t: 0,
        dp: 1e9,
        far: true,
        hc: 0,
        tc: 0,
      });
      const [n, o, a] = G.rivals;
      TX.all = [
        D(n, 'nini', 'Nini Nitro', 12, '#ff7fb5'),
        D(o, 'kopi', 'Abang Kopi', 8, '#c98a4e'),
        D(a, 'ayam', 'Si Ayam Turbo', 10, '#ffd23f'),
        (TX.pot = D(v, 'pot', 'Kapten Potong', 11, '#b06bff')),
      ];
      for (const d of TX.all) {
        const e = EL('div', 'drv', d.nm);
        e.hidden = true;
        e.style.setProperty('--c', d.col);
        $('bubs').append(e);
        d.e = e;
      }
    },
    // his boat: a sign he made himself, two loudspeakers and a lucky duck
    dress(g) {
      const st = tex(512, 150, (c, w, h) => {
          c.fillStyle = '#5a1c96';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#ffd23f';
          for (let i = 0; i < 26; i++)
            for (const y of [11, h - 11]) {
              c.beginPath();
              c.arc(12 + i * 19.5, y, 5.5, 0, 7);
              c.fill();
            }
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#fff';
          c.font = '66px Shrikhand, Georgia, serif';
          c.fillText('Teksi No. 1', w / 2, h * 0.44);
          c.fillStyle = '#ffd23f';
          c.font = '700 25px "Barlow Semi Condensed", sans-serif';
          c.fillText('★★★★★ says Kapten Potong', w / 2, h * 0.77);
        }),
        m = new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.5 });
      for (const s of [1, -1]) {
        const q = new T.Mesh(new T.PlaneGeometry(3, 0.88), m);
        q.position.set(-0.55, 2.62, s * 0.05);
        if (s < 0) q.rotation.y = Math.PI;
        g.add(q);
      }
      const L = [[box, '#ffd23f', -0.55, 2.62, 0, 3.12, 1, 0.07]];
      for (const x of [-1.9, 0.8]) L.push([cyl(0.035, 0.035, 1.7, 8), '#d9dde0', x, 1.75, 0]);
      for (const s of [1, -1])
        L.push(
          [new T.ConeGeometry(0.24, 0.42, 14).rotateZ(Math.PI / 2), '#e9ecee', 1.15, 2.35, s * 0.3],
          [cyl(0.05, 0.05, 0.2, 8).rotateZ(Math.PI / 2), '#3a4046', 0.9, 2.35, s * 0.3],
        );
      L.push(
        [ball, '#ffd23f', -0.6, 3.3, 0, 0.28, 0.21, 0.22],
        [ball, '#ffd23f', -0.37, 3.6, 0, 0.17, 0.17, 0.17],
        [new T.ConeGeometry(0.07, 0.17, 8).rotateZ(-Math.PI / 2), '#f0762a', -0.16, 3.58, 0],
        [ball, '#14161a', -0.26, 3.66, 0.1, 0.028, 0.028, 0.028],
        [ball, '#14161a', -0.26, 3.66, -0.1, 0.028, 0.028, 0.028],
      );
      const o = new T.Mesh(fuse(L), rigM);
      o.castShadow = true;
      g.add(o);
    },
    after(s, f) {
      TX.wait.push([s, f]);
    },
    reset() {
      for (const d of TX.all) {
        for (const p of d.crew) p.root.removeFromParent();
        d.crew = [];
        d.job = d.tg = d.path = null;
        d.st = 'off';
        d.ram = null;
        d.rk = 0;
        d.g.visible = false;
        d.e.hidden = true;
      }
      for (const s of G.stops) s.cl = null;
      TX.up = 0;
      TX.on = [];
      TX.q = [];
      TX.wait = [];
      TX.job = null;
      TX.hot = null;
      REV.h = 0;
      $('rev').hidden = true;
    },
    begin() {
      TX.up = 1;
      TX.stole = TX.won = TX.beat = TX.tries = 0;
      TX.next = G.clock + (SV.pm ? 16 : 6);
      TX.nb = G.clock + 40;
      const l = G.stops.filter((s) => !s.only);
      for (const d of TX.all) {
        if (d === TX.pot) continue;
        const f = l.filter((s) => {
            const q = Math.hypot(s.x - G.x, s.z - G.z);
            return q > 150 && q < 800;
          }),
          s = pick1(f.length ? f : l),
          k = cell(s.x, s.z, 20);
        if (k < 0) continue;
        [d.x, d.z] = cellXY(k);
        d.a = Math.random() * 6;
        d.v = 0;
        d.st = 'idle';
        d.t = 0.5 + Math.random() * 5;
      }
    },
    // ---- finding the way: a search spread over many frames, so nothing stutters
    ask(d, x, z) {
      d.path = null;
      d.i = 0;
      d.rq = (d.rq || 0) + 1;
      TX.q.push({ d, n: d.rq, x, z });
    },
    search() {
      const A = (TX.A ??= ((n) => ({ g: new Int32Array(n), s: new Uint16Array(n), f: new Uint8Array(n), id: 0 }))(NV.v.length)),
        { v, nb, at, c, w, cw } = NV;
      let J = TX.job;
      if (!J) {
        let q;
        while ((q = TX.q.shift()) && q.n != q.d.rq);
        if (!q) return;
        const a = cell(q.d.x, q.d.z, 20),
          b = cell(q.x, q.z, 20);
        if (a < 0 || b < 0) {
          q.d.path = [];
          return;
        }
        if (++A.id > 65000) {
          A.s.fill(0);
          A.id = 1;
        }
        J = TX.job = { q, a, b, bx: b % cw, by: (b / cw) | 0, H: [], F: [] };
        A.g[a] = 0;
        A.s[a] = A.id;
        TX.push(J, a, 0);
      }
      if (J.q.n != J.q.d.rq) {
        TX.job = null;
        return;
      }
      for (let n = small ? 700 : 2200; n > 0; n--) {
        const k = TX.pop(J);
        if (k < 0) {
          J.q.d.path = [];
          TX.job = null;
          return;
        }
        if (k == J.b) {
          const P = [];
          for (let q = k, i = 0; q != J.a && i < 4000; i++) {
            P.push(cellXY(q));
            q -= nb[A.f[q]];
          }
          J.q.d.path = P.reverse();
          J.q.d.i = 0;
          TX.job = null;
          return;
        }
        const g = A.g[k],
          p = at[k];
        for (let i = 0; i < 8; i++) {
          const m = k + nb[i];
          if (!v[m]) continue;
          const s = pace(v[m]),
            e = g + (i < 4 ? s : (s * 1.42 + 0.5) | 0);
          if (A.s[m] == A.id && A.g[m] <= e) continue;
          const r = at[m];
          if (c[((((p / w) | 0) + ((r / w) | 0)) >> 1) * w + (((p % w) + (r % w)) >> 1)] < 5) continue;
          A.g[m] = e;
          A.s[m] = A.id;
          A.f[m] = i;
          const dx = Math.abs((m % cw) - J.bx),
            dy = Math.abs(((m / cw) | 0) - J.by);
          TX.push(J, m, e + 6 * (Math.max(dx, dy) + 0.42 * Math.min(dx, dy)));
        }
      }
    },
    push(J, k, f) {
      const H = J.H,
        F = J.F;
      let i = H.length;
      H.push(k);
      F.push(f);
      while (i) {
        const p = (i - 1) >> 1;
        if (F[p] <= f) break;
        H[i] = H[p];
        F[i] = F[p];
        i = p;
      }
      H[i] = k;
      F[i] = f;
    },
    pop(J) {
      const H = J.H,
        F = J.F,
        n = H.length - 1;
      if (n < 0) return -1;
      const r = H[0],
        k = H.pop(),
        f = F.pop();
      if (n) {
        let i = 0;
        for (;;) {
          let j = i * 2 + 1;
          if (j >= n) break;
          if (j + 1 < n && F[j + 1] < F[j]) j++;
          if (F[j] >= f) break;
          H[i] = H[j];
          F[i] = F[j];
          i = j;
        }
        H[i] = k;
        F[i] = f;
      }
      return r;
    },
    // down the slope of the map that already leads to your passengers
    slope(k, n = 1500) {
      const P = [];
      for (let i = 0; i < n && NV.d[k] > 0; i++) {
        let b = k;
        for (const o of NV.nb) if (NV.v[k + o] && NV.d[k + o] < NV.d[b]) b = k + o;
        if (b == k) break;
        k = b;
        P.push(cellXY(k));
      }
      return P;
    },
    // ---- driving along the way; true at the end
    drive(d, dt, top) {
      const P = d.path;
      if (d.bk > 0) {
        d.bk -= dt;
        const v = 3.8 * dt,
          x = d.x - Math.cos(d.a) * v,
          z = d.z + Math.sin(d.a) * v;
        if (!G.stuck(x, z, d.a)) {
          d.x = x;
          d.z = z;
        }
        d.v = 1.5;
        d.tr = 0;
        return false;
      }
      if (!P) return false;
      if (d.i >= P.length) return true;
      const H = (p) => Math.hypot(p[0] - d.x, p[1] - d.z);
      while (d.i < P.length && H(P[d.i]) < (d.far ? 6 : 3.6 + d.v * 0.07)) d.i++;
      if (d.i >= P.length) return true;
      let L = Math.min(P.length - 1, d.i + (d.far ? 1 : 2 + ((d.v * 0.16) | 0)));
      if (!d.far) while (L > d.i && !seen(d.x, d.z, P[L][0], P[L][1])) L--;
      let tx = P[L][0],
        tz = P[L][1];
      if (d.off) {
        const o = d.off,
          c = Math.sin(d.a) * o,
          s = Math.cos(d.a) * o;
        if (room(tx + c, tz + s) > 1.6) {
          tx += c;
          tz += s;
        }
      }
      const dx = tx - d.x,
        dz = tz - d.z,
        D = Math.hypot(dx, dz) || 1,
        da = angD(d.a, -Math.atan2(dz, dx)),
        e = Math.abs(da),
        r = room(d.x, d.z),
        rest = (P.length - 1 - d.i) * 4.8 + D,
        sp = Math.min(top, 6 + Math.max(0, r - 1.2) * 2.7, e > 1.1 ? 4 : e > 0.5 ? 10 : 99, 3.5 + rest * 0.6);
      d.v += Math.max(-12 * dt, Math.min(5 * dt, sp - d.v));
      const ta = Math.max(-2.6, Math.min(2.6, da * 3.4));
      d.a += ta * dt;
      d.tr = ta;
      const b = Math.min(1, 0.35 + e),
        mx = (Math.cos(d.a) * (1 - b) + (dx / D) * b) * d.v * dt,
        mz = (-Math.sin(d.a) * (1 - b) + (dz / D) * b) * d.v * dt;
      let x = d.x + mx,
        z = d.z + mz;
      if (d.dp < 6.4 && d.dp > 0.1 && !G.busy()) {
        const f = ((6.4 - d.dp) / d.dp) * 0.35,
          u = x + (d.x - G.x) * f,
          w = z + (d.z - G.z) * f;
        if (room(u, w) > 1.1) {
          x = u;
          z = w;
        }
      }
      if (room(x, z) > 0.9 || room(x, z) >= r) {
        d.x = x;
        d.z = z;
      } else {
        const q = P[d.i],
          s = Math.min(1, (Math.max(3, d.v * 0.5) * dt) / (H(q) || 1));
        d.x += (q[0] - d.x) * s;
        d.z += (q[1] - d.z) * s;
        d.v *= 0.96;
      }
      if ((d.jt = (d.jt || 0) + dt) > 2.5) {
        if (Math.hypot(d.x - (d.jx ?? 1e9), d.z - (d.jz ?? 1e9)) < 2) {
          [d.x, d.z] = P[d.i];
          d.i++;
        }
        d.jt = 0;
        d.jx = d.x;
        d.jz = d.z;
      }
      return false;
    },
    // nose in where you would, or next to you if you got there first
    berth(d, s) {
      const b = G.berth(s),
        R = [-b.h[1], b.h[0]];
      for (const m of [0, 3.8, -3.8, 6, -6]) {
        const q = { ...b, x: b.x + R[0] * m, z: b.z + R[1] * m };
        if (Math.hypot(q.x - G.x, q.z - G.z) < (m ? 3.4 : 7.5) || (m && G.stuck(q.x, q.z, q.a))) continue;
        return q;
      }
      return b;
    },
    pull(d, s) {
      const b = TX.berth(d, s),
        me = [d.x, d.z, d.a];
      d.kf = G.slide(me, b) || [me, [b.x, b.z, b.a]];
      d.tm = G.timing(d.kf);
      d.dur = d.tm.reduce((a, b) => a + b, 0);
      d.t = 0;
    },
    glide(d, dt) {
      d.t += dt;
      const k = Math.min(1, d.t / d.dur);
      [d.x, d.z, d.a] = G.along(d, Math.min(d.t, d.dur));
      d.v = 3 * (1 - k);
      d.tr = 0;
      return k >= 1;
    },
    // a point in line with the jetty, a boat's length off
    off(s) {
      const b = G.berth(s),
        k = Math.min(7, b.c);
      return [b.x - b.h[0] * k, b.z - b.h[1] * k];
    },
    trip(s) {
      if (s.job) return s.job;
      const l = G.stops.filter((q) => {
          const m = Math.hypot(q.x - s.x, q.z - s.z);
          return !q.only && q != s && m > 300 && m < 1500;
        }),
        to = pick1(l.length ? l : G.stops.filter((q) => !q.only && q != s)),
        m = Math.max(300, Math.hypot(to.x - s.x, to.z - s.z) * 1.35);
      return { to, m, each: G.fareFor(m) };
    },
    // ---- one driver, one frame
    one(d, dt, t) {
      if (d.st == 'off') return;
      d.hc -= dt;
      d.tc -= dt;
      d.dp = Math.hypot(G.x - d.x, G.z - d.z);
      d.far = d.dp > (small ? 200 : 340);
      const pot = d === TX.pot;
      if (d.ram) {
        PH.sail(d, dt);
        const q = d.g.position;
        d.x = q.x;
        d.z = q.z;
        d.a = d.g.rotation.y;
        d.v = 0;
        if (!d.ram) {
          d.rk = 0;
          if (room(d.x, d.z) < 1) {
            const k = cell(d.x, d.z, 20);
            if (k >= 0) [d.x, d.z] = cellXY(k);
          }
          if (d.crew.length && d.job) {
            d.st = 'carry';
            TX.ask(d, ...TX.off(d.job.to));
          } else if (pot) TX.away(d);
          else {
            d.st = 'idle';
            d.t = 2;
            d.path = null;
            if (d.tg) d.tg.cl = null;
          }
        }
        TX.ride(d, dt, t);
        TX.face(d, dt, t);
        return;
      }
      const s = d.tg,
        gone = s && (!s.crew || G.dk?.s === s);
      if (d.st == 'idle') {
        d.v *= Math.pow(0.2, dt);
        if ((d.t -= dt) < 0) {
          d.t = 4;
          const aim = G.pass ? null : G.aim(),
            l = G.stops
              .filter((q) => q.crew && !q.cl && q !== aim && Math.hypot(q.x - G.x, q.z - G.z) > 170)
              .sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))
              .slice(0, 4);
          if (l.length) {
            d.tg = pick1(l);
            d.tg.cl = d;
            d.st = 'go';
            TX.ask(d, ...TX.off(d.tg));
          }
        }
      } else if (d.st == 'go') {
        if (gone) TX.lost(d);
        else if (TX.drive(d, dt, d.top * (d.k || 1))) {
          d.st = 'dock';
          TX.pull(d, s);
        }
        if (pot && d.dp < 75 && d.tc < 0 && d.st == 'go') {
          d.tc = 5 + Math.random() * 3;
          G.talk(d.p, 'pgo', 1);
          TX.honk(d);
        }
      } else if (d.st == 'dock') {
        if (gone) TX.lost(d);
        else if (TX.glide(d, dt)) TX.load(d);
      } else if (d.st == 'load') {
        d.v = 0;
        if (d.path && d.crew.every((p) => p.tx.k == 'sit')) {
          d.st = 'carry';
          d.t = 0;
          d.bk = 1.7;
          d.br = d.id == 'kopi' ? 6 + Math.random() * 10 : 0;
        }
      } else if (d.st == 'carry') {
        d.t += dt;
        if (TX.drive(d, dt, pot ? Math.min(8.5, d.top) : d.top)) {
          d.st = 'dock2';
          TX.pull(d, d.job.to);
        } else if (d.br && d.t > d.br && d.crew.length) {
          d.st = 'rest';
          d.br = 0;
          d.t = 9 + Math.random() * 6;
          if (d.dp < 70) G.talk(d.p, 'rest', 1);
        } else if (pot) TX.fate(d, dt);
      } else if (d.st == 'rest') {
        d.v *= Math.pow(0.15, dt);
        if (d.crew.length && d.dp < 60 && Math.random() < dt * 0.35) G.talk(pick1(d.crew), 'stuck');
        if ((d.t -= dt) < 0 || !d.crew.length) d.st = d.crew.length ? 'carry' : 'idle';
      } else if (d.st == 'dock2') {
        if (TX.glide(d, dt)) {
          d.st = 'drop';
          const q = G.quay(d.job.to);
          d.crew.forEach((p, i) => {
            p.tx = { k: 'out', d: 0.3 + i * 0.7, t: 0, i: 1, pts: [...q.pts].reverse().map((e) => [...e]) };
          });
        }
      } else if (d.st == 'drop') {
        d.v = 0;
        if (!d.crew.length) {
          d.job = null;
          d.bk = 1.7;
          if (pot) {
            if (!G.pass || Math.random() < 0.5) TX.after(1.5, () => REV.show(1, pick1(REVS.pot), 'Kapten Potong, about you', 1));
            TX.away(d);
          } else {
            d.st = 'idle';
            d.t = 2 + Math.random() * 7;
          }
        }
      } else if (d.st == 'bust') TX.busted(d, dt);
      else if (d.st == 'buzz') {
        const v = Math.abs(G.sp1);
        d.off =
          d.dp < 34
            ? (d.sd ||=
                room(G.x + Math.sin(G.a) * 5, G.z + Math.cos(G.a) * 5) > room(G.x - Math.sin(G.a) * 5, G.z - Math.cos(G.a) * 5)
                  ? 4.6
                  : -4.6)
            : 0;
        const end = TX.drive(d, dt, Math.max(11, v + 5));
        if (!d.bz && d.dp < 9) TX.soak(d);
        if (end || (d.bz && d.dp > 75) || (d.t += dt) > 30) {
          d.off = 0;
          TX.away(d);
        }
      } else if (d.st == 'away') {
        d.t += dt;
        const end = TX.drive(d, dt, d.top);
        if (d.dp > 190 || end || d.t > 40) {
          if (d.dp > 120 || d.t > 40 || !TX.sees(d.x, d.z)) {
            d.st = 'off';
            d.g.visible = false;
            d.e.hidden = true;
            for (const p of d.crew) p.root.removeFromParent();
            d.crew = [];
            return;
          }
          if (end && !TX.q.length && !TX.job) {
            const q = pick1(G.stops);
            TX.ask(d, q.x, q.z);
          }
        }
      }
      if (!pot && d.dp < 34 && d.tc < 0 && !G.busy() && (d.st == 'carry' || d.st == 'go') && Math.random() < dt * 0.5) {
        d.tc = 24 + Math.random() * 20;
        G.talk(d.p, 'hey');
      }
      if (pot && d.crew.length && d.st == 'carry' && d.dp < 55 && Math.random() < dt * 0.4) G.talk(pick1(d.crew), 'regret');
      TX.ride(d, dt, t);
      TX.show(d, dt, t);
      TX.face(d, dt, t);
    },
    sees(x, z) {
      const e = cam.matrixWorld.elements,
        dx = x - cam.position.x,
        dz = z - cam.position.z,
        l = Math.hypot(dx, dz) || 1;
      return (-e[8] * dx - e[10] * dz) / l / (Math.hypot(e[8], e[10]) || 1) > 0.62 && l < 260;
    },
    show(d, dt, t, now) {
      const g = d.g;
      g.visible = now || d.dp < (small ? 300 : 560);
      if (!g.visible) return;
      const h = waveH(d.x, d.z),
        v = d.v,
        tr = d.tr || 0;
      g.position.set(d.x, -0.03 + h + Math.min(0.22, v * 0.007), d.z);
      g.rotation.order = 'YXZ';
      g.rotation.set(
        -tr * Math.min(1, v / 25) * 0.12 + Math.sin(t * 2 + d.top) * 0.03,
        d.a,
        Math.min(0.07, v * 0.002) + Math.sin(t * 5 + d.top) * 0.012 * Math.min(1, v / 20),
      );
      g.wake.visible = v > 4;
      g.motor.rotation.y = -tr * 0.25;
    },
    face(d, dt, t) {
      if (!d.g.visible || d.dp > 130) return;
      const p = d.p,
        k = Math.min(1, dt * 10),
        near = d.dp < 32,
        ht = near ? Math.max(-1, Math.min(1, angD(d.a, -Math.atan2(G.z - d.z, G.x - d.x)))) : 0,
        m = p.bb ? 0.02 + Math.abs(Math.sin(t * 15)) * 0.045 : 0.012,
        sit = { l0: 1.45, l1: 1.45, s0: -1.45, s1: -1.4, m, ht };
      pose(
        p,
        d.st == 'rest'
          ? { ...sit, a0: 2.3 + Math.sin(t * 1.3) * 0.25, a1: 0.4, hd: 0.12 }
          : d.ram
            ? { ...sit, a0: 2.8 + Math.sin(t * 20) * 0.3, a1: 2.8 - Math.sin(t * 20) * 0.3, m: 0.07 }
            : d === TX.pot && (p.bb || d.lk > 0)
              ? { ...sit, a0: 2.5 + Math.sin(t * 9) * 0.5, a1: 2.2 + Math.sin(t * 7 + 1) * 0.5, o0: 0.6, o1: 0.6 }
              : { ...sit, a0: 1.2, a1: p.bb ? 2.7 + Math.sin(t * 14) * 0.3 : 0.9, o1: p.bb ? 0.5 : 0.1 },
        k,
      );
      if (p.prop) p.prop.rotation.z = Math.sin(t * (d.ram ? 24 : 6)) * 0.2;
    },
    // ---- the people in somebody else's boat
    sit(d, p) {
      d.g.add(p.root);
      const s = SEAT[p.seat] || SEAT[3];
      p.root.position.set(s[0], 0.79, s[1]);
      p.root.rotation.set(0, 0, 0);
      p.st = 'sit';
      p.tx.k = 'sit';
      if (d !== TX.pot) {
        p.vest.visible = true;
        p.vest.scale.setScalar(1);
      }
    },
    ride(d, dt, t) {
      const C = d.crew,
        far = d.dp > (small ? 130 : 220);
      for (let i = C.length - 1; i >= 0; i--) {
        const p = C[i],
          r = p.root,
          x = p.tx,
          k = Math.min(1, dt * 14);
        p.t += dt;
        x.t += dt;
        if (x.k == 'in') {
          if (d.far || x.t > 20) {
            TX.sit(d, p);
            continue;
          }
          r.visible = true;
          if ((x.d -= dt) > 0) {
            pose(p, { m: 0.02 }, k);
            continue;
          }
          p.st = 'walk';
          if (TX.walk(p, dt)) {
            x.k = 'hop';
            x.t = 0;
            x.h = r.position.toArray();
            p.st = 'hop';
          }
        } else if (x.k == 'hop' || x.k == 'down') {
          const u = Math.min(1, x.t / 0.6),
            h = x.h;
          let q;
          if (x.k == 'hop') {
            d.g.updateMatrixWorld();
            pv.set(BOW, G.deckY(BOW, 2) + HIP, 0);
            d.g.localToWorld(pv);
            q = [pv.x, pv.y, pv.z];
          } else q = x.to;
          r.position.set(
            h[0] + (q[0] - h[0]) * u,
            h[1] + (q[1] - h[1]) * u + 4 * u * (1 - u) * (0.8 + Math.hypot(q[0] - h[0], q[2] - h[2]) * 0.1),
            h[2] + (q[2] - h[2]) * u,
          );
          r.rotation.set(0, p.a, 0);
          pose(p, { a0: 2.5, a1: 2.5, o0: 0.6, o1: 0.6, l0: 1.1, l1: 0.5, s0: -1.3, s1: -0.9, m: 0.05 }, k);
          if (u >= 1) {
            if (x.k == 'hop') {
              x.k = 'deck';
              p.st = 'deck';
              p.dir = -1;
              p.dx = BOW;
              d.g.add(r);
            } else {
              x.k = 'path';
              x.i = 1;
              p.st = 'walk';
            }
          }
        } else if (x.k == 'sit') {
          r.visible = !far;
          if (far) continue;
          const w = d === TX.pot ? 0.75 : 0.15,
            q = t * 1.9 + p.sd;
          pose(
            p,
            {
              l0: 1.45,
              l1: 1.45,
              s0: -1.45,
              s1: -1.4,
              a0: 0.75 + w * 1.5 + Math.sin(t * 11 + p.sd) * w * 0.4,
              a1: 0.75 + w * 1.5 - Math.sin(t * 11 + p.sd) * w * 0.4,
              o0: 0.12 + w * 0.4,
              o1: 0.12 + w * 0.4,
              sd: Math.sin(q * 1.7) * w * 0.16,
              ht: Math.sin(q * 0.55) * 0.55,
              m: p.bb ? 0.018 + Math.abs(Math.sin(t * 15)) * 0.045 : w > 0.5 ? 0.05 : 0.012,
            },
            k,
          );
        } else if (x.k == 'out') {
          if (d.far) {
            r.removeFromParent();
            C.splice(i, 1);
            continue;
          }
          if ((x.d -= dt) < 0) {
            x.k = 'deck';
            p.st = 'deck';
            p.dir = 1;
            p.dx = (SEAT[p.seat] || SEAT[3])[0] + 0.5;
          }
        } else if (x.k == 'deck') {
          if (d.far) {
            if (p.dir < 0) TX.sit(d, p);
            else {
              r.removeFromParent();
              C.splice(i, 1);
            }
            continue;
          }
          r.visible = true;
          if (G.deck(p, dt, 2)) {
            if (p.dir < 0) {
              TX.sit(d, p);
              ringAt(d.x, d.z, 0.05);
              continue;
            }
            d.g.updateMatrixWorld();
            r.getWorldPosition(pv);
            G.set.add(r);
            r.position.copy(pv);
            p.a = d.a;
            x.h = pv.toArray();
            const e = x.pts[0];
            x.to = [e[0], e[1] + HIP, e[2]];
            x.k = 'down';
            x.t = 0;
            p.st = 'hop';
            p.vest.visible = false;
          }
        } else if (x.k == 'path') {
          if (TX.walk(p, dt)) {
            x.k = 'bye';
            x.t = 0;
            p.st = 'bye';
          }
        } else {
          pose(p, { a1: 2.6 + Math.sin(t * 8) * 0.4, o1: 0.3, m: 0.02 }, k);
          if (x.t > 2.5 || d.far) {
            r.removeFromParent();
            C.splice(i, 1);
          }
        }
      }
    },
    walk(p, dt) {
      const x = p.tx,
        g = x.pts[x.i],
        r = p.root;
      if (!g) return true;
      const dx = g[0] - r.position.x,
        dy = g[1] + HIP - r.position.y,
        dz = g[2] - r.position.z,
        hz = Math.hypot(dx, dz),
        L = Math.hypot(hz, dy),
        cl = Math.abs(dy) > hz * 1.6 && Math.abs(dy) > 0.4,
        sp = (cl ? 2.8 : 3.8) * dt;
      if (L <= sp) {
        r.position.set(g[0], g[1] + HIP, g[2]);
        x.i++;
      } else {
        const f = sp / L;
        r.position.x += dx * f;
        r.position.y += dy * f;
        r.position.z += dz * f;
      }
      if (hz > 0.05 && !cl) p.a += angD(p.a, -Math.atan2(dz, dx)) * Math.min(1, dt * 9);
      r.rotation.set(0, p.a, 0);
      const w = p.t * 12,
        s = Math.sin(w);
      pose(
        p,
        cl
          ? { a0: 2.5 + s * 0.5, a1: 2.5 - s * 0.5, l0: 0.7 + s * 0.5, l1: 0.7 - s * 0.5, s0: -1, s1: -1 }
          : {
              l0: s * 0.8,
              l1: -s * 0.8,
              s0: -Math.max(0, -Math.cos(w)) * 1.1,
              s1: -Math.max(0, Math.cos(w)) * 1.1,
              a0: -s * 0.7,
              a1: s * 0.7,
              ln: -0.1,
            },
        Math.min(1, dt * 18),
      );
      return false;
    },
    // ---- picking people up
    load(d) {
      const s = d.tg,
        J = TX.trip(s),
        q = G.quay(s),
        C = s.crew;
      s.crew = null;
      s.job = null;
      s.cl = null;
      d.tg = null;
      d.job = J;
      d.from = s;
      d.crew = C;
      d.st = 'load';
      C.forEach((p, i) => {
        const k = G.ppl.indexOf(p);
        if (k >= 0) G.ppl.splice(k, 1);
        p.seat = i;
        p.tx = { k: 'in', d: 0.1 + i * 0.45, t: 0, i: q.u ? 1 : 0, pts: q.pts.map((e) => [...e]) };
      });
      TX.ask(d, ...TX.off(J.to));
      if (d === TX.pot) TX.theft(d, C);
      else if (!G.pass && G.goal.includes(s)) G.folk(s);
    },
    lost(d) {
      const s = d.tg;
      if (s?.cl === d) s.cl = null;
      d.tg = null;
      if (d === TX.pot) {
        TX.beat++;
        TX.ease = Math.max(-7, TX.ease - 1.7);
        if (d.dp < 90) {
          const mine = G.dk?.s === s || !!G.pass;
          TX.after(mine ? 1.9 : 0.2, () => G.talk(d.p, 'plose', 1));
          if (mine) {
            G.say('Beat him! Kapten Potong is sulking', 2.6);
            G.ding([600, 800, 1000], 0.07);
            if (Math.random() < 0.6) TX.after(9, () => REV.show(1, pick1(REVS.pot), 'Kapten Potong, about you', 1));
          }
        }
        TX.away(d);
      } else {
        d.st = 'idle';
        d.t = 3;
      }
    },
    away(d) {
      d.st0 = d.st;
      d.st = 'away';
      d.t = 0;
      d.off = 0;
      d.lk = 0;
      d.job = null;
      const l = G.stops.filter((s) => !s.only && Math.hypot(s.x - G.x, s.z - G.z) > 350),
        q = pick1(l.length ? l : G.stops);
      TX.ask(d, q.x, q.z);
      if (d.st0 != 'buzz') TX.next = G.clock + 14 + Math.random() * 20;
      else TX.next = Math.max(TX.next, G.clock + 6);
      TX.nb = Math.max(TX.nb, G.clock + 22);
    },
    // ---- Kapten Potong
    honk(d, v = 1) {
      if (!G.ac || G.mute) return;
      const c = G.ac,
        V = Math.min(0.13, 2.2 / Math.max(14, d.dp)) * v;
      [
        [0, 523],
        [0.13, 523],
        [0.26, 659],
        [0.39, 523],
        [0.58, 784],
        [0.78, 740],
        [0.92, 784],
      ].forEach(([s, f]) => {
        for (const m of [1, 1.26]) {
          const o = c.createOscillator(),
            g = c.createGain(),
            t = c.currentTime + s;
          o.type = 'square';
          o.frequency.value = f * m;
          g.gain.setValueAtTime(V * 0.5, t);
          g.gain.exponentialRampToValueAtTime(0.0006, t + 0.16);
          o.connect(g).connect(c.destination);
          o.start(t);
          o.stop(t + 0.18);
        }
      });
    },
    // is it time for him to turn up?
    plot() {
      const d = TX.pot,
        v = Math.abs(G.sp1);
      if (
        d.st != 'off' ||
        !SV.met ||
        (G.auto && !TX.sim) ||
        G.shop ||
        stored('ka-pot') == '0' ||
        G.busy() ||
        G.wet().length ||
        G.cop.k == 'chase' ||
        (!SV.pm && !G.done && SV.car < 2)
      )
        return;
      if (!G.pass && G.clock > TX.next && v > 4 && !(G.timed && TX.tries)) {
        const k = cell(G.x, G.z),
          s = k >= 0 && NV.d[k] < 1e9 && G.goal[NV.s[k]];
        if (!s?.crew || s.cl) return;
        const me = NV.d[k] * 0.1;
        if (me > 7 && me < 60 && !TX.heist(k, s, me)) TX.next = G.clock + 3;
      } else if (G.pass && G.clock > TX.nb && v > 9 && G.pass.t > 7 && G.side > 5 && G.trail.length > 40 && G.far > 300 && !G.timed)
        TX.buzz();
    },
    // he starts from wherever makes it a close race, out of your sight
    heist(k0, s, me) {
      const d = TX.pot,
        id = NV.s[k0],
        W = Math.max(90, (me + (SV.help ? 2.5 : 7.5) + Math.random() * 6 - 3 + TX.ease - 2.4) / 0.115);
      let best = -1,
        bd = 1e9;
      for (let i = 0; i < 420; i++) {
        const a = Math.random() * 6.283,
          r = 60 + Math.random() * W * 1.1,
          x = s.x + Math.cos(a) * r,
          z = s.z + Math.sin(a) * r,
          k = cell(x, z, 2);
        if (k < 0 || NV.s[k] != id || NV.d[k] >= 1e9 || NV.v[k] < 12) continue;
        const q = Math.hypot(x - G.x, z - G.z);
        if (q < 75 || (q < 230 && TX.sees(x, z) && seen(cam.position.x, cam.position.z, x, z))) continue;
        const e = Math.abs(NV.d[k] - W);
        if (e < bd) {
          bd = e;
          best = k;
        }
      }
      if (best < 0 || bd > W * 0.3) return 0;
      const P = TX.slope(best);
      if (P.length < 6) return 0;
      [d.x, d.z] = cellXY(best);
      d.a = -Math.atan2(P[3][1] - d.z, P[3][0] - d.x);
      Object.assign(d, { st: 'go', path: P, i: 0, v: 14, tg: s, k: 1, tc: 0, lk: 0, fa: null, job: null, crew: [], off: 0, bz: 0, jt: 0 });
      d.rq = (d.rq || 0) + 1;
      s.cl = d;
      TX.tries++;
      TX.one(d, 0.001, G.clock);
      if (!SV.pm) TX.meet(d);
      else {
        G.say('Kapten Potong is after your passengers!', 3);
        TX.honk(d, 1.4);
      }
      return 1;
    },
    meet(d) {
      SV.pm = 1;
      save();
      G.paused = true;
      G.keys = {};
      G.hush();
      $('msg').hidden = true;
      G.cine = {
        x: d.x - Math.cos(d.a) * 1.7,
        z: d.z + Math.sin(d.a) * 1.7,
        r: 7.4,
        h: 2.9,
        y: 1.85,
        a: Math.PI / 2 + d.a - 0.62,
        b: 0,
        pot: 1,
      };
      document.body.classList.add('cine');
      TX.show(d, 0, G.clock, 1);
      TX.honk({ dp: 14 }, 1.2);
      G.card(
        'Kapten Potong',
        '“Penumpang kita? Penumpang ku!” Your passengers? His passengers. He cuts in, grabs them and laughs. Get there first, or chase him and win them back.',
        [
          [
            'Bah, race him!',
            () => {
              G.cine = null;
              document.body.classList.remove('cine');
              G.paused = false;
              cam.near = 0.5;
              G.ac?.resume();
              cv.focus();
              G.say('Get to your passengers before he does!', 3);
              G.talk(d.p, 'pgo', 1);
            },
          ],
        ],
        '',
        {
          rows: [
            ['His rating', '0.8 stars'],
            ['Good reviews', '3, all from his mum'],
            ['Life jackets', 'None'],
          ],
        },
      );
    },
    theft(d, C) {
      TX.stole++;
      SV.pl++;
      TX.ease = Math.min(8, TX.ease + 2.2);
      d.t = 0;
      d.ft = 2.5 + Math.random() * 4;
      const r = Math.random();
      d.fa = r < 0.3 ? 'crash' : r < 0.52 ? 'bust' : 'run';
      TX.hot = d;
      TX.hotT = G.clock + 45;
      save();
      if (!G.pass) {
        G.offer();
        if (d.dp < 170) {
          G.say('Kapten Potong stole your passengers! Chase him', 3.6);
          G.ding([392, 330, 262], 0.09, 'triangle');
          G.talk(C[0], 'left', 1);
          TX.after(2.3, () => G.talk(d.p, 'pwin', 1));
        }
      }
    },
    // sometimes the river gets its own back
    fate(d, dt) {
      if (d.lk > 0) {
        d.lk -= dt;
        if (d.lk <= 0) TX.crash(d);
        return;
      }
      if (!d.crew.length || (d.ft -= dt) > 0 || !d.fa || d.fa == 'run' || d.dp > 165 || d.dp < 9 || G.busy() || G.pass || G.wet().length)
        return;
      const f = d.fa;
      d.fa = 'run';
      if (f == 'crash') {
        d.lk = 1.7;
        G.talk(d.p, 'plook', 1);
      } else {
        const c = G.cop;
        if (c.k != 'off' && c.k != 'pat') return;
        const P = d.path || [],
          ok = (e) => {
            const l = Math.hypot(e[0] - d.x, e[1] - d.z);
            return l > 30 && l < 80 && room(...e) > 1.5 && seen(e[0], e[1], d.x, d.z);
          },
          near = P.slice(0, d.i).reverse().concat(P.slice(d.i));
        let q = near.find(ok);
        for (let k = 0; k < 16 && !q; k++) {
          const e = [d.x + Math.cos(k * 0.393) * 38, d.z + Math.sin(k * 0.393) * 38];
          if (ok(e)) q = e;
        }
        if (!q) {
          d.fa = 'crash';
          return;
        }
        Object.assign(c, {
          k: 'bust',
          t: 0,
          hd: 0,
          bd: d,
          x: q[0],
          z: q[1],
          v: 20,
          a: d.a,
          sd: room(d.x + Math.sin(d.a) * 4, d.z + Math.cos(d.a) * 4) > room(d.x - Math.sin(d.a) * 4, d.z - Math.cos(d.a) * 4) ? 1 : -1,
        });
        d.st = 'bust';
        d.t = 0;
        d.sg = 0;
        G.say('The police are after Kapten Potong!', 3);
      }
    },
    crash(d) {
      d.lk = 0;
      G.noise(0.5, 260, Math.min(0.2, 6 / Math.max(20, d.dp)));
      G.splash(d.x, d.z, 2);
      if (PH.J && PH.rams.length < 3) {
        const g = d.g,
          c = Math.cos(d.a),
          s = -Math.sin(d.a),
          r = PH.body(PH.sh.ram, g.position, g.quaternion, 3, 650, {
            v: [c * 3, 3.4, s * 3],
            w: [c * 2.4, 3.2, s * 2.4],
            f: 5.4,
            d: 0.3,
            ad: 0.4,
            re: 0.3,
          });
        if (r) {
          d.ram = { r, t: 0 };
          PH.rams.push(d);
        }
      } else d.v = 0;
      TX.after(1.4, () => G.talk(d.p, 'pcrash', 1));
      TX.spill(d, 'Kapten Potong crashed! Rescue his passengers');
      if (!d.ram) TX.away(d);
    },
    // his passengers go into the river, and whoever fishes them out gets the fare
    spill(d, say) {
      const C = d.crew;
      if (!C.length || G.pass || !d.job) return;
      const J = d.job;
      d.crew = [];
      d.job = null;
      d.g.updateMatrixWorld();
      C.forEach((p, i) => {
        const r = p.root;
        if (p.tx.k == 'sit') {
          r.getWorldPosition(pv);
          G.set.add(r);
          r.position.copy(pv);
        }
        p.a = d.a;
        r.visible = true;
        r.rotation.set(0, p.a, 0);
        G.ppl.push(p);
        p.seat = i;
        p.mine = 1;
        p.st = 'fall';
        p.t = -28;
        p.jacket = p.vest.visible ? 1 : 0;
        p.slip = 0;
        p.grip = 1;
        p.sp = 6;
        const o = i * 2.1 + d.a;
        p.v = [Math.cos(o) * 3.4, 4.6 + Math.random(), Math.sin(o) * 3.4];
        PH.flop(p);
      });
      TX.take(J, C, 58);
      G.pass.spilt = 1;
      TX.won++;
      SV.pw++;
      G.say(say, 4);
      G.talk(C[0], 'fall', 1);
      save();
    },
    take(J, C, mood) {
      G.goal = [J.to];
      flood([[J.to.x, J.to.z]]);
      const k = cell(G.x, G.z),
        tm = Math.max(6, (k < 0 || NV.d[k] >= 1e9 ? J.m * 0.8 : NV.d[k]) * PAR);
      G.pass = {
        to: J.to,
        crew: C,
        n: C.length,
        mood,
        fell: 0,
        tm: tm + 8,
        t: 0,
        nj: 0,
        bump: 0,
        lim: 12 + Math.random() * 8,
        each: J.each,
        m: J.m,
        say: 1,
      };
      if (G.timed) G.time += tm * Math.max(0.55, 1.7 - 0.05 * G.done) + 5;
      TX.hot = null;
      G.mark();
      G.ticketCard();
    },
    busted(d, dt) {
      const c = G.cop;
      d.v *= Math.pow(0.12, dt);
      if (c.k != 'bust') {
        if ((d.t += dt) > 1) {
          d.st = 'carry';
          d.t = 0;
        }
        return;
      }
      if (c.hd > 0) {
        d.t += dt;
        if (d.t > 0.5 && !d.sg) {
          d.sg = 1;
          G.talk(c.off, 'pask', 1);
        }
        if (d.t > 3.1 && d.sg == 1) {
          d.sg = 2;
          G.talk(d.p, 'pbust', 1);
        }
        if (d.t > 5.8) {
          const C = d.crew,
            J = d.job;
          d.crew = [];
          if (C.length) TX.ashore(d, C, J);
          G.say('Kapten Potong got a $15 fine! His passengers want a new taxi', 4);
          G.ding([700, 900, 1100], 0.07);
          c.k = 'leave';
          c.t = 0;
          TX.after(1, () => G.talk(d.p, 'pback', 1));
          TX.away(d);
        }
      }
    },
    // back on the nearest jetty, waiting for somebody better
    ashore(d, C, J) {
      const s = G.stops
        .filter((s) => !s.only && !s.crew && s !== J.to)
        .sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0];
      if (!s) {
        C.forEach((p) => p.root.removeFromParent());
        return;
      }
      const q = G.quay(s),
        a = q.u ? -Math.atan2(q.u[1], q.u[0]) : 0;
      C.forEach((p, i) => {
        const o = (i - (C.length - 1) / 2) * 0.95,
          c = q.pts[0];
        p.tx = null;
        p.wx = [c[0] + Math.sin(a) * o, c[1] + HIP, c[2] + Math.cos(a) * o];
        G.set.add(p.root);
        p.root.position.set(...p.wx);
        p.root.rotation.set(0, a, 0);
        p.a = a;
        p.s = s;
        p.seat = i;
        p.mine = 0;
        p.grip = 1;
        p.st = 'wait';
        p.vest.visible = false;
        p.jacket = 0;
        G.ppl.push(p);
      });
      s.crew = C;
      s.job = { ...J };
      if (!G.pass) G.offer();
    },
    // showing off right next to you while you have people aboard
    buzz() {
      const d = TX.pot,
        T0 = G.trail,
        k = cell(G.x, G.z);
      TX.nb = G.clock + 65 + Math.random() * 50;
      if (k < 0) return;
      const P = T0.slice(-24)
          .map((q) => [q[0], q[1]])
          .concat(TX.slope(k, 140)),
        q = P[0];
      if (room(...q) < 2 || Math.hypot(q[0] - G.x, q[1] - G.z) < 48) return;
      Object.assign(d, {
        x: q[0],
        z: q[1],
        a: -Math.atan2(P[3][1] - q[1], P[3][0] - q[0]),
        v: Math.abs(G.sp1) + 9,
        st: 'buzz',
        path: P,
        i: 1,
        t: 0,
        bz: 0,
        sd: 0,
        crew: [],
        job: null,
        tg: null,
        tc: 0,
        fa: null,
        jt: 0,
        lk: 0,
      });
      d.rq = (d.rq || 0) + 1;
    },
    soak(d) {
      d.bz = 1;
      const W = G.W,
        s = d.off > 0 ? 1 : -1;
      TX.honk(d, 1.2);
      G.talk(d.p, 'pbuzz', 1);
      ringAt((G.x + d.x) / 2, (G.z + d.z) / 2, 0.4);
      G.splash((G.x * 2 + d.x) / 3, (G.z * 2 + d.z) / 3, 1.7);
      W.pr -= s * 0.75;
      W.tv += 0.5;
      W.yv += 1;
      if (G.pass) {
        G.pass.mood -= 5;
        TX.after(1.7, () => G.pass && G.talk(pick1(G.crew()), 'soak', 1));
      }
      G.say('Kapten Potong splashed you!', 2.2);
    },
    // ---- getting your own back
    can(d) {
      return (
        !!d &&
        d.dp < 13 &&
        !G.pass &&
        !G.busy() &&
        d.crew.length > 0 &&
        d.crew.every((p) => p.tx.k == 'sit') &&
        ['carry', 'rest', 'bust', 'load'].includes(d.st) &&
        !d.ram
      );
    },
    win(d = TX.pot) {
      if (!TX.can(d)) return false;
      const C = d.crew,
        J = d.job,
        pot = d === TX.pot;
      d.crew = [];
      d.job = null;
      d.g.updateMatrixWorld();
      C.forEach((p, i) => {
        const v = p.vest.visible;
        p.tx = null;
        G.ppl.push(p);
        p.seat = i;
        p.mine = 1;
        p.go = 'seat';
        p.was = 0;
        p.slip = 0;
        p.grip = 1;
        p.jacket = v ? 1 : 0;
        p.jw = 0;
        G.hop(p, null, 0.75 + i * 0.16);
      });
      TX.take(pot ? { ...J, each: Math.ceil((J.each * 1.25) / 50) * 50 } : J, C, pot ? 82 : 70);
      if (pot) {
        TX.won++;
        SV.pw++;
        save();
        G.say('They’re back! And they’ll pay extra to say sorry', 3.4);
        G.ding([520, 660, 780, 1040], 0.08);
        if (G.cop.k == 'bust') {
          G.cop.k = 'leave';
          G.cop.t = 0;
        }
        TX.away(d);
      } else {
        G.say(`You took ${d.nm}’s passengers! Cheeky`, 3);
        d.st = 'idle';
        d.t = 6;
      }
      G.talk(C[0], pot ? 'again' : 'hello', 1);
      TX.after(1.9, () => G.talk(d.p, pot ? 'pback' : 'robbed', 1));
      return true;
    },
    horn() {
      const d = TX.on.filter((d) => d.dp < 16 && !d.ram).sort((a, b) => a.dp - b.dp)[0];
      if (!d || TX.win(d) || d.hc > 0) return;
      d.hc = 6;
      if (d === TX.pot) {
        TX.after(0.5, () => TX.honk(d, 1.5));
        G.talk(d.p, 'phorn', 1);
      } else if (d.id == 'nini' && !d.ku) {
        d.ku = 1;
        TX.after(90, () => {
          d.ku = 0;
        });
        G.talk(d.p, 'kuih', 1);
        if (G.pass) {
          G.pass.mood = Math.min(100, G.pass.mood + 15);
          G.say('Nini passed your passengers some kuih. Mood up!', 3);
        } else {
          G.pay(100, 0, 'Nini, for petrol');
          G.say('Nini gave you kuih, and a dollar for petrol', 3);
        }
      } else {
        if (d.id == 'ayam') TX.after(0.4, () => G.toot(1));
        G.talk(d.p, 'hey', 1);
      }
    },
    // point the arrow at him while the trail is hot
    hunt() {
      const d = TX.hot;
      if (!d) return null;
      if (G.pass || G.busy() || !d.crew.length || G.clock > TX.hotT || d.dp > 210 || d.st == 'off') {
        TX.hot = null;
        return null;
      }
      G.route = [];
      return [d.x - G.x, d.z - G.z, d.dp];
    },
    step(dt, t) {
      REV.step();
      for (let i = TX.wait.length - 1; i >= 0; i--) {
        const w = TX.wait[i];
        if (w && (w[0] -= dt) <= 0) {
          TX.wait.splice(i, 1);
          w[1]();
        }
      }
      if (!TX.up) TX.begin();
      TX.search();
      for (const d of TX.all) TX.one(d, dt, t);
      TX.on = TX.all.filter((d) => d.st != 'off' && d.g.visible && d.dp < 60);
      TX.plot();
      const d = TX.pot;
      if (TX.can(d) && d.dp < 9) {
        if ((d.al = (d.al || 0) + dt) > 2.4) {
          d.al = 0;
          TX.win();
        }
      } else d.al = 0;
    },
    // names over their heads
    tags() {
      if (!(G.clock - G.tRt < 0.25 && G.clock >= G.tRt)) {
        G.tRt = G.clock;
        G.tR = $('topc').getBoundingClientRect();
        G.tB = G.tR.bottom;
      }
      const w = VW,
        h = VH,
        on = !G.busy() && !G.paused;
      for (const d of TX.all) {
        const e = d.e;
        if (!on || d.st == 'off' || !d.g.visible || d.p.bb || d.crew.some((p) => p.bb) || d.dp > (d === TX.pot ? 170 : 85)) {
          if (!e.hidden) e.hidden = true;
          continue;
        }
        pv.set(d.x, d === TX.pot ? 4.3 : 3.5, d.z).project(cam);
        if (pv.z > 1 || Math.abs(pv.x) > 1.05) {
          if (!e.hidden) e.hidden = true;
          continue;
        }
        e.hidden = false;
        d.w ||= e.offsetWidth;
        const x = Math.max(d.w / 2 + 6, Math.min(w - d.w / 2 - 6, ((pv.x + 1) / 2) * w)),
          y = Math.max((G.tB || 60) + 30, ((1 - pv.y) / 2) * h);
        e.style.transform = `translate(${(x - d.w / 2).toFixed(1)}px,${(y - 28).toFixed(1)}px)`;
      }
    },
  };
  // ---------- boat races: four courses, three rivals, prize money
  const RACES = [
    {
      id: 'city',
      n: 'Waterfront sprint',
      ms: 'Pecut Tapian',
      d: 'Short and wide open. A good first race.',
      s: 'Short and wide open',
      at: [1330, 930],
      w: [
        [1500, 940],
        [1690, 1010],
        [1815, 1190],
        [1830, 1400],
        [1800, 1640],
      ],
      prize: [1200, 600, 200],
      hp: 0.93,
    },
    {
      id: 'lane',
      n: 'Village lanes',
      ms: 'Lurong Sampit',
      d: 'Tight channels between the houses. Brakes help.',
      s: 'Tight turns between the houses',
      at: [1640, 1230],
      w: [
        [1590, 1290],
        [1440, 1420],
        [1240, 1420],
        [1100, 1390],
        [1060, 1240],
        [1090, 1050],
        [1240, 1010],
        [1420, 1000],
      ],
      prize: [2000, 1000, 300],
      hp: 0.86,
    },
    {
      id: 'loop',
      n: 'Round the village',
      ms: 'Pusing Kampong',
      d: 'The whole way round Kampong Ayer.',
      s: 'Right round Kampong Ayer',
      at: [1010, 980],
      w: [
        [840, 1130],
        [640, 1400],
        [450, 1640],
        [250, 1850],
        [420, 1900],
        [700, 1720],
        [930, 1530],
        [1220, 1440],
        [1420, 1470],
        [1700, 1500],
        [1840, 1300],
        [1760, 1050],
        [1500, 960],
        [1180, 960],
      ],
      prize: [3500, 1500, 500],
      hp: 0.96,
    },
    {
      id: 'isle',
      n: 'Sibungor classic',
      ms: 'Keliling Pulau',
      d: 'Under the bridge and round the island. Flat out.',
      s: 'Under the bridge, round the island',
      at: [1860, 1960],
      w: [
        [1880, 2300],
        [1960, 2700],
        [2140, 3060],
        [2420, 3140],
        [2700, 2850],
        [2560, 2500],
        [2300, 2340],
        [2060, 2280],
        [1900, 2060],
      ],
      prize: [5000, 2200, 700],
      hp: 1.03,
    },
  ];
  const RIVALS = [
    ['nini', 'Nini Nitro', '#e0508f', '#ffe3ef', 1.03],
    ['office', 'Abang Kopi', '#5a3a22', '#f0dcb4', 0.98],
    ['ayam', 'Si Ayam Turbo', '#f5c21b', '#c62828', 0.93],
  ];
  Object.assign(G, {
    raceInit() {
      G.rivals = RIVALS.map(([who, n, a, b, k]) => {
        const r = makeRival(who, a, b);
        sc.add(r.g);
        return Object.assign(r, { n, k });
      });
      // gates: two buoys and an arch; the next one glows
      const buoy = fuse([
        [cyl(0.55, 0.7, 1.5, 12), '#ff7a1f', 0, 0.55, 0],
        [new T.ConeGeometry(0.55, 1, 12), '#ff7a1f', 0, 1.8, 0],
        [cyl(0.62, 0.66, 0.3, 12), '#fff', 0, 0.8, 0],
      ]);
      G.gates = [0, 1, 2].map(() => {
        const g = new T.Group(),
          l = [-1, 1].map(() => {
            const m = new T.Mesh(buoy, rigM);
            m.castShadow = true;
            g.add(m);
            return m;
          }),
          a = new T.Mesh(
            new T.TorusGeometry(1, 0.035, 8, 40, Math.PI),
            new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9, fog: false }),
          );
        a.rotation.y = Math.PI / 2;
        g.add(a);
        g.arch = a;
        g.bu = l;
        g.visible = false;
        sc.add(g);
        hideInMirror.push(a);
        return g;
      });
      // start lines you can drive to
      const ck = tex(256, 64, (c, w, h) => {
          for (let y = 0; y < 4; y++)
            for (let x = 0; x < 16; x++) {
              c.fillStyle = (x + y) % 2 ? '#fff' : '#15161a';
              c.fillRect(x * 16, y * 16, 16, 16);
            }
        }),
        bm = new T.MeshStandardMaterial({ map: ck, side: T.DoubleSide, roughness: 0.7 });
      G.starts = RACES.map((r, i) => {
        const [x, z] = cellXY(cell(X(r.at[0]), Z(r.at[1]), 20)),
          g = new T.Group();
        g.position.set(x, 0, z);
        const L = [];
        for (const s of [1, -1])
          L.push([cyl(1.1, 1.2, 0.7, 14), '#ff7a1f', 0, 0.25, s * 8], [cyl(0.16, 0.2, 7, 8), '#f4f2ea', 0, 3.6, s * 8]);
        const m = new T.Mesh(fuse(L), rigM);
        m.castShadow = true;
        g.add(m);
        for (const s of [1, -1]) {
          const b = new T.Mesh(new T.PlaneGeometry(16, 1.5), bm);
          b.position.set(s * 0.05, 6.3, 0);
          b.rotation.y = (s * Math.PI) / 2;
          g.add(b);
        }
        const ring = new T.Mesh(
          new T.RingGeometry(6.4, 7.3, 48).rotateX(-Math.PI / 2),
          wavy(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })),
        );
        ring.position.y = 0.36;
        g.add(ring);
        G.set.add(g);
        const a = X(r.w[0][0]) - x,
          b = Z(r.w[0][1]) - z;
        g.rotation.y = -Math.atan2(b, a);
        return { x, z, R: 7, g, race: i, n: r.n };
      });
    },
    raceMenu(i = null) {
      const c = G.on;
      G.paused = c;
      G.keys = {};
      G.hush();
      const back = [
          'Not now',
          () => {
            if (c) {
              if (!G.pass && !G.stops.some((s) => s.crew)) G.offer();
              G.paused = false;
              G.ac?.resume();
              cv.focus();
            } else cv.focus();
          },
        ],
        sub = (r) => {
          const w = SV.wins[r.id],
            b = SV.best[r.id];
          return {
            right: money(r.prize[0]).replace('.00', ''),
            sub: b ? `Your best: ${['', '1st', '2nd', '3rd', '4th'][w] || ''} in ${G.clk(b)}` : r.s,
          };
        };
      if (i == null)
        G.card(
          'Boat races',
          'Three rivals, one river. Pass through every gate. First place pays the most.',
          [...RACES.map((r, k) => [r.n, () => G.startRace(k), sub(r)]), back],
          '',
          { back: back[1], dense: 1 },
        );
      else {
        const r = RACES[i];
        G.card(
          r.n,
          `“${r.ms}”. ${r.d} Prizes: ${r.prize.map(money).join(', ')}.`,
          [['Race', () => G.startRace(i)], ['See the other races', () => G.raceMenu()], back],
          SV.best[r.id] ? `Your best time: ${G.clk(SV.best[r.id])}` : 'You haven’t finished this one yet',
          { back: back[1] },
        );
      }
    },
    clk(s) {
      return `${(s / 60) | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`;
    },
    // a smooth line down the middle of the water through the way points, with a safe speed for every bend
    track(r) {
      if (r.p) return r.p;
      let L = [];
      const W = [r.at, ...r.w].map(([a, b]) => [X(a), Z(b)]);
      for (let i = 1; i < W.length; i++) {
        flood([W[i]]);
        let k = cell(...W[i - 1], 20);
        for (let g = 0; g < 4000 && NV.d[k] > 0; g++) {
          let b = k;
          for (const o of NV.nb) if (NV.v[k + o] && NV.d[k + o] < NV.d[b]) b = k + o;
          if (b == k) break;
          k = b;
          L.push(cellXY(k));
        }
      }
      // even steps, then many rounds of smoothing; a point that gets too close to a house climbs back towards open water
      const step = (L, d) => {
        const o = [L[0]];
        let c = 0;
        for (let i = 1; i < L.length; i++) {
          let [ax, az] = L[i - 1];
          const [bx, bz] = L[i];
          let l = Math.hypot(bx - ax, bz - az);
          while (c + l >= d) {
            const f = (d - c) / l;
            ax += (bx - ax) * f;
            az += (bz - az) * f;
            o.push([ax, az]);
            l = Math.hypot(bx - ax, bz - az);
            c = 0;
          }
          c += l;
        }
        return o;
      };
      const want = 5.4,
        up = (x, z) => {
          const e = 2.4,
            g = room(x + e, z) - room(x - e, z),
            h = room(x, z + e) - room(x, z - e),
            l = Math.hypot(g, h);
          return l > 0.01 ? [g / l, h / l] : [0, 0];
        };
      for (let k = 0; k < 3; k++) {
        L = step(L, 4);
        for (let n = 0; n < 60; n++)
          for (let i = 1; i < L.length - 1; i++) {
            let x = (L[i - 1][0] + L[i][0] * 2 + L[i + 1][0]) / 4,
              z = (L[i - 1][1] + L[i][1] * 2 + L[i + 1][1]) / 4;
            const r = room(x, z);
            if (r < want) {
              const [a, b] = up(x, z),
                s = Math.min(0.9, (want - r) * 0.35);
              x += a * s;
              z += b * s;
            }
            if (room(x, z) >= Math.min(1.8, room(L[i][0], L[i][1]))) L[i] = [x, z];
          }
      }
      L = step(L, 4);
      const n = L.length - 1,
        ds = 4,
        len = n * ds,
        P = L.map((p) => ({ x: p[0], z: p[1] }));
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(n, i + 1)];
        p.a = -Math.atan2(b.z - a.z, b.x - a.x);
        p.r = room(p.x, p.z);
      });
      P.forEach((p, i) => {
        let m = 9;
        for (let j = Math.max(0, i - 1); j <= Math.min(n, i + 12); j++) m = Math.min(m, P[j].r);
        p.lo = m;
      });
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 4)],
          b = P[Math.min(n, i + 4)],
          c = Math.abs(angD(a.a, b.a)) / (ds * Math.max(1, Math.min(n, i + 4) - Math.max(0, i - 4)));
        p.v = Math.min(80, Math.sqrt(15 / Math.max(c, 0.0016)), 8 + p.r * 3.4);
      });
      for (let i = n - 1; i >= 0; i--) P[i].v = Math.min(P[i].v, Math.sqrt(P[i + 1].v ** 2 + 2 * 15 * ds));
      const m = Math.max(4, Math.round(len / (len > 2500 ? 300 : 190))),
        g = Array.from({ length: m }, (_, k) => Math.round(((k + 1) * n) / m));
      return (r.p = { P, n, ds, len, g });
    },
    startRace(i) {
      $('gm').hidden = true;
      const r = RACES[i],
        K = G.track(r),
        P = K.P;
      if (!G.on) G.start(false);
      G.clearRide();
      G.starts.forEach((s) => (s.g.visible = false));
      G.race = { r, K, i: 0, g: 0, t: -3.9, cd: 4, fin: [], rank: 4, off: 0, done: 0, top: TOP * r.hp * Math.sqrt(G.sp0.top), lim: K.len / 4.5 };
      G.timed = false;
      const p = P[2],
        lane = [-1.5, -0.5, 0.5, 1.5].map((o) => o * Math.min(4.6, (p.r - 2.2) / 1.5)),
        row = p.r < 7;
      const put = (o, b) => {
        const q = P[Math.max(0, 2 - b)];
        return [q.x + Math.sin(q.a) * o - Math.cos(q.a) * b * 4, q.z + Math.cos(q.a) * o + Math.sin(q.a) * b * 4, q.a];
      };
      let c = put(row ? -1.6 : lane[2], row ? 1 : 0);
      for (let k = 0; k < 24 && G.stuck(c[0], c[1], c[2]); k++) {
        const q = P[k >> 1];
        c = [q.x, q.z, q.a];
      }
      G.x = c[0];
      G.z = c[1];
      G.a = G.ca = c[2];
      G.sp1 = G.vx = G.vz = G.tr = 0;
      G.rpm = 1000;
      G.trail.length = 0;
      G.foam.length = 0;
      G.cop.k = 'off';
      G.cop.g.visible = false;
      G.rivals.forEach((v, k) => {
        const o = row ? [1.6, -1.6, 1.6][k] : [lane[0], lane[1], lane[3]][k];
        Object.assign(v, { s: (row ? [2, -1, -2][k] : 2) * K.ds + 4, v: 0, o, oo: o, on: o, ot: 2 + k, f: 0, tk: 4 + k * 5, bk: 0, rk: 0 });
        v.g.visible = true;
      });
      G.stops.forEach((s) => {
        s.beam.visible = s.ring.visible = false;
      });
      G.goal = [G.gateAt(0)];
      G.paused = false;
      G.drawGates();
      $('msg').hidden = true;
      G.ac?.resume();
      cv.focus();
      G.pickSide();
    },
    // put any passengers ashore before a race
    clearRide() {
      TX.reset();
      for (const p of [...G.ppl]) p.root.removeFromParent();
      G.ppl = [];
      for (const s of G.stops) {
        s.crew = null;
        s.job = null;
      }
      G.pass = null;
      G.dk = G.halt = G.wk = null;
      G.cargo.visible = false;
      G.fareT = 0;
      $('fare').hidden = true;
      G.bub.forEach((b) => b.e.remove());
      G.bub = [];
      G.shotc = null;
    },
    gateAt(k) {
      const K = G.race.K,
        p = K.P[K.g[Math.min(k, K.g.length - 1)]];
      return { x: p.x, z: p.z, n: k >= K.g.length - 1 ? 'the finish' : `gate ${k + 1}`, R: Math.max(9, Math.min(17, p.r + 3)), p, race: 1 };
    },
    drawGates() {
      const R = G.race,
        K = R.K;
      G.gates.forEach((g, j) => {
        const k = R.g + j;
        g.visible = k < K.g.length;
        if (!g.visible) return;
        const p = K.P[K.g[k]],
          w = Math.max(3.2, Math.min(12, p.r - 1.2)),
          l = k == K.g.length - 1;
        g.position.set(p.x, 0, p.z);
        g.rotation.y = p.a;
        g.bu[0].position.z = -w;
        g.bu[1].position.z = w;
        g.arch.scale.set(w, w * (w > 8 ? 0.72 : 1), w);
        g.arch.material.color.set(j ? 0xffffff : l ? 0x57e08a : 0xffd34d);
        g.arch.material.opacity = j ? 0.3 : 0.95;
      });
    },
    raceStep(dt, t) {
      const R = G.race,
        K = R.K,
        P = K.P,
        n = K.n,
        o = Math.ceil(R.t);
      R.t += dt;
      if (R.t < 0) {
        const c = Math.ceil(-R.t);
        if (c != R.cd && c <= 3) {
          R.cd = c;
          G.say(String(c), 1);
          G.ding([440], 0.09);
        }
      } else if (o <= 0 && R.cd != 0) {
        R.cd = 0;
        G.say('Jalan!', 1.2);
        G.ding([880, 880], 0.1, 'square');
      }
      // where you are along the course
      let b = R.i,
        m = 1e9;
      for (let i = Math.max(0, R.i - 25); i <= Math.min(n, R.i + 45); i++) {
        const d = (P[i].x - G.x) ** 2 + (P[i].z - G.z) ** 2;
        if (d < m) {
          m = d;
          b = i;
        }
      }
      R.i = b;
      R.off = Math.sqrt(m);
      const me = b * K.ds;
      const g = G.goal[0],
        q = Math.hypot(g.x - G.x, g.z - G.z);
      if (!R.done && (q < g.R || (b >= K.g[R.g] && b < K.g[R.g] + 8 && R.off < g.R))) {
        const was = SV.sp[R.r.id]?.[R.g];
        (R.sp ??= []).push(+R.t.toFixed(1));
        R.g++;
        if (R.g >= K.g.length) return G.raceEnd();
        if (was) G.say(R.t <= was ? `${(was - R.t).toFixed(1)} s faster than your best` : `${(R.t - was).toFixed(1)} s behind your best`, 1.8);
        G.goal = [G.gateAt(R.g)];
        G.drawGates();
        G.ding([700, 930], 0.06);
      } else if (b > K.g[R.g] + 10 && G.msgT < 0.2) G.say('You missed a gate! Go back', 1);
      let rank = 1;
      for (const v of G.rivals) {
        const i = Math.max(0, Math.min(n, v.s / K.ds)),
          k = Math.min(n - 1, i | 0),
          f = i - k,
          A = P[k],
          B = P[k + 1] || A;
        let sp = 0;
        if (R.t > 0 && !v.f) {
          const lead = v.s - me,
            band = 1 + Math.max(-0.13, Math.min(0.16, -lead / 900)),
            a = P[Math.min(n, k + 3)];
          sp = Math.min(a.v * 0.97, R.top * v.k * band * (1 + Math.sin(t * 0.31 + v.k * 40) * 0.03));
          if (v.bk > 0) {
            v.bk -= dt;
            sp *= 0.55;
          }
        }
        v.v += Math.max(-12 * dt, Math.min(5 * dt, sp - v.v));
        v.s += v.v * dt;
        if (!v.f && v.s >= K.len - 1) {
          v.f = R.t;
          R.fin.push(v);
        }
        if ((v.ot -= dt) < 0) {
          v.ot = 2.5 + Math.random() * 3;
          v.on = (Math.random() * 2 - 1) * 7;
        }
        const lim = Math.max(0, Math.min(7, A.lo - 2.3)),
          cap = Math.max(0, Math.min(A.r, B.r) - 1.6);
        v.oo += (Math.max(-lim, Math.min(lim, v.on)) - v.oo) * Math.min(1, dt * 0.7);
        v.o += (Math.max(-lim, Math.min(lim, v.oo)) - v.o) * Math.min(1, dt * 3);
        v.o = Math.max(-cap, Math.min(cap, v.o));
        const a = A.a + angD(A.a, B.a) * f,
          x = A.x + (B.x - A.x) * f + Math.sin(a) * v.o,
          z = A.z + (B.z - A.z) * f + Math.cos(a) * v.o,
          h = waveH(x, z),
          turn = angD(P[Math.max(0, k - 2)].a, P[Math.min(n, k + 3)].a);
        v.x = x;
        v.z = z;
        v.g.position.set(x, -0.03 + h + Math.min(0.22, v.v * 0.007), z);
        v.g.rotation.order = 'YXZ';
        v.g.rotation.set(
          -turn * Math.min(1, v.v / 13) * 0.5 + Math.sin(t * 2 + v.k * 9) * 0.03,
          a,
          Math.min(0.07, v.v * 0.002) + Math.sin(t * 5 + v.k * 7) * 0.012 * Math.min(1, v.v / 20),
        );
        v.g.wake.visible = v.v > 4;
        v.g.motor.rotation.y = -turn * 0.6;
        pose(
          v.p,
          {
            l0: 1.45,
            l1: 1.45,
            s0: -1.45,
            s1: -1.4,
            a0: 1.2,
            a1: v.p.bb ? 2.7 + Math.sin(t * 14) * 0.3 : 0.9,
            o1: v.p.bb ? 0.5 : 0.1,
            m: v.p.bb ? 0.02 + Math.abs(Math.sin(t * 15)) * 0.045 : 0.012,
            ht: Math.max(-1, Math.min(1, angD(a, -Math.atan2(G.z - z, G.x - x)))) * (Math.hypot(G.x - x, G.z - z) < 30 ? 1 : 0),
          },
          Math.min(1, dt * 10),
        );
        if (v.p.prop) v.p.prop.rotation.z = Math.sin(t * 20) * 0.3;
        const dx = G.x - x,
          dz = G.z - z,
          d = Math.hypot(dx, dz);
        if (d < 4.6 && d > 0.01 && R.t > 0) {
          const e = ((4.6 - d) / d) * 0.6;
          if (!G.stuck(G.x + dx * e, G.z + dz * e, G.a)) {
            G.x += dx * e;
            G.z += dz * e;
          }
          v.oo -= Math.sign(dx * Math.sin(a) + dz * Math.cos(a)) * dt * 9;
          if (G.shake < 0.1 && Math.abs(G.sp1 - v.v) > 3) {
            G.shake = 0.3;
            v.bk = 0.5;
            G.hit(Math.min(12, Math.abs(G.sp1 - v.v) + 3), 0.5);
          }
        }
        const ahead = v.f || v.s > me;
        if (ahead) rank++;
        if (R.t > 2) {
          if (ahead != !!v.rk) {
            v.rk = ahead ? 1 : 0;
            if (d < 40 && v.tk <= 0) {
              v.tk = 7;
              G.talk(v.p, ahead ? 'race' : 'beaten', 1);
            }
          }
          if ((v.tk -= dt) <= 0 && d < 26) {
            v.tk = 9 + Math.random() * 7;
            G.talk(v.p, 'race');
          }
        }
      }
      R.rank = rank;
      if (R.t > R.lim && !R.done) G.raceEnd(1);
    },
    raceEnd(late) {
      const R = G.race,
        r = R.r,
        k = Math.min(4, R.fin.length + 1),
        t = R.t;
      R.done = 1;
      G.paused = true;
      G.hush();
      const pz = late ? 0 : r.prize[k - 1] || 0,
        old = SV.best[r.id],
        best = !late && (!old || t < old);
      if (!late) {
        if (best) {
          SV.best[r.id] = +t.toFixed(1);
          SV.sp[r.id] = [...(R.sp || []), +t.toFixed(1)].slice(0, R.K.g.length);
        }
        if (!SV.wins[r.id] || k < SV.wins[r.id]) SV.wins[r.id] = k;
      }
      G.pay(pz, 0, `Race prize: ${r.n}`);
      SV.hull = Math.max(1, G.hull);
      save();
      G.ding(k == 1 ? [520, 660, 780, 1040, 1300] : [520, 440], 0.1);
      const i = RACES.indexOf(r),
        w = ['Juara!', '2nd place', '3rd place', '4th place'][k - 1],
        nm = R.fin[0]?.n;
      G.offRace();
      G.card(
        late ? 'Too slow!' : w,
        late
          ? 'They have all gone home for tea.'
          : k == 1
            ? `You won ${r.n}!`
            : `${nm} got there first in ${r.n}.${pz ? '' : ' A better engine might help.'}`,
        [
          ...(k == 1 && !late && RACES[i + 1] && SV.wins[RACES[i + 1].id] != 1 ? [[`Next: ${RACES[i + 1].n}`, () => G.startRace(i + 1)]] : []),
          ['Race again', () => G.startRace(i)],
          ['Other races', () => G.raceMenu()],
          [
            'Boat workshop',
            () => {
              G.offer();
              G.paused = false;
              G.openShop('engine');
            },
          ],
          [
            'Pick up passengers',
            () => {
              G.offer();
              G.paused = false;
              cv.focus();
            },
          ],
          ['Main menu', () => G.menu()],
        ],
        best ? (old ? `New best time, by ${(old - t).toFixed(1)} s!` : 'New best time!') : late ? (old ? `Best time: ${G.clk(old)}` : '') : `${(t - old).toFixed(1)} s behind your best, ${G.clk(old)}`,
        late
          ? {}
          : {
              rows: [
                ['Place', `${['1st', '2nd', '3rd', '4th'][k - 1]} of 4`],
                ['Your time', G.clk(t)],
                ['Prize', money(pz)],
              ],
            },
      );
    },
    offRace() {
      if (!G.race) return;
      G.race = null;
      G.starts.forEach((s) => (s.g.visible = true));
      G.rivals.forEach((v) => (v.g.visible = false));
      G.gates.forEach((g) => (g.visible = false));
      G.goal = [G.stops[0]];
    },
    // the marked way in a race is the course itself
    raceWay() {
      const R = G.race,
        P = R.K.P,
        n = R.K.n,
        g = G.goal[0],
        k = R.K.g[Math.min(R.g, R.K.g.length - 1)];
      let i = R.i;
      if (i > k) i = Math.max(0, k - 3);
      G.route = [];
      for (let j = i; j < Math.min(n, i + 70) && j <= k + 18; j += 1) G.route.push([P[j].x, P[j].z]);
      const look = Math.min(k > i ? k : n, i + 3 + Math.round(Math.abs(G.sp1) * 0.17));
      let a = P[look];
      for (let j = look; j > i && !seen(G.x, G.z, a.x, a.z); j--) a = P[j];
      if (Math.hypot(g.x - G.x, g.z - G.z) < 18) a = g;
      return [a.x - G.x, a.z - G.z, Math.max(0, (k - R.i) * R.K.ds)];
    },
  });
  {
    const K = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      s: 'down',
      a: 'left',
      d: 'right',
      Shift: 'full',
    };
    const key = (e, v) => {
      if (!G.on || !e.key || (v && (e.ctrlKey || e.metaKey || e.altKey))) return;
      if (LIFE.input.key(e, v)) return;
      const k = K[e.key] || K[e.key.toLowerCase()] || { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }[e.code];
      if (k && !G.paused && !G.auto) {
        G.keys[k] = v;
        e.preventDefault();
      } else if (v && !e.repeat && (e.key == 'Escape' || e.key.toLowerCase() == 'p')) {
        if (!G.paused) {
          e.stopImmediatePropagation();
          G.pause(true);
        } else if (!$('gm').hidden && G.back && (e.key == 'Escape' || $('gt').textContent == 'Paused')) {
          e.stopImmediatePropagation();
          G.back();
        }
      } else if (v && !e.repeat && e.key.toLowerCase() == 'm') $('mute').click();
      else if (v && !e.repeat && e.key.toLowerCase() == 'c') G.setView();
      else if (v && !e.repeat && e.key.toLowerCase() == 'j') G.act();
      else if (e.key == ' ' && !e.target.closest?.('button')) {
        e.preventDefault();
        if (v && !e.repeat) G.horn();
      }
    };
    addEventListener('keydown', (e) => key(e, true));
    addEventListener('keyup', (e) => key(e, false));
    addEventListener('blur', () => {
      G.keys = {};
    });
    addEventListener('pagehide', () => G.on && save());
    // the controller is gone or its battery is empty: the boat must not drive on
    addEventListener('gamepaddisconnected', () => {
      if (!G.on || !(G.padT > performance.now() - 60000)) return;
      G.pause(true);
      $('gp').textContent = 'The controller is gone. Connect it again, or carry on with keys.';
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (G.on) save();
        G.pause(true);
        G.ac?.suspend();
      } else if (G.on || TT.on) G.ac?.resume();
    });
    document.querySelectorAll('#pads button').forEach((b) => {
      const k = b.dataset.k;
      b.onpointerdown = (e) => {
        e.preventDefault();
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {}
        G.keys[k] = true;
        b.classList.add('on');
      };
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
        b.addEventListener(n, () => {
          G.keys[k] = false;
          b.classList.remove('on');
        });
      b.oncontextmenu = (e) => e.preventDefault();
    });
    $('quit').onclick = () => G.pause(true);
    $('mute').onclick = () => G.setMute(!G.mute);
    $('view').onclick = () => {
      G.setView();
      cv.focus();
    };
    $('horn').onclick = () => {
      G.horn();
      cv.focus();
    };
    $('act').onclick = () => {
      G.act();
      cv.focus();
    };
  }

  // ---------- photo mode and postcards
  let snap = false;
  function photo(v, scenic) {
    if (v && (scenic || V.d > 600)) {
      fly = null;
      Object.assign(V, { x: X(1440), z: Z(1130), d: narrow() ? 330 : 260, a: 2.75, e: 1.36 });
    } else if (v) V.e = Math.max(V.e, 1.3);
    snap = v;
    document.body.classList.toggle('photo', v);
    $('shoot').hidden = !v;
    if (v) {
      menu(false);
      show(null);
      stopRide();
      clamp();
    }
    size();
  }
  let shot = 0;
  async function postcard(place) {
    const ws = G.set.visible,
      l0 = lv;
    G.set.visible = false;
    if (l0 < 4) quality(4);
    cam.updateMatrixWorld();
    mirror();
    F.still = true;
    draw();
    F.still = false;
    const src = document.createElement('canvas');
    src.width = cv.width;
    src.height = cv.height;
    src.getContext('2d').drawImage(cv, 0, 0);
    G.set.visible = ws;
    if (l0 < 4) quality(l0);
    try {
      await Promise.race([document.fonts.load('80px Shrikhand'), new Promise((r) => setTimeout(r, 900))]);
    } catch (e) {}
    const tall = VW < VH,
      w = tall ? 1080 : 1500,
      h = tall ? 1500 : 1060,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d'),
      b = 38,
      foot = tall ? 170 : 150;
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, w, h);
    const pw = w - b * 2,
      ph = h - b - foot,
      k = Math.max(pw / src.width, ph / src.height),
      sw = pw / k,
      sh = ph / k;
    g.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, b, b, pw, ph);
    const q = g.createLinearGradient(0, b, 0, b + ph * 0.34);
    q.addColorStop(0, '#0a1f1ea0');
    q.addColorStop(1, '#0a1f1e00');
    g.fillStyle = q;
    g.fillRect(b, b, pw, ph * 0.34);
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    g.font = `400 ${tall ? 96 : 108}px Shrikhand, Georgia, serif`;
    g.fillText('Kampong Ayer', b + 36, b + (tall ? 118 : 126));
    g.font = '600 34px "Barlow Semi Condensed", sans-serif';
    g.fillText('Brunei’s village on the water', b + 40, b + (tall ? 168 : 178));
    g.fillStyle = '#12302f';
    g.font = '700 38px "Barlow Semi Condensed", sans-serif';
    g.fillText(place || 'Bandar Seri Begawan', b + 4, h - foot + 66);
    g.font = '400 24px "Barlow Semi Condensed", sans-serif';
    g.fillStyle = '#4b6462';
    g.fillText('Brunei Darussalam', b + 4, h - foot + 102);
    g.font = '400 18px "Barlow Semi Condensed", sans-serif';
    g.fillText('3D scene. Map data © OpenStreetMap contributors', b + 4, h - foot + (tall ? 140 : 132));
    // little stamp: a stilt house over water
    const sx = w - b - 128,
      sy = h - foot + 18;
    g.fillStyle = '#d8412f';
    g.fillRect(sx, sy, 124, foot - 38);
    g.fillStyle = '#fffdf6';
    g.beginPath();
    g.moveTo(sx + 20, sy + 46);
    g.lineTo(sx + 62, sy + 18);
    g.lineTo(sx + 104, sy + 46);
    g.fill();
    g.fillRect(sx + 32, sy + 46, 60, 22);
    for (let i = 0; i < 4; i++) g.fillRect(sx + 34 + i * 17, sy + 68, 4, 18);
    g.strokeStyle = '#fffdf6';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= 96; x += 4) g[x ? 'lineTo' : 'moveTo'](sx + 14 + x, sy + 94 + Math.sin((x / 96) * Math.PI * 6) * 3.5);
    g.stroke();
    const url = c.toDataURL('image/jpeg', 0.92);
    $('pimg').src = url;
    $('pimg').alt = `Postcard of Kampong Ayer: ${place || 'Bandar Seri Begawan'}`;
    $('pc').hidden = false;
    $('phint').textContent = touchy() ? 'Press and hold the picture to save or share it.' : 'Right-click the picture to copy it.';
    $('pclose').focus();
    c.toBlob(
      (b) => {
        shot = b;
      },
      'image/jpeg',
      0.92,
    );
  }
  $('tphoto').onclick = () => $('pc').hidden && postcard(TOUR[G.tour.i].n);
  $('tnext').onclick = () => G.next();
  $('tquit').onclick = () => G.quit();
  $('snap').onclick = () => $('pc').hidden && postcard(sel?.n);
  $('sclose').onclick = () => {
    photo(false);
    $('photo').focus();
  };
  $('photo').onclick = () => photo(true);
  $('pclose').onclick = () => {
    $('pc').hidden = true;
    (snap ? $('snap') : $('tphoto')).focus();
  };
  document.querySelectorAll('#shoot [data-h]').forEach(
    (b) =>
      (b.onclick = () => {
        $('time').value = b.dataset.h;
        setTime(+b.dataset.h);
      }),
  );
  let dl = null;
  Promise.resolve(window.claude?.use?.('downloads'))
    .then((d) => {
      if (!d && !window.claude)
        d = {
          save: async (o) => {
            const a = document.createElement('a'),
              u = URL.createObjectURL(o.data);
            a.href = u;
            a.download = o.filename;
            a.click();
            setTimeout(() => URL.revokeObjectURL(u), 9000);
          },
        };
      dl = d;
      $('psave').hidden = !d;
    })
    .catch(() => {});
  $('psave').onclick = async () => {
    if (!dl || !shot) return;
    try {
      await dl.save({ filename: 'kampong-ayer-postcard.jpg', data: shot });
    } catch (e) {
      $('phint').textContent = `Not saved. ${touchy() ? 'Press and hold' : 'Right-click'} the picture to save it instead.`;
    }
  };
  function visit(v) {
    $('visit').hidden = !v;
    if (v) {
      menu(false);
      $('vclose').focus();
      $('vbody').scrollTop = 0;
    } else if (TT.on) TT.go('explore');
    else $('plan').focus();
  }
  $('plan').onclick = () => visit(true);
  $('vclose').onclick = () => visit(false);
  $('tourb').onclick = () => {
    if (ride >= 0) {
      stopRide();
      clamp();
    }
    menu(false);
    show(null);
    G.tourMenu();
  };
  $('vtour').onclick = () => {
    visit(false);
    G.tourMenu();
  };
  const closeMenu = () => {
    $('gm').hidden = true;
    (G.from?.isConnected && G.from.offsetParent ? G.from : cv).focus();
  };
  $('gm').addEventListener('click', (e) => {
    if ((e.target == $('gm') || e.target == $('gin')) && !G.on && !TT.on) closeMenu();
  });
  addEventListener('keydown', (e) => {
    if (e.key != 'Tab') return;
    const d = ['pc', 'visit', 'gm', 'shop', 'pan', 'phone'].map($).find((d) => !d.hidden);
    if (!d) return;
    const l = [...d.querySelectorAll('button:not(:disabled),a[href],input,[tabindex="0"]')].filter((b) => b.offsetParent),
      a = document.activeElement,
      i = l.indexOf(a);
    if (!l.length) return;
    if (i < 0 || (e.shiftKey ? i == 0 : i == l.length - 1)) {
      e.preventDefault();
      l[e.shiftKey ? l.length - 1 : 0].focus();
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key != 'Escape') return;
    if (G.shop && $('gm').hidden) G.closeShop();
    else if (!$('pc').hidden) $('pclose').click();
    else if (!$('visit').hidden) visit(false);
    else if (snap) photo(false);
    else if (!$('gm').hidden && G.back) G.back();
    else if (!$('gm').hidden && !G.on && !TT.on) closeMenu();
  });

  // ---------- the whole screen: phones hide the browser's bars where the browser allows it
  const rootE = document.documentElement,
    fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement),
    fsCan = () =>
      !!((document.fullscreenEnabled ?? document.webkitFullscreenEnabled) && (rootE.requestFullscreen || rootE.webkitRequestFullscreen)),
    appMode = () =>
      navigator.standalone === true ||
      matchMedia('(display-mode:standalone)').matches ||
      (!fsOn() && matchMedia('(display-mode:fullscreen)').matches);
  async function goFull(v = !fsOn()) {
    try {
      if (v) {
        if (!fsCan() || fsOn()) return fsOn();
        await (rootE.requestFullscreen ? rootE.requestFullscreen({ navigationUI: 'hide' }) : rootE.webkitRequestFullscreen());
      } else await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return true;
    } catch (e) {
      return false;
    }
  }
  // On a phone the first tap fills the screen, and so does the next tap after anything has taken it away.
  // m: 'side' full and turned sideways, 'any' full either way up, 'bars' leave the browser's bars alone
  const FS = {
    m: stored('ka-fs') || 'side',
    busy: 0,
    bad: 0,
    mine: 0,
    async in() {
      if (!touchy() || FS.m == 'bars' || FS.busy) return;
      if (appMode()) return FS.turn();
      if (fsOn() || FS.bad || !fsCan()) return;
      FS.busy = 1;
      const ok = await goFull(true);
      FS.busy = 0;
      if (ok) FS.turn();
      else FS.bad = 1;
    },
    turn() {
      try {
        const o = screen.orientation;
        if (FS.m == 'side' && small) o.lock?.('landscape')?.catch(() => {});
        else o.unlock?.();
      } catch (e) {}
    },
    async set(v) {
      FS.m = v;
      store('ka-fs', v);
      FS.bad = 0;
      if (v == 'bars') {
        if (fsOn()) {
          FS.mine = 1;
          await goFull(false);
        }
      } else if (fsOn()) FS.turn();
      else FS.in();
    },
    async tap() {
      if (fsOn()) {
        if (touchy()) store('ka-fs', (FS.m = 'bars'));
        FS.mine = 1;
        return goFull(false);
      }
      FS.bad = 0;
      const ok = await goFull(true);
      if (ok) {
        if (touchy()) {
          if (FS.m == 'bars') store('ka-fs', (FS.m = 'side'));
          FS.turn();
        }
        if (G.on && !G.paused) cv.focus();
        return true;
      }
      FS.help();
      return false;
    },
    // where it isn't allowed, say what works on that phone instead
    help() {
      const u = navigator.userAgent,
        ip = /iphone|ipod/i.test(u),
        alone = (() => {
          try {
            return window.top === window;
          } catch (e) {
            return false;
          }
        })(),
        app = /; wv\)/.test(u) || (ip && !/safari\//i.test(u)),
        p = G.on && !G.paused;
      if (p) {
        G.paused = true;
        G.hush();
      }
      const back = () => {
        if (p) {
          G.paused = false;
          G.ac?.resume();
        } else if (TT.on) TT.home();
        else if (G.on) G.pause(true);
        cv.focus();
      };
      G.card(
        'Full screen',
        app
          ? 'This app keeps its own bars on screen. Open the game’s link in ' + (ip ? 'Safari' : 'Chrome') + ' for more room.'
          : ip
            ? 'iPhones don’t let a game hide the browser’s bars. In Safari, tap the page menu beside the web address and choose to hide the toolbars, then hold the phone sideways.' +
              (alone ? ' For the whole screen, tap Share, then “Add to Home Screen”, and open the game from that icon.' : '')
            : 'This page isn’t allowed to fill the screen here. Open the game in its own browser tab and try again.',
        [['OK', back]],
        '',
        { back },
      );
    },
  };
  document.addEventListener(
    'click',
    (e) => {
      if (!e.target.closest?.('.full,.nofs')) {
        FS.in();
        awake();
      }
    },
    true,
  );
  function fullLabel() {
    const o = fsOn();
    document.querySelectorAll('.full').forEach((b) => {
      b.hidden = appMode();
      b.setAttribute('aria-pressed', o);
    });
  }
  // the phone's Back button leaves full screen: stop the boat until the next tap
  for (const n of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(n, () => {
      fullLabel();
      resized();
      if (!fsOn()) {
        if (!FS.mine && touchy() && G.on && !G.paused) G.pause(true);
        FS.mine = 0;
      }
    });
  document.querySelectorAll('.full').forEach((b) => (b.onclick = () => FS.tap()));
  // keep the screen from going dark while someone is playing
  let wlk = null,
    wlBad = 0;
  async function awake() {
    if (wlk || wlBad || !touchy() || !G.on || !navigator.wakeLock) return;
    try {
      wlk = await navigator.wakeLock.request('screen');
      wlk.addEventListener('release', () => {
        wlk = null;
      });
    } catch (e) {
      wlBad = 1;
      wlk = null;
    }
  }
  // a finger on the controls is never a swipe back or a zoom
  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.cancelable && e.target.closest?.('#pads')) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // the camera notch is on one side of a phone held sideways: the other side can use its whole edge
  function notch() {
    const a = screen.orientation?.angle ?? window.orientation ?? 0,
      r = document.documentElement;
    r.dataset.notch = innerWidth > innerHeight ? (a == 90 ? 'left' : a == 270 || a == -90 ? 'right' : '') : '';
  }
  // turning a phone: some browsers report the old size for a moment, so look again until it settles
  let rzT = [];
  const fits = () =>
    cv.clientWidth == VW &&
    cv.clientHeight == VH &&
    gl.domElement.width == Math.floor(VW * gl.getPixelRatio()) &&
    gl.domElement.height == Math.floor(VH * gl.getPixelRatio());
  function resized() {
    notch();
    size();
    rzT.forEach(clearTimeout);
    rzT = [60, 250, 600, 1200, 2400].map((t) =>
      setTimeout(() => {
        notch();
        if (cv.clientWidth && !fits()) size();
      }, t),
    );
  }
  addEventListener('resize', resized);
  addEventListener('orientationchange', resized);
  screen.orientation?.addEventListener?.('change', resized);
  window.visualViewport?.addEventListener('resize', resized);
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (cv.clientWidth && !fits()) size();
    }).observe(cv);
  notch();
  fullLabel();

  // ---------- docking the way it is done in Kampong Ayer: nose the bow straight in to the middle of the jetty, and people step over the front
  const TIP = 5.6; // from the middle of the boat to the part of the bow that people step on
  Object.assign(G, {
    mo: null,
    push: 0,
    // where the boat should end up: the bow at the middle of the jetty edge, pointing straight at it, or a little to one side where houses are in the way
    berth(s) {
      if (s.bt) return s.bt;
      const q = G.quay(s),
        E = q.pts[q.pts.length - 1],
        u = q.u || [1, 0],
        A = -Math.atan2(-u[1], -u[0]);
      let b = null,
        bs = -1e9;
      for (const g of [0.3, 0.7, 1.2, 1.8, 2.6, 3.6])
        for (const o of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.62, -0.62, 0.85, -0.85]) {
          const a = A + o,
            h = [Math.cos(a), -Math.sin(a)],
            tx = E[0] + u[0] * g,
            tz = E[2] + u[1] * g,
            x = tx - h[0] * TIP,
            z = tz - h[1] * TIP;
          if (G.stuck(x, z, a)) continue;
          let c = 0;
          while (c < 16 && !G.stuck(x - h[0] * (c + 1), z - h[1] * (c + 1), a)) c++;
          if (c < 2) continue;
          const w = Math.min(c, 14) - Math.abs(o) * 10 - g * 3.2;
          if (w > bs) {
            bs = w;
            b = { x, z, a, h, tx, tz, g, c };
          }
        }
      if (!b) {
        const h = [-u[0], -u[1]];
        b = { x: s.x + u[0] * 4, z: s.z + u[1] * 4, a: A, h, tx: E[0] + u[0], tz: E[2] + u[1], g: 1, c: 2 };
      }
      return (s.bt = Object.assign(b, { E, u }));
    },
    // how well the bow is placed: o metres still to go, l metres off the middle (right is positive), r radians crooked, miss 0 (fine) to 1 (everyone gets wet)
    fit(b) {
      const h = b.h,
        tx = G.x + Math.cos(G.a) * TIP,
        tz = G.z - Math.sin(G.a) * TIP,
        dx = b.tx - tx,
        dz = b.tz - tz,
        o = dx * h[0] + dz * h[1],
        l = dx * h[1] - dz * h[0],
        r = angD(b.a, G.a),
        L = Math.abs(l),
        R = Math.abs(r);
      const miss = Math.max(0, (o - 1.25) / 1.6) + Math.max(0, (L - 1.55) / 1.5) + Math.max(0, (R - 0.5) / 0.45);
      return { o, l, r, miss: Math.min(1, miss), best: o < 0.7 && L < 0.6 && R < 0.17 };
    },
    // every frame while driving near a stop
    moor(dt, s, v) {
      const b = G.berth(s),
        d = Math.hypot(G.x - b.x, G.z - b.z);
      if (d > 32) {
        if (G.mo) G.mo = null;
        return;
      }
      const M = G.mo?.s === s ? G.mo : (G.mo = { s, b, hold: 0, far: 0, bad: 0 }),
        f = (M.f = G.fit(b));
      M.d = d;
      M.v = v;
      const still = v < 1.4,
        ok = f.miss <= 0;
      M.ok = ok;
      s.ring.material.color.set(ok ? 0xffffff : G.pass ? 0x57e08a : 0xffd34d);
      M.hold = still && d < 8.5 && G.push <= 0 ? M.hold + dt : 0;
      M.far = still && d >= 8.5 && d < 22 ? M.far + dt : 0;
      if (ok && still && M.hold > 0.3) {
        G.hand = { to: [b.x, b.z, b.a], best: f.best, miss: 0 };
        G.pass ? G.land(s) : G.board(s);
        G.hand = null;
        return;
      }
      const near = f.o > 0 && Math.abs(f.l) < 1.55 && Math.abs(f.r) < 0.5,
        b0 = M.bad;
      M.bad = ok || !M.hold ? 0 : G.inp ? b0 : b0 + dt;
      if (near && b0 < 1.8 && M.bad >= 1.8) {
        const p = G.pass ? pick1(G.crew()) : s.crew?.[0];
        if (p) G.talk(p, 'closer', 1);
      }
      if (M.bad > (near ? 7 : 4)) {
        G.hand = { to: null, miss: Math.max(0.3, f.miss) };
        G.pass ? G.land(s) : G.board(s);
        G.hand = null;
        return;
      }
      if (M.far > 2.4) {
        M.far = -5;
        const p = G.pass ? pick1(G.crew()) : s.crew?.[0];
        if (p) G.talk(p, 'closer', 1);
      }
      if (v > 9 && f.o < 16 && f.o > 0 && Math.abs(f.r) < 0.8 && G.msgT < 0.3) G.say('Slow down! Nose in gently', 0.6);
    },
    glideIn() {
      const f = G.mo?.f;
      return f && G.push <= 0 && G.sp1 > 0.3 && f.o > 0.35 && f.o < 6.5 && Math.abs(f.l) < 1.5 && Math.abs(f.r) < 0.5
        ? Math.max(0.55, Math.min(G.sp1, 0.5 + f.o * 0.55))
        : 0;
    },
    // what to do next, in one short line
    moorTip(M) {
      const own = M.s.life && LIFE.docking.tip(M);
      if (own) return own;
      const f = M.f,
        L = Math.abs(f.l),
        m = (v) => (v < 1.5 ? 'a little' : `${Math.round(v)} m`);
      if (M.ok) return M.v < 1.4 ? 'Hold it there' : 'Good. Now stop';
      if (Math.abs(f.r) > 1.9) return 'Turn round. Bow first';
      if (Math.abs(f.r) > 0.5) return `Turn ${f.r > 0 ? 'right' : 'left'}, point the bow in`;
      if (L > 1.55 && f.o < 9) return `${m(L)} to the ${f.l > 0 ? 'left' : 'right'}`;
      if (f.o > 7) return 'Aim the bow at the middle';
      if (f.o > 1.25) return `${m(f.o)} forward`;
      return 'Aim the bow at the middle';
    },
    // the small picture from above: the jetty at the top, where the boat should lie dashed, your boat solid
    moorCard() {
      const M = G.mo,
        on = !!M && !G.busy() && !G.wet().length && !G.auto && !G.tour && !G.race && !SV.help;
      cls('moor', 'on', on);
      cls('goal', 'off', on);
      if (!on) return;
      if (!G.mNow) return;
      const c = $('moorc'),
        g = (G.moq ??= c.getContext('2d')),
        W = c.width,
        H = c.height,
        f = M.f,
        k = 12.6,
        y0 = 34;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#8fb4b8';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#a5825b';
      g.fillRect(W / 2 - 46, 0, 92, y0 - 8);
      g.fillStyle = '#7d6345';
      for (let i = 0; i < 3; i++) g.fillRect(W / 2 - 46, i * 9 + 5, 92, 2);
      g.fillStyle = '#d2402a';
      g.beginPath();
      g.arc(W / 2, y0 - 13, 8, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(W / 2, y0 - 13, 3.4, 0, 7);
      g.fill();
      // drawn with the bow up, measured from the tip
      const hull = () => {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(1.15 * k, 3.2 * k, 1.1 * k, 6.4 * k);
        g.lineTo(0.9 * k, 10.8 * k);
        g.lineTo(-0.9 * k, 10.8 * k);
        g.lineTo(-1.1 * k, 6.4 * k);
        g.quadraticCurveTo(-1.15 * k, 3.2 * k, 0, 0);
        g.closePath();
      };
      g.save();
      g.translate(W / 2, y0);
      g.scale(1.28, 1.03);
      g.setLineDash([9, 7]);
      g.lineWidth = 3;
      g.strokeStyle = M.ok ? '#0f7a3f' : '#fffdf6';
      hull();
      g.stroke();
      g.restore();
      g.save();
      g.translate(Math.max(14, Math.min(W - 14, W / 2 + f.l * k)), Math.max(y0 - 10, Math.min(H - 12, y0 + f.o * k)));
      g.rotate(-f.r);
      hull();
      g.fillStyle = M.ok ? '#1fa85a' : '#ffc72e';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#0b3050';
      g.stroke();
      g.restore();
      txt('moort', G.moorTip(M));
      cls('moor', 'ok', M.ok);
    },
    // ---- sliding in by itself: straight there, or round to a point behind the jetty first. A list of [x, z, heading], or nothing if houses are in the way
    slide(f, b) {
      const via = [Math.min(7, b.c), Math.min(4, b.c), Math.min(11, b.c)].map((d) => [b.x - b.h[0] * d, b.z - b.h[1] * d, b.a]),
        to = [b.x, b.z, b.a],
        free = (p, q, m) => {
          const da = angD(p[2], q[2]),
            n = Math.max(8, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.1));
          for (let i = 1; i <= n; i++) {
            const e = i / n;
            if (G.stuck(p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, p[2] + da * Math.min(1, e * m))) return false;
          }
          return true;
        };
      if (free(f, to, 1.5)) return [f, to];
      for (const v of via) if (free(f, v, 1.2)) return [f, v, to];
      return null;
    },
    // the place along such a list at time t; seconds per leg follow the distance
    along(D, t) {
      const K = D.kf;
      let i = 1,
        u = t;
      while (i < K.length - 1 && u > D.tm[i]) u -= D.tm[i++];
      const a = K[i - 1],
        b = K[i],
        k = Math.min(1, u / D.tm[i]),
        e = k * k * (3 - 2 * k);
      return [
        a[0] + (b[0] - a[0]) * e,
        a[1] + (b[1] - a[1]) * e,
        a[2] + angD(a[2], b[2]) * Math.min(1, e * (K.length > 2 && i == 1 ? 1 : 1.4)),
      ];
    },
    timing(K) {
      return K.map((q, i) =>
        i
          ? Math.max(
              0.7,
              Math.min(2.4, Math.hypot(q[0] - K[i - 1][0], q[1] - K[i - 1][1]) / 5.5 + Math.abs(angD(K[i - 1][2], q[2])) * 0.45),
            )
          : 0,
      );
    },
    // ---- the bow deck of each boat: how high it is, and where the step down into the boat comes
    deckY(x, b) {
      const [e, y, s] = b == 1 ? [2.95, 1.18, 0.1] : b == 2 ? [3.1, 1.07, 0.075] : [4.25, 1.18, 0.13],
        k = Math.max(0, Math.min(1, (x - e + 0.55) / 0.55));
      return 0.33 + (y + (Math.max(x, e) - e) * s - 0.33) * k;
    },
    // people who jump for a boat, or a jetty, that isn't there
    miss(p) {
      const D = G.dk,
        u = D?.u || [0, 0],
        k = p.slip == 'out' ? -1.3 : 1.7;
      p.go = '';
      p.st = 'fall';
      p.t = 0;
      p.v = [u[0] * k + (Math.random() - 0.5), 1.1, u[1] * k + (Math.random() - 0.5)];
      p.sp = (Math.random() < 0.5 ? -1 : 1) * 6;
      p.bt = 9;
      if (p.n == 'fridge') p.prop.visible = true;
      G.fell++;
      if (G.pass) {
        G.pass.fell++;
        G.pass.slips = (G.pass.slips || 0) + 1;
        G.pass.mood = Math.max(0, G.pass.mood - 24);
      }
      G.talk(p, 'miss', 1);
      PH.flop(p);
      G.say(p.slip == 'out' ? 'The bow isn’t at the jetty! They missed it' : 'The bow isn’t at the jetty! They fell in', 2.6);
    },
    // walking along the bow deck, in the boat's own space, so they move with the boat. True at the end
    deck(p, dt, b) {
      const r = p.root,
        s = SEAT[p.seat] || SEAT[3],
        end = p.dir > 0 ? BOW : s[0] + 0.55;
      p.dx += Math.sign(end - p.dx) * Math.min(Math.abs(end - p.dx), (p.n == 'nini' ? 2.3 : 2.9) * dt);
      const out = Math.max(0, Math.min(1, (p.dx - s[0] - 0.5) / 1.2)),
        y = G.deckY(p.dx, b);
      r.position.set(p.dx, y + HIP, s[1] * (1 - out) * 0.8);
      r.rotation.set(0, p.dir > 0 ? 0 : Math.PI, 0);
      const w = p.t * 12,
        q = Math.sin(w),
        fr = p.n == 'fridge';
      pose(
        p,
        {
          l0: q * 0.7,
          l1: -q * 0.7,
          s0: -Math.max(0, -Math.cos(w)) * 1.1,
          s1: -Math.max(0, Math.cos(w)) * 1.1,
          a0: fr ? 2.95 : -q * 0.6,
          a1: fr ? 2.95 : q * 0.6,
          o0: 0.35,
          o1: 0.35,
          ln: -0.06,
        },
        Math.min(1, dt * 18),
      );
      return Math.abs(end - p.dx) < 0.02;
    },
    ring0() {
      // painted on the water in place of the old circle: a boat shape with its bow at the jetty, and arrows pointing in
      const L = [],
        P = [
          [-5.6, 1.55],
          [-1, 1.75],
          [2.6, 1.5],
          [4.7, 0.75],
          [5.9, 0],
        ];
      for (const s of [1, -1])
        for (let i = 1; i < P.length; i++) {
          const [a, b] = P[i - 1],
            [c, d] = P[i],
            l = Math.hypot(c - a, d - b);
          L.push([box, '#fff', (a + c) / 2, 0, (s * (b + d)) / 2, l + 0.14, 0.01, 0.24, 0, -Math.atan2(s * (d - b), c - a), 0]);
        }
      for (const x of [-4, -1.4, 1.2]) for (const s of [1, -1]) L.push([box, '#fff', x, 0, s * 0.42, 1.3, 0.01, 0.24, 0, s * 0.62, 0]);
      const g = fuse(L);
      G.ringShape = () => g;
      for (const s of G.stops) {
        if (s.only) continue;
        const b = G.berth(s);
        s.ring.geometry = g;
        s.ring.position.set(b.x - s.x, 0.34, b.z - s.z);
        s.ring.rotation.y = b.a;
        s.beam.position.x = b.E[0] - s.x;
        s.beam.position.z = b.E[2] - s.z;
      }
      // a marker that bobs over the middle of the jetty while you line up
      const m = (G.aimer = new T.Mesh(
        fuse([
          [new T.ConeGeometry(0.5, 1, 4).rotateX(Math.PI), '#fff', 0, 0, 0],
          [new T.ConeGeometry(0.5, 0.5, 4), '#fff', 0, 0.75, 0],
        ]),
        new T.MeshBasicMaterial({ color: 0xffd34d, fog: false }),
      ));
      m.visible = false;
      G.set.add(m);
      hideInMirror.push(m);
    },
    aimShow(t) {
      const m = G.aimer,
        M = G.mo,
        on = !!M && !G.busy() && !G.wet().length && !G.race && !SV.help && !G.auto;
      m.visible = on;
      for (const s of G.goal) if (s.beam) s.beam.visible = !G.dk && !(M && s === M.s && M.d < 24);
      if (!on) return;
      m.position.set(M.b.E[0], M.b.E[1] + 3.5 + Math.sin(t * 4) * 0.22, M.b.E[2]);
      m.rotation.y = t * 1.6;
      m.material.color.set(M.ok ? 0x57e08a : 0xffd34d);
    },
  });
  const BOW = 5.15;
  // ---------- steering on a touch screen: a rudder and a throttle lever. Both spring back to the middle when you let go
  const touchy = () => matchMedia('(pointer:coarse)').matches;
  Object.assign(G, {
    thr: 0,
    rud: 0,
    ctl: stored('ka-ctl') == 'btn' ? 'btn' : 'rud',
    helm() {
      const R = $('rud'),
        L = $('thr'),
        kr = R.querySelector('b'),
        kl = L.querySelector('b'),
        put = () => {
          const w = R.clientWidth / 2 - 34,
            h = L.clientHeight / 2;
          kr.style.transform = `translateX(${(G.rud * w).toFixed(1)}px)`;
          const t = G.thr;
          kl.style.transform = `translateY(${(t >= 0 ? h * 0.36 - t * (h * 1.36 - 30) : h * 0.36 - t * (h * 0.64 - 30)).toFixed(1)}px)`;
          R.setAttribute('aria-valuenow', Math.round(G.rud * 100));
          L.setAttribute('aria-valuenow', Math.round(t * 100));
          L.setAttribute('aria-valuetext', G.gearName());
          const n = G.gearName();
          if (L.dataset.n !== n) {
            if (L.dataset.n) G.buzz(12);
            L.dataset.n = n;
            L.querySelector('span').textContent = n;
          }
        };
      G.helmPut = put;
      // a thumb can land anywhere on the rudder: what counts is how far it moves from there
      let rp = null,
        x0 = 0;
      R.onpointerdown = (e) => {
        e.preventDefault();
        rp = e.pointerId;
        x0 = e.clientX;
        try {
          R.setPointerCapture(rp);
        } catch (_) {}
        R.classList.add('on');
      };
      R.onpointermove = (e) => {
        if (e.pointerId !== rp) return;
        const v = Math.max(-1, Math.min(1, (e.clientX - x0) / 58));
        G.rud = Math.sign(v) * Math.pow(Math.abs(v), 1.35);
        put();
      };
      const r0 = (e) => {
        if (e.pointerId !== rp) return;
        rp = null;
        G.rud = 0;
        R.classList.remove('on');
        put();
      };
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) R.addEventListener(n, r0);
      let lp = null;
      const lev = (y) => {
        const h = L.clientHeight,
          v = (h * 0.68 - y) / (h * 0.68 - 30);
        return y < h * 0.68 ? Math.max(0, Math.min(1, v)) : Math.max(-1, (h * 0.68 - y) / (h * 0.32 - 22));
      };
      L.onpointerdown = (e) => {
        e.preventDefault();
        lp = e.pointerId;
        try {
          L.setPointerCapture(lp);
        } catch (_) {}
        L.classList.add('on');
        L.onpointermove(e);
      };
      L.onpointermove = (e) => {
        if (e.pointerId !== lp) return;
        let v = lev(e.clientY - L.getBoundingClientRect().top);
        if (Math.abs(v) < 0.09) v = 0;
        if (v > 0.94) v = 1;
        G.thr = v;
        put();
      };
      const l0 = (e) => {
        if (e.pointerId !== lp) return;
        lp = null;
        L.classList.remove('on');
        G.thr = 0;
        put();
      };
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) L.addEventListener(n, l0);
      for (const e of [R, L]) e.oncontextmenu = (x) => x.preventDefault();
      // the same two controls from a keyboard, for switch and screen reader users
      R.onkeydown = (e) => {
        const v = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (v != null) {
          G.rud = v * 0.7;
          put();
          e.preventDefault();
          e.stopPropagation();
        }
      };
      R.onkeyup = () => {
        G.rud = 0;
        put();
      };
      L.onkeydown = (e) => {
        const v = { ArrowUp: 0.2, ArrowDown: -0.2 }[e.key];
        if (v != null) {
          G.thr = Math.max(-1, Math.min(1, Math.round((G.thr + v) * 5) / 5));
          put();
          e.preventDefault();
          e.stopPropagation();
        }
      };
      G.setCtl(G.ctl);
      addEventListener('resize', () => setTimeout(put, 80));
      addEventListener('blur', () => G.slack());
    },
    gearName() {
      const t = G.thr;
      return t < 0 ? 'Back' : t == 0 ? 'Stop' : t < 0.4 ? 'Slow' : t < 1 ? 'Fast' : 'Boost';
    },
    setCtl(c) {
      G.ctl = c;
      store('ka-ctl', c);
      document.body.classList.toggle('helm', c == 'rud');
      G.keys = {};
      G.slack();
    },
    slack() {
      G.thr = 0;
      G.rud = 0;
      G.helmPut?.();
    },
  });

  // ---------- the title screen: a live view of your boat, with the menu painted down one side
  // Suggested boat names. Brunei Malay, short enough for the board.
  const NAMES = [
    'Si Laju',
    'Nda Karam',
    'Basah Lagi',
    'Asal Sampai',
    'Harap Maaf',
    'Singgah Dulu',
    'Si Bisai',
    'Jangan Marah',
    'Anak Sungai',
    'Bos Kapal',
  ];
  const EL = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const TT = {
    on: 0,
    k: 1,
    len: 1,
    t: 0,
    mx: 0,
    my: 0,
    px: 0,
    py: 0,
    sn: '',
    m: 1,
    at: 0,
    e: 1,
    rd: 0,
    init() {
      const x0 = -376,
        z0 = -262,
        dx = X(885) - x0,
        dz = Z(598) - z0,
        l = Math.hypot(dx, dz),
        f = (TT.f = [dx / l, dz / l]),
        r = (TT.r = [-f[1], f[0]]);
      TT.c = [x0, z0];
      TT.bx = x0 + f[0] * 24 + r[0] * 1.1;
      TT.bz = z0 + f[1] * 24 + r[1] * 1.1;
      TT.ba = Math.atan2(-dz, dx) + 2.45;
      const gm = $('gm');
      gm.addEventListener('keydown', TT.keys);
      gm.addEventListener('pointermove', (e) => {
        if (e.pointerType != 'mouse') return;
        TT.mx = e.clientX / VW - 0.5;
        TT.my = e.clientY / VH - 0.5;
        if (!e.movementX && !e.movementY) return;
        const b = e.target.closest('#gb button');
        if (b && document.activeElement !== b && document.activeElement?.tagName != 'INPUT') b.focus({ preventScroll: true });
      });
      gm.addEventListener('focusin', (e) => {
        if (e.target.closest('#gb') && TT.lf !== e.target) {
          if (TT.lf) TT.sfx(0);
          TT.lf = e.target;
        }
      });
      // browsers only allow sound after the first touch or key
      const wake = () => {
        if (TT.on && !G.mute) {
          G.sound();
          G.hush();
          TT.music(1);
        }
      };
      addEventListener('pointerdown', wake, true);
      addEventListener('keydown', wake, true);
      $('qset').onclick = () => TT.go('settings');
      $('qmute').onclick = () => {
        G.setMute(!G.mute);
        TT.icons();
        if (G.mute) TT.music(0);
      };
      TT.icons();
      G.mute = stored('ka-mute') == '1';
      G.setMute(G.mute);
      if (!SV.has) {
        const b = SLOTS.map((i) => [i, readSV(i)])
          .filter((s) => s[1].has)
          .sort((a, b) => b[1].at - a[1].at)[0];
        if (b) TT.use(b[0]);
      }
      G.nameIt();
      document.fonts
        ?.load('40px Shrikhand')
        .then(() => G.nameIt())
        .catch(() => {});
    },
    icons() {
      $('qmute').setAttribute('aria-pressed', !!G.mute);
    },
    // where the camera stands for each page. hf and vf: the least it must see across and up, in degrees; sx, sy: how far the menu pushes the picture aside
    shot(n) {
      const { f, r, c, bx, bz, ba } = TT,
        hx = Math.cos(ba),
        hz = -Math.sin(ba);
      if (n == 'name')
        return {
          p: [bx + hx * 11.5 - hz * 4.2, 3, bz + hz * 11.5 + hx * 4.2],
          l: [bx + hx * 1.1, 1.75, bz + hz * 1.1],
          hf: 26,
          vf: 30,
          sx: 0.19,
          sy: 0.24,
          m: 0.35,
          v: [bx, bz, 120],
        };
      if (n == 'race') {
        const s = G.starts[0],
          a = s.g.rotation.y,
          x = Math.cos(a),
          z = -Math.sin(a);
        return {
          p: [s.x - x * 27 + z * 7, 3.6, s.z - z * 27 - x * 7],
          l: [s.x + x * 4, 4.7, s.z + z * 4],
          hf: 36,
          vf: 30,
          sx: 0.18,
          sy: 0.22,
          m: 1,
          v: [s.x, s.z, 150],
        };
      }
      if (n == 'map') {
        const v = homeV(),
          q = Math.sin(v.e);
        return {
          p: [v.x + Math.sin(v.a) * q * v.d, 2 + Math.cos(v.e) * v.d, v.z + Math.cos(v.a) * q * v.d],
          l: [v.x, 2, v.z],
          hf: 1,
          vf: 42,
          sx: 0,
          sy: 0,
          m: 0,
          near: 2,
          map: v,
        };
      }
      return {
        p: [c[0], 3, c[1]],
        l: [c[0] + f[0] * 40 + r[0] * 0.6, 4.9, c[1] + f[1] * 40 + r[1] * 0.6],
        hf: 25,
        vf: 25,
        sx: 0.145,
        sy: 0.2,
        m: 1,
        v: [bx, bz, 150],
      };
    },
    pose() {
      return { p: cam.position.clone(), q: cam.quaternion.clone(), f: cam.fov };
    },
    to(n, now) {
      if (n == TT.sn && !now) return;
      const S = TT.shot(n),
        put = () => {
          TT.S = S;
          TT.sn = n;
          TT.F = null;
          TT.k = 1;
          TT.view();
          dirty = 1;
        };
      if (now || !TT.S) return put();
      TT.sn = n;
      const far = Math.hypot(S.p[0] - cam.position.x, S.p[2] - cam.position.z) > 90;
      if (calm) return put();
      if (far && n != 'map') return TT.dip(put);
      TT.F = TT.pose();
      TT.S = S;
      TT.k = 0;
      TT.len = n == 'map' ? 3.2 : 1.3;
      TT.view();
    },
    dip(f) {
      if (calm || window.HOLD) {
        f();
        return;
      }
      const d = $('dip');
      d.classList.add('on');
      setTimeout(() => {
        f();
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('on')));
      }, 210);
    },
    // tell the rest of the scene roughly where we are, for shadows and for how much detail to draw
    view() {
      const S = TT.S;
      if (S.map) {
        if (TT.k > 0.45 || !TT.F) Object.assign(V, S.map);
        return;
      }
      V.x = S.v[0];
      V.z = S.v[1];
      V.d = S.v[2];
      V.e = 1;
      V.a = 0;
      V.y = 2;
      fly = null;
    },
    shift() {
      const S = TT.S,
        e = TT.F ? TT.e : 1,
        n = narrow(),
        x = n ? 0 : -S.sx * VW,
        y = n ? S.sy * VH : VH * -0.03 * (S.sx ? 1 : 0);
      return [x * (S.map ? 1 - e : 1), y * (S.map ? 1 - e : 1)];
    },
    cam(dt) {
      const S = TT.S,
        F = TT.F;
      TT.t += dt;
      TT.k = Math.min(1, TT.k + Math.max(dt, TT.rd) / TT.len);
      const k = TT.k,
        e = (TT.e = k * k * (3 - 2 * k)),
        t = TT.t,
        m = calm ? 0 : S.m,
        g = Math.min(1, dt * 2.5);
      TT.px += (TT.mx - TT.px) * g;
      TT.py += (TT.my - TT.py) * g;
      const fv = Math.min(70, Math.max(S.vf, (2 * Math.atan(Math.tan((S.hf * Math.PI) / 360) / cam.aspect) * 180) / Math.PI)),
        dx = S.l[0] - S.p[0],
        dz = S.l[2] - S.p[2],
        l = Math.hypot(dx, dz) || 1,
        o = (Math.sin(t * 0.2) * 0.5 + TT.px * 1.1) * m;
      cam.position.set(S.p[0] - (dz / l) * o, S.p[1] + (Math.sin(t * 0.16 + 1) * 0.14 - TT.py * 0.5) * m, S.p[2] + (dx / l) * o);
      cam.lookAt(...S.l);
      let fov = fv;
      if (F && k < 1) {
        camP.copy(cam.position);
        camQ.copy(cam.quaternion);
        const u = S.map ? Math.pow(e, 1.5) : e,
          w = S.map ? Math.pow(e, 0.75) : e;
        cam.position.set(F.p.x + (camP.x - F.p.x) * u, F.p.y + (camP.y - F.p.y) * w, F.p.z + (camP.z - F.p.z) * u);
        cam.quaternion.slerpQuaternions(F.q, camQ, e);
        fov = F.f + (fv - F.f) * e;
        if (S.map) TT.view();
        dirty = 1;
        idle = last;
      }
      cam.fov = fov;
      cam.near = S.near || 0.6;
      cam.updateProjectionMatrix();
      if (k >= 1) {
        TT.F = null;
        if (TT.then) {
          const f = TT.then;
          TT.then = null;
          f();
        }
      }
    },
    // your boat waits on the water; anything that would cross the picture stays out of it
    boat(t) {
      const b = boats[19].g,
        x = TT.bx,
        z = TT.bz;
      b.visible = true;
      b.rotation.order = 'YXZ';
      b.position.set(x, -0.03 + waveH(x, z) + Math.sin(t * 1.7) * 0.03, z);
      b.rotation.set(Math.sin(t * 1.3) * 0.028, TT.ba + Math.sin(t * 0.3) * 0.02, Math.sin(t * 1.05) * 0.016);
      const p = cam.position,
        near = TT.sn == 'map' ? 0 : 13;
      for (const o of boats) {
        if (o === boats[19] || !o.g.visible) continue;
        const q = o.g.position,
          dx = x - p.x,
          dz = z - p.z,
          u = Math.max(0, Math.min(1, ((q.x - p.x) * dx + (q.z - p.z) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(q.x - p.x - dx * u, q.z - p.z - dz * u) < near) o.g.visible = false;
      }
    },
    // ---- coming and going
    home(first) {
      TT.m = 1;
      document.body.classList.remove('intro');
      if (snap) photo(false);
      if (ride >= 0) stopRide();
      fly = null;
      menu(false);
      show(null);
      G.shopHome = 0;
      TT.on = 1;
      TT.at = 0;
      TT.then = null;
      document.body.classList.add('title');
      const b = boats[19];
      b.player = true;
      b.a = null;
      b.g.wake.visible = false;
      G.set.visible = false;
      G.starts.forEach((s) => {
        sc.add(s.g);
        s.g.visible = true;
      });
      G.fitBoat();
      G.nameIt();
      TT.sn = '';
      TT.to('home', 1);
      TT.go('home');
      size();
      G.hush();
      if (G.ac && !G.mute) {
        G.ac.resume();
        TT.music(1);
      }
      if (!first) TT.icons();
    },
    leave() {
      if (!TT.on) return;
      TT.on = 0;
      TT.then = null;
      TT.sn = '';
      document.body.classList.remove('title');
      $('gm').hidden = true;
      $('gm').classList.remove('home');
      G.back = null;
      G.starts.forEach((s) => G.set.add(s.g));
      boats[19].player = false;
      boats[19].a = null;
      boats[19].g.wake.visible = true;
      cam.near = 2;
      cam.fov = 42;
      TT.music(0);
      G.fitBoat();
      G.nameIt();
    },
    // home: begin at your own house, on foot, instead of in the boat
    play(home) {
      const F = TT.pose();
      TT.at = 1;
      G.start(false);
      TT.at = 0;
      if (home) return LIFE.docking.startHome();
      if (!calm) {
        TT.M = F;
        TT.m = 0;
        document.body.classList.add('intro');
      }
    },
    // from the title picture to the driving seat: swing round the boat over the water, never through the houses
    mix(dt) {
      if (TT.m >= 1) return;
      const F = TT.M,
        k = (TT.m = Math.min(1, TT.m + Math.max(dt, TT.rd) / 2.5)),
        e = k * k * (3 - 2 * k),
        ss = (a, b) => {
          const v = Math.max(0, Math.min(1, (k - a) / (b - a)));
          return v * v * (3 - 2 * v);
        },
        p = cam.position.clone(),
        q = cam.quaternion.clone(),
        f1 = cam.fov,
        a0 = Math.atan2(F.p.z - G.z, F.p.x - G.x);
      let da = Math.atan2(p.z - G.z, p.x - G.x) - a0;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (da < 0) da += 2 * Math.PI;
      const R0 = Math.hypot(F.p.x - G.x, F.p.z - G.z),
        R1 = Math.hypot(p.x - G.x, p.z - G.z),
        R = R0 + (R1 - R0) * Math.min(1, e * 1.15),
        a = a0 + da * e;
      cam.position.set(G.x + Math.cos(a) * R, F.p.y + (p.y - F.p.y) * e + Math.sin(k * Math.PI) * 1.6, G.z + Math.sin(a) * R);
      cam.lookAt(G.x, 2, G.z);
      camQ.copy(cam.quaternion);
      cam.quaternion.slerpQuaternions(F.q, camQ, ss(0, 0.35)).slerp(q, ss(0.6, 1));
      cam.fov = F.f + (f1 - F.f) * e;
      cam.updateProjectionMatrix();
      cam.fov = f1;
      G.set.visible = k >= 1;
      if (k >= 1) document.body.classList.remove('intro');
    },
    // ---- saved games
    use(i) {
      slot = i;
      store('ka-slot', i);
      const s = readSV(i);
      for (const k in SV) delete SV[k];
      Object.assign(SV, s);
      G.fitBoat();
      G.nameIt();
    },
    begin() {
      const i = TT.ni,
        n = TT.nn,
        h = TT.nh;
      try {
        localStorage.removeItem(skey(i));
      } catch (e) {}
      TT.use(i);
      SV.name = (n || '').trim().slice(0, 16);
      SV.help = h ? 1 : 0;
      SV.has = 1;
      save();
      G.fitBoat();
      G.nameIt();
      TT.play();
    },
    tell(s) {
      const w = Object.values(s.wins).filter((v) => v == 1).length;
      return `${money(s.cash)}, ${s.car} carried${REV.avg(s) ? `, ${REV.avg(s)} stars` : ''}${w ? `, ${w} race ${w == 1 ? 'win' : 'wins'}` : ''}`;
    },
    // when it was played last
    ago(s) {
      const d = s.at ? Math.round((new Date().setHours(12, 0, 0, 0) - new Date(s.at).setHours(12, 0, 0, 0)) / 864e5) : -1;
      return d < 0 ? '' : `. Played ${d == 0 ? 'today' : d == 1 ? 'yesterday' : `${d} days ago`}`;
    },
    // ---- pages
    go(p, a) {
      TT.pg = p;
      TT.lf = null;
      const f = TT.pages[p];
      TT.to(f.s || 'home');
      f.f(a);
    },
    pages: {
      home: {
        f() {
          const any = SLOTS.filter((i) => readSV(i).has).length;
          G.card(
            'Kampong Ayer',
            'Drive a water taxi through Brunei’s village on the water.',
            [
              ...(SV.has ? [['Continue', () => TT.play(), { sub: `${SV.name || NAME0}, ${money(SV.cash)}` }]] : []),
              ['Village life', () => TT.dip(() => TT.play(1)), { sub: SV.life.did.hello ? `Day ${SV.life.day} at your stilt house` : 'Start at your own stilt house' }],
              ['New game', () => TT.go('new')],
              ...(any > 1 ? [['Saved games', () => TT.go('load')]] : []),
              ['Race', () => TT.go('race')],
              ...(SV.has ? [['Boat workshop', () => TT.shop()]] : []),
              ['Explore the village', () => TT.go('explore')],
            ],
            '',
            { home: 1, foot: TT.foot() },
          );
        },
      },
      new: {
        s: 'name',
        f() {
          const i = SLOTS.find((i) => !readSV(i).has);
          if (i == null) return TT.go('load', 1);
          TT.ni = i;
          TT.nh = 0;
          TT.nn = NAMES[(Math.random() * NAMES.length) | 0];
          G.fitBoat({ boat: 0, engine: 0, hull: 0, keel: 0, paint: 0, roof: 0 }, {});
          G.nameIt(TT.nn);
          const box = EL('div', 'set'),
            l = EL('label', '', 'Name your boat'),
            w = EL('div', 'nm'),
            n = EL('input'),
            b = EL('button', '', 'Suggest one');
          l.htmlFor = n.id = 'bname';
          n.type = 'text';
          n.maxLength = 16;
          n.value = TT.nn;
          n.autocomplete = 'off';
          n.spellcheck = false;
          n.enterKeyHint = 'done';
          b.type = 'button';
          n.oninput = () => {
            TT.nn = n.value;
            G.nameIt(TT.nn);
          };
          n.onkeydown = (e) => {
            if (e.key == 'Enter') {
              e.preventDefault();
              $('gb').firstChild.focus();
            }
          };
          b.onclick = () => {
            let v;
            do v = NAMES[(Math.random() * NAMES.length) | 0];
            while (v == n.value);
            n.value = TT.nn = v;
            G.nameIt(v);
            TT.sfx(1);
          };
          w.append(n, b);
          box.append(l, w);
          G.card(
            'New game',
            '',
            [
              ['Set off', () => TT.begin()],
              ['Back', () => TT.out()],
            ],
            '',
            {
              back: () => TT.out(),
              body: [
                box,
                TT.seg(
                  'At the jetty',
                  [
                    [0, 'I park it'],
                    [1, 'It parks itself'],
                  ],
                  0,
                  (v) => {
                    TT.nh = v;
                  },
                  (v) =>
                    v
                      ? 'Slow down near a jetty and the boat does the rest.'
                      : 'Nose the bow in to the middle of the jetty, or your passengers get wet.',
                ),
              ],
            },
          );
        },
      },
      load: {
        f(full) {
          const l = SLOTS.map((i) => [i, readSV(i)])
            .filter((s) => s[1].has)
            .sort((a, b) => b[1].at - a[1].at);
          G.card(
            'Saved games',
            full ? 'All three places are taken. Delete a game to start a new one.' : '',
            [
              ...l.map(([i, s]) => [
                s.name || NAME0,
                () => {
                  TT.use(i);
                  TT.play();
                },
                { sub: TT.tell(s) + TT.ago(s) },
              ]),
              ['Delete a game', () => TT.go('del')],
              ['Back', () => TT.go('home')],
            ],
            '',
            { back: () => TT.go('home') },
          );
        },
      },
      del: {
        f() {
          const l = SLOTS.map((i) => [i, readSV(i)])
            .filter((s) => s[1].has)
            .sort((a, b) => b[1].at - a[1].at);
          G.card(
            'Delete which game?',
            '',
            [...l.map(([i, s]) => [s.name || NAME0, () => TT.go('sure', [i, s]), { sub: TT.tell(s) + TT.ago(s) }]), ['Back', () => TT.go('load')]],
            '',
            { back: () => TT.go('load') },
          );
        },
      },
      sure: {
        f([i, s]) {
          G.card(
            `Delete ${s.name || NAME0}?`,
            `The boat, its parts and ${money(s.cash)} will be gone for good.`,
            [
              ['Keep it', () => TT.go('load')],
              [
                'Delete it',
                () => {
                  LIFE.photos.forget(s.life.id);
                  try {
                    localStorage.removeItem(skey(i));
                  } catch (e) {}
                  if (i == slot) {
                    const b = SLOTS.map((i) => [i, readSV(i)])
                      .filter((s) => s[1].has)
                      .sort((a, b) => b[1].at - a[1].at)[0];
                    TT.use(b ? b[0] : 0);
                  }
                  TT.go(SLOTS.some((i) => readSV(i).has) ? 'load' : 'home');
                },
              ],
            ],
            '',
            { back: () => TT.go('load') },
          );
        },
      },
      race: {
        s: 'race',
        f() {
          G.card(
            'Race',
            'Three rivals, one river. Go through every gate.',
            [
              ...RACES.map((r, k) => [
                r.n,
                () => G.startRace(k),
                {
                  sub: SV.best[r.id]
                    ? `Your best: ${['', '1st', '2nd', '3rd', '4th'][SV.wins[r.id]] || ''} in ${G.clk(SV.best[r.id])}`
                    : r.s,
                  right: money(r.prize[0]).replace('.00', ''),
                },
              ]),
              ['Timed shift', () => G.start(true), { sub: SV.shift ? `Your best: ${money(SV.shift)}` : '80 seconds to earn all you can' }],
              ['Back', () => TT.go('home')],
            ],
            '',
            { back: () => TT.go('home'), dense: 1 },
          );
        },
      },
      explore: {
        f() {
          G.card(
            'Explore the village',
            'No clock and no fares. Just look around.',
            [
              ['Guided tour', () => G.tourMenu(), { sub: 'Seven stops, about six minutes' }],
              ['Fly over the map', () => TT.fly(), { sub: 'Tap a landmark to read about it' }],
              [
                'Sit back and watch',
                () => {
                  TT.leave();
                  auto();
                },
                { sub: 'Someone else drives' },
              ],
              ['Plan a visit', () => visit(true), { sub: 'How to get there for real' }],
              ['Back', () => TT.go('home')],
            ],
            '',
            { back: () => TT.go('home') },
          );
        },
      },
      settings: {
        f() {
          TT.settings(() => TT.go('home'));
        },
      },
      credits: {
        f() {
          TT.credits(() => TT.go('home'));
        },
      },
      // the saved game as a file: for another phone, or in case the browser forgets it
      copy: {
        f(note) {
          G.card(
            'Save or load a copy',
            note || 'Games are kept in this browser only. A copy is a small file that you can keep, or open on another device. Photos are not in it.',
            [
              ...(SV.has
                ? [
                    [
                      `Save a copy of ${SV.name || NAME0}`,
                      async () => {
                        const n = (SV.name || NAME0).replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase();
                        let ok = false;
                        try {
                          await dl.save({ filename: `kampong-ayer-${n}.json`, data: new Blob([JSON.stringify(SV)], { type: 'application/json' }) });
                          ok = true;
                        } catch (e) {}
                        TT.go('copy', ok ? 'Saved with your downloads.' : 'This browser did not let the game save a file.');
                      },
                    ],
                  ]
                : []),
              ['Load a copy', () => TT.load()],
              ['Back', () => TT.go('settings')],
            ],
            '',
            { back: () => TT.go('settings') },
          );
        },
      },
    },
    out() {
      G.fitBoat();
      G.nameIt();
      TT.go('home');
    },
    load() {
      const e = EL('input');
      e.type = 'file';
      e.accept = '.json,application/json';
      e.onchange = async () => TT.go('copy', TT.unpack(await e.files[0]?.text().catch(() => '')));
      e.oncancel = () => TT.go('copy');
      TT.go('copy');
      e.click();
    },
    // puts a copy into a free place. Returns what to tell the player. It gets a number of its own,
    // so that deleting it never takes the pictures of the first game along
    unpack(s) {
      let d;
      try {
        d = JSON.parse(s);
      } catch (e) {}
      if (!d || typeof d != 'object' || !(d.cash >= 0) || typeof d.fit != 'object') return 'That file is not a saved game.';
      const i = SLOTS.find((k) => !readSV(k).has);
      if (i == null) return 'All three places are taken. Delete a game first.';
      if (!store(skey(i), JSON.stringify({ ...d, at: Date.now(), life: { ...d.life, id: 0 } }))) return 'This browser doesn’t keep saved games.';
      TT.use(i);
      return `${SV.name || NAME0} is loaded: ${TT.tell(SV)}.`;
    },
    foot() {
      const a = EL('a', '', 'Map data © OpenStreetMap contributors'),
        b = EL('button', 'link', 'Credits');
      a.href = 'https://www.openstreetmap.org/copyright';
      b.type = 'button';
      b.onclick = () => TT.go('credits');
      return [a, b];
    },
    // up and out over the whole village, then hand over to the map
    fly() {
      if (calm) {
        TT.leave();
        Object.assign(V, homeV());
        clamp();
        dirty = 1;
        size();
        return;
      }
      TT.to('map');
      TT.then = () => {
        TT.leave();
        Object.assign(V, homeV());
        clamp();
        dirty = 1;
        size();
        cv.focus();
      };
    },
    shop() {
      G.start(false);
      const s = G.shops[0];
      G.x = s.x;
      G.z = s.z;
      G.a = G.ca = s.g.rotation.y;
      s.in = 1;
      G.step(0.001, 0);
      G.openShop('boat', s);
      G.shopHome = 1;
    },
    // ---- pieces of a page
    seg(n, l, v, f, note) {
      const d = EL('div', 'set'),
        t = EL('span', 'lab', n),
        g = EL('div', 'seg'),
        p = note && EL('small', '', note(v));
      t.id = 's' + n.replace(/\W/g, '');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-labelledby', t.id);
      for (const [k, x] of l) {
        const b = EL('button', '', x);
        b.type = 'button';
        b.setAttribute('aria-pressed', k === v);
        if (n == 'Screen') b.className = 'nofs';
        b.onclick = () => {
          for (const c of g.children) c.setAttribute('aria-pressed', c === b);
          if (p) p.textContent = note(k);
          TT.sfx(1);
          f(k);
        };
        g.append(b);
      }
      d.append(t, g);
      if (p) d.append(p);
      return d;
    },
    rows(l) {
      const d = EL('dl', 'rows');
      for (const [a, b] of l) {
        const r = EL('div');
        r.append(EL('dt', '', a), EL('dd', '', b));
        d.append(r);
      }
      return d;
    },
    settings(back) {
      const q = stored('ka-q'),
        hr = [7, 12, 17.6, 19.6].reduce((a, b) => (Math.abs(b - hour) < Math.abs(a - hour) ? b : a)),
        again = () => TT.settings(back);
      G.card(
        'Settings',
        '',
        [
          ['Done', back],
          ['How to play', () => TT.how(again)],
          ...(TT.on ? [['Save or load a copy', () => TT.go('copy')]] : []),
        ],
        '',
        {
          back,
          wide: 1,
          body: [
            TT.seg(
              'Sound',
              [
                [2, 'Everything'],
                [1, 'No music'],
                [0, 'Off'],
              ],
              G.mute ? 0 : stored('ka-music') == '0' ? 1 : 2,
              (v) => {
                G.setMute(!v);
                if (v) store('ka-music', v - 1);
                TT.icons();
                TT.music(0);
                if (v && TT.on) {
                  G.sound();
                  G.hush();
                  TT.music(1);
                }
              },
            ),
            TT.seg(
              'Kapten Potong',
              [
                ['1', 'At work'],
                ['0', 'On holiday'],
              ],
              stored('ka-pot') == '0' ? '0' : '1',
              (v) => {
                store('ka-pot', v);
                if (v == '0' && TX.pot.st != 'off' && !TX.pot.crew.length) TX.pot.t = 99;
              },
            ),
            TT.seg(
              'Docking',
              [
                [0, 'I park it'],
                [1, 'It parks itself'],
              ],
              SV.help ? 1 : 0,
              (v) => {
                SV.help = v;
                save();
              },
            ),
            ...(touchy()
              ? [
                  TT.seg(
                    'Steering',
                    [
                      ['rud', 'Rudder'],
                      ['btn', 'Buttons'],
                    ],
                    G.ctl,
                    (v) => G.setCtl(v),
                  ),
                ]
              : []),
            ...(touchy() && fsCan() && !appMode()
              ? [
                  TT.seg(
                    'Screen',
                    [
                      ['side', 'Full, sideways'],
                      ['any', 'Full, any way'],
                      ['bars', 'With bars'],
                    ],
                    FS.m,
                    (v) => FS.set(v),
                  ),
                ]
              : []),
            ...(touchy()
              ? [
                  TT.seg(
                    'Frame rate',
                    [
                      ['', 'Smooth'],
                      ['1', 'Save battery'],
                    ],
                    saver ? '1' : '',
                    (v) => {
                      saver = !!v;
                      store('ka-30', v);
                      slow = 0;
                      probe = null;
                    },
                  ),
                ]
              : []),
            TT.seg(
              'Time of day',
              [
                [7, 'Morning'],
                [12, 'Midday'],
                [17.6, 'Sunset'],
                [19.6, 'Night'],
              ],
              hr,
              (v) => {
                $('time').value = v;
                setTime(v);
                store('ka-time', v);
              },
            ),
            TT.seg(
              'Graphics',
              [
                ['', 'Auto'],
                ['0', 'Low'],
                ['1', 'Light'],
                ['2', 'Medium'],
                ['3', 'High'],
                ['4', 'Best'],
              ],
              q || '',
              (v) => TT.graphics(v),
              (v) => (v ? '' : 'Changes by itself to stay smooth.'),
            ),
          ],
        },
      );
    },
    graphics(v) {
      store('ka-q', v);
      if (v) {
        auto_ = false;
        fewer = 0;
        cap = +v;
        quality(+v);
      } else detail(false);
    },
    how(back) {
      G.card(
        'How to play',
        'Pick people up, take them where they want to go, and spend the fares on a better boat.',
        [['Got it', back]],
        '',
        { back, how: 1, wide: 1 },
      );
    },
    credits(back) {
      G.card('Credits', '', [['Back', back]], '', { back, html: 1 });
      const d = $('gx');
      d.innerHTML =
        '<div class="read"><p>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Colours and building styles follow <a href="https://commons.wikimedia.org/wiki/Category:Kampong_Ayer">Wikimedia Commons photos</a>. Heights, hills and single houses are estimated.</p><p>Made with three.js, Jolt Physics and meshoptimizer. Lettering: Shrikhand by Jonny Pinhorn and Barlow by Jeremy Tribby.</p><p>This is an independent project, not an official tourism site.</p></div>';
    },
    // ---- keys and game controllers in any menu
    list() {
      return [...$('gm').querySelectorAll('button,a[href],input')].filter((b) => b.offsetParent && !b.closest('[hidden]'));
    },
    nav(d) {
      const l = TT.list(),
        i = l.indexOf(document.activeElement),
        row = document.activeElement?.closest?.('.seg'),
        same = row ? (b) => b.closest('.seg') === row : () => false;
      let j = i;
      do j = (j + d + l.length) % l.length;
      while (j != i && same(l[j]));
      l[i < 0 ? 0 : j]?.focus();
    },
    keys(e) {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key],
        s = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        TT.nav(d);
      } else if (s && e.target.closest('.seg')) {
        e.preventDefault();
        const l = [...e.target.parentNode.children];
        l[(l.indexOf(e.target) + s + l.length) % l.length].focus();
      }
    },
    pad() {
      if (G.noPad) return;
      if ($('gm').hidden) {
        TT.pb = null;
        return;
      }
      let p;
      try {
        p = [...navigator.getGamepads()].find((p) => p?.connected);
      } catch (e) {
        return;
      }
      if (!p) return;
      const b = (i) => !!p.buttons[i]?.pressed,
        y = p.axes[1] || 0,
        n = [b(12) || y < -0.6, b(13) || y > 0.6, b(14), b(15), b(0), b(1)],
        w = TT.pb;
      TT.pb = n;
      if (!w) return;
      const on = (i) => n[i] && !w[i],
        a = document.activeElement,
        k = (x) => a?.dispatchEvent(new KeyboardEvent('keydown', { key: x, bubbles: true }));
      if (on(0)) TT.nav(-1);
      if (on(1)) TT.nav(1);
      if (on(2)) k('ArrowLeft');
      if (on(3)) k('ArrowRight');
      if (on(4) && a?.closest?.('#gm')) a.click();
      else if (on(5)) G.back?.();
    },
    // ---- sound: soft clicks, and an original tune for small tuned gongs and a hand drum
    sfx(k) {
      if (G.ac) k ? G.ding([440, 660], 0.035, 'triangle') : G.ding([560], 0.014, 'triangle');
    },
    music(v) {
      const c = G.ac;
      if (!v) {
        if (TT.mu) {
          clearInterval(TT.mu);
          TT.mu = 0;
          const g = TT.mg.gain;
          g.cancelScheduledValues(c.currentTime);
          g.setTargetAtTime(0, c.currentTime, 0.35);
          const o = TT.mg;
          setTimeout(() => o.disconnect(), 2600);
        }
        return;
      }
      if (TT.mu || !c || G.mute || stored('ka-music') == '0') return;
      const o = (TT.mg = c.createGain()),
        dl = c.createDelay(1),
        fb = c.createGain(),
        lp = c.createBiquadFilter();
      o.gain.value = 0;
      o.gain.setTargetAtTime(0.8, c.currentTime, 0.9);
      dl.delayTime.value = 0.39;
      fb.gain.value = 0.3;
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      o.connect(c.destination);
      o.connect(dl).connect(lp).connect(fb).connect(dl);
      fb.connect(c.destination);
      let n = 0,
        at = c.currentTime + 0.12;
      TT.mu = setInterval(() => {
        while (at < c.currentTime + 0.5) {
          TT.beat(c, o, n++, at);
          at += 0.195;
        }
      }, 120);
    },
    beat(c, o, n, t) {
      const S = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3],
        T1 = [
          '4..5..4.2..4..2.',
          '1..2..4.2.......',
          '4..5..7.5..4..2.',
          '1..2..1.0.......',
          '5..7..8.7..5..4.',
          '5..4..2.4.......',
          '2..4..5.4..2..1.',
          '0..1..2.0.......',
        ],
        i = n % 16,
        b = (n >> 4) % 8,
        rest = (n >> 7) % 3 == 2 && b < 4,
        gong = (f, v, d) => {
          for (const [m, a, l] of [
            [1, 1, 1],
            [2.02, 0.34, 0.6],
            [2.98, 0.15, 0.35],
            [5.1, 0.05, 0.12],
          ]) {
            const s = c.createOscillator(),
              g = c.createGain();
            s.frequency.value = f * m;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(v * a, t + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t + d * l);
            s.connect(g).connect(o);
            s.start(t);
            s.stop(t + d * l + 0.02);
          }
        };
      const m = T1[b][i];
      if (m != '.' && !rest) gong(S[+m], 0.075 * (i ? 0.82 : 1) * (0.9 + Math.random() * 0.2), 1.5);
      const l = { 0: 110, 6: 164.8, 8: 110, 14: 146.8 }[i];
      if (l) gong(l, i ? 0.04 : 0.06, 2.2);
      const hit = (f, v, d) => {
        const s = c.createOscillator(),
          g = c.createGain();
        s.frequency.setValueAtTime(f * 1.6, t);
        s.frequency.exponentialRampToValueAtTime(f, t + 0.05);
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        s.connect(g).connect(o);
        s.start(t);
        s.stop(t + d + 0.02);
      };
      if (n >= 32) {
        if (i == 0 || i == 6 || i == 10) hit(92, 0.1, 0.22);
        if (i == 4 || i == 12 || i == 14) hit(310, 0.022, 0.06);
      }
    },
    tick(dt, t) {
      if (TT.on) TT.boat(t);
      TT.pad();
      if (G.on) G.coach(dt);
    },
    reveal() {
      const s = $('splash');
      if (!s) return;
      if (window.HOLD || calm) {
        s.remove();
        return;
      }
      s.classList.add('go');
      setTimeout(() => s.remove(), 700);
    },
  };
  Object.assign(G, {
    // every menu, question and result uses this one panel. Items: [words, what it does, {sub, right}]
    card(t, p, b, s = '', o = {}) {
      const gm = $('gm');
      $('gk').hidden = !o.how;
      $('gt').textContent = t;
      $('gp').textContent = p;
      $('gp').hidden = !p;
      $('gs').textContent = s;
      $('gs').hidden = !s;
      $('gx').replaceChildren(...(o.rows ? [TT.rows(o.rows)] : []), ...(o.body || []));
      $('gf').replaceChildren(...(o.foot || []));
      $('gb').replaceChildren(
        ...b.map(([n, f, x = {}], i) => {
          const e = EL('button', i ? '' : 'hot'),
            a = EL('span', '', n);
          e.type = 'button';
          if (x.sub) a.append(EL('small', '', x.sub));
          e.append(a);
          if (x.right) e.append(EL('i', '', x.right));
          e.onclick = () => {
            TT.sfx(1);
            gm.hidden = true;
            G.back = null;
            f();
          };
          return e;
        }),
      );
      G.back = o.back
        ? () => {
            gm.hidden = true;
            G.back = null;
            o.back();
          }
        : null;
      gm.classList.toggle('home', !!o.home);
      gm.classList.toggle('dense', !!o.dense);
      gm.classList.toggle('wide', !!o.wide);
      G.from = gm.hidden ? document.activeElement : G.from;
      gm.hidden = false;
      $('gin').scrollTop = 0;
      TT.lf = null;
      $('gb').firstChild.focus({ preventScroll: true });
    },
    menu() {
      TT.dip(() => TT.home());
    },
    // ---- the boat's name, painted on a board at the front and back of the roof
    nameIt(t = SV.name) {
      t = (t || '').trim();
      if (!G.nbd) {
        if (!t) return;
        const W = 1024,
          H = 192;
        G.nbt = tex(W, H, () => {});
        G.nbt.anisotropy = 4;
        const m = new T.MeshStandardMaterial({ map: G.nbt, roughness: 0.55 }),
          k = new T.MeshStandardMaterial({ color: 0x0f4470, roughness: 0.6 }),
          fg = new T.PlaneGeometry(1.8, 0.3375),
          bg = new T.BoxGeometry(1.86, 0.4, 0.035);
        G.nbd = [
          [2.13, 3.03, Math.PI / 2],
          [-4.4, 2.93, -Math.PI / 2],
        ].map(([x, y, a]) => {
          const o = new T.Group(),
            f = new T.Mesh(fg, m),
            b = new T.Mesh(bg, k);
          b.position.z = -0.02;
          b.castShadow = true;
          o.add(b, f);
          o.position.set(x, y, 0);
          o.rotation.order = 'YXZ';
          o.rotation.set(-0.12, a, 0);
          G.bo.add(o);
          return o;
        });
      }
      const c = G.nbt.image,
        g = c.getContext('2d');
      if (!c.width) {
        c.width = 1024;
        c.height = 192;
      }
      const W = c.width,
        H = c.height;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#ffc72e';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#d2402a';
      g.fillRect(0, H - 20, W, 20);
      let z = 150;
      do g.font = `${z}px Shrikhand, Georgia, serif`;
      while (g.measureText(t).width > W - 90 && (z -= 4) > 30);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#0b3050';
      g.fillText(t, W / 2, H / 2 - 2);
      G.nbt.needsUpdate = true;
      G.nbn = !!t;
      G.nameShow();
    },
    nameShow(f = SV.fit) {
      if (G.nbd) for (const o of G.nbd) o.visible = G.nbn && !!G.kb?.roof.visible;
    },
    // ---- the first trip, one step at a time
    coach(dt) {
      const on = !SV.met && !G.tour && !G.race && !G.timed && !G.auto && !G.shop && !LIFE.out && TT.m >= 1;
      cls('coach', 'on', on && !G.wk && G.cop.k != 'stop' && !G.halt);
      if (!on) return;
      const C = (G.co ??= { i: 0, a: 0, la: G.a }),
        T0 = touchy(),
        r = G.ctl == 'rud',
        P = G.pass;
      C.a += Math.abs(angD(C.la, G.a));
      C.la = G.a;
      const S = [
        [T0 ? (r ? 'Hold the lever up to go' : 'Hold Go to move') : 'Hold the up arrow to go', Math.abs(G.sp1) > 5],
        [T0 ? (r ? 'Slide the rudder to steer' : 'Tap the arrows to steer') : 'Steer with the left and right arrows', C.a > 0.45],
        ['Follow the yellow dots to your passengers', G.far < 70 || !!G.mo || !!P],
        [SV.help ? 'Slow down near the jetty' : 'Point the bow at the middle of the jetty and stop', !!P],
        [T0 ? 'Tap the orange button to give life jackets' : 'Press J to give life jackets', !!P && !G.dk && P.crew.every((p) => p.jacket)],
        [
          T0 ? (r ? 'Hold the lever down to back away' : 'Hold Back to back away') : 'Hold the down arrow to back away',
          !!P && !G.dk && !!G.off0 && Math.hypot(G.x - G.off0[0], G.z - G.off0[1]) > 7,
        ],
        [P ? `Drive them to ${P.to.n}` : 'Drive them to their jetty', G.done > 0],
      ];
      if (G.done > 0) C.i = S.length;
      while (C.i < S.length && S[C.i][1]) {
        C.i++;
        if (C.i > 1) G.ding([660, 880], 0.05);
      }
      if (C.i >= S.length) {
        SV.met = 1;
        save();
        cls('coach', 'on', false);
        return;
      }
      txt('ctx', S[C.i][0]);
      if (C.n !== C.i) {
        C.n = C.i;
        $('cpi').replaceChildren(...S.map((_, k) => EL('b', k < C.i ? 'ok' : k == C.i ? 'now' : '')));
      }
    },
  });

  let last = 0,
    shT = 0,
    shP = new T.Vector3(1e9, 0, 0);
  function shadow(now) {
    const r = G.on && !G.cine ? (LIFE.out ? 90 : 190) : ride >= 0 ? 260 : Math.min(1300, Math.max(120, V.d * 0.95)),
      u = sun.userData,
      c = sun.shadow.camera;
    if (!(dirty || shP.distanceTo(q.set(V.x, 0, V.z)) > r * (G.on && Math.abs(G.sp1) > 20 ? 0.26 : 0.12)) || now - shT < QL[lv].s) return;
    sun.target.position.set(V.x, 0, V.z);
    sun.position.set(V.x + u[0] * 2200, Math.max(0.12, u[1]) * 2200, V.z + u[2] * 2200);
    sun.target.updateMatrixWorld();
    Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 200, far: 4200 });
    c.updateProjectionMatrix();
    sun.shadow.radius = QL[lv].p > 2 ? (4000 * 0.034) / (2 * r) : 0;
    gl.shadowMap.needsUpdate = true;
    shP.set(V.x, 0, V.z);
    shT = now;
    dirty = 0;
  }
  let hzN = 0,
    hzT = 0,
    hzK = 1,
    hzF = 0;
  const covered = () => (G.on && G.paused && !G.cine) || (!TT.on && !$('gm').hidden) || ['visit', 'pc'].some((i) => !$(i).hidden);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!hzT || now - hzT > 4000) {
      hzT = now;
      hzN = 0;
    } else if (++hzN >= 90) {
      const hz = (hzN * 1000) / (now - hzT);
      hzK = hz > 100 ? Math.floor(hz / 58) : 1;
      hzT = now;
      hzN = 0;
    }
    hzF++;
    const cov = covered();
    if (cov ? hzF % (3 * hzK) : hzF % ((auto_ ? hzK : 1) * (saver && G.on ? 2 : 1))) return;
    const K = V.x + V.z * 3 + V.d * 7 + V.a * 99 + V.e * 991;
    if (K !== vk || G.on || fly || ride >= 0) {
      vk = K;
      idle = now;
    }
    if (auto_ && now - idle > 4000 && (half = !half)) return;
    const d = (now - last) / 1000,
      dt = Math.min(0.05, d);
    last = now;
    TT.rd = Math.min(0.25, d);
    if (cov) rest = 1;
    else tempo(d, now - idle > 4000);
    step(dt, now);
  }
  function step(dt, now) {
    TT.dt = dt;
    const t = now / 1000,
      live = !calm || ride >= 0;
    waves(dt);
    if (fly) {
      fly.t += dt / fly.len;
      const k = Math.min(1, fly.t),
        s = k * k * (3 - 2 * k),
        { f, v } = fly;
      for (const n of ['x', 'z', 'a', 'e']) V[n] = f[n] + (v[n] - f[n]) * s;
      V.d =
        Math.exp(Math.log(f.d) + (Math.log(v.d) - Math.log(f.d)) * s) *
        (1 + Math.sin(k * Math.PI) * 0.25 * Math.min(1, Math.hypot(v.x - f.x, v.z - f.z) / 800));
      clamp();
      dirty = 1;
      if (k == 1) fly = null;
    }
    if (G.on) G.step(dt, t);
    if (live) {
      boats.forEach((b) => moveBoat(b, dt, t));
      ripple.offset.set((t * 0.02) % 1, (t * 0.031) % 1);
      rT.value = t % 5000;
      moveWalkers(dt, t);
      if (V.d < 2400 || ride >= 0) moveLife(dt, t);
    }
    TT.tick(dt, t);
    LIFE.tick(dt, t);
    offset(dt);
    place();
    cam.updateMatrixWorld();
    {
      const f = ride < 0 && V.d > 950;
      if (f !== far_) {
        far_ = f;
        tiny.forEach((o) => (o.visible = !f));
      }
    }
    cable.material.opacity = Math.min(0.7, Math.max(0, 1 - (ride >= 0 ? 100 : V.d) / 520));
    cable.visible = cable.material.opacity > 0.03;
    shadow(now);
    if (G.on) {
      G.hud();
      LIFE.hud();
    }
    sky.material.uniforms.t.value = calm ? 0 : t;
    sky.position.copy(cam.position);
    for (const [o, m] of nearBy) {
      const b = o.boundingSphere;
      o.visible = !(far_ && o.tn) && q2.copy(b.center).distanceTo(cam.position) < b.radius + m * QL[lv].n;
    }
    if (LITE.l.length) LITE.pick();
    specksPick();
    const L = small ? QL[lv].f - 420 : QL[lv].f;
    for (const [o, a, c, e] of far2) {
      const b = o.boundingSphere,
        d = q2.copy(b.center).distanceTo(cam.position) - b.radius;
      o.geometry = d < L ? a : e && d > (small ? 420 : 850) ? e : c;
    }
    {
      const b = boats[19].g,
        v = b.position.distanceTo(cam.position) < 260;
      for (const o of b.fine) o.visible = v;
      if (G.on && (G.skp.root.visible || LIFE.out)) b.fine[b.fine.length - 1].visible = false;
      b.motor.visible = v;
    }
    if (G.on)
      for (const m of G.junk)
        if (m.position.y > -50) m.visible = Math.hypot(m.position.x - cam.position.x, m.position.z - cam.position.z) < 230;
    partsStep(t);
    gl.info.reset();
    if (hi && (++tick % QL[lv].m == 0 || snap)) mirror();
    draw(dt);
    labels();
  }
  const q2 = new T.Vector3();
  // ---------- lighter shapes (meshoptimizer), made in the background after the village is up
  // A worker joins repeated corners, stores directions and colours in fewer bytes, and makes simpler versions for when a thing is far away.
  // Each version is allowed to be wrong by less than about one pixel at the distance where it takes over.
  const free = function () {
    this.array = null; // the graphics chip has its copy. Out here, because a function made in there would hold on to the heavy shapes
  };
  const LITE = {
    on: 0,
    l: [],
    at: [70, 210, 560],
    err: [0.007, 0.05, 0.17, 0.5],
    saved: [0, 0],
    worker: function () {
      const V = self;
      V.onmessage = async (e) => {
        const S = V.MeshoptSimplifier;
        await S.ready;
        S.useExperimentalFeatures = true;
        const { id, p, n, c, uv, ix, err, base } = e.data,
          N = p.length / 3,
          cnt = ix ? ix.length : N;
        // join corners that are the same in every way
        const pi = new Uint32Array(p.buffer, p.byteOffset, p.length),
          ui = uv && new Uint32Array(uv.buffer, uv.byteOffset, uv.length),
          q = new Uint32Array(N),
          qc = c && new Uint32Array(N),
          b = (v, m) => Math.max(-m, Math.min(m, Math.round(v * m))) & 255,
          cs = c ? c.length / N : 0;
        for (let i = 0; i < N; i++) {
          q[i] = b(n[i * 3], 127) | (b(n[i * 3 + 1], 127) << 8) | (b(n[i * 3 + 2], 127) << 16);
          if (c) qc[i] = b(c[i * cs], 255) | (b(c[i * cs + 1], 255) << 8) | (b(c[i * cs + 2], 255) << 16) | (255 << 24);
        }
        let z = 1;
        while (z < N * 2) z *= 2;
        const T = new Int32Array(z).fill(-1),
          map = new Uint32Array(N),
          src = new Uint32Array(N),
          used = new Uint8Array(N);
        let M = 0;
        if (ix) for (let i = 0; i < cnt; i++) used[ix[i]] = 1;
        else used.fill(1);
        for (let i = 0; i < N; i++) {
          if (!used[i]) continue;
          let h =
            Math.imul(pi[i * 3], 73856093) ^
            Math.imul(pi[i * 3 + 1], 19349663) ^
            Math.imul(pi[i * 3 + 2], 83492791) ^
            Math.imul(q[i], 2654435761) ^
            (c ? Math.imul(qc[i], 40503) : 0);
          if (uv) h ^= Math.imul(ui[i * 2], 2246822519) ^ Math.imul(ui[i * 2 + 1], 3266489917);
          h ^= h >>> 15;
          h &= z - 1;
          for (;;) {
            const j = T[h];
            if (j < 0) {
              T[h] = M;
              src[M] = i;
              map[i] = M++;
              break;
            }
            const s = src[j];
            if (
              pi[s * 3] == pi[i * 3] &&
              pi[s * 3 + 1] == pi[i * 3 + 1] &&
              pi[s * 3 + 2] == pi[i * 3 + 2] &&
              q[s] == q[i] &&
              (!c || qc[s] == qc[i]) &&
              (!uv || (ui[s * 2] == ui[i * 2] && ui[s * 2 + 1] == ui[i * 2 + 1]))
            ) {
              map[i] = j;
              break;
            }
            h = (h + 1) & (z - 1);
          }
        }
        const P = new Float32Array(M * 3),
          Q = new Uint32Array(M),
          C = c && new Uint32Array(M),
          U = uv && new Float32Array(M * 2),
          A = new Float32Array(M * (c ? 6 : 3)),
          w = c ? 6 : 3;
        for (let j = 0; j < M; j++) {
          const s = src[j];
          P[j * 3] = p[s * 3];
          P[j * 3 + 1] = p[s * 3 + 1];
          P[j * 3 + 2] = p[s * 3 + 2];
          Q[j] = q[s];
          A[j * w] = n[s * 3];
          A[j * w + 1] = n[s * 3 + 1];
          A[j * w + 2] = n[s * 3 + 2];
          if (c) {
            C[j] = qc[s];
            A[j * w + 3] = c[s * cs];
            A[j * w + 4] = c[s * cs + 1];
            A[j * w + 5] = c[s * cs + 2];
          }
          if (uv) {
            U[j * 2] = uv[s * 2];
            U[j * 2 + 1] = uv[s * 2 + 1];
          }
        }
        let I = new Uint32Array(cnt),
          m = 0;
        for (let i = 0; i < cnt; i += 3) {
          const x = map[ix ? ix[i] : i],
            y = map[ix ? ix[i + 1] : i + 1],
            v = map[ix ? ix[i + 2] : i + 2];
          if (x != y && y != v && x != v) {
            I[m] = x;
            I[m + 1] = y;
            I[m + 2] = v;
            m += 3;
          }
        }
        I = I.slice(0, m);
        // simpler versions, each from the full shape
        const L = [],
          full = m;
        let last = m;
        err.forEach((e, i) => {
          let r = I;
          if (i || base)
            try {
              const a = e * (i ? 0.3 : 0.8);
              r = S.simplifyWithAttributes(I, P, 3, A, w, c ? [a, a, a, e, e, e] : [a, a, a], null, 0, e, [
                'ErrorAbsolute',
                'Permissive',
                'Prune',
              ])[0];
            } catch (x) {}
          if (!i) {
            if (r.length && r.length < m * 0.9) {
              I = r;
              last = m = r.length;
            }
          } else if (r.length < last * 0.72) {
            L.push(r);
            last = r.length;
          } else L.push(null);
        });
        const fit = (a) => a && (M < 65536 ? Uint16Array.from(a) : a),
          O = [fit(I), ...L.map(fit)],
          tr = [P.buffer, Q.buffer, ...O.filter(Boolean).map((a) => a.buffer)];
        if (C) tr.push(C.buffer);
        if (U) tr.push(U.buffer);
        V.postMessage({ id, P, Q, C, U, O, M, N, full }, tr);
      };
    },
    async start() {
      if (LITE.on) return;
      LITE.on = 1;
      try {
        const own = $('meshopt'),
          code = own ? own.textContent : await (await fetch('meshopt.js')).text(),
          url = URL.createObjectURL(
            new Blob([code + ';self.MeshoptSimplifier=MeshoptSimplifier;(' + LITE.worker + ')()'], { type: 'text/javascript' }),
          ),
          W = (LITE.W = new Worker(url));
        // which shapes: anything solid that never changes its corners. Biggest first
        const by = new Map(),
          skip = new Set();
        for (const g of [G.set, LIFE.group, ...LIFE.house.movers()]) g.traverse((o) => skip.add(o));
        for (const m of hideInMirror) skip.add(m);
        sc.traverse((m) => {
          const g = m.geometry,
            a = g?.attributes;
          if (
            !m.isMesh ||
            skip.has(m) ||
            m === river ||
            m === sky ||
            !a.position?.array ||
            !a.normal?.array ||
            a.position.isInterleavedBufferAttribute ||
            a.position.array.length != a.position.count * 3 ||
            g.morphAttributes?.position
          )
            return;
          for (const k in a) if (!['position', 'normal', 'color', 'uv'].includes(k)) return;
          if (g.drawRange.count != Infinity || (g.groups.length && Array.isArray(m.material))) return;
          let l = by.get(g);
          if (!l) by.set(g, (l = []));
          l.push(m);
        });
        const users = new Map();
        for (const g of by.keys())
          for (const k in g.attributes) {
            const a = g.attributes[k];
            users.set(a, (users.get(a) || 0) + 1);
          }
        const q = [...by]
          .map(([g, l]) => ({
            g,
            l,
            n: (g.index || g.attributes.position).count / 3,
            s: l.reduce((v, m) => v + (m.isInstancedMesh ? m.count : 1), 0),
            share: Object.values(g.attributes).some((a) => users.get(a) > 1),
          }))
          .filter((j) => j.n >= 40 && !j.share)
          .sort((a, b) => b.n * b.s - a.n * a.s);
        // these lists would keep every heavy shape in memory for as long as the game runs
        users.clear();
        by.clear();
        let i = 0;
        const v3 = new T.Vector3(),
          next = () => {
            const j = q[i];
            if (!j) {
              q.length = 0;
              W.terminate();
              URL.revokeObjectURL(url);
              LITE.on = 2;
              return;
            }
            const g = j.g,
              a = g.attributes;
            if (
              !a.position.array ||
              !a.normal.array ||
              (a.color && !a.color.array) ||
              (a.uv && !a.uv.array) ||
              (g.index && !g.index.array)
            ) {
              i++;
              next();
              return;
            }
            // instances can be drawn bigger than the shape itself, so the error allowed shrinks to match
            let k = 1;
            for (const m of j.l)
              if (m.isInstancedMesh)
                for (let t = 0; t < m.count; t += Math.max(1, m.count >> 4)) {
                  m.getMatrixAt(t, O.matrix);
                  k = Math.max(
                    k,
                    v3.setFromMatrixColumn(O.matrix, 0).length(),
                    v3.setFromMatrixColumn(O.matrix, 1).length(),
                    v3.setFromMatrixColumn(O.matrix, 2).length(),
                  );
                }
              else k = Math.max(k, m.matrixWorld.getMaxScaleOnAxis());
            W.postMessage({
              id: i,
              p: a.position.array,
              n: a.normal.array,
              c: a.color?.array,
              uv: a.uv?.array,
              ix: g.index?.array,
              err: LITE.err.map((e) => e / k),
              base: j.n >= 150 && !a.uv,
            });
          };
        W.onmessage = ({ data: d }) => {
          const j = q[d.id],
            g = j.g,
            at = (a, n, norm) => {
              const b = norm ? new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a, 4), 3, 0, true) : new T.BufferAttribute(a, n);
              (norm ? b.data : b).onUpload(free);
              return b;
            },
            A = { position: at(d.P, 3), normal: at(new Int8Array(d.Q.buffer), 3, 1) };
          if (d.C) A.color = at(new Uint8Array(d.C.buffer), 3, 1);
          if (d.U) A.uv = at(d.U, 2);
          if (!g.boundingSphere) g.computeBoundingSphere();
          const G2 = [];
          let last = null;
          for (const x of d.O) {
            if (!x) {
              G2.push(last);
              continue;
            }
            const h = new flat();
            for (const k in A) h.setAttribute(k, A[k]);
            const b = new T.BufferAttribute(x, 1);
            b.onUpload(free);
            h.setIndex(b);
            h.boundingSphere = g.boundingSphere;
            h.boundingBox = g.boundingBox;
            h.userData = g.userData;
            G2.push((last = h));
          }
          for (const m of j.l) {
            m.geometry = G2[0];
            if (G2[3] !== G2[0] && !far2.some((f) => f[0] === m) && !m.isInstancedMesh) {
              m.updateWorldMatrix(true, false);
              LITE.l.push({
                m,
                g: G2,
                c: g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld),
                r: g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis(),
                mv: LITE.moves(m),
              });
            } else if (m.isInstancedMesh && G2[3] !== G2[0] && m.boundingSphere && !far2.some((f) => f[0] === m))
              LITE.l.push({ m, g: G2, c: m.boundingSphere.center, r: m.boundingSphere.radius });
          }
          for (const f of far2) {
            if (f[1] === g) f[1] = G2[0];
            if (f[2] === g) f[2] = G2[0];
          }
          for (const l of LITE.l) if (l.at) l.g = l.g.map((x) => (x === g ? G2[0] : x));
          LITE.saved[0] += d.N;
          LITE.saved[1] += d.M;
          g.dispose();
          q[d.id] = 0;
          dirty = 1;
          i++;
          setTimeout(next, small ? 24 : 8);
        };
        W.onerror = (e) => {
          console.warn('Lighter shapes skipped', e.message);
          LITE.on = 3;
        };
        next();
      } catch (e) {
        console.warn('Lighter shapes skipped', e);
        LITE.on = 3;
      }
    },
    // a hand-made simple version, for sets whose shapes are too basic for the optimiser
    low(set, lo, d) {
      for (const m of set)
        if (m.boundingSphere)
          LITE.l.push({ m, g: [m.geometry, lo, lo, lo], c: m.boundingSphere.center, r: m.boundingSphere.radius, at: d });
    },
    moves(m) {
      for (let o = m; o; o = o.parent)
        if (boats.some((b) => b.g === o) || o === G.cop?.g || o === TX.pot?.g || G.rivals?.some((r) => r.g === o)) return o;
      return null;
    },
    // pick a version for each thing by how far it is; a quarter of them each frame
    pick() {
      const n = LITE.l.length,
        k = (LITE.t = ((LITE.t || 0) + 1) % 4),
        s = ((small ? 0.62 : 1) * (lv > 3 ? 1.5 : 1) * Math.tan(0.42)) / Math.tan((cam.fov * Math.PI) / 360),
        p = cam.position;
      for (let i = k; i < n; i += 4) {
        const l = LITE.l[i];
        if (l.mv) l.c.copy(l.mv.position);
        const d = (l.c.distanceTo(p) - l.r) / s,
          a = LITE.at,
          v = l.at ? (d > l.at ? 1 : 0) : d > a[2] ? 3 : d > a[1] ? 2 : d > a[0] ? 1 : 0,
          g = l.g[v];
        if (l.m.geometry !== g) l.m.geometry = g;
      }
    },
    // the reflection is wavy and brown, so it gets the simple versions
    mirror(on) {
      for (const l of LITE.l)
        if (on) {
          l.k = l.m.geometry;
          if (l.k === l.g[0] || l.k === l.g[1]) l.m.geometry = l.g[2];
        } else l.m.geometry = l.k;
    },
  };
  // ---------- starting up: build in steps so the bar can move, then let the graphics chip prepare its programs in the background
  const step1 = async (k, t) => {
    const e = $('load');
    if (e) {
      e.querySelector('b').style.transform = `scaleX(${k})`;
      if (t) e.firstChild.data = t;
    }
    await Promise.race([new Promise((r) => requestAnimationFrame(() => setTimeout(r))), new Promise((r) => setTimeout(r, 80))]);
  };
  // nothing can be pressed until it is built
  $('bar').inert = true;
  addEventListener(
    'keydown',
    (e) => {
      if (!ready) e.stopImmediatePropagation();
    },
    true,
  );
  cv.style.pointerEvents = 'none';
  // Phones: big painted pictures at half size, and every painted canvas is emptied once the graphics chip has its copy. iPhones limit canvas memory.
  // three.js rebuilds every position in the scene in every frame. Here only what moved is rebuilt, and hidden things wait until they are shown
  function thrifty() {
    const P = T.Object3D.prototype;
    P.updateMatrix = function () {
      const p = this.position,
        q = this.quaternion,
        s = this.scale,
        c = this._was || (this._was = new Float64Array(10).fill(NaN));
      if (
        c[0] === p.x &&
        c[1] === p.y &&
        c[2] === p.z &&
        c[3] === q._x &&
        c[4] === q._y &&
        c[5] === q._z &&
        c[6] === q._w &&
        c[7] === s.x &&
        c[8] === s.y &&
        c[9] === s.z
      )
        return;
      c[0] = p.x;
      c[1] = p.y;
      c[2] = p.z;
      c[3] = q._x;
      c[4] = q._y;
      c[5] = q._z;
      c[6] = q._w;
      c[7] = s.x;
      c[8] = s.y;
      c[9] = s.z;
      this.matrix.compose(p, q, s);
      this.matrixWorldNeedsUpdate = true;
    };
    P.updateMatrixWorld = function (f) {
      if (this.matrixAutoUpdate) this.updateMatrix();
      const u = this.parent;
      if (this._up !== u) {
        this._up = u;
        f = true;
      }
      if (this.matrixWorldNeedsUpdate || f) {
        if (u === null) this.matrixWorld.copy(this.matrix);
        else this.matrixWorld.multiplyMatrices(u.matrixWorld, this.matrix);
        this.matrixWorldNeedsUpdate = false;
        f = true;
      }
      const l = this.children;
      for (let i = 0; i < l.length; i++) {
        const c = l[i];
        if (!c.visible) {
          if (f) c.matrixWorldNeedsUpdate = true;
        } else if (f === true || c.matrixWorldAutoUpdate === true) c.updateMatrixWorld(f);
      }
    };
    // see-through sheets are drawn once, not back and front, and instanced things get their own copy of a material they shared, so no shader is looked up again in every frame
    const by = new Map();
    sc.traverse((o) => {
      for (const m of [].concat(o.material || [])) {
        if (m.transparent && m.side === T.DoubleSide) m.forceSinglePass = true;
        const e = by.get(m) || [[], []];
        by.set(m, e);
        e[o.isInstancedMesh ? 1 : 0].push(o);
      }
    });
    for (const [m, [a, b]] of by)
      if (a.length && b.length && !lit.some((l) => l[0] === m)) {
        const c = m.clone();
        c.onBeforeCompile = m.onBeforeCompile;
        c.customProgramCacheKey = m.customProgramCacheKey;
        for (const k in m) if (m[k]?.isTexture) c[k] = m[k];
        for (const o of b) if (o.material === m) o.material = c;
      }
  }
  function slim() {
    const by = new Map();
    sc.traverse((o) => {
      for (const m of [].concat(o.material || []))
        for (const k in m) {
          const t = m[k];
          if (t?.isTexture && t.image instanceof HTMLCanvasElement) {
            let l = by.get(t.source);
            if (!l) by.set(t.source, (l = new Set()));
            l.add(t);
          }
        }
    });
    for (const [s, l] of by) {
      const c = s.data;
      if (small && c.width * c.height > 9e5) {
        const d = document.createElement('canvas');
        d.width = c.width >> 1;
        d.height = c.height >> 1;
        const x = d.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(c, 0, 0, d.width, d.height);
        c.width = c.height = 0;
        s.data = d;
        s.needsUpdate = true;
      }
      const left = new Set(l);
      for (const t of l) {
        const was = t.onUpdate;
        t.onUpdate = () => {
          was?.(t);
          t.onUpdate = was;
          left.delete(t);
          if (!left.size)
            setTimeout(() => {
              const q = s.data;
              if (q instanceof HTMLCanvasElement) q.width = q.height = 0;
            }, 0);
        };
      }
    }
  }
  async function warmUp() {
    try {
      if (!gl.getContext().getExtension('KHR_parallel_shader_compile')) return;
      if (POST) {
        fxSize();
        gl.setRenderTarget(F.S);
      }
      const p = gl.compileAsync(sc, cam);
      gl.setRenderTarget(null);
      await Promise.race([p, new Promise((r) => setTimeout(r, 6000))]);
    } catch (e) {
      console.warn(e);
    }
  }
  Promise.all([img(MAP.height), img(MAP.ground)])
    .then(async ([h, g]) => {
      await step1(0.08);
      try {
        await Promise.race([document.fonts.load('700 20px "Barlow Semi Condensed"'), new Promise((r) => setTimeout(r, 1500))]);
      } catch (e) {}
      ground(h, g);
      await step1(0.2);
      village();
      {
        const l = MAP.paths.map((p) => p.map((q) => [X(q[0]), Z(q[1])]));
        findShelters(l);
        planJetties(l);
      }
      await step1(0.32);
      navgrid();
      await step1(0.42);
      LIFE.use({
        T,
        MAP,
        SV,
        PARTS,
        TT,
        G,
        M,
        X,
        Z,
        OX,
        OY,
        DECK,
        TIP,
        POST,
        V,
        sc,
        cam,
        cv,
        $,
        txt,
        cls,
        stored,
        store,
        calm,
        narrow,
        touchy,
        hAt,
        waveH,
        ringAt,
        blockAt,
        kit,
        add,
        fuse,
        painted,
        mat,
        tex,
        glow,
        prism: prism(),
        box,
        cyl,
        ball,
        tileT,
        nzU,
        hideInMirror,
        FOLK,
        mkP,
        pose,
        houses: houseAt,
        jetties: shelterAt,
        walkers: () => walkers,
        night: () => night,
        redraw: () => (dirty = 1),
        room,
        setTime,
        hour: () => hour,
        save,
        money,
        places: P,
        hemi,
        small,
        // the picture as it is now, w by h, without rings and arrows
        grab(w, h) {
          const s = G.set.visible,
            m = LIFE.route.mark.visible,
            c = document.createElement('canvas');
          G.set.visible = LIFE.route.mark.visible = LIFE.docking.mark.visible = false;
          cam.updateMatrixWorld();
          mirror();
          F.still = true;
          draw();
          F.still = false;
          c.width = w;
          c.height = h;
          const k = Math.max(w / cv.width, h / cv.height),
            a = w / k,
            b = h / k;
          c.getContext('2d').drawImage(cv, (cv.width - a) / 2, (cv.height - b) / 2, a, b, 0, 0, w, h);
          G.set.visible = s;
          LIFE.route.mark.visible = m;
          return c;
        },
        // true when the file was handed to the browser
        keep: async (data, filename) => {
          try {
            await dl.save({ filename, data });
            return true;
          } catch (e) {
            return false;
          }
        },
      });
      LIFE.plan();
      walks();
      city();
      await step1(0.5, 'Painting the mosques…');
      landmarks();
      LIFE.build();
      await step1(0.76, 'Tuning the engines…');
      fleet();
      particles();
      boats.forEach((b) => moveBoat(b, 0, 0));
      moveWalkers(0, 0);
      hideInMirror.push(lamps);
      const chosen = stored('ka-q'); // detail() starts from the automatic picture and forgets it
      detail(stored('ka-hd') == '1');
      {
        const t = +stored('ka-time');
        setTime(t >= 0 && t < 24 && stored('ka-time') ? t : 17.6);
        $('time').value = hour;
        if (chosen) TT.graphics(chosen);
      }
      clamp();
      await step1(0.86);
      G.init();
      G.init2();
      LIFE.ready();
      if (plain_) plain(true, true); // what has been built since
      thrifty();
      specksFind();
      slim();
      await step1(0.93, 'Nearly there…');
      TT.init();
      TT.home(1);
      if (!window.HOLD) await warmUp();
      ready = 1;
      $('bar').inert = false;
      cv.style.pointerEvents = '';
      TT.reveal();
      const go = new URLSearchParams(location.search).get('go');
      if (go == 'life') TT.play(1);
      else if (go == 'race') TT.go('race');
      if (location.protocol == 'https:' || location.hostname == 'localhost')
        navigator.serviceWorker
          ?.register('sw.js')
          .then(() => navigator.serviceWorker.ready)
          .then((r) => r.active.postMessage([location.href.split(/[?#]/)[0], ...['meshopt.js', 'jolt.js', 'title-wide.jpg', 'title-tall.jpg'].map((f) => new URL(f, location.href).href), ...performance.getEntriesByType('resource').map((e) => e.name)]))
          .catch(() => {});
      setTimeout(() => LITE.start(), window.HOLD ? 0 : 900);
      window.KA = {
        WV,
        waveH,
        seen,
        mkP,
        pose,
        gl,
        F,
        QL,
        parts,
        houseAt: () => houseAt,
        uP,
        cam,
        stopRide,
        q: () => ({ lv, fps, weak, auto_ }),
        quality,
        plain,
        specks,
        get fewer() {
          return fewer;
        },
        get lv() {
          return lv;
        },
        tempo,
        PH,
        LITE,
        SV,
        TT,
        TX,
        REV,
        sc,
        NV,
        flood,
        cell,
        room,
        cellXY,
        humps,
        moorN: () => moor.length,
        TOP,
        TOUR,
        postcard,
        photo,
        visit,
        G,
        end() {
          if (fly) {
            Object.assign(V, fly.v);
            fly = null;
            clamp();
            dirty = 1;
          }
        },
        info: gl.info,
        detail,
        V,
        setTime,
        pick,
        P,
        step,
        boats,
      };
      if (!window.HOLD)
        requestAnimationFrame((t) => {
          last = t;
          frame(t);
        });
    })
    .catch((e) => {
      console.error(e);
      const l = $('load');
      if (l) l.textContent = 'The map couldn’t load. Refresh to try again.';
      else
        document.body.insertAdjacentHTML(
          'beforeend',
          '<div id="load" role="alert">Something went wrong while starting. Refresh to try again.</div>',
        );
    });
}
