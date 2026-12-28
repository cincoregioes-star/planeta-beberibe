/* Colheita florestal: a colhedora (harvester) anda por uma fileira de cada vez, para em cada árvore,
   agarra, derruba e deixa as toras. Cada passada cobre exatamente uma fileira, sem sobrar nenhuma. */
window.Floresta=(()=>{const T=THREE,EXT=7,ALCANCE=1.5,liso=u=>u*u*(3-2*u),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
function cruz(w,h){const pos=[],uv=[],idx=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,x=Math.cos(a)*w/2,z=Math.sin(a)*w/2,b=pos.length/3;
 pos.push(-x,0,-z, x,0,z, x,h,z, -x,h,-z);uv.push(0,0,1,0,1,1,0,1);idx.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
/* c = caminho do ajudante; L = comprimento do talhão; tex = carregador das imagens do jogo */
function criar(grupo,c,L,K,tex){
 const n=Math.max(4,Math.floor(L/(3.8*Math.sqrt(K)))),dz=L/n,len=L+2*EXT,arvores=[];
 for(let i=0;i<c.nf;i++){const xl=c.ponto(c.ini[i]+1)[0],d=i%2?-1:1;
  for(let k=0;k<n;k++){const z=-L/2+dz*(k+.5);arvores.push({i,x:xl-c.lw*.3,z,em:EXT+dz*(k+.5)-ALCANCE,f:-1,d,ao:d>0?k:n-1-k})}}
 const paradas=Array.from({length:n},(_,k)=>EXT+dz*(k+.5)-ALCANCE);
 for(const a of arvores)a.em=paradas[a.ao];
 const malha=(arq,h,asp,qtd)=>{const m=new T.InstancedMesh(cruz(h*asp,h),new T.MeshBasicMaterial({map:tex(arq),alphaTest:.3,side:T.DoubleSide}),qtd);m.frustumCulled=false;grupo.add(m);return m};
 const pes=malha('p-eucalipto2.webp',9,324/816,arvores.length),toras=malha('p-toras.webp',1.5,420/324,arvores.length);
 const o=new T.Object3D(),zero=new T.Matrix4().makeScale(0,0,0),eixo=new T.Vector3(0,0,1),sobe=new T.Vector3(0,1,0),giro=new T.Quaternion();
 let cortadas=0;
 /* f: 0 = em pé, 1 = já virou toras */
 function por(j,f){const a=arvores[j];if(Math.abs(a.f-f)<.02&&f!==0&&f!==1||a.f===f)return;if(a.f<1&&f>=1)cortadas++;if(a.f>=1&&f<1)cortadas--;a.f=f;
  if(f<1){o.position.set(a.x,0,a.z);o.quaternion.setFromAxisAngle(eixo,-f*f*1.5).multiply(giro.setFromAxisAngle(sobe,j*2.4));o.scale.setScalar(.9+(j*37%20)/100);o.updateMatrix();pes.setMatrixAt(j,o.matrix);toras.setMatrixAt(j,zero)}
  else{pes.setMatrixAt(j,zero);o.position.set(a.x,0,a.z);o.quaternion.identity();o.scale.setScalar(a.ao%3===1?1:0);o.updateMatrix();toras.setMatrixAt(j,o.matrix)}
  pes.instanceMatrix.needsUpdate=toras.instanceMatrix.needsUpdate=true}
 arvores.forEach((_,j)=>por(j,0));
 /* dentro da faixa: metade do tempo andando até a próxima árvore, metade parada cortando */
 function ajustar(s){let i=c.nf-1;while(i>0&&s<c.ini[i])i--;const d=s-c.ini[i];
  let k=0;const fim=[...paradas,len];let antes=0;while(k<n&&d>=fim[k]){antes=fim[k];k++}
  const u=lim((d-antes)/(fim[k]-antes||1),0,1),passo=k<n?liso(Math.min(1,u*2)):u;
  arvores.forEach((a,j)=>{let f=0;if(a.i<i||a.i===i&&(d>=len||a.ao<k))f=1;else if(a.i===i&&a.ao===k)f=lim(u*2-1,0,1);por(j,f)});
  return d>len?s:c.ini[i]+antes+(fim[k]-antes)*passo}
 /* dirigindo: a garra pega a árvore em pé mais próxima, uma por vez */
 let alvo=-1;
 function manual(x,z,rumo,dt){const hx=x+Math.sin(rumo)*ALCANCE,hz=z+Math.cos(rumo)*ALCANCE;
  if(alvo<0){let m=5.5;arvores.forEach((a,j)=>{const d=Math.hypot(a.x-hx,a.z-hz);if(a.f<1&&d<m){m=d;alvo=j}})}
  if(alvo>=0){por(alvo,Math.min(1,arvores[alvo].f+dt*1.6));if(arvores[alvo].f>=1)alvo=-1}}
 return{ajustar,manual,fracao:()=>cortadas/arvores.length,total:arvores.length,cortadas:()=>cortadas}}
return{criar}})();
