import json,os
from ali import *
from scipy.spatial.transform import Rotation as Ro, Slerp
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter1d
z=np.load('sim.npz');s,RR,t=float(z['s']),z['R'],z['t']; J=np.diag([1,-1,-1])
def pose(M,s=s,RR=RR,t=t): return s*RR@(-M[:,:3].T@M[:,3])+t, RR@M[:,:3].T@J
T={}
for n,i in I.items():
    if n<=394 and not 249<=n<=296: c,Q=pose(i.cam_from_world().matrix()); T[(n-1)/6]=(c,Q)
if os.path.exists('mas.py'): exec(open('mas.py').read())   # tramos añadidos
k=sorted(T);C=np.array([T[a][0] for a in k]);q=Ro.from_matrix([T[a][1] for a in k]).as_quat()
for i in range(1,len(q)):
    if q[i]@q[i-1]<0:q[i]*=-1
tt=np.clip(np.arange(2069)/30,k[0],k[-1]);c=PchipInterpolator(k,C)(tt);qq=PchipInterpolator(k,q)(tt)
c=gaussian_filter1d(c,1.6,axis=0,mode='nearest');qq=gaussian_filter1d(qq,1.6,axis=0,mode='nearest');qq/=np.linalg.norm(qq,axis=1)[:,None]
json.dump(dict(fov=float(np.degrees(2*np.arctan(640/1066.3))),c=np.round(np.c_[c,qq],5).tolist()),open('/home/user/VIDEOS-IA/yipeta-2d/camara.json','w')); print('ok',len(k))
