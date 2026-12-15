import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export const names = ['Lotus', 'Rose', 'Cosmos', 'Marigold', 'Tulip']
const words =
  'I love you|Je t’aime|愛してる|Te amo|Ich liebe dich|사랑해|Ti amo|Я тебя люблю|Eu te amo|Seni seviyorum|Nakupenda|我爱你|Kocham cię|Σ’ αγαπώ|Ik hou van jou|Mahal kita|আমি তোমাকে ভালোবাসি|तुमसे प्यार है|دوستت دارم|T’estimo|Jeg elsker dig|Jag älskar dig|Mi amas vin|Anh yêu em|Ma armastan sind|Es tevi mīlu|Te iubesc|Szeretlek|Aš tave myliu|Volim te|Ég elska þig|Aku cinta kamu'.split(
    '|',
  )
const { sin, cos, PI, pow } = Math
const tau = PI * 2
const ease = (x) => {
  x = Math.min(1, Math.max(0, x))
  return x * x * (3 - 2 * x)
}
function atlas(message = '') {
  const c = document.createElement('canvas')
  const g = c.getContext('2d')
  const font = 'bold 76px Georgia, serif'
  g.font = font
  const lines = []
  if (message) {
    // Wrap on word boundaries and keep combining characters and emoji together.
    const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    let line = ''
    for (const token of message.split(/(\s+)/u)) {
      if (g.measureText(line + token).width > 760 && line.trim()) {
        lines.push(line.trim())
        line = ''
      }
      for (const { segment } of graphemes.segment(token)) {
        if (g.measureText(line + segment).width > 760 && line.trim()) {
          lines.push(line.trim())
          line = ''
        }
        line += segment
      }
    }
    if (line.trim()) lines.push(line.trim())
  } else lines.push(...words)
  const rows = Math.ceil(lines.length / 4)
  c.width = 2048
  c.height = 128 * rows
  g.font = font
  g.fillStyle = 'white'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  lines.forEach((w, i) => {
    g.direction = /^[\s\p{P}]*[\u0590-\u08ff]/u.test(w) ? 'rtl' : 'ltr'
    let text = w
    while (message && g.measureText(text).width < 240 && text.length < 256) text += '  ' + w
    const scale = 440 / Math.max(1, g.measureText(text).width)
    g.save()
    g.translate((i % 4) * 512 + 256, Math.floor(i / 4) * 128 + 64)
    g.scale(scale, 1)
    g.fillText(text, 0, 0)
    g.restore()
  })
  const tex = new T.CanvasTexture(c)
  tex.anisotropy = 2
  return { tex, count: lines.length }
}

