const cv=document.querySelector('canvas');cv.width=1080;cv.height=1920;const cx=cv.getContext('2d');
DAT=await(await fetch('datos.json')).json();await document.fonts.load('40px Lilita');
window.cuadro=(n,sin)=>{usa(cx);cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.clearRect(0,0,1080,1920);Q=n;TT=(n-1)/30;
 const e=ESC.find(q=>TT<q[1]-.001)||ESC[ESC.length-1];e[2](TT-e[0],e[1]-e[0]);
 const v=cx.createRadialGradient(540,930,760,540,960,1330);v.addColorStop(0,'#1b103000');v.addColorStop(1,'#1b103055');cx.fillStyle=v;cx.fillRect(0,0,1080,1920);
 for(const c of TRAN){const p=(TT-c)/.36+1;if(p>0&&p<2)grasa(p)}
 if(TT>79.0){cx.fillStyle=`rgba(20,12,30,${cl((TT-79.0)/.25)})`;cx.fillRect(0,0,1080,1920)}
 if(sin)return;return cv.toDataURL('image/jpeg',.94)};
window.revisa=()=>{const M={};for(let n=1;n<=2379;n++){window.REG=[];window.cuadro(n,1);for(const[id,X,Y,r,v]of REG){if(v>.15&&(X-r<0||X+r>1080||Y-r*1.2<0||Y+r>1920)){(M[id]=M[id]||[]).push(n)}}for(const id of"DVRT")if(DAT[id][n]>.15&&!REG.some(q=>q[0]==id)){(M[id+" no sale"]=M[id+" no sale"]||[]).push(n)}}window.REG=null;return M};
window.listoYa=true;
