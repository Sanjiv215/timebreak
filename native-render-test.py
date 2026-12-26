import ctypes as C, json, sys, os, time
from pathlib import Path
from PIL import Image
os.environ.setdefault('EGL_PLATFORM','surfaceless');os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
e=C.CDLL('libEGL.so.1');g=C.CDLL('libGLESv2.so.2');I=C.c_int;U=C.c_uint;F=C.c_float;P=C.c_void_p;B=C.c_ubyte
def fn(lib,n,restype,*args):
 f=getattr(lib,n);f.restype=restype;f.argtypes=list(args);return f
D=getattr(e,'eglGetDisplay');D.restype=P;D.argtypes=[P];init=fn(e,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I));choose=fn(e,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I));bindAPI=fn(e,'eglBindAPI',U,U);pb=fn(e,'eglCreatePbufferSurface',P,P,P,C.POINTER(I));ctx=fn(e,'eglCreateContext',P,P,P,P,C.POINTER(I));current=fn(e,'eglMakeCurrent',U,P,P,P,P)
d=D(None);major=I();minor=I();assert init(d,C.byref(major),C.byref(minor));assert bindAPI(0x30A0)
conf=P();num=I();attrs=(I*15)(0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3033,1,0x3040,0x44,0x3038);assert choose(d,attrs,C.byref(conf),1,C.byref(num)) and num.value
shaderfn=fn(g,'glCreateShader',U,U);shaderSrc=fn(g,'glShaderSource',None,U,I,C.POINTER(C.c_char_p),C.POINTER(I));compile=fn(g,'glCompileShader',None,U);getShader=fn(g,'glGetShaderiv',None,U,U,C.POINTER(I));shaderLog=fn(g,'glGetShaderInfoLog',None,U,I,C.POINTER(I),C.c_char_p);create=fn(g,'glCreateProgram',U);attach=fn(g,'glAttachShader',None,U,U);link=fn(g,'glLinkProgram',None,U);getProgram=fn(g,'glGetProgramiv',None,U,U,C.POINTER(I));progLog=fn(g,'glGetProgramInfoLog',None,U,I,C.POINTER(I),C.c_char_p);use=fn(g,'glUseProgram',None,U);ga=fn(g,'glGetAttribLocation',I,U,C.c_char_p);gu=fn(g,'glGetUniformLocation',I,U,C.c_char_p)
um=fn(g,'glUniformMatrix4fv',None,I,I,B,C.POINTER(F));u3=fn(g,'glUniform3fv',None,I,I,C.POINTER(F));u1=fn(g,'glUniform1f',None,I,F);ui=fn(g,'glUniform1i',None,I,I);u2=fn(g,'glUniform2f',None,I,F,F);getstr=fn(g,'glGetString',C.c_char_p,U)
enable=fn(g,'glEnable',None,U);disable=fn(g,'glDisable',None,U);clear=fn(g,'glClear',None,U);clearC=fn(g,'glClearColor',None,F,F,F,F);vp=fn(g,'glViewport',None,I,I,I,I);dm=fn(g,'glDepthMask',None,B);blend=fn(g,'glBlendFuncSeparate',None,U,U,U,U)
genb=fn(g,'glGenBuffers',None,I,C.POINTER(U));bb=fn(g,'glBindBuffer',None,U,U);bd=fn(g,'glBufferData',None,U,C.c_ssize_t,P,U);attr=fn(g,'glVertexAttribPointer',None,U,I,U,B,I,P);ea=fn(g,'glEnableVertexAttribArray',None,U);da=fn(g,'glDisableVertexAttribArray',None,U);constant3=fn(g,'glVertexAttrib3f',None,U,F,F,F);divisor=fn(g,'glVertexAttribDivisor',None,U,U);draw=fn(g,'glDrawArrays',None,U,I,I);inst=fn(g,'glDrawArraysInstanced',None,U,I,I,I)
gent=fn(g,'glGenTextures',None,I,C.POINTER(U));bt=fn(g,'glBindTexture',None,U,U);timg=fn(g,'glTexImage2D',None,U,I,I,I,I,I,U,U,P);tp=fn(g,'glTexParameteri',None,U,U,I);act=fn(g,'glActiveTexture',None,U);genf=fn(g,'glGenFramebuffers',None,I,C.POINTER(U));bf=fn(g,'glBindFramebuffer',None,U,U);ft=fn(g,'glFramebufferTexture2D',None,U,U,U,U,I);status=fn(g,'glCheckFramebufferStatus',U,U);genr=fn(g,'glGenRenderbuffers',None,I,C.POINTER(U));br=fn(g,'glBindRenderbuffer',None,U,U);rs=fn(g,'glRenderbufferStorage',None,U,U,I,I);fr=fn(g,'glFramebufferRenderbuffer',None,U,U,U,U)
read=fn(g,'glReadPixels',None,I,I,I,I,U,U,P);finish=fn(g,'glFinish',None);err=fn(g,'glGetError',U)
root=Path(sys.argv[1]);j=json.loads((root/'scene.json').read_text())
def check(msg):
 r=err()
 if r:raise RuntimeError(f'{msg}: GL {hex(r)}')
