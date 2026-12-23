export const screenVertex = `#version 300 es
precision highp float;
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const giftVertex = `#version 300 es
precision highp float;
uniform vec3 giftCenter;
uniform vec2 giftSize;
uniform float giftPitch;
uniform float worldH;
uniform float aspect;
out vec2 uv;
void main() {
  vec2 corners[6] = vec2[6](vec2(0.,0.),vec2(1.,0.),vec2(0.,1.),
    vec2(0.,1.),vec2(1.,0.),vec2(1.,1.));
  uv = corners[gl_VertexID];
  vec2 local = (uv - .5) * giftSize;
  float c = cos(giftPitch), s = sin(giftPitch);
  vec3 p = giftCenter + vec3(local.x, -local.y*c, local.y*s);
  float perspective = 1100. / (1100. - p.z);
  gl_Position = vec4(2.*p.x*perspective/(worldH*aspect),
    -2.*(p.y-408.)*perspective/worldH, -p.z/700., 1.);
}`;

export const giftFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D giftTexture;
uniform sampler2D sceneDepth;
uniform vec2 viewport;
out vec4 frag;
void main() {
  float depth = texture(sceneDepth, gl_FragCoord.xy / viewport).r;
  if (gl_FragCoord.z > depth + .0015) discard;
  frag = texture(giftTexture, uv);
  if (frag.a < .02) discard;
}`;

export const projection = `
uniform float worldH;
uniform float aspect;
uniform float time;
uniform float turnAngle;
uniform float lift;
uniform float tilt;
uniform float paperOpen;
float paperAngle(vec3 p, float kind) {
  return kind == 8.0 ? paperOpen * .62 * smoothstep(0., 65., p.z) : 0.;
}
vec3 openPaper(vec3 p, float kind) {
  float a = paperAngle(p, kind);
  float y = p.y - 528.;
  return vec3(p.x, 528. + cos(a)*y + sin(a)*p.z, -sin(a)*y + cos(a)*p.z);
}
bool movesWithBouquet(vec3 p, float kind) {
  if (kind == 11.0) return false; // Ice remains planted in the snow.
  if ((kind == 2.0 || kind == 10.0) && p.y > 565.0) return false;
  return true;
}
vec3 turnY(vec3 p) {
  float c=cos(turnAngle), s=sin(turnAngle);
  return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z);
}
vec3 tiltX(vec3 p) {
  float c=cos(tilt), s=sin(tilt);
  return vec3(p.x, c*p.y-s*p.z, s*p.y+c*p.z);
}
vec3 bend(vec3 p, float kind) {
  if (!movesWithBouquet(p,kind)) return p;
  p = openPaper(p, kind);
  float rise = max(0.0, (528.0-p.y)/330.0);
  p.x += 3.0 * pow(rise,1.5) * sin(3.556-1.8*rise);
  p.x += 4.0 * pow(rise,1.4) * sin(time*.75 + p.y*.008);
  if (kind > 8.5 && kind < 9.5 && p.y > 528.0) {
    p.x += 3.0 * min(1.0,(p.y-528.0)/70.0) * sin(time*1.15 + p.y*.065);
  }
  p=turnY(p);
  p.y-=528.0;
  p=tiltX(p);
  p.y+=528.0;
  p.y-=lift;
  return p;
}
vec4 projectPoint(vec3 p) {
  float s = 1100.0 / (1100.0-p.z);
  return vec4(2.0*p.x*s/(worldH*aspect), -2.0*(p.y-408.0)*s/worldH, -p.z/700.0, 1.0);
}
`;

