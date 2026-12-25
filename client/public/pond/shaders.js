// World space is the painted pond: 16 wide, 9 tall, y down.
window.POND_GLSL = (() => {
const head = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
const grade = `
vec3 grade(vec3 c, vec2 w, float night, vec3 lamp){
  float l = dot(c, vec3(0.30,0.59,0.11));
  vec3 n = mix(vec3(l), c, 0.66) * vec3(0.24,0.39,0.58);
  float d = dot(w-lamp.xy, w-lamp.xy);
  float g = lamp.z * (0.85*exp(-d/2.4) + 0.45*exp(-d/0.30));
  n += mix(vec3(l), c, 0.62) * vec3(1.05,0.66,0.34) * g + vec3(0.10,0.055,0.015) * g;
  return mix(c, n, night);
}
// how much lantern light falls here
float warmth(vec2 w, vec3 lamp){ float d = dot(w-lamp.xy, w-lamp.xy); return lamp.z*(0.85*exp(-d/2.4)+0.45*exp(-d/0.30)); }
// a petal under the moon: its own hue comes back, pale silver where light lands and deep violet in the folds
vec3 moonpetal(vec3 c, float raise, float g){
  float l = dot(c, vec3(0.30,0.59,0.11));
  float lift = smoothstep(0.26,1.00,l+raise*0.6);
  vec3 n = clamp(mix(vec3(l), c, 1.22),0.0,1.0)*mix(vec3(0.45,0.44,0.70), vec3(0.62,0.69,0.84), lift);
  n *= 1.0 + clamp(raise,-0.14,0.12)*0.9;
  return mix(n, n*vec3(1.22,0.98,0.72)+vec3(0.08,0.035,0.0), clamp(g,0.0,1.0));
}
`;
return {
quadVS: head + `
in vec2 aPos;
uniform vec2 uHalf;
out vec2 vW;
out vec2 vS;
void main(){
  vS = aPos*0.5+0.5;
  vW = vec2(8.0,4.5) + vec2(aPos.x,-aPos.y)*uHalf;
  gl_Position = vec4(aPos,0.0,1.0);
}`,
// ripple height in r, the step before in g
simFS: head + `
in vec2 vS;
uniform sampler2D uSim;
uniform sampler2D uMask;
uniform vec2 uTexel;
uniform vec4 uDrop[16];
uniform int uDrops;
out vec4 o;
void main(){
  vec2 p = vS;
  vec2 c = texture(uSim,p).xy;
  float s = texture(uSim,p+vec2(uTexel.x,0.0)).x + texture(uSim,p-vec2(uTexel.x,0.0)).x
          + texture(uSim,p+vec2(0.0,uTexel.y)).x + texture(uSim,p-vec2(0.0,uTexel.y)).x;
  float h = (s*0.5 - c.y)*0.984;
  vec2 w = p*vec2(16.0,9.0);
  for(int i=0;i<16;i++){
    if(i>=uDrops) break;
    vec4 d = uDrop[i];
    float q = length(w-d.xy)/d.z;
    if(q<1.0) h += d.w*(0.5+0.5*cos(q*3.14159));
  }
  h *= smoothstep(0.05,0.5,texture(uMask,p).r);
  o = vec4(clamp(h,-2.0,2.0), c.x, 0.0, 1.0);
}`,
// alpha starts empty; only the koi fill it, so the water knows where they are
plateFS: head + `
in vec2 vW;
uniform sampler2D uPlate;
out vec4 o;
void main(){ o = vec4(texture(uPlate, vW/vec2(16.0,9.0)).rgb, 0.0); }`,
waterFS: head + grade + `
in vec2 vW;
in vec2 vS;
uniform sampler2D uScene;
uniform sampler2D uPlate;
uniform sampler2D uMask;
uniform sampler2D uSim;
uniform sampler2D uText;
uniform sampler2D uCaust;
uniform sampler2D uPetals; // 1 where the painting is a petal
uniform vec2 uHalf;
uniform float uTime;
uniform float uNight;
uniform float uPulse; // 1 lets the night glow breathe, 0 holds it steady
uniform float uWords;
uniform float uBloom; // 0 as painted, 1 the painted petals take richer color
uniform float uDense; // extra blur steps on sharper screens
uniform vec3 uLamp;
uniform vec3 uMoon;
out vec4 o;
// two copies of the light pattern slide over each other; where both are bright, light gathers
float web(vec2 p, float t, float blur){
  vec2 w = 0.05*vec2(sin(p.y*0.9+t*0.35), cos(p.x*0.8-t*0.30));
  float a = texture(uCaust, p*vec2(0.105,0.150)+w+vec2(t*0.006,t*0.003), blur).r;
  float b = texture(uCaust, vec2(p.y,p.x)*vec2(0.090,0.128)-w+vec2(0.37-t*0.005,0.61+t*0.004), blur).r;
  return a*b*2.2 + (a+b)*1.05;
}
// the ripple surface as a smooth sheet: slope in xy, how sharply it domes in z
vec3 surface(vec2 uv){
  vec2 size = vec2(512.0,288.0);
  vec2 st = uv*size - 0.5;
  vec2 f = vec2(st.x-floor(st.x), st.y-floor(st.y));
  vec2 base = st - f + 0.5;
  vec4 wx = vec4((1.0-f.x)*(1.0-f.x)*(1.0-f.x), 3.0*f.x*f.x*f.x-6.0*f.x*f.x+4.0, 3.0*(f.x+f.x*f.x-f.x*f.x*f.x)+1.0, f.x*f.x*f.x)/6.0;
  vec4 wy = vec4((1.0-f.y)*(1.0-f.y)*(1.0-f.y), 3.0*f.y*f.y*f.y-6.0*f.y*f.y+4.0, 3.0*(f.y+f.y*f.y-f.y*f.y*f.y)+1.0, f.y*f.y*f.y)/6.0;
  vec4 dx = vec4(-(1.0-f.x)*(1.0-f.x), 3.0*f.x*f.x-4.0*f.x, 1.0+2.0*f.x-3.0*f.x*f.x, f.x*f.x)*0.5;
  vec4 dy = vec4(-(1.0-f.y)*(1.0-f.y), 3.0*f.y*f.y-4.0*f.y, 1.0+2.0*f.y-3.0*f.y*f.y, f.y*f.y)*0.5;
  vec4 cx = vec4(1.0-f.x, 3.0*f.x-2.0, 1.0-3.0*f.x, f.x);
  vec4 cy = vec4(1.0-f.y, 3.0*f.y-2.0, 1.0-3.0*f.y, f.y);
  vec3 a = vec3(0.0);
  for(int j=0;j<4;j++) for(int i=0;i<4;i++){
    float h = texture(uSim, (base+vec2(float(i)-1.0,float(j)-1.0))/size).x;
    a += h*vec3(dx[i]*wy[j], wx[i]*dy[j], -cx[i]*wy[j]-wx[i]*cy[j]);
  }
  return a*3.0;
}
// tiny stars that wink on and off, one to a cell of water
float glints(vec2 p, float t){
  vec2 q = p*7.0;
  vec2 id = vec2(floor(q.x),floor(q.y));
  float a = sin(dot(id,vec2(12.99,78.23)))*437.58; a = a-floor(a);
  float b = sin(dot(id,vec2(39.35,11.13)))*241.71; b = b-floor(b);
  vec2 d = (q-id-vec2(0.25+0.5*a,0.25+0.5*b))/(0.55+0.75*a*b);
  float wink = max(sin(t*(1.6+2.2*b)+a*40.0),0.0);
  float star = exp(-dot(d,d)*150.0)*1.5 + 0.55*exp(-abs(d.x)*34.0-abs(d.y)*9.0) + 0.55*exp(-abs(d.y)*34.0-abs(d.x)*9.0) + 0.16*exp(-dot(d,d)*22.0);
  float edge = smoothstep(0.0,0.16,min(min(q.x-id.x,1.0-q.x+id.x),min(q.y-id.y,1.0-q.y+id.y)));
  return star*wink*wink*edge*step(0.30,b);
}
void main(){
  vec2 uv = vW/vec2(16.0,9.0);
  vec3 m = texture(uMask, uv).rgb;
  vec3 sf = surface(uv);
  // a slow swell so the water is never quite still
  float t = uTime;
  vec2 swell = vec2(sin(vW.y*2.1+t*0.8)+0.6*sin(vW.x*1.4+vW.y*3.1-t*1.1), cos(vW.x*1.9-t*0.7)+0.6*sin(vW.y*1.3-vW.x*2.7+t*0.9));
  vec2 g = sf.xy;
  vec2 off = (g*0.55 + swell*0.0075) * m.r;            // world units
  vec2 so = vec2(off.x,-off.y)/uHalf*0.5;
  vec3 c = texture(uScene, vS+so).rgb;
  vec3 fishc = c;                                      // the koi before any light or shade is laid on
  // light through the surface
  vec2 q = vW + off*2.0;
  float sun = m.b;
  float wb = web(q, t, 0.0);
  float ca = 1.12*(1.0-exp(-1.45*wb));
  c += (1.0-c)*vec3(0.70,0.90,0.92)*(ca*(0.22+0.78*sun)-0.10*sun)*m.r*(1.0-0.70*uNight);
  // slope lit from the upper left
  vec3 n = normalize(vec3(-g*7.0 - swell*0.035, 1.0));
  float lit = dot(n, normalize(vec3(-0.45,-0.60,0.66)));
  float sh = (lit-0.66)*m.r;
  c *= 1.0 + max(sh,0.0)*0.30;
  c = mix(c, c*vec3(0.38,0.76,0.90), clamp(-sh*2.2,0.0,0.60)); // the far side of a ripple goes deep teal, never grey
  // shine: every dome of water is a lens, so its top burns white and glows at the edges
  float steep = length(g);
  float dome = max(sf.z,0.0);
  float face = 0.62 + 0.38*clamp(dot(g/(steep+0.004), vec2(0.60,0.80)),-1.0,1.0); // brighter toward the sun
  float glow = dome/(dome+0.016)*face;
  float line = smoothstep(0.30,0.80,dome/(dome+0.011))*face;
  float fresh = 1.0 - 0.80*smoothstep(0.035,0.12,dome);    // a drop just landing is a bump, not yet a ring
  glow *= fresh; line *= fresh;
  float live = 0.45 + 0.75*clamp(wb*0.9,0.0,1.0);       // light runs along a ring unevenly
  float sp = pow(max(dot(n, normalize(vec3(-0.25,-0.33,0.91))),0.0), 160.0)*smoothstep(0.012,0.07,steep);
  float tw = glints(vW+g*0.6, t)*(smoothstep(0.16,0.42,glow) + 0.30*smoothstep(0.85,1.30,wb)*sun);
  float ring = glow*m.r;
  float shine = (glow*0.44 + line*1.05*live + sp*0.55)*m.r;
  float streak = smoothstep(0.55,1.35,wb)*(0.15+0.85*sun)*m.r*0.55; // the brightest threads of light
  // words lying on the surface
  vec2 tp = vS + so*0.8;
  vec2 sd = vec2(0.030,0.060)*(0.35+0.65*min(uHalf.x/8.0,1.0))/uHalf*0.5;
  float tx = texture(uText, tp).a;
  float halo = 0.0;                                    // a wide soft shadow, read from small copies of the words
  for(int i=0;i<8;i++){
    float an = float(i)*0.7854+0.3; vec2 k = vec2(cos(an),sin(an))/uHalf*0.5;
    halo += texture(uText, tp+sd+k*0.045, 2.5+uDense).a*0.085 + texture(uText, tp+sd*0.5+k*0.17, 4.0+uDense).a*0.17 + texture(uText, tp+k*0.42, 5.0+uDense).a*0.10;
  }
  c = mix(c, c*vec3(0.30,0.52,0.66), clamp(halo,0.0,0.86)*uWords);
  float calm = 1.0 - 0.94*clamp(halo*2.6,0.0,1.0)*uWords; // keep the glare off the name
  shine *= calm; streak *= calm; tw *= calm*m.r;
  float day = 1.0-uNight;
  c = mix(c, vec3(0.90,1.0,1.0), clamp(shine+streak,0.0,0.96)*day);
  c += vec3(1.0,1.0,0.98)*tw*day;
  vec3 ink = vec3(1.0,1.0,1.0); // white by day, moonlit white by night
  c = mix(c, ink, tx*uWords);
  // pads, stones and plants stay above the water
  vec2 bob = off*0.35*step(0.5,m.r);
  vec3 top = texture(uPlate, uv+bob/vec2(16.0,9.0)).rgb;
  float petal = 0.0, petals = 0.0;
  if(uBloom>0.0){ // only petals: they lean blue to violet, where leaves and rocks lean green
    petal = smoothstep(0.03,0.13,top.b-top.g)*uBloom;
    petals = max(petal, smoothstep(0.76,0.90,min(top.r,top.b))*smoothstep(-0.05,0.0,top.b-top.g)*uBloom); // the palest tips count as petals too
    top *= mix(vec3(1.0), vec3(0.96,0.89,1.0), (petals-petal)*uNight); // moonlight would turn white tips teal, so they lean lavender
    float tl = dot(top, vec3(0.30,0.59,0.11));
    top = mix(top, clamp(mix(vec3(tl), top, 1.20)*vec3(1.03,1.00,1.05),0.0,1.0), petal);
  }
  float above = smoothstep(0.25,0.75,texture(uMask, uv+bob/vec2(16.0,9.0)).g);
  c = mix(c, top, above*(1.0-tx*uWords));
  vec3 lampc = uLamp;
  c = grade(c, vW, uNight, lampc);
  float bed = 0.0;                                     // 1 on a petal, by night only
  if(uNight>0.0){
    vec2 at = uv+bob/vec2(16.0,9.0);
    vec3 raw = texture(uPlate, at).rgb;
    vec3 soft = texture(uPlate, at+vec2(-0.0010,0.0022), 4.0+uDense).rgb; // the petals just below, out of focus
    bed = texture(uPetals, at).r;
    float near = texture(uPetals, at, 5.0+uDense).r;    // how many flowers are close by
    bed *= above*(1.0-tx*uWords)*uNight;
    float raise = dot(raw-soft, vec3(0.30,0.59,0.11));
    float gl = warmth(vW, lampc);
    c = mix(c, moonpetal(top, raise, gl), bed);
    // leaves tucked in among the flowers catch a little of the same light
    float leaf = smoothstep(0.05,0.16,raw.g-raw.b)*smoothstep(0.01,0.26,near)*(1.0-bed)*above*(1.0-tx*uWords)*uNight;
    c += (1.0-c)*raw*vec3(0.20,0.36,0.30)*(1.0+clamp(raise,-0.2,0.2)*2.0)*leaf;
  }
  float fish = 0.0;
  if(uNight>0.0){ // koi hold the moonlight: their own colors come back, with a soft pale edge
    fish = texture(uScene, vS+so).a;
    float near = 0.0, wide = 0.0;
    for(int i=0;i<8;i++){
      float an = float(i)*0.7854; vec2 k = vec2(cos(an),sin(an))/uHalf*0.5;
      near += texture(uScene, vS+so+k*0.028).a*0.125; wide += texture(uScene, vS+so+k*0.075).a*0.125;
    }
    float hush = 1.0 - 0.62*clamp(halo*1.6,0.0,1.0)*uWords; // dimmer under the name
    float here = m.r*(1.0-above)*(1.0-tx*uWords)*uNight;
    float fl = dot(fishc, vec3(0.30,0.59,0.11));
    vec3 body = clamp(mix(vec3(fl), fishc, 1.24),0.0,1.0)*vec3(0.66,0.71,0.82);
    body *= 1.0 + clamp(sh,-0.25,0.35)*0.8;            // ripples still pass over them
    float rim = fish*clamp((1.0-near)*1.9,0.0,1.0);
    body += (1.0-body)*vec3(0.50,0.72,0.90)*rim*0.42;
    float gl = warmth(vW, lampc);
    body = mix(body, body*vec3(1.16,0.98,0.72)+vec3(0.07,0.035,0.0), clamp(gl,0.0,1.0));
    c = mix(c, body*(0.35+0.65*hush), fish*here*(0.45+0.55*hush));
    c += (1.0-c)*vec3(0.20,0.42,0.52)*wide*(1.0-fish)*here*hush*0.30;
    fish *= here;
  }
  c += (1.0-c)*top*vec3(0.04,0.02,0.07)*petals*above*uNight; // by night the painted petals glow along with the open ones
  float wet = m.r*(1.0-above);
  if(uNight>0.0){ // the night pond holds a little light of its own
    float open = texture(uMask, uv, 5.0+uDense).r;      // wide and soft: full in open water, fading under the bank
    float bloom = web(q, t, 5.5+uDense);                // the same threads of light, out of focus
    float breath = 0.86 + 0.14*uPulse*sin(t*0.6 + vW.x*0.35 + vW.y*0.25);
    float depth = 0.45 + 1.1*dot(c, vec3(0.30,0.59,0.11)); // fish and shadows stay dark against it
    float quiet = 1.0 - 0.75*clamp(halo*1.6,0.0,1.0)*uWords; // dimmer behind the name
    float lum = (smoothstep(0.15,0.95,open)*(0.16+0.95*smoothstep(0.14,0.80,bloom)+0.22*smoothstep(0.35,1.15,wb))*depth + 0.50*ring)*breath*quiet*wet*smoothstep(0.90,1.10,length(vW-uMoon.xy)/uMoon.z)*(1.0-0.80*fish);
    float spill = above*open*(1.0-m.r)*breath*0.50*(1.0-0.75*bed);      // a faint halo on petals and leaves at the water's edge
    c += (1.0-c)*(vec3(0.06,0.40,0.50)*lum + c*vec3(0.25,0.85,0.90)*spill)*uNight*(1.0-tx*uWords);
  }
  vec2 md = vW + g*1.5 + swell*0.03 - uMoon.xy;
  float r = length(md)/uMoon.z;
  float crater = 0.90 + 0.08*sin(md.x*9.0+1.0)*sin(md.y*8.0);
  float disc = smoothstep(1.03,0.95,r)*0.60*crater + 0.18*exp(-r*r*0.55);
  c += vec3(0.88,0.92,0.86)*disc*uNight*wet*(1.0-0.75*tx*uWords)*(1.0-0.55*fish);
  vec2 ld = vW-lampc.xy;
  float warm = lampc.z*exp(-dot(ld,ld)/3.2);
  vec3 silver = mix(vec3(0.62,0.82,1.0), vec3(1.0,0.84,0.56), clamp(warm*1.3,0.0,1.0));
  c += (1.0-c)*silver*clamp(shine*(0.62+0.5*warm)+streak*0.35+tw*0.9,0.0,1.0)*uNight*wet*(1.0-tx*uWords);
  c = mix(c, vec3(0.97,0.97,1.0), tx*uWords*uNight*0.96);
  vec3 bare = c;
  c = mix(c, vec3(0.10,0.18,0.33), 0.62*smoothstep(0.86,1.02,vS.y)*(1.0-tx*uWords)); // shade behind the top edge
  if(uNight>0.0) c = mix(c, bare, 0.52*bed*smoothstep(0.86,1.02,vS.y)); // the top flowers keep more of their light
  vec2 vg = (vS-0.5)*vec2(1.0,0.9);
  c *= 1.0 - (0.10+0.24*uNight)*dot(vg,vg);
  o = vec4(c,1.0);
}`,
spriteVS: head + `
in vec2 aPos;
in vec2 aUV;
in vec2 aKind;
uniform vec2 uHalf;
out vec2 vW;
out vec2 vUV;
out vec2 vK;
void main(){
  vW = aPos; vUV = aUV; vK = aKind;
  gl_Position = vec4((aPos.x-8.0)/uHalf.x, -(aPos.y-4.5)/uHalf.y, 0.0, 1.0);
}`,
// kinds: 0 koi, 1 koi shadow, 2 duck, 3 duck shadow, 4 crumb, 5 petal, 6 firefly, 7 cursor, 8 twinkle, 9 bright petal
spriteFS: head + grade + `
in vec2 vW;
in vec2 vUV;
in vec2 vK;
uniform sampler2D uKoi;
uniform sampler2D uDuck;
uniform float uNight;
uniform float uOver;
uniform vec3 uLamp;
out vec4 o;
void main(){
  vec4 k = texture(uKoi, vUV);
  vec4 d = texture(uDuck, vUV);
  vec4 kb = texture(uKoi, vUV, 3.0);
  vec4 db = texture(uDuck, vUV, 2.6);
  vec2 p = vUV*2.0-1.0;
  float r = length(p);
  float a = vK.y;
  float kind = floor(vK.x+0.5);
  vec3 c = vec3(0.0);
  float al = 0.0;
  float glow = 0.0;
  if(kind<0.5){ al = k.a*0.97; c = mix(k.rgb, vec3(0.55,0.78,0.86), 0.06+mix(0.58,0.20,uNight)*(1.0-a)); } // deep koi sink into pale water by day, less so by night
  else if(kind<1.5){ al = kb.a*a; c = vec3(0.17,0.32,0.47); }
  else if(kind<2.5){ al = d.a*a; float dl = dot(d.rgb,vec3(0.33)); c = mix(d.rgb*vec3(0.74,0.74,0.94), d.rgb*vec3(1.0,0.975,0.985), max(smoothstep(0.70,1.0,dl), smoothstep(0.75,0.45,d.b/max(d.r,0.01)))); }
  else if(kind<3.5){ // soft shadow, faded before the edge of its picture
    float hy = vUV.y*2.0-floor(vUV.y*2.0);
    float ex = vUV.x<0.7 ? vUV.x/0.7 : (vUV.x-0.7)/0.3;
    float ey = vUV.x<0.7 ? hy : (hy-0.3)/0.4;
    float ed = min(min(ex,1.0-ex),min(ey,1.0-ey));
    al = db.a*a*smoothstep(0.0,0.14,ed)*(vUV.x<0.7 ? 1.0 : smoothstep(0.0,0.42,1.0-ex)); c = vec3(0.15,0.29,0.45);
  }
  else if(kind<4.5){ al = smoothstep(1.0,0.72,r+0.12*sin(atan(p.y,p.x)*3.0))*a; c = mix(vec3(0.93,0.76,0.48), vec3(0.66,0.44,0.22), clamp(0.5+0.6*(p.x+p.y)*0.7,0.0,1.0)); }
  else if(kind<5.5||kind>8.5){
    float w = 0.62*sqrt(max(0.0,1.0-p.x*p.x))*(0.72+0.28*p.x);
    float notch = smoothstep(0.0,0.10, length(p-vec2(1.02,0.0))-0.20);
    al = smoothstep(0.0,0.10,w-abs(p.y))*notch*a;
    c = mix(vec3(0.78,0.68,0.96), vec3(0.98,0.93,1.0), clamp(0.5+0.5*p.x,0.0,1.0));
    if(kind>8.5) c = mix(vec3(0.70,0.42,0.95), vec3(0.99,0.78,0.97), clamp(0.5+0.6*p.x,0.0,1.0));
  }
  else if(kind<6.5){ glow = (exp(-r*r*5.0)*0.45+exp(-r*r*60.0))*smoothstep(1.0,0.7,r)*a; c = vec3(0.86,0.98,0.45); }
  else if(kind>7.5){ // a slow star on a petal
    float star = exp(-abs(p.x)*30.0-abs(p.y)*4.6) + exp(-abs(p.y)*30.0-abs(p.x)*4.6);
    glow = (star*0.95 + exp(-r*r*90.0) + exp(-r*r*7.0)*(0.34-0.12*uNight))*smoothstep(1.0,0.55,r)*a*(1.0-0.35*uNight);
    c = mix(vec3(1.0,0.98,1.0), vec3(0.82,0.88,1.0), uNight);
  }
  else {
    float ring = smoothstep(0.075,0.0,abs(r-0.42));
    float star = exp(-abs(p.x)*22.0)*exp(-abs(p.y)*4.2) + exp(-abs(p.y)*22.0)*exp(-abs(p.x)*4.2);
    float day = clamp(star*1.1 + ring*0.35,0.0,1.0)*smoothstep(1.0,0.6,r);
    float lan = exp(-r*r*70.0)*1.1 + exp(-r*r*7.0)*0.40*smoothstep(1.0,0.7,r);
    glow = mix(day,lan,uNight)*a;
    c = mix(vec3(1.0,0.99,0.93), vec3(1.0,0.66,0.28), uNight);
  }
  vec3 lampc = uLamp;
  if(uOver>0.5) c = mix(c, grade(c, vW, uNight, lampc), max(step(kind,5.5),step(8.5,kind)));
  if(kind>1.5&&kind<2.5&&uNight>0.0){ // white ducks hold the moonlight: bright down, blue hollows, a pale edge
    vec4 far = texture(uDuck, vUV, vUV.x<0.7 ? 4.6 : 3.4);
    float beak = smoothstep(0.80,0.55,d.b/max(d.r,0.01))*smoothstep(0.35,0.60,d.r);
    float deep = vUV.x<0.7 ? smoothstep(0.55,1.0,far.a) : 0.45+0.55*smoothstep(0.55,1.0,far.a);           // 1 in the middle of the bird, 0 at its outline
    float down = dot(d.rgb-db.rgb, vec3(0.33))*1.5; // single tufts, lifted out of the white
    float hollow = smoothstep(0.99,0.86,dot(d.rgb,vec3(0.33)));
    vec3 coat = d.rgb*mix(vec3(0.80,0.86,0.98), vec3(0.90,0.93,0.99), deep);
    coat *= mix(vec3(1.0), vec3(0.80,0.86,0.98), hollow*0.55*smoothstep(0.90,1.0,db.a));
    coat = clamp(coat*(1.0+clamp(down,-0.16,0.12)*smoothstep(0.93,1.0,db.a)),0.0,1.0);
    coat += (1.0-coat)*vec3(0.80,0.95,1.0)*smoothstep(0.98,0.50,db.a)*0.60;
    coat = mix(coat, d.rgb*vec3(0.95,0.84,0.74), beak);
    float gl = clamp(warmth(vW, lampc),0.0,1.0);
    coat = mix(coat, coat*vec3(1.10,0.95,0.74), gl);
    c = mix(c, coat, uNight*0.92);
  }
  o = vec4(c*(al+glow), al);
}`,
// opening blossoms: 12 pictures across, 5 stages down, each with a soft shadow on whatever is below
bloomFS: head + grade + `
in vec2 vW;
in vec2 vUV;
in vec2 vK;
uniform sampler2D uBlooms;
uniform vec2 uHalf;
uniform float uTime;
uniform float uNight;
uniform vec3 uLamp;
out vec4 o;
void main(){
  float look = floor(vK.x);
  float a = clamp((vK.x-look)/0.98,0.0,1.0);
  float st = clamp(vK.y,0.0,1.0)*4.0;
  float s0 = min(floor(st),3.0);
  vec2 cell = vec2(1.0/12.0,1.0/5.0);
  vec2 p = clamp(vUV,-0.97,0.97)*0.5+0.5;
  vec4 b = mix(texture(uBlooms,(vec2(look,s0)+p)*cell, 0.9), texture(uBlooms,(vec2(look,s0+1.0)+p)*cell, 0.9), st-s0); // a touch out of focus, like the painting
  vec2 q = clamp(vUV-vec2(0.05,0.13),-0.90,0.90)*0.5+0.5;
  float sh = texture(uBlooms,(vec2(look,min(s0+1.0,4.0))+q)*cell, 2.6).a*0.26*smoothstep(1.0,0.86,max(abs(vUV.x),abs(vUV.y)));
  vec3 c = b.rgb;
  float l = dot(c, vec3(0.30,0.59,0.11));
  c = mix(vec3(l), c, 0.84); c = mix(c, vec3(0.80,0.78,0.97), 0.10); // quieter color, leaning lavender
  // light slides slowly across the petals, catching the raised parts
  float band = 0.5+0.5*sin(vW.x*1.1+vW.y*1.7-uTime*0.8);
  c += (1.0-c)*vec3(1.0,0.95,1.0)*band*band*band*smoothstep(0.42,0.92,l)*0.20*(1.0-0.5*uNight);
  vec3 lampc = uLamp;
  vec3 n = mix(c, moonpetal(c, (l-0.74)*0.25, warmth(vW, lampc)), uNight); // the same moonlight as the painted petals
  vec2 vs = vec2((vW.x-8.0)/uHalf.x, (4.5-vW.y)/uHalf.y)*0.5+0.5;
  n = mix(n, vec3(0.10,0.18,0.33), (0.46-0.14*uNight)*smoothstep(0.86,1.02,vs.y));
  vec2 vg = (vs-0.5)*vec2(1.0,0.9);
  n *= 1.0 - (0.10+0.24*uNight)*dot(vg,vg);
  float al = b.a*a;
  float sa = sh*a*(1.0-al);
  o = vec4(n*al + vec3(0.13,0.12,0.34)*(1.0-0.6*uNight)*sa, al+sa);
}`
};
})();
