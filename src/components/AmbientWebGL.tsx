'use client';

import {useEffect,useRef} from 'react';

const vertexSource=`
attribute vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}
`;
const fragmentSource=`
precision mediump float;
uniform vec2 resolution;
uniform float time;
float field(vec2 p){
  float a=sin(p.x*1.25+time*.12)*cos(p.y*.85-time*.09);
  float b=sin((p.x+p.y)*.72-time*.08);
  float c=cos(length(p-vec2(.28,-.18))*2.1-time*.1);
  return a*.42+b*.28+c*.3;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*resolution)/min(resolution.x,resolution.y);
  float f=field(uv*2.1);
  float glow=exp(-length(uv-vec2(.22,.12)) * 2.3)*.18;
  float line=smoothstep(.68,.96,abs(sin((uv.y+f*.16)*18.0)));
  float shade=.018+glow+line*.018;
  vec3 mono=vec3(shade);
  gl_FragColor=vec4(mono, .7);
}
`;

export default function AmbientWebGL(){
 const canvasRef=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=canvasRef.current;
  if(!canvas)return;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compile=(type:number,source:string)=>{
   const shader=gl.createShader(type);if(!shader)return null;
   gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
   return shader;
  };
  const vs=compile(gl.VERTEX_SHADER,vertexSource),fs=compile(gl.FRAGMENT_SHADER,fragmentSource);
  if(!vs||!fs)return;
  const program=gl.createProgram();if(!program)return;
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  const buffer=gl.createBuffer();if(!buffer)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const resolution=gl.getUniformLocation(program,'resolution');
  const time=gl.getUniformLocation(program,'time');
  let frame=0,visible=true;
  const started=performance.now();
  const resize=()=>{
   const dpr=Math.min(window.devicePixelRatio||1,1.25);
   const width=Math.max(1,Math.floor(canvas.clientWidth*dpr));
   const height=Math.max(1,Math.floor(canvas.clientHeight*dpr));
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
  };
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!reduced)draw(performance.now());});
  visibility.observe(canvas);
  const draw=(now:number)=>{
   if(!visible)return;
   resize();gl.useProgram(program);gl.uniform2f(resolution,canvas.width,canvas.height);
   gl.uniform1f(time,reduced?0:(now-started)/1000);gl.drawArrays(gl.TRIANGLES,0,6);
   if(!reduced)frame=requestAnimationFrame(draw);
  };
  draw(performance.now());
  return()=>{cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
 },[]);
 return <canvas ref={canvasRef} className="br-ambient-webgl" aria-hidden="true"/>;
}