// Each strip runs from the calyx to a petal tip. Adjacent layers overlap.
function petal(kind, k, n, layer, total, u, v, open) {
  const l = layer / (total - 1),
    a = (k * tau) / n + layer * 2.4
  const rose = kind === 1,
    daisy = kind === 2,
    gold = kind === 3
  const wave = sin(9 * u + a * 3)
  const shape = pow(Math.max(0, sin(PI * u)), daisy || rose ? 0.42 : 0.78)
  if (rose && open) {
    // Broad overlapping cups. The outer lips roll down, the heart spirals inward.
    const roll = u ** 5,
      lip = 1 - v * v,
      outer = 1 - l
    const theta = a + (0.7 + 1.55 * l) * u + v * (4.8 / n) * (0.7 + 0.3 * sin(PI * u))
    const radius = 0.105 + 1.89 * outer ** 1.25
    const radial = radius * (sin(u * 1.72) * (0.81 + 0.13 * lip) + 0.19 * roll * lip + 0.11 * v * u)
    const rise = (0.91 + 0.94 * l) * u + 0.58 * outer * sin(u * PI * 0.86)
    const y =
      rise -
      0.49 * outer * roll -
      0.3 * u * v * v +
      0.082 * sin(4 * v + 2 * a) * u +
      0.052 * sin(a * 7) * u
    return [cos(theta) * radial, y, sin(theta) * radial]
  }
  const length = (2.32 - 1.44 * l) * (1 + 0.045 * sin(17 * k + layer))
  if (!open) {
    // Radius, height, width and twist of each closed corolla.
    const s = sin(PI * u),
      fold = 1 - 0.59 * l
    let r, y, w, turn
    switch (kind) {
      case 0: // pointed water lily
        r = 0.91 * s ** 0.69 * (1.26 - 0.75 * u)
        y = 2.38 * u
        w = 0.39 * s ** 0.83
        turn = 0.12 * u
        break
      case 1: // overlapping spiral
        r = 0.69 * s ** 0.49 * (1.08 - 0.43 * u) + 0.32 * u ** 3
        y = (1.62 + 0.54 * l) * u + 0.14 * s * v - 0.28 * u * v * v + 0.075 * sin(3 * a) * u
        w = 0.41 * s ** 0.48 + 0.14 * u
        turn = (0.7 + 1.55 * l) * u + 0.23 * v
        break
      case 2: // pleated, button-shaped bud
        r = 0.68 * s ** 0.61 + 0.18 * u
        y = 0.91 * u + 0.12 * s * cos(3 * v)
        w = 0.155 * s ** 0.52
        turn = -0.65 * u
        break
      case 3: // crimped dome
        r = 1.04 * s ** 0.66
        y = 1.39 * u + 0.12 * s * sin(14 * u + 4 * v + a)
        w = 0.19 * s ** 0.5
        turn = 0.42 * sin(u * 3)
        break
      default: // upright cup with a split crown
        r = 0.72 * s ** 0.37 + 0.24 * u
        y = 2.45 * u - 0.18 * u ** 5 * v * v
        w = 0.52 * s ** 0.45
        turn = 0.32 * u
    }
    r *= fold * (1 - 0.19 * v * v)
    w *= v * fold
    return [
      r * cos(a + turn) - w * sin(a + turn),
      rose ? y : y * (1 - 0.14 * l),
      r * sin(a + turn) + w * cos(a + turn),
    ]
  }
  const spread = length * (0.12 * u + 0.88 * pow(u, 0.86))
  const height = (0.24 + 1.22 * l) * u + (0.4 + 0.22 * l) * sin(PI * u) + 0.23 * u ** 5
  const wide = shape * (0.91 - 0.46 * l) * (daisy ? 0.31 : gold ? 0.43 : rose ? 1.13 : 0.73)
  const angle = a + (rose ? 1.23 : 0.18) * u + 0.07 * wave
  let r = spread
  let y = height

  r += 0.11 * shape * (1 - v * v)
  y += shape * (0.32 * v * v + 0.09 * v * wave) + 0.08 * sin(a * 7) * u
  if (rose) y += 0.24 * u - 0.38 * u ** 6 + 0.17 * v * shape
  if (daisy) y = 0.3 * sin(PI * u) + 0.32 * u + 0.11 * shape * v * v
  if (gold) y += 0.18 * sin(u * 7 + v * 4 + a) * u

  if (kind === 4) {
    r = (1.76 - 0.86 * l) * sin(u * 1.88)
    y = (1.53 + 0.45 * l) * u + 0.17 * shape * v * v + 0.06 * sin(8 * v) * u ** 5
  }
  const w = v * (kind === 4 ? (1.1 - 0.39 * l) * pow(sin(PI * u), 0.45) : wide)
  return [r * cos(angle) - w * sin(angle), y, r * sin(angle) + w * cos(angle)]
}

const petals = 58700,
  stemEnd = 59900,
  leafEnd = 65000