def shader(src,typ):
 s=shaderfn(typ);raw=src.encode();p=C.c_char_p(raw);length=I(len(raw));shaderSrc(s,1,C.byref(p),C.byref(length));compile(s);ok=I();getShader(s,0x8B81,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(8192);shaderLog(s,8192,None,log);raise RuntimeError(log.value.decode())
 return s
def program(v,f):
 p=create();attach(p,shader((root/(v+'.glsl')).read_text(),0x8B31));attach(p,shader((root/(f+'.glsl')).read_text(),0x8B30));link(p);ok=I();getProgram(p,0x8B82,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(8192);progLog(p,8192,None,log);raise RuntimeError(log.value.decode())
 return p
def buf(raw):
 b=U();genb(1,C.byref(b));bb(0x8892,b);payload=C.create_string_buffer(raw);bd(0x8892,len(raw),payload,0x88E4);return b
def target(w,h,hasDepth,nearest=False):
 f=U();t=U();r=U();genf(1,C.byref(f));gent(1,C.byref(t));bt(0x0DE1,t);timg(0x0DE1,0,0x1908,w,h,0,0x1908,0x1401,None)
 for a,b in [(0x2801,0x2600 if nearest else 0x2601),(0x2800,0x2600 if nearest else 0x2601),(0x2802,0x812F),(0x2803,0x812F)]:tp(0x0DE1,a,b)
 bf(0x8D40,f);ft(0x8D40,0x8CE0,0x0DE1,t,0)
 if hasDepth:
  genr(1,C.byref(r));br(0x8D41,r);rs(0x8D41,0x81A5,w,h);fr(0x8D40,0x8D00,0x8D41,r)
 assert status(0x8D40)==0x8CD5,hex(status(0x8D40));return (f,t,w,h)
def useTarget(t):
 bf(0x8D40,t[0] if t else 0);vp(0,0,t[2] if t else w,t[3] if t else h)
def txt(unit,t):
 act(0x84C0+unit);bt(0x0DE1,t[1])
def loc(p,n):return gu(p,n.encode())
def vec3(p,n,v):u3(loc(p,n),1,(F*3)(*v))
def mat(p,n,v):um(loc(p,n),1,0,(F*16)(*v))
def geometry(p,k,instances=False):
 b=bs[k];bb(0x8892,b);count=j['counts'][k]
 for name,size,off in [('aPos',3,0),('aNor',3,3),('aCol',3,6),('aMat',4,9)]:
  l=ga(p,name.encode())
  if l>=0:divisor(l,0);ea(l);attr(l,size,0x1406,0,52,P(off*4))
 li=ga(p,b'aInstance');u1(loc(p,'uInstanced'),float(instances))
 if li>=0:
  if instances:bb(0x8892,bs['offsets']);ea(li);attr(li,3,0x1406,0,12,None);divisor(li,1);inst(4,0,count,j['instances']);divisor(li,0);da(li);constant3(li,0.,0.,0.)
  else:divisor(li,0);da(li);constant3(li,0.,0.,0.);draw(4,0,count)
 else:draw(4,0,count)
def drawquad(p):
 bb(0x8892,qb);l=ga(p,b'aXY');divisor(l,0);ea(l);attr(l,2,0x1406,0,0,None);draw(4,0,6)
def image(name):
 px=(B*(w*h*4))();read(0,0,w,h,0x1908,0x1401,px);im=Image.frombytes('RGBA',(w,h),bytes(px)).transpose(Image.Transpose.FLIP_TOP_BOTTOM);im.save(root/name);return len(im.getcolors(w*h) or [])
for device,w,h in [('desktop',1280,800),('mobile',390,844)]:
 surf=pb(d,conf,(I*5)(0x3057,w,0x3056,h,0x3038));context=ctx(d,conf,None,(I*3)(0x3098,3,0x3038));assert surf and context and current(d,surf,surf,context);print(device,getstr(0x1F01).decode(),getstr(0x1F02).decode(),flush=True)
 depth=program('DEPTHVS','DEPTHFS');beauty=program('VS','FS');blur=program('QUADVS','BLURFS');comp=program('QUADVS','COMPFS')
 bs={k:buf((root/(k+'.bin')).read_bytes()) for k in ['staticGeo','instance','offsets','dynamic','fx']};qb=buf(bytes((F*12)(-1,-1,1,-1,-1,1,-1,1,1,-1,1,1)))
 sm=target(1024,1024,True,True);scene=target(w,h,True);b1=target(max(1,w//4),max(1,h//4),False);b2=target(b1[2],b1[3],False);m=j['matrices'][device]
 def render(cast=True,emissive=True,particles=True,bloom=True):
  t0=time.perf_counter();useTarget(sm);use(depth);enable(0x0B71);disable(0x0BE2);dm(1);clearC(1,1,1,1);clear(0x4100);mat(depth,'uLightVP',m['lightVP'])
  if cast:
   for k in ['staticGeo','dynamic']:geometry(depth,k)
   geometry(depth,'instance',True)
  check('shadow map')
  useTarget(scene);use(beauty);dm(1);enable(0x0B71);disable(0x0BE2);clearC(0,0,0,0);clear(0x4100);mat(beauty,'uVP',m['vp']);mat(beauty,'uLightVP',m['lightVP']);vec3(beauty,'uEye',m['eye']);vec3(beauty,'uSun',m['sun']);u1(loc(beauty,'uTime'),2.2);u1(loc(beauty,'uShadowTexel'),1/1024);txt(0,sm);ui(loc(beauty,'uShadow'),0)
  for i,x in enumerate(j['lights']):vec3(beauty,'uLamp'+str(i),x)
  vec3(beauty,'uLampPower',j['power'] if emissive else [0,0,0])
  for k in ['staticGeo','dynamic']:geometry(beauty,k)
  geometry(beauty,'instance',True);enable(0x0BE2);blend(0x0302,0x0303,1,0x0303);dm(0)
  if particles:geometry(beauty,'fx')
  dm(1);disable(0x0BE2);disable(0x0B71);check('beauty + instances')
  useTarget(b1);use(blur);txt(0,scene);ui(loc(blur,'uTex'),0);u2(loc(blur,'uStep'),1/b1[2],0);u1(loc(blur,'uThreshold'),1);drawquad(blur)
  useTarget(b2);txt(0,b1);u2(loc(blur,'uStep'),0,1/b2[3]);u1(loc(blur,'uThreshold'),0);drawquad(blur)
  if not bloom:clearC(0,0,0,1);clear(0x4000)
  useTarget(None);use(comp);txt(0,scene);txt(1,b2);ui(loc(comp,'uScene'),0);ui(loc(comp,'uBloom'),1);u1(loc(comp,'uTheme'),j.get('theme',0));u1(loc(comp,'uPhase'),j.get('phase',0));drawquad(comp);finish();check('postprocess');return (time.perf_counter()-t0)*1000
 ms0=render(False,False,False,False);n0=image(device+'-baseline.png');render(True,False,False,False);image(device+'-shadow-only.png');render(True,True,True,False);image(device+'-before-bloom.png');ms=render(True,True,True,True);n=image(device+'-cinematic.png');ms2=render(True,True,True,True);print(device,'PASS compile/link shadow map + actual GL instanced draw + beauty + 2 blur passes + composite; instances',j['instances'],'colors',n0,n,'native software frame ms',round(ms,1),'second',round(ms2,1),flush=True)
 from PIL import ImageChops
 def changed(a,b):
  aa=Image.open(root/(device+'-'+a+'.png')).convert('RGB');bb=Image.open(root/(device+'-'+b+'.png')).convert('RGB');diff=ImageChops.difference(aa,bb);changed=sum(1 for v in diff.getdata() if max(v)>3);return changed,round(100*changed/(w*h),2)
 print(device,'pixel deltas: shadow-only',changed('baseline','shadow-only'),'local lighting+particles',changed('shadow-only','before-bloom'),'bloom-only',changed('before-bloom','cinematic'),flush=True)

