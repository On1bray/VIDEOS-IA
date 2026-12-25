E=1.13
W=dict(hT=(.885,.36,-1.35),hF=(.885,.36,1.45),mF=(.87,.96*E,.05),mT=(.87,.96*E,-.79),mo=(1.03,1.22*E,.74),m2=(.80,1.14*E,1.02),fb=(.86,.43*E,.86),st=(.82,1.06*E,-.155),sb=(.86,.43*E,-.17),rt=(.82,1.07*E,-1.06),qr=(.71,1.38*E,-2.12),qf=(.66,1.62*E,-1.06),lt=(.80,1.09*E,-2.235),lb=(.84,.72*E,-2.20),pl=(.535,.985*E,-2.32))
W.update(pt=(.80,1.76*E,1.97),mb=(.865,1.02*E,1.80))
K_={65.33:dict(hF=(569/1.5,889/1.5),mo=(624/1.5,484/1.5),m2=(542/1.5,556/1.5),pt=(298/1.5,440/1.5),mb=(447/1.5,722/1.5)),66:dict(hF=(318,690),mF=(462,293),fb=(405,608),mo=(345,338),m2=(262,410)),66.5:dict(mF=(315,410),st=(340,343),fb=(210,808),mo=(110,510)),67:dict(mF=(43,608),mT=(378,373),st=(85,510),sb=(212,735),rt=(405,305)),

68:dict(mT=(45,475),hT=(195,757),rt=(107,430),qr=(372,347),qf=(88,252),lt=(472,527)),68.3:dict(mT=(77,432),hT=(160,672),rt=(130,402),qr=(310,337),lt=(365,492),lb=(345,609),pl=(455,542)),68.6:dict(mT=(108,389),hT=(143,595),rt=(143,365),qr=(278,312),lt=(292,437),lb=(278,527),pl=(382,487)),68.9:dict(mT=(103,369),hT=(130,537),rt=(140,350),qr=(238,302),lt=(235,412),lb=(225,490),pl=(318,454))}
from scipy.optimize import least_squares
for q in [q for q in T if q>64.2]: del T[q]
q0=T[max(T)]; x0=np.r_[q0[0],Ro.from_matrix(q0[1]).as_rotvec()]
for a in sorted(K_):
    P3=np.array([W[n] for n in K_[a]]);uv=np.array([K_[a][n] for n in K_[a]])*1.5
    def res(x):
        y=(P3-x[:3])@Ro.from_rotvec(x[3:]).as_matrix(); z_=np.maximum(-y[:,2],.05); p=np.c_[y[:,0]/z_,-y[:,1]/z_]*1066+[360,640]; return np.r_[(p-uv).ravel()/10,(x[1]-1.82)*12]
    B_=[]
    for px in(1.6,2.4,3.2):
        for pz in(-4.5,-3.2,-2,-1,0,1.2,2.6):
            v0=np.array([px,1.75,pz]);fz=v0-P3.mean(0);fz/=np.linalg.norm(fz);rx=np.cross([0,1,0],fz);rx/=np.linalg.norm(rx);B_.append(least_squares(res,np.r_[v0,Ro.from_matrix(np.c_[rx,np.cross(fz,rx),fz]).as_rotvec()],loss='soft_l1',max_nfev=60))
    b=min(B_,key=lambda q:q.cost);x0=b.x;T[a]=(x0[:3].copy(),Ro.from_rotvec(x0[3:]).as_matrix());print('pnp',a,x0[:3].round(2),'px',np.abs(res(x0)[:len(uv)*2]*10).mean().round(1))
