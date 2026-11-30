import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
const F='URFDLB';
const V=c=>c<'a'?c.charCodeAt(0)-48:c.charCodeAt(0)-87;
const BS='30124567000000003012456789ab00000000000041207563200110028123b56749a000000000000015230467120021000923486715ab01000100110001235674000000000123567489ab000000000000026341570120021001a34597826b0000000000000137452600120021012b456a8937000100010011';
const BA=[];
for(let f=0;f<6;f++){const s=BS.slice(f*40,(f+1)*40);BA.push({cp:[...s.slice(0,8)].map(V),co:[...s.slice(8,16)].map(V),ep:[...s.slice(16,28)].map(V),eo:[...s.slice(28,40)].map(V)});}
const CF=[8,9,20,6,18,38,0,36,47,2,45,11,29,26,15,27,44,24,33,53,42,35,17,51];
const EF=[5,10,7,19,3,37,1,46,32,16,28,25,30,43,34,52,23,12,21,41,50,39,48,14];
const CC='URFUFLULBUBRDFRDLFDBLDRB';
const EC='URUFULUBDRDFDLDBFRFLBLBR';
const MN=m=>F[(m/3)|0]+['','2',"'"][m%3];
const FT=[1,1,2,6,24,120,720,5040,40320,362880,3628800,39916800,479001600];
const C=(n,k)=>k<0||k>n?0:FT[n]/(FT[k]*FT[n-k]);
function fromFacelets(s){
  if(!/^[URFDLB]{54}$/.test(s))return null;
  for(let i=0;i<6;i++)if(s[9*i+4]!==F[i])return null;
  const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
  let seen=0;
  for(let i=0;i<8;i++){
    const a=[s[CF[i*3]],s[CF[i*3+1]],s[CF[i*3+2]]];
    let o=0;while(o<3&&a[o]!=='U'&&a[o]!=='D')o++;
    if(o===3)return null;
    const t=a[o]+a[(o+1)%3]+a[(o+2)%3];
    let j=-1;for(let k=0;k<8;k++)if(CC.slice(k*3,k*3+3)===t){j=k;break;}
    if(j<0||(seen>>j&1))return null;
    seen|=1<<j;cp[i]=j;co[i]=o;
  }
  seen=0;
  for(let i=0;i<12;i++){
    const a=s[EF[i*2]],b=s[EF[i*2+1]];
    let j=-1,o=0;
    for(let k=0;k<12;k++){
      if(EC.slice(k*2,k*2+2)===a+b){j=k;o=0;break;}
      if(EC.slice(k*2,k*2+2)===b+a){j=k;o=1;break;}
    }
    if(j<0||(seen>>j&1))return null;
    seen|=1<<j;ep[i]=j;eo[i]=o;
  }
  return{cp,co,ep,eo};
}
function qturn(c,f){
  const B=BA[f],ncp=new Array(8),nco=new Array(8),nep=new Array(12),neo=new Array(12);
  for(let i=0;i<8;i++){ncp[i]=c.cp[B.cp[i]];nco[i]=(c.co[B.cp[i]]+B.co[i])%3;}
  for(let i=0;i<12;i++){nep[i]=c.ep[B.ep[i]];neo[i]=(c.eo[B.ep[i]]+B.eo[i])%2;}
  c.cp=ncp;c.co=nco;c.ep=nep;c.eo=neo;
}
function turn(c,m){const f=(m/3)|0;for(let k=0;k<=m%3;k++)qturn(c,f);}
function copyCube(c){return{cp:c.cp.slice(),co:c.co.slice(),ep:c.ep.slice(),eo:c.eo.slice()};}
function ident(){return{cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]};}
function encTwist(c){let t=0;for(let i=6;i>=0;i--)t=t*3+c.co[i];return t;}
function decTwist(t){const co=new Array(8);let s=0;for(let i=0;i<7;i++){co[i]=t%3;s+=co[i];t=(t/3)|0;}co[7]=(3-s%3)%3;return co;}
function encFlip(c){let t=0;for(let i=10;i>=0;i--)t=t*2+c.eo[i];return t;}
function decFlip(t){const eo=new Array(12);let s=0;for(let i=0;i<11;i++){eo[i]=(t>>i)&1;s+=eo[i];}eo[11]=s%2;return eo;}
function encSlice(c){const p=[];for(let i=0;i<12;i++)if(c.ep[i]>=8)p.push(i);let t=0;for(let k=0;k<4;k++)t+=C(p[k],k+1);return t;}
function decSlice(t){const p=[];let x=t;for(let k=3;k>=0;k--){let v=k;while(C(v+1,k+1)<=x)v++;p[k]=v;x-=C(v,k+1);}return p;}
function encCorn(c){let t=0;for(let i=0;i<8;i++){let n=0;for(let j=i+1;j<8;j++)if(c.cp[j]<c.cp[i])n++;t=t*(8-i)+n;}return t;}
function decCorn(t){const cp=new Array(8),av=[0,1,2,3,4,5,6,7];for(let i=0;i<8;i++){const f=FT[7-i],n=(t/f)|0;t%=f;cp[i]=av[n];av.splice(n,1);}return cp;}
function encSlicePlace(c){
  const p=[],q=[];
  for(let i=0;i<12;i++)if(c.ep[i]>=8){p.push(i);q.push(c.ep[i]-8);}
  let s=0;for(let k=0;k<4;k++)s+=C(p[k],k+1);
  let l=0;for(let i=0;i<4;i++){let n=0;for(let j=i+1;j<4;j++)if(q[j]<q[i])n++;l=l*(4-i)+n;}
  return s*24+l;
}
function decSlicePlace(t){
  const s=(t/24)|0,l=t%24,p=decSlice(s),av=[0,1,2,3],q=[];
  let x=l;
  for(let i=0;i<4;i++){const f=FT[3-i],n=(x/f)|0;x%=f;q.push(av[n]);av.splice(n,1);}
  return{p,q};
}
function encAll(c){return[encTwist(c),encFlip(c),encSlice(c),encCorn(c),encSlicePlace(c)];}
function buildCoord(k,i){
  const c=ident();
  if(k===0)c.co=decTwist(i);
  else if(k===1)c.eo=decFlip(i);
  else if(k===2){const p=decSlice(i);let n=0,r=0;for(let s=0;s<12;s++){if(n<4&&p[n]===s){c.ep[s]=8+n;n++;}else c.ep[s]=r++;}}
  else if(k===3)c.cp=decCorn(i);
  else{const{p,q}=decSlicePlace(i);let n=0;const rest=[0,1,2,3,4,5,6,7];for(let s=0;s<12;s++){if(n<4&&p[n]===s){c.ep[s]=8+q[n];n++;}else c.ep[s]=rest.shift();}}
  return c;
}
const ENC=[encTwist,encFlip,encSlice,encCorn,encSlicePlace];
const SIZES=[2187,2048,495,40320,11880];
function buildMoveTable(k){
  const n=SIZES[k],T=new Uint16Array(18*n);
  for(let i=0;i<n;i++){
    const base=buildCoord(k,i);
    for(let m=0;m<18;m++){const c=copyCube(base);turn(c,m);T[m*n+i]=ENC[k](c);}
  }
  return T;
}
function bfs(T,n,target){
  const d=new Int8Array(n).fill(-1);d[target]=0;
  const q=[target];let h=0;
  while(h<q.length){const u=q[h++];for(let m=0;m<18;m++){const v=T[m*n+u];if(d[v]<0){d[v]=d[u]+1;q.push(v);}}}
  return d;
}
const SOLVED=[0,0,494,0,11856];
const MT=[],PD=[];
for(let k=0;k<5;k++){MT.push(buildMoveTable(k));PD.push(bfs(MT[k],SIZES[k],SOLVED[k]));}
const [TWM,FLM,SLM,COM,SPM]=MT;
const [TWD,FLD,SLD,COD,SPD]=PD;
// edge permutation for each of the 18 moves (newEp[i] = oldEp[EP[m][i]]), and its inverse
const EP=[],EPI=[];
for(let m=0;m<18;m++){
  const f=(m/3)|0,p=m%3;
  let perm=[0,1,2,3,4,5,6,7,8,9,10,11];
  for(let k=0;k<=p;k++){const np=new Array(12);for(let i=0;i<12;i++)np[i]=perm[BA[f].ep[i]];perm=np;}
  EP.push(perm);
  const inv=new Array(12);for(let i=0;i<12;i++)inv[perm[i]]=i;EPI.push(inv);
}
const _et=new Array(12);
function applyEp(ep,perm){for(let i=0;i<12;i++)_et[i]=ep[i];for(let i=0;i<12;i++)ep[i]=_et[perm[i]];}
const G1M=[0,1,2,4,7,9,10,11,13,16];
// Phase-2 coordinates within G1: edge8 (Lehmer of ep[0..7]) and sliceEdge (Lehmer of ep[8..11]-8)
function encE8(ep){let t=0;for(let i=0;i<8;i++){let n=0;for(let j=i+1;j<8;j++)if(ep[j]<ep[i])n++;t=t*(8-i)+n;}return t;}
function decE8(t){const p=new Array(8),av=[0,1,2,3,4,5,6,7];for(let i=0;i<8;i++){const f=FT[7-i],n=(t/f)|0;t%=f;p[i]=av[n];av.splice(n,1);}return p;}
function encSE(ep){let t=0;for(let i=0;i<4;i++){let n=0;for(let j=i+1;j<4;j++)if(ep[8+j]<ep[8+i])n++;t=t*(4-i)+n;}return t;}
function decSE(t){const p=new Array(4),av=[0,1,2,3];for(let i=0;i<4;i++){const f=FT[3-i],n=(t/f)|0;t%=f;p[i]=av[n];av.splice(n,1);}return p;}
function buildG1Table(kind){
  const n=kind===0?40320:24,T=new Uint16Array(10*n);
  for(let i=0;i<n;i++){
    const c=ident();
    if(kind===0){const p=decE8(i);for(let s=0;s<8;s++)c.ep[s]=p[s];}
    else{const p=decSE(i);for(let s=0;s<4;s++)c.ep[8+s]=8+p[s];}
    for(let mi=0;mi<10;mi++){const cc=copyCube(c);turn(cc,G1M[mi]);T[mi*n+i]=kind===0?encE8(cc.ep):encSE(cc.ep);}
  }
  return T;
}
const E8M=buildG1Table(0),SEM=buildG1Table(1);
function bfsG1(T,n){
  const d=new Int8Array(n).fill(-1);d[0]=0;
  const q=[0];let h=0;
  while(h<q.length){const u=q[h++];for(let mi=0;mi<10;mi++){const v=T[mi*n+u];if(d[v]<0){d[v]=d[u]+1;q.push(v);}}}
  return d;
}
function bfsCornG1(){
  const n=40320,d=new Int8Array(n).fill(-1);d[0]=0;
  const q=[0];let h=0;
  while(h<q.length){const u=q[h++];for(let mi=0;mi<10;mi++){const v=COM[G1M[mi]*40320+u];if(d[v]<0){d[v]=d[u]+1;q.push(v);}}}
  return d;
}
const CO2=bfsCornG1(),E82=bfsG1(E8M,40320),SE2=bfsG1(SEM,24);
// Combined (twist, flip) PDB: distance to fix both orientations jointly. Index = twist*2048+flip.
const TFN=2187*2048;
const TF=new Int8Array(TFN).fill(-1);
{
  const q=new Uint32Array(TFN);let qh=0,qt=0;
  TF[0]=0;q[qt++]=0;
  while(qh<qt){
    const u=q[qh++];
    const tw=(u/2048)|0,fl=u%2048;
    const du=TF[u]+1;
    for(let m=0;m<18;m++){
      const v=TWM[m*2187+tw]*2048+FLM[m*2048+fl];
      if(TF[v]<0){TF[v]=du;q[qt++]=v;}
    }
  }
}
let NOD=0,CAP=2000000,ABORT=false;
// Phase-2 DFS within G1: state (co, sp, e8). Goal: co==0 && sp==11856 && e8==0.
function dfs2(co,sp,e8,g,bound,prev,path){
  let h=CO2[co];if(E82[e8]>h)h=E82[e8];if(SE2[sp-11856]>h)h=SE2[sp-11856];
  if(g+h>bound)return -1;
  if(h===0)return g;
  if(++NOD>CAP){ABORT=true;return -2;}
  const pf=prev<0?-1:(prev/3)|0;
  for(let mi=0;mi<G1M.length;mi++){
    const m=G1M[mi],f=(m/3)|0;
    if(f===pf)continue;
    if(pf>=0&&f===(pf+3)%6&&f<pf)continue;
    path[g]=m;
    const r=dfs2(COM[m*40320+co],SPM[m*11880+sp],E8M[mi*40320+e8],g+1,bound,m,path);
    if(r>=0)return r;
    if(ABORT)return -2;
  }
  return -1;
}
function ida2(co,sp,ep,maxB,cap){
  const e8=encE8(ep);
  const h0=Math.max(CO2[co],E82[e8],SE2[sp-11856]);
  const path=new Array(24);
  for(let b=h0;b<=maxB;b++){
    NOD=0;ABORT=false;CAP=cap;
    const r=dfs2(co,sp,e8,0,b,-1,path);
    if(r>=0)return path.slice(0,r);
    if(ABORT)return null;
  }
  return null;
}
// Phase-1 enumeration: collect distinct G1 states reachable in exactly p1 moves.
let ENOD=0,ECAP=800000;
function enumP1(tw,fl,sl,co,sp,ep,depth,p1,prev,path,out,seen){
  const h=Math.max(TF[tw*2048+fl],SLD[sl]);
  if(depth+h>p1)return;
  if(++ENOD>ECAP)return;
  if(depth===p1){
    if(tw===0&&fl===0&&sl===494){
      const key=co+'|'+ep.join(',');
      if(!seen.has(key)){seen.add(key);out.push({moves:path.slice(0,p1),co,sp,ep:ep.slice()});}
    }
    return;
  }
  const pf=prev<0?-1:(prev/3)|0;
  for(let m=0;m<18;m++){
    const f=(m/3)|0;
    if(f===pf)continue;
    if(pf>=0&&f===(pf+3)%6&&f<pf)continue;
    path[depth]=m;
    applyEp(ep,EP[m]);
    enumP1(TWM[m*2187+tw],FLM[m*2048+fl],SLM[m*495+sl],COM[m*40320+co],SPM[m*11880+sp],ep,depth+1,p1,m,path,out,seen);
    applyEp(ep,EPI[m]);
    if(out.length>=2000||ENOD>ECAP)return;
  }
}
function solveTwoPhase(cd,ep0){
  const[tw0,fl0,sl0,co0,sp0]=cd;
  const LB=Math.max(TWD[tw0],FLD[fl0],SLD[sl0],COD[co0],SPD[sp0]);
  const ep=ep0.slice();
  let best=null,bestLen=99;
  for(let p1=0;p1<=12&&p1<bestLen;p1++){
    const out=[],seen=new Set(),path=new Array(12);
    ENOD=0;
    enumP1(tw0,fl0,sl0,co0,sp0,ep,0,p1,-1,path,out,seen);
    for(const g of out){
      const maxP2=bestLen-1-p1;
      if(maxP2<0)continue;
      const epG=g.ep.slice();
      const sol=ida2(g.co,g.sp,epG,maxP2,2000000);
      if(sol){
        const total=p1+sol.length;
        if(total<bestLen){bestLen=total;best=g.moves.concat(sol);}
      }
    }
    if(bestLen<=LB)break;
    if(bestLen<=16)break;
  }
  return best;
}
const IN=process.env.MAKEFUN_INPUT_DIR??'/input';
const OUT=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(let k=0;k<10;k++){
  const id='i'+String(k+1).padStart(3,'0');
  let moves=[];
  try{
    const s=readFileSync(join(IN,id,'cube.txt'),'utf8').trim();
    const cube=fromFacelets(s);
    if(cube){
      const cd=encAll(cube);
      const sol=solveTwoPhase(cd,cube.ep);
      if(sol)moves=sol;
    }
  }catch(e){}
  mkdirSync(join(OUT,id),{recursive:true});
  writeFileSync(join(OUT,id,'solution.txt'),moves.map(MN).join(' '));
}
