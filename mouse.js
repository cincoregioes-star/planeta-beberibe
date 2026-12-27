/* Câmera no mouse, como nos simuladores: ligou, é só mexer o mouse para olhar em volta; a roda aproxima; Esc ou M solta.
   Também junta o arrasto do dedo ou do botão na estrada. */
const MouseCam=(()=>{
let pula=false,ligado=false,preso=false,dx=0,dy=0,z=1,arr=null;const avisa=()=>dispatchEvent(new CustomEvent('mousecam',{detail:ligado}));
function ligar(sim){if(sim===ligado)return;ligado=sim;dx=dy=0;z=1;pula=sim;
 try{if(sim){const p=document.documentElement.requestPointerLock?.();p?.catch?.(()=>{})}else if(document.pointerLockElement)document.exitPointerLock()}catch(e){}avisa()}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)preso=true;else if(preso){preso=false;ligar(false)}});
addEventListener('mousemove',e=>{if(pula){pula=false;return}if(ligado){dx+=e.movementX||0;dy+=e.movementY||0}});
const naEstrada=e=>e.target.matches&&e.target.matches('#est canvas.g');
addEventListener('pointerdown',e=>{if(!ligado&&naEstrada(e))arr=[e.pointerId,e.clientX,e.clientY]},true);
addEventListener('pointermove',e=>{if(arr&&e.pointerId===arr[0]){dx+=e.clientX-arr[1];dy+=e.clientY-arr[2];arr[1]=e.clientX;arr[2]=e.clientY}},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(arr&&e.pointerId===arr[0])arr=null},true);
addEventListener('wheel',e=>{if(document.pointerLockElement||naEstrada(e))z=Math.max(.3,Math.min(3,z*Math.exp(-e.deltaY*.0012)))},{passive:true});
addEventListener('keydown',e=>{if(e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.code==='KeyM'){const tela=document.querySelector('#faz,#est');if(tela&&[...document.querySelectorAll('#faz,#est')].some(t=>t.getClientRects().length))ligar(!ligado)}else if(e.code==='Escape'&&ligado)ligar(false)},true);
return{ligar,alternar:()=>ligar(!ligado),get ligado(){return ligado},ler(){const r={dx,dy,z};dx=dy=0;z=1;return r}};
})();