export const noteCount = 66000
function* geometry(kind) {
  const layers = [
    [9, 8, 7, 6, 5],
    [6, 5, 5, 4, 3, 3, 2, 2],
    [16, 15],
    [18, 16, 15, 13, 11],
    [6, 5, 4],
  ][kind]
  const list = layers.flatMap((n, j) =>
    Array.from({ length: n }, (_, k) => [kind, k, n, j, layers.length]),
  )
  const buffer = (n) => new Float32Array(noteCount * n)
  const start = buffer(3),
    end = buffer(3),
    tints = buffer(3),
    params = buffer(4),
    directions = buffer(3)
  const phase = buffer(1)
  let seed = 142 + kind * 731
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  let index = 0
  const add = (a, b, c, delay, progress = 0) => {
    start.set(a, index * 3)
    end.set(b, index * 3)
    c.toArray(tints, index * 3)
    params.set([delay, progress, rng(), rng()], index * 4)
    index++
  }
  const hue = [0.952, 0.99, 0.756, 0.079, 0.938][kind]
  // Allocate more phrases to the large outer petals. Stratify along the
  // length and use a golden-angle sequence across each petal's width.
  const weights = list.map(
    (args) => 1 - ([0.65, 0.62, 0.72, 0.56, 0.36][kind] * args[3]) / (layers.length - 1),
  )
  const sum = weights.reduce((a, b) => a + b, 0)
  let weight = 0,
    begin = 0,
    j = 0,
    limit = Math.round((petals * weights[0]) / sum)
  const tangent = new T.Vector3(),
    base = new T.Vector3(),
    color = new T.Color()
  for (let i = 0; i < noteCount; i++) {
    if (i && i % 1200 === 0) yield
    let u = rng(),
      v = rng() * 2 - 1
    if (i < petals) {
      if (i === limit) {
        weight += weights[j++]
        begin = i
        limit = Math.round((petals * (weight + weights[j])) / sum)
      }
      const args = list[j],
        l = args[3] / (layers.length - 1)
      phase[i] = (args[1] * tau) / args[2] + args[3] * 2.4
      // Break up visible rows without leaving the wide gaps of random sampling.
      const t = Math.abs((i - begin + u) / (limit - begin) + 0.012 * (rng() - 0.5))
      const f = t > 1 ? 2 - t : t
      u = 0.33 * f + (0.67 * Math.acos(1 - 2 * f)) / PI
      v = 2 * ((i * 0.61803398875 + j * 0.375 + v * 0.013 + 1) % 1) - 1
      if (Math.abs(v) > 0.89)
        v = Math.sign(v) * (0.89 + 0.11 * (1 - ((1 - Math.abs(v)) / 0.11) ** 2))
      const light =
        kind === 1
          ? 0.19 + 0.19 * u + 0.31 * u ** 10 + 0.07 * rng() - 0.09 * v * v + 0.05 * sin(j * 3)
          : 0.23 + 0.24 * u + 0.19 * Math.abs(v) ** 9 + 0.09 * rng() + 0.04 * sin(args[1] * 4)
      color.setHSL(kind === 1 ? 0.975 - 0.03 * u : hue + 0.03 * u, 0.88, light, T.SRGBColorSpace)
      const pt = (o) => petal(...args, u, v, o)
      const tip = pt(true)
      const edge =
        kind === 1
          ? petal(...args, u, v + 0.004, true)
          : petal(...args, Math.min(1, u + 0.003), v, true)
      tangent
        .fromArray(edge)
        .sub(base.fromArray(tip))
        .normalize()
        .toArray(directions, i * 3)
      const delay = [
        0.34 * l,
        0.41 * l + (0.095 * args[1]) / args[2] + 0.05 * u,
        (0.31 * args[1]) / args[2],
        0.32 * (1 - l) + 0.09 * u,
        0.31 * l + 0.13 * (args[1] % 2),
      ][kind]
      add(pt(false), tip, color, delay, u)
    } else if (i < leafEnd) {
      // Root-to-tip stem, with three folded leaves anchored on the same curve.
      const stem = (t) => [
        0.22 * sin(t * PI * 1.72) * sin(PI * t),
        3.6 * (t - 1),
        0.12 * sin(t * PI),
      ]
      if (i < stemEnd) {
        const t = (i - petals + u) / (stemEnd - petals)
        const p = stem(t),
          w = 0.042 - 0.018 * t
        p[0] += w * cos(PI * v)
        p[2] += w * sin(PI * v)
        directions[i * 3 + 1] = 1
        color.setHSL(0.422, 0.6, 0.24 + 0.18 * t + 0.06 * v, T.SRGBColorSpace)
        add(p, p, color, t)
      } else {
        const branch = i % 3,
          t = [0.35, 0.545, 0.72][branch],
          a = branch * 2.52 + 0.34
        const root = stem(t),
          len = [1.35, 1.21, 0.86][branch]
        const midrib = i % 11 === 0
        if (midrib) v = 0
        const width = len * 0.265 * sin(PI * u) ** 0.91
        const reach = len * u,
          side = v * width
        const lift =
          len * (0.44 * u + 0.33 * sin(PI * u * 0.91)) + 0.38 * Math.abs(side) + 0.44 * side
        const p = [
          root[0] + reach * cos(a) - side * sin(a),
          root[1] + lift,
          root[2] + reach * sin(a) + side * cos(a),
        ]
        directions.set([cos(a), 0.44 + 0.94 * cos(PI * u * 0.91), sin(a)], i * 3)
        color.setHSL(
          0.41 - 0.04 * u,
          0.59,
          midrib ? 0.62 : 0.22 + 0.17 * u + 0.09 * v + 0.07 * rng(),
          T.SRGBColorSpace,
        )
        add(root, p, color, t, u)
      }
    } else if (kind === 1) {
      // Five narrow sepals cradle the bud and fold back beneath the bloom.
      const a = ((i % 5) * tau) / 5,
        t = u * 0.43,
        w = 0.135 * v * sin(PI * u)
      const r = 0.69 * sin(PI * t) ** 0.49 * (1.08 - 0.43 * t) + 0.32 * t ** 3 + 0.04
      const point = (d, y) => [d * cos(a) - w * sin(a), y, d * sin(a) + w * cos(a)]
      directions[i * 3 + 1] = 1
      color.setHSL(0.4, 0.52, 0.18 + 0.26 * u, T.SRGBColorSpace)
      add(point(r, 0.75 * u - 0.06), point(0.83 * u, -0.22 * u * u), color, 0.04)
    } else {
      directions[i * 3] = 1
      const a = v * PI,
        r = Math.sqrt(u) * (kind === 2 ? 0.55 : kind === 1 ? 0.075 : 0.24)
      add(
        [0, 0.18, 0],
        [r * cos(a), 0.43 + 0.21 * (1 - u) + rng() * 0.13, r * sin(a)],
        new T.Color(kind === 1 ? '#a21140' : '#ffca62'),
        0.36,
      )
    }
  }
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  geo.instanceCount = noteCount
  for (const [key, arr, n] of [
    ['bud', start, 3],
    ['flower', end, 3],
    ['tint', tints, 3],
    ['info', params, 4],
  ])
    geo.setAttribute(key, new T.InstancedBufferAttribute(arr, n))
  geo.setAttribute('direction', new T.InstancedBufferAttribute(directions, 3))
  geo.setAttribute('phase', new T.InstancedBufferAttribute(phase, 1))
  return geo
}
const vertexShader = `
attribute vec3 bud,flower,tint,direction;
attribute vec4 info;
attribute float phase;
uniform float effect;
uniform float clock,age,kind,burst,aspect,wind,viewDistance,lineCount;
uniform vec3 ink;
uniform vec2 origin;
uniform vec2 mouse;
varying vec2 coords;
varying vec4 dye;
void main(){
 float id=float(gl_InstanceID);
 float seed=info.z, az=info.w*6.283185;
 float gather=smoothstep(0.,1.,(age-3.1*seed+.43)/1.48);
 float loose=1.-gather;
 float duration=kind==2.?1.22:kind==4.?2.8:2.24;
 float open=smoothstep(0.,1.,(age-4.35-info.x*4.)/duration);
 float rise=smoothstep(1.4,5.1,age);
 float visibility=1.;
 float size=.23+.77*smoothstep(.1,4.8,age);
 float flash=sin(open*3.14159);
 float glint=0.;
 vec3 p=mix(bud*size,flower,open);
 if(id<${petals}.){
   float twist=0.;
   if(kind==0.)p.y+=flash*.48;
   if(kind==1.){
     twist=-.34*flash;
     p.y+=flash*info.y*(.23+.09*sin(6.*info.y+open*5.));
     p.xz*=1.+flash*.15*info.y;
   }
   if(kind==2.){twist=flash*.36;p.xz*=1.+flash*.33;}
   if(kind==3.)p.y+=flash*(.36+.22*sin(flower.y*11.+open*9.));
   if(kind==4.)p.y+=flash*.21*bud.y;
   // The base stays anchored as each crest travels to the end of a petal.
   float tip=info.y*info.y*open;
   float breeze=sin(clock*1.67-phase*2.+info.y*2.4);
   float flutter=sin(clock*3.25+phase*3.-info.y*4.2);
   float flex=tip*(breeze+.32*flutter);
   float softness=kind==1.?.65:kind==2.?1.3:1.;
   p.y+=softness*(.116*flex+.044*tip*sin(clock*2.1-phase));
   twist+=.046*flex*softness;
   p.xz*=1.-.043*flex*softness;
   glint=tip*pow(max(0.,cos(clock*1.22-phase+info.y*2.)),6.);
   p.xz=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*p.xz;
   p.xz*=1.+.016*open*sin(clock*1.55+info.x*5.);
 }
 if(id>=${petals}. && id<${leafEnd}.){
   float growth=.08+.92*rise;
   float leaf=smoothstep(info.x-.035,info.x+.28,growth-.12*info.y);
   if(id<${stemEnd}.){
     p=flower;
     visibility=smoothstep(info.x-.025,info.x+.018,growth);
   }else{
     vec3 limb=flower-bud;
     float curl=sin(leaf*3.14159);
     p=bud+limb*vec3(leaf*leaf,leaf,leaf*leaf);
     p.y+=info.y*(.49*curl+.045*leaf*sin(clock*1.8+info.x*16.));
     visibility=smoothstep(0.,.5,leaf);
   }
   loose=0.;
   gather=1.;
 }else{
   float growth=.08+.92*rise;
   p+=vec3(.22*sin(growth*5.40354)*sin(3.14159*growth),3.6*(growth-1.),.12*sin(growth*3.14159));
   p.x+=.041*sin(clock*1.5)*flower.y*open;
 }
 if(visibility<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
 float orbit=az+loose*2.9+clock*.12;
 float radius=(3.+4.*fract(id*.618))*loose;
 float h=fract(id*.713)-.5;
 vec3 path=vec3(cos(orbit)*radius,loose*h*8.,sin(orbit)*radius*.75);
 if(kind==0.)path.y=loose*(h*2.+sin(orbit*3.)*.8);
 if(kind==1.){orbit=az-loose*6.;path=vec3(radius*cos(orbit),loose*(h*5.+2.),radius*sin(orbit));}
 if(kind==2.)path=vec3(cos(az)*radius,sin(az)*radius,h*loose*3.);
 if(kind==3.)path=normalize(vec3(cos(az),h*3.,sin(az)))*radius;
 if(kind==4.)path=vec3(sin(az+loose*2.)*radius*.55,-loose*(3.+7.*h),cos(az)*radius*.52);
 p+=path;
 p+=wind*vec3(cos(orbit+clock*.8),sin(az*7.+clock),sin(orbit+clock*.8))*(.4+seed*2.4);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vec4 clip=projectionMatrix*mv;
 vec2 screen=clip.xy/max(.1,clip.w);
 vec2 pixel=vec2(aspect,1.);
 vec2 delta=(screen-mouse)*pixel;
 float hover=1.-smoothstep(0.,.28,length(delta));
 vec2 ray=(screen-origin)*pixel;
 float front=length(ray)-burst*1.52;
 float wave=(1.-smoothstep(0.,.33,abs(front)))*(1.-smoothstep(.2,1.44,burst));
 mv.xy+=(delta*hover+vec2(-delta.y,delta.x)*hover*.7)*.96;
 if(burst<3.){
   float d=length(ray);
   float scale=max(.01,-mv.z)/projectionMatrix[1][1];
   float local=1.-smoothstep(.12,.98,d);
   float t=burst-.28*d;
   float envelope=smoothstep(0.,.4,t)*(1.-smoothstep(.42,1.85,t));
   if(effect==0.){
     mv.xy+=wave*(ray/(.09+d)*.39+vec2(cos(az),sin(az))*.28);
   }else if(effect==1.){
     wave=local*envelope;
     float spin=wave*(4.6+seed*.48);
     mv.xy+=scale*(mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*ray-ray);
   }else if(effect==2.){
     wave=local*envelope;
     float pull=.9*wave-.23*local*sin(max(0.,t-1.48)*6.)*(1.-smoothstep(1.48,2.54,t));
     mv.xy-=ray*scale*pull;
   }else if(effect==3.){
     float travel=burst-.55*(ray.x+1.);
     wave=smoothstep(0.,.43,travel)*(1.-smoothstep(.43,1.55,travel));
     mv.xy+=scale*wave*vec2(.23+.14*seed,.15*sin(6.*ray.x+travel*4.)+.075*sin(az));
   }else{
     // A subset of the flower's own words traces a floating heart.
     wave=0.;
     if(seed<.065 && id<${petals}.){
       float k=burst-seed*4.;
       wave=smoothstep(0.,.63,k)*(1.-smoothstep(1.4,2.56,k));
       float s=sin(az);
       vec2 heart=vec2(16.*s*s*s,13.*cos(az)-5.*cos(2.*az)-2.*cos(3.*az)-cos(4.*az));
       vec2 dest=heart*(.014+.006*seed/.065)*min(aspect,1.)+vec2(0.,k*.16);
       mv.xy+=scale*wave*(dest-ray);
       mv.xyz*=1.-wave*.72;
     }
   }
 }else wave=0.;
 float rot=gather*(.09*sin(az*2.)+.15*atan(p.x,abs(p.z)+.1));
 vec2 flow=(modelViewMatrix*vec4(direction,0.)).xy;
 float angle=atan(flow.y,flow.x+.00001);
 if(abs(angle)>1.5708)angle-=sign(angle)*3.14159;
 rot=mix(rot,angle,open*gather*.93);
 if(id>=${petals}. && id<${leafEnd}.)rot=angle*.78;
 rot*=smoothstep(.8,3.8,-mv.z);

 vec2 q=position.xy*vec2(1.,.25)*( .098*max(0.,-mv.z)/max(.95,viewDistance));
 mv.xy+=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*q;
 gl_Position=projectionMatrix*mv;
 float idx=mod(id,lineCount), rows=ceil(lineCount/4.);
 coords=(vec2(mod(idx,4.),rows-1.-floor(idx/4.))+uv)/vec2(4.,rows);
 float sparkle=pow(max(0.,sin(clock*2.+id*34.)),18.);
 vec3 rgb=pow(tint,vec3(.4545));
 if(id<${petals}. && ink.r>=0.){
   float level=(max(rgb.r,max(rgb.g,rgb.b))+min(rgb.r,min(rgb.g,rgb.b)))*.5;
   rgb=mix(ink*min(1.,level*1.85),vec3(1.),smoothstep(.49,.91,level));
 }
 rgb=mix(rgb,rgb*vec3(1.2,1.45,1.36),flash+hover+wave+.78*glint);
 if(effect==4.)rgb=mix(rgb,vec3(1.,.67,.79),wave);
 float depth=smoothstep(-1.25,1.22,mv.z+length(cameraPosition-vec3(0.,-3.312*(1.-rise),0.)));
 if(id>=${petals}. && id<${leafEnd}.)depth=mix(depth,.6,smoothstep(.0,1.,-p.y));
 float alpha=mix(.0,1.,smoothstep(.0,.7,age+0.3-seed*.9));
 alpha*=mix(.19+.37*sparkle,.13+.70*depth,gather)*visibility;
 if(id>=${petals}. && id<${leafEnd}.)alpha*=.92;
 if(kind==1. && id<${petals}.)alpha*=.67+.32*info.y;
 if(id>=${petals}. && id<${leafEnd}.)alpha*=mix(1.,.42+.58*smoothstep(.0,1.25,-p.y),open*smoothstep(2.,6.,-mv.z));

 alpha=max(alpha,wave*.72*visibility)*smoothstep(.12,.6,-mv.z);
 dye=vec4(rgb*(1.+.12*sparkle+.12*flash+hover*.24+wave*.45),alpha);
}`
const fragmentShader = `
uniform sampler2D sheet;
varying vec2 coords;
varying vec4 dye;
void main(){
 float a=texture2D(sheet,coords).a;
 if(a<.105 || dye.a<.03)discard;
 gl_FragColor=vec4(dye.rgb,dye.a*min(1.,a*2.15));
}`

