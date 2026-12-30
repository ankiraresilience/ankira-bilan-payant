'use strict';
const $=id=>document.getElementById(id);
let credential='',offset=0,selected=null,busy=false;
const date=t=>new Date(t).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
function message(s){$('message').textContent=s;if(s)$('message').scrollIntoView({block:'nearest'})}
function forget(){ $('link').value='';$('recipient').textContent='';$('invitation').hidden=true }
function quit(){
 credential='';selected=null;offset=0;forget();$('secret').value='';$('id').value='';$('filtre').value='tous';
 $('rows').replaceChildren();$('admin').hidden=true;$('login').hidden=false;$('logout').hidden=true;
 $('payment').close();$('who').textContent='';$('confirmed').checked=false;message('');
}
window.addEventListener('pagehide',quit);
async function run(fn){
 if(busy)return;
 busy=true;document.body.classList.add('pending');message('');
 try{await fn()}catch(e){message(e instanceof TypeError||e.name==='TimeoutError'?'Connexion impossible. Vérifiez le réseau et la configuration de la fonction.':e.message)}
 finally{busy=false;document.body.classList.remove('pending')}
}
async function call(action,body={}){
 const auth=credential;
 if(!auth||CONFIG.demo)throw Error('Configuration ou jeton manquant.');
 const r=await fetch(CONFIG.endpoint,{method:'POST',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000),
  headers:{'Content-Type':'application/json',apikey:CONFIG.anon,'Authorization':'Bearer '+CONFIG.anon,'x-ankira-admin':auth},
  body:JSON.stringify({action,...body})});
 if(auth!==credential)throw Error('Session fermée.');
 const v=await r.json();
 if(!r.ok){if(r.status===403)quit();throw Error(v.error||'Impossible de traiter cette demande.')}
 return v;
}
function node(parent,tag,txt,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el;
}
function button(row,label,fn,cls='primary'){
 const el=node(row,'button',label,cls);el.type='button';el.onclick=()=>{if(!busy)fn()};
}
function line(x){
 const row=node($('rows'),'article','','row card'),d=node(row,'div',''),buttons=node(row,'div','','buttons');
 node(d,'b',x.email);node(d,'small',date(x.created_at)+' · '+x.id);
 const state=x.submitted_at?'Reçu le '+date(x.submitted_at):x.revoked_at?'Lien révoqué':x.expires_at?(new Date(x.expires_at)<=new Date()?'Lien expiré':'Lien valable jusqu’au '+date(x.expires_at)):'Découverte uniquement';
 node(d,'span',state,'label');
 if(x.submitted_at){
  button(buttons,'Exporter les deux bilans',()=>run(async()=>{
   const data=await call('export',{id:x.id});
   if(data.decouverte?.id!==x.id||data.personnalise?.decouverte_id!==x.id)throw Error('Rattachement incohérent. Export interrompu.');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
   a.download='ANKIRA_Double_Bilan_'+x.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }));return;
 }
 if(x.version!=='ankira-bilan-web-2'){node(buttons,'span','Version antérieure à la V2');return}
 button(buttons,x.paid_at?'Renouveler le lien':'Créer le lien',()=>{
  selected=x;$('who').textContent=x.email+' · '+x.id;
  $('explain').textContent=x.paid_at?'Le précédent lien sera invalidé. Le renouvellement est sans frais.':'Le règlement doit déjà avoir été encaissé. Cette action ne débite rien.';
  $('confirmed').checked=false;$('issue').disabled=true;$('payment').showModal()
 });
 if(x.paid_at&&!x.revoked_at)button(buttons,'Révoquer',()=>run(async()=>{
  if(!confirm('Désactiver le lien de '+x.email+' pour la référence '+x.id+' ?'))return;
  await call('revoke',{id:x.id});forget();await list();message('Lien révoqué.')
 }),'danger');
}
async function list(){
 const id=$('id').value.trim();
 if(id&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw Error('Saisissez la référence complète ou laissez le champ vide.');
 const data=await call('list',{offset,id,filtre:$('filtre').value});
 $('login').hidden=true;$('admin').hidden=false;$('logout').hidden=false;
 $('rows').replaceChildren();data.items.forEach(line);
 if(!data.items.length)node($('rows'),'p','Aucun dossier correspondant.');
 $('counter').textContent='Page '+(1+offset/25);$('prev').disabled=offset===0;$('next').disabled=!data.more;
}
$('logout').onclick=quit;
$('auth').onsubmit=e=>{e.preventDefault();if(busy)return;credential=$('secret').value.trim();$('secret').value='';run(list)};
$('search').onsubmit=e=>{e.preventDefault();run(async()=>{offset=0;forget();await list()})};
for(const [id,step] of [['prev',-25],['next',25]])$(id).onclick=()=>run(async()=>{offset=Math.max(0,offset+step);forget();await list();window.scrollTo(0,0)});
$('cancel').onclick=()=>$('payment').close();
$('confirmed').onchange=()=>$('issue').disabled=!$('confirmed').checked;
$('issue').onclick=()=>run(async()=>{
 if(!selected||!$('confirmed').checked)return;
 const x=selected;selected=null;$('payment').close();forget();
 const url=new URL('../',location.href);
 if(url.protocol!=='https:')throw Error('Ouvrez l’administration sur le site HTTPS du bilan.');
 const r=await call('issue',{id:x.id,replace:!!x.paid_at,payment_confirmed:true,amount_cents:1900});
 if(!r.token||r.id!==x.id)throw Error('Création non confirmée.');
 url.hash='acces='+r.token;$('link').value=url.href;$('recipient').textContent=x.email+' · '+x.id+' · valable jusqu’au '+date(r.expires_at);
 $('invitation').hidden=false;$('invitation').scrollIntoView({block:'center'});
 await list();
});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value);message('Lien copié. Vérifiez l’adresse du destinataire.')}catch{$('link').select();message('Copiez le lien sélectionné.')}};
$('dismiss').onclick=forget;