export const groundFragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
uniform float worldH;
uniform float aspect;
uniform float lift;
float drift(vec2 p) {
  return sin(.021*p.x + .9*sin(.013*p.y)) +
    .7*sin(.034*p.y+.012*p.x+1.3)+.35*sin(.071*p.x-.052*p.y);
}
void main() {
  float py = 408.0 + (.5-uv.y)*worldH;
  float px = (uv.x-.5)*worldH*aspect;
  if (py < 530.0) { frag=vec4(0.0,0.0,0.0,0.0); return; }
  float slope = max(1.0,py-408.0);
  float z = 1100.0*(1.0-198.0/slope);
  float x = px*(1100.0-z)/1100.0;
  for(int i=0;i<3;i++){
    float rise = 3.6*drift(vec2(x,z))+17.0*exp(-(x*x+z*z)/9025.0);
    z=1100.0*(1.0-(198.0-rise)/slope);
    x=px*(1100.0-z)/1100.0;
  }
  float d=drift(vec2(x,z));
  float pool=exp(-(x*x+z*z*.64)/72900.0)*smoothstep(-620.,-279.,z);
  float contact=1.0-.65*exp(-(x*x+z*z*1.8)/(1600.0+lift*25.0))*exp(-lift*.018);
  float grain=.5+.5*sin(x*.71+sin(z*.45))*sin(z*.63-x*.12);
  float light=clamp(.48+.12*d+.08*grain,0.,1.);
  vec3 col=mix(vec3(.19,.30,.54),vec3(.86,.93,1.),light);
  col *= .98*pool*contact*(.45+.75*light);
  frag=vec4(col,1.0/255.0);
}`;

export const pointVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec4 normal;
layout(location=2) in vec4 material;
${projection}
uniform float pointSize;
out vec3 color;
flat out float kind;
void main() {
  kind = floor(normal.w*127.0+.5);
  vec3 original=position/32.0;
  vec3 p=bend(original,kind);
  vec3 n0=normalize(normal.xyz);
  float paperRotation = paperAngle(original, kind);
  n0.yz = mat2(cos(paperRotation), -sin(paperRotation), sin(paperRotation), cos(paperRotation)) * n0.yz;
  vec3 n=movesWithBouquet(original,kind) ? tiltX(turnY(n0)) : n0;
  if(n.z<0.0) n=-n;
  vec3 L=normalize(vec3(.0825,-.62,.56));
  vec3 back=normalize(vec3(.70,-.42,-.30));
  float diffuse=.26+.86*clamp(.18+.82*dot(n,L),0.,1.);
  float rim=.55*max(dot(n,back),0.)*clamp(1.15-n.z,0.,1.);
  float spec=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),26.);
  vec3 base=material.rgb*1.3;
  color=base*diffuse + rim*(.35+max(base.r,max(base.g,base.b)))*vec3(.59,.77,1.) + .23*spec*vec3(1.,.96,1.);
  if(kind==2.0 || kind==10.0) {
    float before=.45+.65*max(dot(n0,L),0.);
    float after=.45+.65*max(dot(n,L),0.);
    color=base*clamp(after/before,.6,1.5)*(.96+.04*sin(time*1.4+p.x*.11+p.y*.07));
  }
  if(kind==11.0) color=base*(.55+.70*abs(dot(n,L)))+ .32*pow(abs(dot(n,normalize(L+vec3(0,0,1)))),12.)*vec3(.8,.9,1.);
  float far=clamp(length(p-vec3(0,345,0))/185.0,0.,1.);
  float cold=1.-smoothstep(-.05,.28,1.1-.9*far);
  if(kind!=10.0 && kind!=11.0) color=mix(color,vec3(.58,.75,.96)*(.45+dot(base,vec3(.3,.59,.11))),cold*.72);
  gl_Position=projectPoint(p);
  gl_PointSize=pointSize;
}`;

export const pointFragment = `#version 300 es
precision highp float;
in vec3 color;
flat in float kind;
out vec4 frag;
void main(){
  vec2 d=gl_PointCoord-.5;
  if(dot(d,d)>.27) discard;
  frag=vec4(clamp(color,0.,1.),kind/255.);
}`;

export const glowVertex = `#version 300 es
precision highp float;
${projection}
uniform vec4 sources[64];
uniform float pixelScale;
uniform float sizeFactor;
out float strength;
void main(){
  vec4 s=sources[gl_VertexID];
  vec3 p=bend(s.xyz,0.);
  p.z+=60.;
  strength=.18+.82*pow(.5+.5*sin(time*1.65-s.w*5.+float(gl_VertexID)*.32),3.);
  gl_Position=projectPoint(p);
  gl_PointSize=clamp(sizeFactor*pixelScale,3.,42.);
}`;
export const glowFragment = `#version 300 es
precision highp float;
in float strength;
uniform vec3 tint;
out vec4 frag;
void main(){
  vec2 d=gl_PointCoord-.5;
  float r=length(d)*2.;
  if(r>1.) discard;
  float halo=exp(-r*5.)*.8+exp(-r*r*12.)*.45;
  float cross=(exp(-abs(d.x)*95.)*exp(-abs(d.y)*8.)+exp(-abs(d.y)*95.)*exp(-abs(d.x)*8.))*.34;
  frag=vec4(tint*(halo+cross)*strength,0.);
}`;

