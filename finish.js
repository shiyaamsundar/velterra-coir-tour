import * as T from 'three';

// Render colour and depth once. Estimate contact shading in camera space,
// then combine it with a narrow glow around bright openings in the roof.
export function finish(renderer,camera){
 const size=new T.Vector2(),stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const surface=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:new T.DepthTexture(1,1),samples:2});
 const u={colour:{value:surface.texture},depth:{value:surface.depthTexture},pixel:{value:new T.Vector2()},inv:{value:camera.projectionMatrixInverse},sun:{value:new T.Vector2()},gain:{value:0}};
 stage.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 point; void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 point;
 uniform sampler2D colour,depth;
 uniform mat4 inv;
 uniform vec2 pixel,sun;
 uniform float gain;
 vec3 pos(vec2 uv){vec4 q=inv*vec4(uv*2.-1.,texture2D(depth,uv).x*2.-1.,1.);return q.xyz/q.w;}
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 void main(){
 vec2 uv=point;
 vec3 col=texture2D(colour,uv).rgb;
 vec3 here=pos(uv);
 vec3 norm=normalize(cross(dFdx(here),dFdy(here)));
 float v=noise(gl_FragCoord.xy),a=v*6.283,occ=0.;
 float radius=clamp(-.157/here.z,.003,.043);
 vec2 aspect=vec2(pixel.x/pixel.y,1.);
 vec3 bloom=vec3(0.);
 vec2 dir=vec2(cos(a),sin(a));
 mat2 rot=mat2(-.737,.675,-.675,-.737);
 for(int i=0;i<12;i++){
  float d=(float(i)+.5)/12.;
  vec2 coord=uv+dir*aspect*radius*d;
  vec3 ray=pos(coord)-here;
  float len=max(length(ray),.0005);
  occ+=max(dot(norm,ray/len)-.108,0.)*(1.-smoothstep(.04,.89,len));
  vec3 adjacent=texture2D(colour,uv+dir*aspect*d*.032).rgb;
  bloom+=max(adjacent-.62,vec3(0.));
  dir=rot*dir;
 }
 col*=1.-min(.56,occ*.235);
 col+=bloom*.043;
 vec2 delta=sun-uv;
 float veil=0.;
 for(int i=0;i<10;i++){
  vec2 st=uv+delta*(float(i)+v)*.067;
  float z=texture2D(depth,st).x;
  veil+=smoothstep(.9989,.99991,z);
 }
 col+=vec3(1.,.63,.25)*gain*veil*.016*exp(-length(delta/aspect)*3.);
 float l=dot(col,vec3(.299,.587,.114));
 col=mix(vec3(l),col,1.12);
 col*=vec3(1.04,1.03,.992);
 col=(col-.12)*1.085+.12;
 col*=1.-.21*dot(uv-.5,uv-.5);
 col=clamp(col,0.,1.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(v-.5)*.012;
 }`
 })));
 const p=new T.Vector3();
 return (scene)=>{
 renderer.getDrawingBufferSize(size);
 if(size.x!==surface.width||size.y!==surface.height){surface.setSize(size.x,size.y);u.pixel.value.set(1/size.x,1/size.y)}
 renderer.setRenderTarget(surface);renderer.render(scene,camera);renderer.setRenderTarget(null);
 p.set(.94,.32,-.52).multiplyScalar(150).add(camera.position).project(camera);
 u.sun.value.set(.5+p.x*.5,.5+p.y*.5);u.gain.value=p.z>1||p.z<0?0:Math.max(0,Math.min(1,2-Math.abs(p.x)));
 renderer.render(stage,lens)
 }
}
