# 夜の書斎。革装の本が12冊並ぶ棚を、低い灯りがなめる。真ん中の1冊だけ少し引き出してある
# 使い方: python lib.py <a|b|h> w h samples out.png   a=灯りの前 b=灯り h=ホーム上部(横長)
import sys,random
from s import *
import numpy as np
kind,W,H,SP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
lit=kind!='a';s=reset(W,H,SP);world((.004,.007,.018),.25);random.seed(7)
def noise_bump(nt,p,scale,st,dist=.02):
    n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=8
    tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
    b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=st;b.inputs['Distance'].default_value=dist;nt.links.new(n.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal']);return n
def leather(c):
    m,p,nt=mat('lea',Roughness=.42,Coat_Weight=.35,Coat_Roughness=.28)
    n=noise_bump(nt,p,34,.35,.03);r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[1].position=.75
    e[0].color=(*[x*.45 for x in c],1);e[1].color=(*c,1);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],p.inputs['Base Color']);return m
wood,wp,wn=mat('wood',Roughness=.35,Coat_Weight=.5,Coat_Roughness=.15)
wv=wn.nodes.new('ShaderNodeTexWave');wv.inputs['Scale'].default_value=.5;wv.inputs['Distortion'].default_value=7;wv.inputs['Detail'].default_value=6
tc=wn.nodes.new('ShaderNodeTexCoord');mp=wn.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.25,2,5);wn.links.new(tc.outputs['Object'],mp.inputs[0]);wn.links.new(mp.outputs[0],wv.inputs[0])
cr=wn.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.012,.005,.0025,1);cr.color_ramp.elements[1].color=(.045,.019,.009,1);wn.links.new(wv.outputs[0],cr.inputs[0]);wn.links.new(cr.outputs[0],wp.inputs['Base Color'])
gold,gp,gn=mat('gold',Base_Color=(.95,.66,.32),Metallic=1,Roughness=.3);noise_bump(gn,gp,60,.12,.01)
paper,pp,_=mat('paper',Base_Color=(.72,.64,.48),Roughness=.85)
def box(loc,dim,m,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=dim;bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(m)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;return o
def book(x,w,h,d,m,pull=0,lean=0):
    # 背表紙: 横断面が丸い板を縦に押し出し、帯(バンド)を5本付ける
    n=28;V=[];F=[];prof=[]
    for i in range(n+1):
        t=-1+2*i/n;prof.append((t*w/2,-.34*w*(1-t*t)**.5*.75))
    prof=[(-w/2,d)]+prof+[(w/2,d)]
    k=len(prof)
    for z in(0,h):V+=[(a,b,z) for a,b in prof]
    for i in range(k):j=(i+1)%k;F.append((i,j,k+j,k+i))
    F.append(tuple(range(k))[::-1]);F.append(tuple(range(k,2*k)))
    os=[mesh('bk',V,F,m,False)];bv=os[0].modifiers.new('b','BEVEL');bv.width=.045;bv.segments=3;bv.limit_method='ANGLE'
    def band(z,t,out,mt):
        VV=[];q=prof[1:-1]
        for zz in(z-t/2,z+t/2):
            for a,b in q:VV.append((a*(1+out*.5),b-out,zz))
        r=len(q);FF=[(i,i+1,r+i+1,r+i) for i in range(r-1)]
        o=mesh('bd',VV,FF,mt);o.modifiers.new('s','SOLIDIFY').thickness=.03;os.append(o)
    for i in range(1,6):
        z=h*(.09+.155*i);band(z,.13,.055,m);band(z+.12,.018,.012,gold);band(z-.12,.018,.012,gold)
    band(.25,.05,.01,gold);band(h-.25,.05,.01,gold)
    zc=h*(.09+.155*4)+h*.0775   # 題を入れる枠: 金の菱形
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-.34*w*.75-.004,zc));o=bpy.context.object;o.scale=(w*.17,.012,w*.17);o.rotation_euler=(0,R(45),0);o.data.materials.append(gold);os.append(o)
    for o in os:
        o.location.x+=x;o.location.y-=pull;o.rotation_euler.y+=lean
        if lean and o.name.startswith('Cube'):o.location.x+=0
NV=(.012,.03,.10);BR=(.16,.045,.02);GR=(.018,.06,.038);WN=(.12,.012,.018);BK=(.018,.018,.022)
def shelf(z,seq,pi):
    x=-sum(w for w,_,_ in seq)/2
    for i,(w,h,c) in enumerate(seq):
        book_z=z
        n0=set(bpy.data.objects)
        book(x+w/2,w*1.0,h,4.2,leather(c),pull=(1.0 if i==pi else random.uniform(-.06,.1)))
        for o in set(bpy.data.objects)-n0:o.location.z+=z
        x+=w
    box((0,1.6,z-.28),(40,6,.5),wood,.06);box((0,-1.42,z-.28),(40,.05,.06),gold,.01)
C=[NV,BR,NV,GR,WN,NV,BR,BK,NV,GR,NV,WN,BR,NV]
def seq(off,hs):
    return [(random.uniform(1.25,1.95),hs+random.uniform(-.55,.4),C[(i*5+off)%len(C)]) for i in range(16)]
shelf(0,seq(0,8.2),7);shelf(-10,seq(3,8.0),-1);shelf(10.2,seq(6,8.2),-1);
box((0,4.6,2),(60,.3,60),wood,0)
if lit:
    a=light('SPOT',(-9,-13,16),(1.2,0,3.6),13000,(1,.68,.38),1.6);a.data.spot_size=R(44);a.data.spot_blend=1
    light('AREA',(-7,-9,3),(0,0,4),240,(1,.66,.38),2.5);light('AREA',(14,-13,9),(0,0,3),150,(.35,.5,1),8)
else:light('AREA',(14,-13,9),(0,0,3),100,(.35,.5,1),8)
if kind=='h':cam((-6.2,-19,6.4),(.5,0,4.3),52,.5,19)
else:cam((-5.6,-25,7),(.3,0,3.3),46,.6,25)
render(OUT)