export const snowVertex = `#version 300 es
precision highp float;
uniform float time;
uniform float aspect;
uniform float pixelScale;
out float depth;
out float turn;
float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
void main(){
  float id=float(gl_VertexID)+1.;
  depth=pow(hash(id+17.),2.);
  float x=hash(id)*2.-1.;
  float y=fract(hash(id+71.)+time*(.018+.065*depth));
  x=mod(x+sin(time*.6+id)*.035/aspect+time*.012/aspect+1.,2.)-1.;
  turn=hash(id+43.)*6.283+time*(hash(id+9.)-.5)*.4;
  gl_Position=vec4(x,1.1-2.2*y,0.,1.);
  gl_PointSize=max(1.2,(1.2+depth*10.)*pixelScale);
}`;
export const snowFragment = `#version 300 es
precision highp float;
in float depth;
in float turn;
out vec4 frag;
void main(){
  vec2 d=(gl_PointCoord-.5)*2.;
  float r=length(d);
  if(r>1.) discard;
  float a=atan(d.y,d.x)+turn;
  float arms=abs(cos(a*3.));
  float shape=depth>.62 ? max(exp(-r*r*12.),pow(arms,28.)*(1.-r)) : exp(-r*r*3.);
  if(shape<.12) discard;
  frag=vec4(vec3(.82,.91,1.)*shape*(.42+.58*depth), (depth>.62?12.:10.)/255.);
}`;

// Reduce the shaded scene to one color and one glyph per character cell.
export const cellsFragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
uniform sampler2D scene;
uniform sampler2D words;
uniform ivec2 grid;
uniform ivec2 sceneSize;
uniform ivec4 edges;
float lum(vec3 c){return dot(c,vec3(.30,.59,.11));}
void main(){
  ivec2 cell=clamp(ivec2(gl_FragCoord.xy),ivec2(0),grid-1);
  int row=grid.y-1-cell.y;
  vec3 sum=vec3(0.);
  float low=1., high=0.;
  int kind=0;
  vec3 left=vec3(0.), right=vec3(0.), top=vec3(0.), bottom=vec3(0.);
  for(int y=0;y<5;y++) for(int x=0;x<3;x++){
    ivec2 p=ivec2(cell.x*3+x,cell.y*5+y);
    vec4 s=texelFetch(scene,clamp(p,ivec2(0),sceneSize-1),0);
    sum+=s.rgb;
    float l=lum(s.rgb); low=min(low,l); high=max(high,l);
    int k=int(floor(s.a*255.+.5));
    if(x==1 && y==2) kind=k;
    if(x==0) left+=s.rgb; if(x==2) right+=s.rgb;
    if(y==4) top+=s.rgb; if(y==0) bottom+=s.rgb;
  }
  vec3 c=sum/15.;
  // A small, multiscale light halo around bright samples.
  vec3 halo=vec3(0.);
  for(int i=0;i<8;i++){
    float a=float(i)*.785398;
    ivec2 p=cell*ivec2(3,5)+ivec2(1,2)+ivec2(round(vec2(cos(a),sin(a))*vec2(7.,11.)));
    vec3 v=texelFetch(scene,clamp(p,ivec2(0),sceneSize-1),0).rgb;
    halo+=v*max(0.,max(v.r,max(v.g,v.b))-.48);
  }
  c=clamp(c*1.26+halo*.055,0.,1.);
  if(max(c.r,max(c.g,c.b))<.025) {frag=vec4(0.); return;}
  vec4 meta=texelFetch(words,ivec2(0,kind),0);
  int lengthWord=max(1,int(floor(meta.r*255.+.5)));
  int index=(cell.x+5*row)%lengthWord;
  int glyph=int(floor(texelFetch(words,ivec2(index+1,kind),0).r*255.+.5));
  if(high-low>max(.09,.32*high) && kind!=12) {
    float dx=lum(right-left)/5., dy=lum(top-bottom)/3.;
    if(abs(dx)>abs(dy)*1.7) glyph=edges.x;
    else if(abs(dy)>abs(dx)*1.7) glyph=edges.y;
    else glyph=(dx*dy>0.)?edges.z:edges.w;
  }
  frag=vec4(c,float(glyph)/255.);
}`;

export const glyphFragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
uniform sampler2D cells;
uniform sampler2D atlas;
uniform ivec2 grid;
void main(){
  vec2 p=clamp(uv,vec2(0.),vec2(.999999))*vec2(grid);
  ivec2 cell=clamp(ivec2(p),ivec2(0),grid-1);
  vec4 c=texelFetch(cells,cell,0);
  if(c.a<.001) {frag=vec4(0.,0.,0.,1.); return;}
  int glyph=int(floor(c.a*255.+.5));
  vec2 local=vec2(fract(p.x),1.-fract(p.y));
  vec2 at=(vec2(float(glyph%16),float(glyph/16))+local)/vec2(16.,8.);
  float ink=texture(atlas,at).r;
  vec3 bg=c.rgb*.42;
  vec3 fg=min(c.rgb*1.18,vec3(1.));
  frag=vec4(mix(bg,fg,ink),1.);
}`;
