# Evaluator beat: proyeksi subjek/kepala/figur sama rumus checker L2.
import json, math, subprocess, sys
subprocess.run(["npx","esbuild","shorts/kapal-pesiar-v4/trace.ts","--bundle","--platform=node",
 "--outfile=out/kp4-trace.cjs","--log-level=error"],check=True)
out=subprocess.run(["node","out/kp4-trace.cjs"],capture_output=True,text=True,check=True).stdout
d=json.loads(out)
BEATS=[("b1",0,64,"perempuan-makan"),("b2",64,86,"pria-makan"),("b3",86,158,"pelayan"),("b4",158,186,"perempuan-baca"),("b5",186,210,"pria-santai"),
 ("b6 perempuan-balkon f212-300",210,300,"perempuan-balkon")]
def proj(cam,p):
 f=[cam["target"][i]-cam["pos"][i] for i in range(3)]; n=math.sqrt(sum(x*x for x in f)); f=[x/n for x in f]
 r=[f[2]*0-f[1]*0,0,0]
 # right = fwd x up(0,1,0) -> (f.z*0? ) compute cross(f,[0,1,0]) = (f.y*0-f.z*1, f.z*0-f.x*0, f.x*1-f.y*0)=(-f.z,0,f.x)?? checker: right=cross(fwd,up_world)
 r=[-f[2],0,f[0]]; n=math.sqrt(sum(x*x for x in r)); r=[x/n for x in r]
 u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]]
 rel=[p[i]-cam["pos"][i] for i in range(3)]
 zc=sum(rel[i]*f[i] for i in range(3)); xc=sum(rel[i]*r[i] for i in range(3)); yc=sum(rel[i]*u[i] for i in range(3))
 tv=math.tan(math.radians(cam["fov"])/2); th=tv*0.5625
 if zc<=0: return None
 return (0.5+0.5*xc/(zc*th), 0.5-0.5*yc/(zc*tv), zc, 2*zc*tv)
for bid,a,b,subj in BEATS:
 inb=0; worst_head=999; worst_fig=999; vis=0; hold=0; edge=0
 for fr in d["data"][a:b]:
  c=[x for x in fr["chars"] if x["id"]==subj][0]; cam=fr["camera"]
  torso=c["hips"]; s=proj(cam,torso)
  if s and 0<=s[0]<=1 and 0<=s[1]<=1:
   vis+=1
   if 0.3<=s[0]<=0.7 and 0.3<=s[1]<=0.7: inb+=1
   if s[0]<0.02 or s[0]>0.98: edge+=1
   frame_h=s[3]; frame_w=frame_h*0.5625
   head_px=0.5/frame_w*540; worst_head=min(worst_head,head_px)
   ht=proj(cam,[c["head"][0],c["head"][1]+0.25,c["head"][2]]); ft=proj(cam,c["footR"] if c["footR"][1]<c["footL"][1] else c["footL"]); fig_h=abs(ht[1]-ft[1]) if ht and ft else 0; worst_fig=min(worst_fig,fig_h)
   if fig_h>=0.25: hold+=1
 print(f"{bid} {subj} f{a}-{b}: tengah {inb/(b-a):.0%} terlihat {vis} kepalaMin {worst_head:.0f}px figurMin {worst_fig:.3f} tahan {hold} tepi {edge}")
# kamera putar/kecepatan
maxrot=0; maxsp=0; prev=None
for fr in d["data"]:
 cam=fr["camera"]; f=[cam["target"][i]-cam["pos"][i] for i in range(3)]; n=math.sqrt(sum(x*x for x in f)); f=tuple(x/n for x in f)
 if prev:
  dot=max(-1,min(1,sum(f[i]*prev[0][i] for i in range(3)))); rr=math.degrees(math.acos(dot))
  maxrot=max(maxrot,rr)
  maxsp=max(maxsp,math.dist(cam["pos"],prev[1])*30)
 prev=(f,cam["pos"])
print(f"kamera putar maks {maxrot:.2f}°/frame kecepatan maks {maxsp:.1f} m/dtk")
