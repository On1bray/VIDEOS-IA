def une(d,mod,t0,fps,use=None,lo=None,hi=None):
    rr=pycolmap.Reconstruction(f'{d}/sp/{mod}');K={int(i.name[:4]):i for i in rr.images.values() if i.has_pose};A=[];B=[];Rs=[];tm=[]
    for n,i in K.items():
        a=t0+(n-1)/fps
        for q in T:
            if abs(q-a)<.012: c,Q=pose(i.cam_from_world().matrix(),1,np.eye(3),np.zeros(3));A.append(c);B.append(T[q][0]);Rs.append(T[q][1]@Q.T);tm.append(a)
    A=np.array(A);B=np.array(B)
    s_,R_,t_=sim(A,B); Rm=Ro.from_matrix(Rs).mean().as_matrix(); 
    # rotación promedio de orientaciones; escala/traslación con ella
    a=(Rm@(A-A.mean(0)).T).T;s2=(a*(B-B.mean(0))).sum()/(a*a).sum();t2=B.mean(0)-s2*Rm@A.mean(0);e=np.linalg.norm((s2*Rm@A.T).T+t2-B,axis=1)
    print(d,mod,'comunes',len(A),'esc',round(s2,3),round(s_,3),'err m',e.round(3).max(),'giro dif',np.degrees(Ro.from_matrix(Rs@Rm.T).magnitude()).round(1).max(),'t',min(tm),max(tm)); N={}
    for n,i in K.items():
        a_=round(t0+(n-1)/fps,4)
        if not any(abs(q-a_)<.012 for q in T): N[a_]=pose(i.cam_from_world().matrix(),s2,Rm,t2)
    T.update(N); return N
for q in (('xint',0,40,12),('xint',1,40,12)):
    try: N=une(*q); print({k_:np.round(v[0],2).tolist() for k_,v in list(sorted(N.items()))[::8]})
    except Exception as e: print(q,repr(e)[:200])
exec(open('pnp.py').read())
