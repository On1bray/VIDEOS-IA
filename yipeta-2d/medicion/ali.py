import pycolmap,numpy as np
r=pycolmap.Reconstruction('sp/0'); cam=list(r.cameras.values())[0]; f,cx,cy,k=cam.params
I={int(i.name[:4]):i for i in r.images.values() if i.has_pose}
def ray(t,uv):
    i=I[round(t*6)+1]; T=i.cam_from_world().matrix(); x=np.array([(uv[0]-cx)/f,(uv[1]-cy)/f]); u=x.copy()
    for _ in range(5): u=x/(1+k*(u@u))
    R,tt=T[:,:3],T[:,3]; d=R.T@np.array([*u,1]); return -R.T@tt,d/np.linalg.norm(d),R,tt
L={ # nombre: (modelo, {t:uv})
'hubF+':((.88,.36,1.45),{9.5:(445,1120),23:(467,908)}),
'hubF-':((-.88,.36,1.45),{35:(150,935),58:(518,970)}),
'posteT+':((.80,1.68,1.98),{9.5:(318,468),13:(65,215),23:(18,537)}),
'posteB+':((.80,1.05,2.05),{9.5:(290,835),13:(195,1180),23:(183,780)}),
'posteT-':((-.80,1.68,1.98),{35:(435,550),58:(640,437)}),
'hubT-':((-.88,.36,-1.35),{51:(630,887),57:(129,1234)}),
'parT+':((.63,1.66,.25),{9.5:(575,455),23:(318,395)}),
}
P={}
for n,(m,o) in L.items():
    A=np.zeros((3,3));b=np.zeros(3);q=[]
    for t,uv in o.items():
        if uv is None: continue
        try:c,d,R,tt=ray(t,uv)
        except KeyError: print('sin',t);continue
        M=np.eye(3)-np.outer(d,d);A+=M;b+=M@c;q.append((t,uv,R,tt))
    if len(q)<2: continue
    X=np.linalg.solve(A,b);P[n]=X
    for t,uv,R,tt in q:
        y=R@X+tt;y=y[:2]/y[2];y=y*(1+k*(y@y))*f+[cx,cy];print(n,t,np.round(y-uv,1))
def sim(A,B):
    ma,mb=A.mean(0),B.mean(0);a,b=A-ma,B-mb;U,S,Vt=np.linalg.svd(b.T@a);D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);R=U@D@Vt;s=(S*np.diag(D)).sum()/(a**2).sum();return s,R,mb-s*R@ma
if __name__=='__main__x':
    N=list(P);A=np.array([P[n] for n in N]);B=np.array([L[n][0] for n in N]);s,R,t=sim(A,B)
    for n,a in zip(N,A):print(n,np.round(s*R@a+t,2),L[n][0])
    np.savez('sim.npz',s=s,R=R,t=t);print('esc',s)
    for q in(1,60,120,180,240,300,350,400): 
        i=I.get(q)
        if i: M=i.cam_from_world().matrix();print(q,np.round(s*R@(-M[:,:3].T@M[:,3])+t,2))
