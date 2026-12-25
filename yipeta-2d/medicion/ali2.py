import subprocess
from ali import *
z=np.load('sim.npz');s,R0,t=float(z['s']),z['R'],z['t']
Q=[p for p in r.points3D.values() if p.track.length()>3];X=s*np.array([p.xyz for p in Q])@R0.T+t;rr=np.hypot(X[:,0],X[:,2])
m=(rr<5)&(rr>1.3)&(np.abs(X[:,1]+.08*X[:,0]+.1*X[:,2])<.12)
for _ in range(6):
    A=np.c_[X[m,0],X[m,2],np.ones(m.sum())];c=np.linalg.lstsq(A,X[m,1],rcond=None)[0];e=X[:,1]-(np.c_[X[:,0],X[:,2],np.ones(len(X))]@c);m=(rr<5)&((abs(X[:,0])>1.15)|(abs(X[:,2])>2.7))&(abs(e)<.05)
print('plano',c,m.sum())
n=np.array([-c[0],1,-c[1]]);n/=np.linalg.norm(n);v=np.cross(n,[0,1,0]);cs=n[1];K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);G=np.eye(3)+K+K@K/(1+cs)
R1=G@R0
N=[q for q in P];A=np.array([s*R1@P[q] for q in N]);B=np.array([L[q][0] for q in N]);g=(s*R1@np.array([p.xyz for p in Q])[m].T).T[:,1].mean()
# yaw+escala+xz, con y=suelo
a=A-[0,g,0];am=a[:,[0,2]].mean(0);bm=B[:,[0,2]].mean(0);p=a[:,[0,2]]-am;q=B[:,[0,2]]-bm;th=np.arctan2((p[:,0]*q[:,1]-p[:,1]*q[:,0]).sum(),(p*q).sum());c2,s2=np.cos(th),np.sin(th);Y=np.array([[c2,0,-s2],[0,1,0],[s2,0,c2]]);p2=p@np.array([[c2,s2],[-s2,c2]]);k_=(p2*q).sum()/(p2**2).sum();print('giro',np.degrees(th),'escala',k_)
S=s*k_;RR=Y@R1;tt=np.array([0,0,0.]);w=(S*RR@np.array([P[q] for q in N]).T).T;tt[[0,2]]=(B-w)[:,[0,2]].mean(0);tt[1]=-g*k_
for q_,b in zip(N,B):print(q_,np.round(S*RR@P[q_]+tt,2),b)
np.savez('sim.npz',s=S,R=RR,t=tt)
