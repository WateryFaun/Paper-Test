# Konversi trace scene -> rcm2-trace/1: posisi sendi/kamera asli + prop layout,
# keterbacaan proyeksi 540x960 (diameter kepala asli kit 0,5 m).
import json, math, subprocess, hashlib, pathlib
root = pathlib.Path(__file__).resolve().parents[3]
subprocess.run(["npx","esbuild","shorts/kapal-pesiar-v4/trace.ts","--bundle","--platform=node",
  "--outfile=out/kp4-trace.cjs","--log-level=error"],cwd=root,check=True)
src=json.loads(subprocess.run(["node","out/kp4-trace.cjs"],cwd=root,capture_output=True,text=True,check=True).stdout)
pathlib.Path("trace.json").write_text(json.dumps(src))
man=json.load(open("manifest.json"))
def proj(cam,p):
 f=[cam["target"][i]-cam["pos"][i] for i in range(3)]; n=math.sqrt(sum(x*x for x in f)); f=[x/n for x in f]
 r=[-f[2],0,f[0]]; n=math.sqrt(sum(x*x for x in r)) or 1; r=[x/n for x in r]
 u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
 rel=[p[i]-cam["pos"][i] for i in range(3)]; zc=sum(rel[i]*f[i] for i in range(3))
 if zc<=0: return None
 xc=sum(rel[i]*r[i] for i in range(3)); yc=sum(rel[i]*u[i] for i in range(3))
 tv=math.tan(math.radians(cam["fov"])/2); th=tv*0.5625
 return (0.5+0.5*xc/(zc*th),0.5-0.5*yc/(zc*tv),2*zc*tv)
PARTS=[("torso","hips",0.19),("head","head",0.25),("shoulder_l","shoulderL",0.03),("shoulder_r","shoulderR",0.03),
 ("elbow_l","elbowL",0.03),("elbow_r","elbowR",0.03),("hand_l","handL",0.04),("hand_r","handR",0.04),
 ("hand_target_l","targetL",0.01),("hand_target_r","targetR",0.01),("foot_l","footL",0.035),("foot_r","footR",0.035)]
