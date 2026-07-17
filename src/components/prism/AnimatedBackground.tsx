'use client';

import { useRef, useEffect } from 'react';

export type BackgroundType = 'aurora' | 'mesh' | 'void' | 'liquid' | 'crystal' | 'flat';

interface AnimatedBackgroundProps {
  type?: BackgroundType;
  primaryColor?: string;
  secondaryColor?: string;
  speed?: number;
  intensity?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Parse CSS color string to [r,g,b] normalized 0-1
function parseColor(color: string): [number, number, number] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

const AURORA_VERT = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const AURORA_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1,0));
  float c = hash(i + vec2(0,1));
  float d = hash(i + vec2(1,1));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_speed * 0.3;

  vec3 col = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float wave = sin(uv.x * 3.0 + t + fi * 1.3) * 0.5 + 0.5;
    float band = smoothstep(0.0, 0.4, 1.0 - abs(uv.y - wave * 0.7 - 0.15 * fi));
    vec3 bandColor = mix(u_color1, u_color2, fi / 3.0 + noise(uv * 2.0 + t) * 0.3);
    col += bandColor * band * u_intensity * 0.5;
  }
  col += u_color1 * 0.04;
  gl_FragColor = vec4(col, 1.0);
}`;

const MESH_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}
float fbm(vec2 p) {
  float v=0.0, a=0.5;
  for(int i=0;i<5;i++){v+=a*noise(p);p*=2.0;a*=0.5;}
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_speed * 0.15;
  vec2 q = vec2(fbm(uv + t), fbm(uv + vec2(1.0) + t));
  vec2 r = vec2(fbm(uv + q + t), fbm(uv + q + vec2(3.0) + t));
  float f = fbm(uv + r);
  vec3 col = mix(u_color1, u_color2, clamp(f * 2.0 - 0.5, 0.0, 1.0));
  float grid = 0.0;
  vec2 g = fract(uv * 12.0 + r * 2.0 + t * 0.5);
  grid += smoothstep(0.95, 1.0, g.x) + smoothstep(0.95, 1.0, g.y);
  col += grid * vec3(1.0) * 0.08 * u_intensity;
  gl_FragColor = vec4(col * u_intensity, 1.0);
}`;

const VOID_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_speed * 0.1;
  vec3 col = mix(vec3(0.01,0.01,0.04), u_color1 * 0.3, uv.y * 0.5);

  // Stars
  for(int i = 0; i < 80; i++) {
    vec2 seed = vec2(float(i) * 0.317, float(i) * 0.713);
    vec2 pos = vec2(hash(seed), hash(seed + 1.0));
    float size = hash(seed + 2.0) * 0.004 + 0.001;
    float brightness = hash(seed + 3.0);
    float twinkle = sin(t * brightness * 3.0 + float(i)) * 0.3 + 0.7;
    float d = length(uv - pos);
    col += vec3(brightness * twinkle) * smoothstep(size, 0.0, d) * u_intensity;
  }

  // Nebula clouds
  float nx = uv.x * 3.0 + t * 0.2;
  float ny = uv.y * 3.0 + t * 0.1;
  float nebula = 0.0;
  for(int j = 0; j < 8; j++) {
    float jf = float(j);
    nebula += sin(nx * (1.0 + jf*0.4) + ny * jf * 0.3 + t) * 0.5 + 0.5;
  }
  nebula /= 8.0;
  nebula = pow(nebula, 3.0);
  col += mix(u_color1, u_color2, nebula) * nebula * 0.25 * u_intensity;

  gl_FragColor = vec4(col, 1.0);
}`;

const LIQUID_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
  vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}

vec3 hsv2rgb(vec3 c){
  vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);
  vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);
  return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_speed * 0.2;
  float n = noise(uv * 3.0 + t) * 0.5 + noise(uv * 6.0 - t * 0.7) * 0.3 + noise(uv * 12.0 + t * 0.3) * 0.2;
  float hue = n + t * 0.05 + uv.x * 0.3;
  vec3 iridescent = hsv2rgb(vec3(hue, 0.7, 0.9));
  vec3 col = mix(u_color1, iridescent, n * u_intensity);
  col = mix(col, u_color2, noise(uv * 2.0 - t) * 0.4);
  gl_FragColor = vec4(col, 1.0);
}`;

const CRYSTAL_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

vec2 hash2(vec2 p) {
  p = vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
  return fract(sin(p)*43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_speed * 0.05;
  uv *= 6.0;

  vec2 iuv = floor(uv);
  vec2 fuv = fract(uv);
  float minDist = 10.0;
  vec2 minP;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) {
    vec2 neighbor = vec2(float(x), float(y));
    vec2 point = hash2(iuv + neighbor);
    point = 0.5 + 0.5 * sin(t + 6.28 * point);
    vec2 diff = neighbor + point - fuv;
    float d = length(diff);
    if(d < minDist) { minDist = d; minP = iuv + neighbor + point; }
  }
  vec3 col = mix(u_color1, u_color2, hash2(floor(minP)).x);
  col *= 0.6 + 0.4 * u_intensity;
  // Facet edges
  col *= 0.7 + 0.3 * smoothstep(0.05, 0.08, minDist);
  col += vec3(1.0) * (1.0 - smoothstep(0.02, 0.04, minDist)) * 0.3;
  gl_FragColor = vec4(col, 1.0);
}`;

const FLAT_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_speed;
uniform float u_intensity;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec3 col = mix(u_color1, u_color2, uv.y + sin(uv.x * 3.14) * 0.1);
  gl_FragColor = vec4(col, 1.0);
}`;

const SHADERS: Record<BackgroundType, string> = {
  aurora: AURORA_FRAG,
  mesh: MESH_FRAG,
  void: VOID_FRAG,
  liquid: LIQUID_FRAG,
  crystal: CRYSTAL_FRAG,
  flat: FLAT_FRAG,
};

function createShaderProgram(gl: WebGLRenderingContext, vertSrc: string, fragSrc: string) {
  function compile(type: number, src: string) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
    }
    return s;
  }
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(prog);
  return prog;
}

export function AnimatedBackground({
  type = 'aurora',
  primaryColor = '#8b5cf6',
  secondaryColor = '#06b6d4',
  speed = 1,
  intensity = 1,
  className,
  style,
}: AnimatedBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const prog = createShaderProgram(gl, AURORA_VERT, SHADERS[type]);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uColor1 = gl.getUniformLocation(prog, 'u_color1');
    const uColor2 = gl.getUniformLocation(prog, 'u_color2');
    const uSpeed = gl.getUniformLocation(prog, 'u_speed');
    const uIntensity = gl.getUniformLocation(prog, 'u_intensity');

    const c1 = parseColor(primaryColor);
    const c2 = parseColor(secondaryColor);

    const start = performance.now();

    function render() {
      const t = (performance.now() - start) / 1000;
      const w = canvas!.clientWidth;
      const h = canvas!.clientHeight;
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
        gl!.viewport(0, 0, w, h);
      }
      gl!.uniform1f(uTime, t);
      gl!.uniform2f(uRes, w, h);
      gl!.uniform3fv(uColor1, c1);
      gl!.uniform3fv(uColor2, c2);
      gl!.uniform1f(uSpeed, speed);
      gl!.uniform1f(uIntensity, intensity);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      rafRef.current = requestAnimationFrame(render);
    }
    render();
    return () => cancelAnimationFrame(rafRef.current);
  }, [type, primaryColor, secondaryColor, speed, intensity]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    />
  );
}