export function garden(el, api, update) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.035, 80)
  const renderer = new T.WebGLRenderer({ alpha: true, powerPreference: 'high-performance' })
  el.append(renderer.domElement)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.1
  controls.minDistance = 0.55
  controls.maxDistance = 60
  controls.zoomSpeed = 1.25
  const pointer = new T.Vector2(5, 5)
  const target = new T.Vector2(5, 5)
  const initial = atlas()
  let speed = 1
  const uniforms = {
    ink: { value: new T.Color(-1, -1, -1) },
    viewDistance: { value: 7 },
    kind: { value: 1 },
    burst: { value: 3 },
    origin: { value: new T.Vector2() },
    wind: { value: 0 },
    aspect: { value: 1 },
    effect: { value: 0 },
    sheet: { value: initial.tex },
    lineCount: { value: initial.count },
    clock: { value: 0 },
    age: { value: 0 },
    mouse: { value: pointer },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: true,
  })
  const cache = new Map(),
    builders = names.map((_, i) => geometry(i))
  function build(i, deadline) {
    while (!cache.has(i)) {
      const step = builders[i].next()
      if (step.done) cache.set(i, step.value)
      if (deadline && deadline.timeRemaining() < 5) break
    }
    return cache.get(i)
  }
  const mesh = new T.Mesh(build(1), mat)
  let idle
  function warm() {
    const i = builders.findIndex((_, k) => !cache.has(k))
    if (i < 0 || !window.requestIdleCallback) return
    idle = window.requestIdleCallback((deadline) => {
      if (deadline.timeRemaining() > 6) build(i, deadline)
      warm()
    })
  }
  warm()
  mesh.frustumCulled = false
  scene.add(mesh)
  let age = 0,
    clock = 0,
    auto = true,
    playing = true,
    last = performance.now(),
    report = -1
  let press = null,
    wind = false,
    manual = false,
    follow = 0,
    quality = Math.min(1.5, devicePixelRatio)
  const resize = () => {
    camera.aspect = el.clientWidth / Math.max(1, el.clientHeight)
    uniforms.aspect.value = camera.aspect
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(quality)
    renderer.setSize(el.clientWidth, el.clientHeight)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  resize()
  controls.addEventListener('start', () => (manual = true))
  function locate(e) {
    const b = el.getBoundingClientRect()
    target.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2)
  }
  el.onpointerdown = (e) => {
    locate(e)
    press = e.isPrimary
      ? { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }
      : null
  }
  el.onpointermove = (e) => {
    locate(e)
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 7) {
      press = null
      auto = false
    }
  }
  el.onpointerup = (e) => {
    if (press?.id === e.pointerId) {
      if (performance.now() - press.t < 280) {
        uniforms.origin.value.copy(target)
        uniforms.burst.value = 0
      }
    } else if (manual) auto = false
    press = null
    manual = false
    if (e.pointerType !== 'mouse') target.set(5, 5)
  }
  el.onpointercancel = () => {
    press = null
    manual = false
  }
  el.onpointerleave = () => target.set(5, 5)
  el.onwheel = () => {
    manual = false
    auto = false
  }
  api.current = {
    effect(i) {
      uniforms.effect.value = i
      uniforms.origin.value.set(0, 0)
      uniforms.burst.value = 0
    },
    message(text) {
      const next = atlas(text)
      uniforms.sheet.value.dispose()
      uniforms.sheet.value = next.tex
      uniforms.lineCount.value = next.count
      this.replay()
    },
    choose(i) {
      mesh.geometry = build(i)
      uniforms.kind.value = i
      this.replay()
    },
    replay() {
      age = clock = 0
      auto = playing = true
      report = -1
      uniforms.wind.value = 0
      uniforms.burst.value = 3
    },
    reset() {
      manual = false
      auto = true
    },
    speed(v) {
      speed = v
    },
    color(hex) {
      if (hex) uniforms.ink.value.set(hex).convertLinearToSRGB()
      else uniforms.ink.value.setRGB(-1, -1, -1)
    },
    play(v) {
      playing = v
    },
    seek(t) {
      age = t
      report = -1
    },
    scatter(v) {
      wind = v
    },
  }
  const desired = new T.Vector3()
  let slow = 0
  renderer.setAnimationLoop((now) => {
    const dt = Math.max(0, Math.min(0.075, (now - last) / 1000))
    last = now
    if (playing) {
      clock += dt * speed
      age = Math.min(10, age + dt * speed)
    }
    if (dt > 0.026) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 35 && quality > 1) {
      quality = Math.max(1, quality - 0.25)
      resize()
      slow = 0
    }
    const kind = uniforms.kind.value
    uniforms.clock.value = clock
    uniforms.age.value = age
    uniforms.burst.value += dt
    const scatter = wind || (press && now - press.t > 280)
    uniforms.wind.value += ((scatter ? 1 : 0) - uniforms.wind.value) * (1 - Math.exp(-dt * 4.8))
    if (target.x > 2 || pointer.x > 2) pointer.copy(target)
    else pointer.lerp(target, 1 - Math.exp(-dt * 16))
    const rise = ease((age - 1.4) / 3.7),
      size = 0.23 + 0.77 * ease((age - 0.1) / 4.7)
    const head = ease((age - 4.2) / [3.5, 4.55, 2.5, 3.7, 4.35][kind])
    const focus =
      -3.312 * (1 - rise) +
      [0.73, 0.49, 0.16, 0.32, 0.72][kind] * size * (1 - head) +
      [0.08, 0.54, -0.15, 0.14, 0.55][kind] * head
    if (auto && !manual) {
      const angle = 0.22 + clock * [0.13, 0.21, -0.16, 0.18, 0.12][kind] + 0.62 * head
      const tilt = 0.09 + [0.59, 0.88, 1.02, 0.61, 0.36][kind] * head + 0.048 * sin(clock * 0.73)
      const width = Math.max(1, (0.65 + 0.39 * ease((age - 4.15) / 2.65)) / camera.aspect)
      const budDistance = [7.4, 6.9, 5.4, 6.2, 7.5][kind]
      const distance =
        (7.2 +
          (budDistance - 7.2) * ease(age / 4.2) +
          ([7.85, 7.65, 8.25, 7.8, 6.3][kind] - budDistance) * head) *
        width
      desired
        .set(sin(angle) * cos(tilt), sin(tilt), cos(angle) * cos(tilt))
        .multiplyScalar(distance)
      desired.y += focus
      const blend = 1 - Math.exp(-dt * 10)
      controls.target.y += (focus - controls.target.y) * blend
      controls.target.x *= 1 - blend
      controls.target.z *= 1 - blend
      camera.position.lerp(desired, camera.position.lengthSq() < 0.01 ? 1 : blend)
    } else {
      controls.target.y += focus - follow
      camera.position.y += focus - follow
    }
    follow = focus
    controls.update()
    uniforms.viewDistance.value = controls.getDistance()
    renderer.render(scene, camera)
    if (report !== Math.floor(age * 10)) {
      report = Math.floor(age * 10)
      update(age)
    }
  })
  return () => {
    if (idle != null) window.cancelIdleCallback(idle)
    renderer.setAnimationLoop(null)
    controls.dispose()
    ro.disconnect()
    cache.forEach((g) => g.dispose())
    mat.dispose()
    uniforms.sheet.value.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
