#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec3 pointer;
uniform vec3 brand;
uniform float dark;
uniform float chroma;
uniform float time;
uniform vec2 center;
out vec4 color;

float grain(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec2 v = gl_FragCoord.xy / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 scale = vec2(clamp(aspect, .85, 2.35), clamp(1. / aspect, 1., 1.5));
  vec2 uv = (v * 2. - 1.) * scale;
  float c = cos(.42), s = sin(.42);
  uv = mat2(c, -s, s, c) * uv / 1.25 + (pointer.xy - .5) * .16;

  // Original Nacre UI cover fold, adapted from React Bits Iridescence (MIT).
  // https://reactbits.dev/backgrounds/iridescence
  float t = 8. + .26 * time;
  float d = -t * .5, a = 0.;
  for (int i = 0; i < 9; i++) {
    float f = float(i);
    a += cos(f - d - a * uv.x);
    d += sin(uv.y * f + a);
  }
  d += t * .5;
  vec3 col = vec3(cos(uv * vec2(d, a)) * .6 + .4, cos(a + d) * .5 + .5);
  col = cos(col * cos(vec3(d, a, 2.5)) * .5 + .5);
  const vec3 luma = vec3(.2126, .7152, .0722);
  vec3 tint = clamp(brand / max(.001, dot(brand, luma)), 0., 1.8);
  vec3 film = mix(vec3(dot(col, luma)), col, .65 * chroma) * mix(vec3(1.), tint, .42);
  vec2 ray = (v - pointer.xy) * scale;
  float light = pointer.z * exp(-dot(ray, ray) / .058);
  film += .32 * light * film;
  vec3 night = pow(film, vec3(1.7)) * mix(vec3(1.), tint, .3) * .76;
  vec3 day = mix(vec3(.985), film, .48);

  // Leave a quiet area for the copy. The subject moves below the title on phones.
  vec2 delta = (v - center) * scale;
  float halo = exp(-3. * dot(delta, delta));
  bool stacked = center.x < .6;
  vec2 label = vec2(1. - center.x, .48);
  vec2 ring = (v - label) * vec2(1.65, 1.18);
  float edge = smoothstep(.14, .8, length(ring));
  if (stacked) edge = 1. - smoothstep(.21, .48, abs(v.y - center.y));
  float density = mix(.23 - dark * .12, .8, edge);
  density *= smoothstep(0., .26, v.y);
  vec3 iridescence = mix(day, night, dark);
  iridescence = mix(iridescence, iridescence * .42 + brand * .12, halo * dark);
  iridescence += (grain(gl_FragCoord.xy) - .5) * .035;
  color = vec4(clamp(iridescence, 0., 1.) * density, density);
}
