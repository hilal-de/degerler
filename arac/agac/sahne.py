import bpy,json,sys,math,random,numpy as np
from mathutils import Vector
A='/tmp/claude-0/s/066385863360/scratchpad/agac/';T=A+'node_modules/@dgreenheck/ez-tree/src/lib/assets/'
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def nodes(m):
    m.use_nodes=True;n=m.node_tree;return n,n.nodes,n.links
def img(n,path,nc=False):
    t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(path,check_existing=True)
    if nc:t.image.colorspace_settings.name='Non-Color'
    return t
def mats():
    M={}
    m=bpy.data.materials.new('kabuk');t,n,l=nodes(m);b=n['Principled BSDF'];c=img(n,T+'bark/oak_color_1k.jpg');uv=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2,1.2,1);l.new(uv.outputs['UV'],mp.inputs[0])
    nm=img(n,T+'bark/oak_normal_1k.jpg',1);N=n.new('ShaderNodeNormalMap');N.inputs[0].default_value=1.6
    for q in(c,nm):l.new(mp.outputs[0],q.inputs[0])
    hs=n.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.75;hs.inputs['Value'].default_value=.95;l.new(c.outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Base Color']);l.new(nm.outputs[0],N.inputs[1]);l.new(N.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=.9;M['b']=m
    m=bpy.data.materials.new('yaprak');t,n,l=nodes(m);b=n['Principled BSDF'];c=img(n,T+'leaves/oak_color.png');at=n.new('ShaderNodeAttribute');at.attribute_name='ton';hs=n.new('ShaderNodeHueSaturation')
    def mr(a,z):
        r=n.new('ShaderNodeMapRange');r.inputs[3].default_value=a;r.inputs[4].default_value=z;l.new(at.outputs['Fac'],r.inputs[0]);return r
    l.new(mr(.475,.505).outputs[0],hs.inputs['Hue']);l.new(mr(1.3,2.0).outputs[0],hs.inputs['Value']);hs.inputs['Saturation'].default_value=.92;l.new(c.outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.5
    tr=n.new('ShaderNodeBsdfTranslucent');g=n.new('ShaderNodeMixRGB');g.blend_type='MULTIPLY';g.inputs[0].default_value=1;g.inputs[2].default_value=(1.5,1.7,.5,1);l.new(hs.outputs[0],g.inputs[1]);l.new(g.outputs[0],tr.inputs[0])
    mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=.42;l.new(b.outputs[0],mx.inputs[1]);l.new(tr.outputs[0],mx.inputs[2])
    tp=n.new('ShaderNodeBsdfTransparent');ma=n.new('ShaderNodeMixShader');th=n.new('ShaderNodeMath');th.operation='GREATER_THAN';th.inputs[1].default_value=.5;l.new(c.outputs[1],th.inputs[0]);l.new(th.outputs[0],ma.inputs[0]);l.new(tp.outputs[0],ma.inputs[1]);l.new(mx.outputs[0],ma.inputs[2]);l.new(ma.outputs[0],n['Material Output'].inputs[0]);M['l']=m
    m=bpy.data.materials.new('cim');t,n,l=nodes(m);b=n['Principled BSDF'];oi=n.new('ShaderNodeObjectInfo');r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(.07,.145,.02,1);e[1].color=(.24,.33,.06,1);x=e.new(.5);x.color=(.125,.24,.032,1);l.new(oi.outputs['Random'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55
    tr=n.new('ShaderNodeBsdfTranslucent');l.new(r.outputs[0],tr.inputs[0]);mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=.4;l.new(b.outputs[0],mx.inputs[1]);l.new(tr.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n['Material Output'].inputs[0]);M['g']=m
    m=bpy.data.materials.new('zemin');t,n,l=nodes(m);b=n['Principled BSDF'];no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.9;no.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],no.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.35;e[1].position=.68;e[0].color=(.035,.08,.009,1);e[1].color=(.06,.125,.014,1);l.new(no.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;M['z']=m
    m=bpy.data.materials.new('toprak');t,n,l=nodes(m);b=n['Principled BSDF'];no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=14;no.inputs['Detail'].default_value=10;r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[1].position=.75;e[0].color=(.03,.016,.008,1);e[1].color=(.16,.095,.05,1);l.new(no.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=.04;l.new(no.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=1;M['t']=m
    return M
def mesh(name,d,mat):
    p=np.array(d['p']).reshape(-1,3);p=np.stack([p[:,0],-p[:,2],p[:,1]],1);f=np.array(d['i']).reshape(-1,3);uv=np.array(d['uv']).reshape(-1,2)
    m=bpy.data.meshes.new(name);m.from_pydata(p.tolist(),[],f.tolist());u=m.uv_layers.new();u.data.foreach_set('uv',uv[f.ravel()].ravel());m.materials.append(mat);m.polygons.foreach_set('use_smooth',[True]*len(f))
    if name.startswith('l'):
        rs=np.random.RandomState(4).rand(len(p)//8+1);a=m.attributes.new('ton','FLOAT','POINT');a.data.foreach_set('value',rs[np.arange(len(p))//8])
    m.update();return m
def tree(f,M,H=None):
    d=json.load(open(A+'geo/'+f+'.json'))
    if H:
        q=H/max(d['l']['p'][1::3])
        for z in 'bl':d[z]['p']=[x*q for x in d[z]['p']]
    return mesh('b'+f,d['b'],M['b']),mesh('l'+f,d['l'],M['l'])
def put(ms,loc,s=1,r=0):
    for m in ms:
        o=bpy.data.objects.new(m.name,m);o.location=loc;o.scale=(s,)*3;o.rotation_euler[2]=r;bpy.context.collection.objects.link(o)
def tepe(x,y):
    return .10*math.sin(x*.35+1)*math.cos(y*.27)+ (max(0,y-10)**1.25)*.012*(1+.35*math.sin(x*.06+.8))
def zemin(M,ac,near=-9,N=15000,half=9,far=26,seed=1,h=1):
    xs=np.linspace(-90,90,181);ys=np.concatenate([np.linspace(-12,30,85),np.linspace(31,120,60)]);v=[(x,y,tepe(x,y)) for y in ys for x in xs];w=len(xs);f=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(len(ys)-1) for i in range(w-1)]
    m=bpy.data.meshes.new('z');m.from_pydata(v,[],f);m.materials.append(M['z']);m.polygons.foreach_set('use_smooth',[True]*len(f));bpy.context.collection.objects.link(bpy.data.objects.new('z',m))
    R=random.Random(seed);tuft=[]
    for k in range(6):
        v=[];f=[]
        for _ in range(26):
            a=R.uniform(0,6.28);d=R.uniform(0,.15);x,y=d*math.cos(a),d*math.sin(a);hh=R.uniform(.09,.24)*h;be=R.uniform(.02,.12);b=R.uniform(0,6.28);wd=R.uniform(.004,.0075);c=R.uniform(0,6.28);dx,dy=math.cos(c)*wd,math.sin(c)*wd;i=len(v)
            for t,wf in((0,1),(.4,.9),(.75,.6)):
                ox,oy=be*t*t*math.cos(b),be*t*t*math.sin(b);v+=[(x+ox-dx*wf,y+oy-dy*wf,hh*t-.02),(x+ox+dx*wf,y+oy+dy*wf,hh*t-.02)]
            v.append((x+be*math.cos(b),y+be*math.sin(b),hh));f+=[(i,i+1,i+3,i+2),(i+2,i+3,i+5,i+4),(i+4,i+5,i+6)]
        m=bpy.data.meshes.new('c%d'%k);m.from_pydata(v,[],f);m.materials.append(M['g']);tuft.append(m)
    for _ in range(N):
        y=near+(far-near)*R.random()**1.5;hw=half*(.45+.06*(y-near));x=R.uniform(-hw,hw)+2*0
        if any((x-a)**2+(y-b)**2<(r*R.uniform(.75,1.15))**2 for a,b,r in ac):continue
        o=bpy.data.objects.new('c',R.choice(tuft));o.location=(x,y,tepe(x,y));s=R.uniform(.7,1.35)*(1+max(0,y-8)*.02);o.scale=(s*1.25,s*1.25,s);o.rotation_euler[2]=R.uniform(0,6.28);bpy.context.collection.objects.link(o)
    # ufka kadar çimen: uzaklaştıkça öbekler büyür
    for _ in range(46000):
        y=-2+114*R.random();hw=(y+18)*.47;x=R.uniform(-hw,hw);q=R.uniform(.75,1.3);o=R.choice(tuft)
        if R.random()>.12+.88*min(1,max(0,(y+2)/26)):continue
        if any((x-a)**2+(y-b)**2<(r*1.5)**2 for a,b,r in ac):continue
        o=bpy.data.objects.new('c',o);o.location=(x,y,tepe(x,y));b=1.0+max(0,y)*.05;o.scale=(b*q*1.5,b*q*1.5,(1.0+max(0,y)*.012)*q);o.rotation_euler[2]=R.uniform(0,6.28);bpy.context.collection.objects.link(o)
def toprak(M,x,y,r):
    v=[(x,y,tepe(x,y)+.07*min(r,1))];f=[];n=40;R=random.Random(3);K=6
    for k in range(1,K+1):
        for i in range(n):
            a=i/n*6.283;rr=r*k/K*(1+.08*math.sin(3*a+1)+.05*math.sin(7*a));px,py=x+rr*math.cos(a),y+rr*math.sin(a);v.append((px,py,tepe(px,py)+.07*min(r,1)*(1-(k/K)**2)+(R.uniform(-.008,.012) if k<K else -.02)))
    for i in range(n):f.append((0,1+i,1+(i+1)%n))
    for k in range(K-1):
        for i in range(n):a=1+k*n+i;b=1+k*n+(i+1)%n;f.append((a,a+n,b+n,b))
    m=bpy.data.meshes.new('t');m.from_pydata(v,[],f);m.materials.append(M['t']);m.polygons.foreach_set('use_smooth',[True]*len(f));bpy.context.collection.objects.link(bpy.data.objects.new('t',m))
def gok(az=-50,el=42):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background') or n.new('ShaderNodeBackground');out=n.get('World Output') or n.new('ShaderNodeOutputWorld');l.new(bg.outputs[0],out.inputs[0])
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(.80,.90,.96,1);e[1].position=.5;e[1].color=(.10,.34,.80,1);x=e.new(.14);x.color=(.42,.70,.95,1);l.new(sp.outputs[2],r.inputs[0])
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.4);mp.inputs['Location'].default_value=(.35,0,.2);l.new(tc.outputs['Generated'],mp.inputs[0]);no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.6;no.inputs['Detail'].default_value=9;no.inputs['Roughness'].default_value=.56;l.new(mp.outputs[0],no.inputs[0]);c=n.new('ShaderNodeValToRGB');e=c.color_ramp.elements;e[0].position=.53;e[1].position=.80;l.new(no.outputs[0],c.inputs[0])
    mx=n.new('ShaderNodeMixRGB');l.new(c.outputs[0],mx.inputs[0]);l.new(r.outputs[0],mx.inputs[1]);mx.inputs[2].default_value=(.97,.98,1,1);l.new(mx.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
    s=bpy.data.lights.new('g','SUN');s.energy=4.6;s.angle=.012;s.color=(1,.93,.80);o=bpy.data.objects.new('g',s);o.rotation_euler=(math.radians(90-el),0,math.radians(az));bpy.context.collection.objects.link(o)
def uzak(M,ms,n=150,seed=5,y0=78,y1=116):
    R=random.Random(seed)
    for _ in range(n):
        x=R.uniform(-62,62);y=R.uniform(y0,y1);put(R.choice(ms),(x,y,tepe(x,y)-.3),R.uniform(.75,1.25),R.uniform(0,6.28))
def uc(M):
    a=tree('f12_11',M,6.4);b=tree('f12_222',M,6.0)
    for m,x,y,q,r in((a,-14,46,1.1,.4),(b,-7.5,52,1.0,2.1),(a,12.5,48,1.15,3.9)):put(m,(x,y,tepe(x,y)-.05),q,r)
def cek(out,W,H,cam,hedef,lens,S):
    s=bpy.context.scene;c=bpy.data.cameras.new('k');c.lens=lens;o=bpy.data.objects.new('k',c);o.location=cam;o.rotation_euler=(Vector(hedef)-Vector(cam)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);s.camera=o
    s.render.engine='CYCLES';cy=s.cycles;cy.device='CPU';cy.samples=S;cy.use_denoising=True;cy.transparent_max_bounces=24;cy.max_bounces=7;cy.use_adaptive_sampling=True
    s.render.resolution_x=W;s.render.resolution_y=H;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.7
    s.render.image_settings.file_format='PNG';s.render.filepath=out;bpy.ops.render.render(write_still=True)