PROPS=[
 ("meja-makan","approx","cylinder",0.58,[1.16,0.74,1.16],0.1,"meja bundar berkaki tengah diwakili silinder untuk cek kontak"),
 ("piring","exact","cylinder",0.2,[0.4,0.04,0.4],None,None),
 ("cangkir-toast","exact","cylinder",0.105,[0.21,0.17,0.21],None,None),
 ("gelas-santai","exact","cylinder",0.08,[0.16,0.26,0.16],None,None),
 ("buku","approx","box",None,[0.54,0.34,0.24],0.12,"buku terbuka miring rotX -0,62 diwakili AABB sebenarnya untuk cek kontak"),
 ("bangku-santai","approx","box",None,[0.75,0.9,1.9],0.15,"bangku santai miring diwakili kotak untuk cek kontak"),
 ("bangku-baca","approx","box",None,[0.75,0.9,1.9],0.15,"bangku santai miring diwakili kotak untuk cek kontak"),
 ("payung","approx","cylinder",0.05,[0.1,2.8,0.1],0.2,"payung dek diwakili silinder tiang"),
 ("nampan","exact","cylinder",0.25,[0.5,0.03,0.5],None,None),
 ("rel-balkon","exact","cylinder",0.06,[10.9,0.12,0.12],None,None),
 ("kolam","approx","box",None,[3.4,0.34,2.1],0.2,"kolam foreground diwakili kotak air"),
 ("corong","approx","cylinder",1.16,[2.32,4.4,2.32],0.3,"corong casing samping diwakili silinder"),
]
def ramp(f,a,b): return min(1,max(0,(f-a)/(b-a)))
frames=[]; prev_face={}
for fr in src["data"]:
 F=fr["frame"]; cam=fr["camera"]; chars={}
 by={c["id"]:c for c in fr["chars"]}
 for c in fr["chars"]:
  s=proj(cam,c["hips"]); vis=bool(s and 0<=s[0]<=1 and 0<=s[1]<=1)
  head_px=fig=0.0
  if s:
   head_px=0.5/(s[2]*0.5625)*540
   ht=proj(cam,[c["head"][0],c["head"][1]+0.25,c["head"][2]])
   ft=proj(cam,c["footR"] if c["footR"][1]<c["footL"][1] else c["footL"])
   fig=abs(ht[1]-ft[1]) if ht and ft else 0
  expr=f'{c["face"]["eyes"]}/{c["face"]["mouth"]}'
  prev=prev_face.get(c["id"],(expr,0)); change=abs(c["face"]["mouthOpen"]-prev[1])*head_px*0.4
  if expr!=prev[0]: change=max(change,head_px*0.12)
  prev_face[c["id"]]=(expr,c["face"]["mouthOpen"])
  chars[c["id"]]={"visible":vis,
   "parts":{name:{"pos":[round(v,4) for v in c[key]],"radius":rad} for name,key,rad in PARTS},
   "face":{"expression":expr,"blink":bool(c["face"]["blink"]>0.5)},
   "head_diameter_px":round(head_px,2),"figure_height_frac":round(fig,4),
   "expression_change_px":round(change,2),"head_yaw_deg":round(math.degrees(c["turn"]),2),
   "head_pitch_deg":0,"gaze_target":c["gaze"]}
 reach=ramp(F,148,166)*(1-ramp(F,200,220))
 gh=by["pria-santai"]["handR"]
 glass=[gh[0]+0.23,gh[1]+0.02,gh[2]+0.12] if reach>0.02 else [-3.46,0.67,-0.27]
 th=by["pelayan"]["handL"]; ch=by["pria-makan"]["handR"]
 prop_pos={"meja-makan":[3.25,0.37,2.15],"piring":[2.9,0.77,2.4],
  "cangkir-toast":[ch[0]-0.13,ch[1]+0.03,ch[2]+0.06],"gelas-santai":glass,
  "buku":[-2.05,0.64,-0.59],"bangku-santai":[-3.2,0.45,-0.35],"bangku-baca":[-2.05,0.45,-0.75],
  "payung":[-0.95,1.4,-2.05],"nampan":[th[0]-0.18,th[1]+0.06,th[2]+0.14],
  "rel-balkon":[0,4.05,-4.35],"kolam":[-3.7,0.17,5.5],"corong":[-5.85,5.4,-5.55]}
 props={}
 for pid,*_ in PROPS:
  s=proj(cam,prop_pos[pid])
  props[pid]={"visible":bool(s and -0.2<=s[0]<=1.2 and -0.2<=s[1]<=1.2),
              "pos":[round(v,4) for v in prop_pos[pid]],"rot_deg":[0,0,0]}
 frames.append({"frame":F,"cut":False,
  "camera":{"pos":cam["pos"],"target":cam["target"],"fov_deg":cam["fov"],"aspect":0.5625},
  "characters":chars,"props":props})
entities={"characters":[{"id":c["id"],"parts":[p[0] for p in PARTS]} for c in src["data"][0]["chars"]],
 "props":[]}
for pid,tier,kind,rad,size,err,reason in PROPS:
 e={"id":pid,"tier":tier,"shape":{"kind":kind,"size":size}}
 if rad: e["shape"]["radius"]=rad
 if err: e["error_bound_m"]=err; e["approx_reason"]=reason
 entities["props"].append(e)
out={"schema":"rcm2-trace/1","film_id":"kapal-pesiar-v4",
 "manifest_sha256":man.get("manifest_sha256"),"scene_sha256":man.get("scene",{}).get("sha256"),
 "fps":30,"total_frames":300,"entities":entities,"frames":frames,
 "_konversi":"dikonversi workflow/convert_trace.py dari trace scene + prop layout; kepala 0,5 m asli kit"}
pathlib.Path("trace-checker.json").write_text(json.dumps(out))
print("trace-checker",len(frames),"frame")
