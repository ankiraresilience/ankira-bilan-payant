'use strict';
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal'), demo=CONFIG.demo===true;
const ICON={
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 water:'<path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
 meal:'<path d="M3 3v5a4 4 0 0 0 8 0V3M7 3v18M20 21V3c-3 1-5 5-5 9v2h5"/>',
 power:'<path d="m14 2-10 12h7l-1 8 10-12h-7z"/>',
 home:'<path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9"/>',
 wallet:'<path d="M20 8V6a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h16v11H5a2 2 0 0 1-2-2V7M21 13h-5v3h5"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17h.01"/>',
 save:'<path d="M5 3h12l4 4v14H3V3h2ZM7 3v6h9V3M7 21v-7h10v7"/>',
 check:'<path d="m5 12 5 5 10-11"/>',
 list:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="white"/><path d="M9 11h6m-6 5h6"/>',
 pencil:'<path d="m4 16 12-12 4 4L8 20l-5 1zm9-9 4 4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 leaf:'<path d="M20 4C14 7 5 2 4 12a7 7 0 0 0 8 8c8-1 9-10 8-16ZM3 21l12-11"/>',
 print:'<path d="M7 8V3h10v5M7 18H3V9h18v9h-4M7 14h10v7H7z"/>',
 layers:'<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>'
};
const ic=(name,n=21)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'+ICON[name]+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(act,title,cls='primary')=>'<button type="button" class="'+cls+'" data-do="'+act+'">'+title+'</button>';
const num=x=>String(x).padStart(2,'0');
let a={},page=-1,ref='',token='',remember=false,ready=false,receipt=null,free=null,busy=false,installPrompt=null,consent=false,done=new Set(),hitReview=false,toastTimer;
const key=()=>'ankira.perso.v1.'+ref;
const filled=v=>v!=null&&(Array.isArray(v)?v.length>0:!!String(v).trim());
const answered=()=>FIELDS.filter(q=>filled(a[q[0]])&&!verifier(q,a)).length;
const eligible=i=>ETAPES[i].fields.every(q=>!verifier(q,a));
const completed=i=>done.has(i)&&eligible(i);
const first=()=>{const i=ETAPES.findIndex((s,i)=>!completed(i));return i<0?ETAPES.length:i};
function flash(msg){clearTimeout(toastTimer);$('#toast').hidden=false;$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').hidden=true,3800)}
function dialog(title,html){$('#modalInner').innerHTML='<div class="pair"><h2 id="modalTitle">'+esc(title)+'</h2><button class="quiet" aria-label="Fermer" data-do="close">'+ic('close')+'</button></div>'+html;modal.showModal()}
function persist(){
 if(!remember||!ready||receipt)return;
 try{localStorage.setItem(key(),JSON.stringify({v:VERSION,a,done:[...done],page,free:demo?free:null}));}
 catch{remember=false;flash("Le navigateur ne permet pas d’enregistrer le brouillon. Gardez cette page ouverte.")}
}
function forget(){try{localStorage.removeItem(key());return true}catch{return false}}
function restore(){try{const d=JSON.parse(localStorage.getItem(key()));if(d&&d.v===VERSION&&d.a&&Array.isArray(d.done)){a=d.a;remember=true;done=new Set(d.done);if(demo)free=d.free||null}}catch{flash('Brouillon indisponible sur cet appareil.')}}
function status(){ $('#net').hidden=navigator.onLine;$('#net').textContent=demo?'Essai hors connexion. Les réponses restent sur votre appareil.':ready?'Vous pouvez continuer à répondre. Reconnectez-vous pour envoyer le bilan.':'Reconnectez-vous pour vérifier votre accès.' }
window.addEventListener('online',status);window.addEventListener('offline',status);status();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install').hidden=false});
$('#install').onclick=async()=>{if(!installPrompt)return;const p=installPrompt;installPrompt=null;$('#install').hidden=true;await p.prompt()};
$('#help').innerHTML=ic('help')+'<span>Aide</span>';
$('#help').onclick=()=>dialog('Comment ça marche ?',`<p>Ce questionnaire complète vos réponses au bilan Découverte. Les mêmes 24 questions sont proposées à tous les foyers. Les précisions facultatives nous aident à adapter vos recommandations.</p><p>Votre dossier PDF reprend les indices du foyer et ses trois priorités. Il détaille vos points forts et vos fragilités, un plan sur 30 jours, une liste de courses et le matériel à prévoir par ordre de priorité. Les dépenses et économies sont estimées lorsque vos réponses le permettent.</p><p>Le tarif de 19 € TTC couvre un bilan unique, sans abonnement ni accompagnement individuel.</p>${demo?'<p><strong>Essai privé.</strong> Aucun paiement ni envoi. Vous pouvez importer votre export Découverte et télécharger le dossier JSON sur cet appareil.</p>':'<p>Utilisez le lien personnel remis après règlement. Si le lien expire, contactez ANKIRA avec la référence du bilan Découverte.</p>'}${btn('close','Compris')}`);
$('#home').onclick=()=>{if(ready&&!receipt&&!busy)go(-1)};
function saveOption(){
 return '<label class="save"><input type="checkbox" id="remember" '+(remember?'checked':'')+'><span>Garder mon brouillon sur cet appareil<small>Sur un appareil personnel uniquement. '+(demo?'Ce choix inclut le bilan importé.':'Rouvrez votre lien personnel pour reprendre.')+'</small></span></label>'
}
function heading(tag,title,intro){return '<div class="over">'+esc(tag)+'</div><h1>'+esc(title)+'</h1><p class="lede">'+esc(intro)+'</p>'}
function intro(){
 const underway=answered()>0||done.size, count=[...done].filter(completed).length;
 return `<section class="hero"><img class="scene" src="mascotte-bilan.webp" width="1448" height="1086" alt=""><div class="heroText">
 <div class="over">${ic('leaf',17)} Résilience du foyer</div>
 <h1>Votre bilan<br><em>personnalisé</em></h1>
 <p>À partir de votre bilan Découverte, précisez vos besoins pour obtenir un plan d’action adapté à votre foyer sur 30 jours.</p>
 <div class="heroActions">${btn('start',underway?'Reprendre le bilan':'Commencer le bilan')}<span class="price">${demo?'19 € TTC':'Accès confirmé'}<small>Sans abonnement</small></span></div>
 </div></section>
 <div class="pair overview"><h2>Votre parcours</h2><span>${underway?count+' / 6 étapes validées':'6 étapes · 24 questions'}</span></div>
 ${underway?'<progress aria-label="Avancement" value="'+count+'" max="6"></progress>':''}
 <div class="topics">${ETAPES.map((s,i)=>`<button type="button" data-do="step:${i}" class="topic"><span class="symbol ${s.tone}">${ic(s.icon,25)}</span><span><b>${s.title}</b><small>${s.description}</small></span>${completed(i)?'<span class="tick" aria-label="Terminée">'+ic('check',19)+'</span>':''}</button>`).join('')}</div>
 <div class="below">${demo?`<div><strong>${free?'Bilan Découverte associé':'Tester avec votre bilan Découverte'}</strong><small>${free?'Référence • '+esc(free.id.slice(-8)):'Le fichier JSON reste sur votre appareil. L’import est facultatif.'}</small></div><div class="sampleTools">${!free&&!underway&&CONFIG.exemple?btn('example','Essayer avec un foyer fictif','ghost'):''}${btn('import',free?'Changer de fichier':'Importer le JSON','ghost')}</div><input type="file" id="file" accept="application/json,.json" hidden>`:`<div><strong>${ic('lock',16)} Bilan Découverte associé</strong><small>Référence • ${esc(ref.slice(-8))}. Vous n’avez pas à remplir le premier formulaire à nouveau.</small></div>`}</div>
 ${underway?btn('review','Vérifier mes réponses','plain'):''}`
}
function field(q,i){
 const [k,title,kind,opts,,unit]=q,val=a[k],required=requis(q,a),aid='a_'+k;
 let body='';
 if(kind==='radio'||kind==='multi'){
  body='<div class="choices">'+opts.map((o,j)=>`<label class="choice"><input type="${kind==='multi'?'checkbox':'radio'}" name="${k}" value="${esc(o)}" ${(kind==='radio'?val===o:val?.includes(o))?'checked':''}><span>${esc(o)}</span></label>`).join('')+'</div>';
 }else{
   body='<div id="'+aid+'" class="hint">'+esc(opts)+'</div>';
   if(kind==='num'){
     const unknown=val==='Je ne sais pas';
     body+=`<div class="quantity"><label class="unit"><input name="${k}" aria-labelledby="l_${k}" aria-describedby="${aid}" inputmode="${k==='repas'?'numeric':'decimal'}" type="text" maxlength="10" ${unknown?'disabled':''} value="${unknown?'':esc(val)}" placeholder="Ex. ${k==='repas'?'3':'10'}"><span>${unit}</span></label><label class="unknown"><input type="checkbox" data-unsure="${k}" ${unknown?'checked':''}> Je ne sais pas</label></div>`;
   }else body+='<textarea aria-labelledby="l_'+k+'" aria-describedby="'+aid+'" name="'+k+'" rows="3" maxlength="1200">'+esc(val)+'</textarea>';
 }
 return `<fieldset id="f_${k}"><legend id="l_${k}">${esc(title)} <span class="optional" ${required?'hidden':''}>Facultatif</span></legend>${body}<div class="err" role="alert" hidden></div></fieldset>`;
}
function nav(){
 return '<aside><div class="pair"><b>Votre parcours</b><span>'+[...done].filter(completed).length+' / 6</span></div><div class="steps">'+ETAPES.map((s,i)=>`<button class="sideitem" data-do="step:${i}" ${page===i?'aria-current="step"':''}>${ic(s.icon,19)}<span>${s.title}</span>${completed(i)?ic('check',17):''}</button>`).join('')+'</div>'+btn('review',ic('list',19)+'Vérifier mes réponses','sideitem')+btn('home','Retour à l’accueil','plain')+'</aside>';
}
function step(){
 const s=ETAPES[page];
 return `<div class="layout">${nav()}<section class="step"><div class="pair steplabel"><span class="over">Étape ${page+1} sur 6</span>${btn('home','Voir le parcours','plain')}</div>
 <div class="meter">${ETAPES.map((x,i)=>'<span class="'+(page===i?'now':completed(i)?'ok':'')+'"></span>').join('')}</div>
 <h1>${s.title}</h1><p class="lede">${s.intro}</p>
 <form id="form" novalidate>${s.fields.map(field).join('')}${saveOption()}
 <div class="actions">${btn('prev',page?'Précédent':'Accueil','ghost')}<button type="submit" class="primary">${hitReview||page===5?'Vérifier mes réponses':'Continuer'}</button></div></form></section></div>`
}
function review(){
 const valid=ETAPES.every((s,i)=>eligible(i));
 return `<section class="review">${heading(demo&&free&&free.id===CONFIG.exemple?.free.id?'Exemple fictif · Deux adultes en appartement':'Dernière étape','Vérifiez vos réponses',valid?'Relisez surtout ce qui a changé depuis le premier bilan. Vous pouvez modifier chaque rubrique.':'Complétez les rubriques signalées avant de finaliser le bilan.')}
 ${ETAPES.map((s,i)=>`<article><div class="pair"><h2>${ic(s.icon)} ${s.title}</h2>${btn('step:'+i,eligible(i)?'Modifier':'À compléter',eligible(i)?'plain':'warn')}</div><dl>${s.fields.map(q=>`<dt>${esc(q[1])}</dt><dd class="${!filled(a[q[0]])?'muted':''}">${verifier(q,a)?'Réponse à compléter':filled(a[q[0]])?esc(Array.isArray(a[q[0]])?a[q[0]].join(' • '):a[q[0]])+(q[5]&&a[q[0]]!=='Je ne sais pas'?' '+q[5]:''):'Non précisé'}</dd>`).join('')}</dl></article>`).join('')}
 <div class="final">${demo?'<p>Essai privé. Les réponses restent sur votre appareil. Aucun paiement ni envoi à ANKIRA.</p>':'<p>Vos réponses seront associées à votre bilan Découverte. Évitez les renseignements médicaux, les noms de tiers et les adresses précises.</p>'}
 <label class="save"><input id="consent" type="checkbox" ${consent?'checked':''}>${demo?'Je souhaite finaliser cet essai sur mon appareil.':'J’accepte la transmission de mes réponses à ANKIRA pour établir le bilan Personnalisé à partir des deux questionnaires.'}</label><div id="error" role="alert"></div>
 <div class="actions">${btn('step:5','Retour','ghost')}${valid?btn('submit',demo?'Terminer l’essai':'Envoyer mes réponses'):btn('missing','Compléter les réponses')}</div></div></section>`
}
function success(){
 return `<section class="centered"><span class="symbol green">${ic('check',30)}</span>${heading(demo?'Essai terminé':'Réception confirmée',demo?'Vos réponses sont prêtes':'Merci pour vos réponses',demo?(free?'Les deux questionnaires sont réunis dans un fichier JSON sur cet appareil.':'Le complément est prêt. Pour obtenir les deux bilans dans un seul fichier, associez votre JSON Découverte.'):'Vos réponses complémentaires sont rattachées à votre bilan Découverte. ANKIRA dispose des éléments pour préparer votre dossier.')}
 ${receipt?.precisions?`<div class="actions">${demo?btn('download',free?'Télécharger les deux bilans':'Télécharger mes réponses'):''}${btn('print','Imprimer','ghost')}</div>`:''}
 ${demo?`<p>${btn('import','Associer un bilan Découverte','plain')} <input id="file" type="file" accept="application/json,.json" hidden></p>${btn('reset','Nouvel essai','ghost')}`:'<p>Référence • '+esc(ref.slice(-8))+'</p>'}
 <img class="expertiseArt" src="expertise-ankira.webp" alt="" width="1536" height="1536" loading="lazy">
 </section>`
}
function render(){
 app.innerHTML=receipt?success():page===-1?intro():page===6?review():step();
 $('#reset').hidden=!!receipt||(!remember&&!Object.keys(a).length);
 $('#home').disabled=busy;
}
function go(n){if(!ready||busy||receipt)return;page=n;if(n===6)hitReview=true;else if(n===-1)hitReview=false;persist();render();app.focus({preventScroll:true});window.scrollTo(0,0)}
function update(k,v){
 a[k]=v;consent=false;persist();
 for(const q of ETAPES[page].fields){
  const f=$('#f_'+q[0]); f.querySelector('.optional').hidden=requis(q,a);
  if(q[0]===k||!verifier(q,a)){f.classList.remove('invalid');f.querySelector('.err').hidden=true}
 }
 $('#reset').hidden=false;
}
function checkPage(){
 let bad;
 for(const q of ETAPES[page].fields){
  const msg=verifier(q,a),f=$('#f_'+q[0]),err=f.querySelector('.err');
  f.classList.toggle('invalid',!!msg);err.hidden=!msg;err.textContent=msg;
  if(!bad&&msg)bad=f;
 }
 if(bad){bad.querySelector('input,textarea').focus({preventScroll:true});bad.scrollIntoView({block:'center'});return}
 done.add(page);go(hitReview?6:page+1);
}
app.addEventListener('submit',e=>{e.preventDefault();checkPage()});
app.addEventListener('input',e=>{let t=e.target;if(t.name&&(t.type==='textarea'||t.type==='text'))update(t.name,t.value)});
app.addEventListener('change',async e=>{
 const t=e.target,k=t.name;
 if(t.id==='file'){if(t.files[0])await importFile(t.files[0]);return}
 if(t.id==='remember'){remember=t.checked;if(remember)persist();else if(!forget())flash('Suppression impossible. Vérifiez le stockage du navigateur.');t.checked=remember;$('#reset').hidden=false;return}
 if(t.id==='consent'){consent=t.checked;$('#error').textContent='';return}
 if(t.dataset.unsure){const id=t.dataset.unsure,inp=$('[name="'+id+'"]');inp.disabled=t.checked;update(id,t.checked?'Je ne sais pas':inp.value);return}
 if(t.type==='radio')update(k,t.value);
 if(t.type==='checkbox'&&k){
  const all=[...document.getElementsByName(k)];
  if(k==='essais'&&t.checked){const special=ETAPES[3].fields[2][3].slice(-2);for(const item of all)if(item!==t&&(special.includes(t.value)||special.includes(item.value)))item.checked=false}
  update(k,all.filter(x=>x.checked).map(x=>x.value));
 }
});
async function importFile(f){
 try{
  if(!demo||f.size>1500000)throw Error();
  const obj=JSON.parse(await f.text()), data=obj?.item?.payload||obj?.payload||obj;
  if(!data||typeof data.id!=='string'||!ID_VALIDE.test(data.id)||!data.answers||typeof data.answers!=='object'||Array.isArray(data.answers)||data.schema_version!=='ankira-bilan-web-2'||!Object.keys(data.answers).length)throw Error();
  if((answered()||free)&&!confirm('Vérifiez que ce fichier correspond au même foyer avant de réunir les réponses. Confirmez-vous ce rattachement ?'))return;
  // Le mode local ne nécessite pas les coordonnées ni les données de contact du répondant.

  free=sansCoordonnees(data);
  if(receipt)receipt.decouverte_id=free.id;
  persist();render();flash('Bilan Découverte associé localement.');
 }catch{dialog('Import impossible','<p>Choisissez le fichier JSON du bilan Découverte ANKIRA V2. Les réponses en cours sont conservées.</p>'+btn('close','Fermer'))}
}
function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const l=document.createElement('a');l.href=url;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function api(body){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000);
 try{
  const resp=await fetch(CONFIG.endpoint,{method:'POST',body:JSON.stringify({...body,token}),signal:ctrl.signal,credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json','apikey':CONFIG.anon,'Authorization':'Bearer '+CONFIG.anon}});
  let result;try{result=await resp.json()}catch{throw Error('Le serveur ne répond pas correctement. Réessayez plus tard.')}
  if(!resp.ok)throw Error(result.error||'Le serveur n’a pas confirmé cette demande.');
  return result;
 }catch(err){if(err.name==='AbortError'||err instanceof TypeError)throw Error('Connexion interrompue. Vérifiez votre réseau et réessayez.');throw err}
 finally{clearTimeout(timer)}
}
async function send(){
 const err=$('#error');
 if(!consent){err.textContent='Cochez la case pour confirmer votre choix.';$('#consent').focus();return}
 if(!ETAPES.every((s,i)=>eligible(i))){go(ETAPES.findIndex((s,i)=>!eligible(i)));return}
 busy=true;
 try{
  const v=preparer(a);
  const b=$('[data-do="submit"]');b.disabled=true;b.textContent='Confirmation en cours…';
  let response;
  if(!demo){
   response=await api({action:'submit',version:VERSION,answers:v.answers,consent:true});
   if(!response.received||response.id!==ref)throw Error('Réception non confirmée. Vos réponses sont conservées.');
  }
  receipt={...v,decouverte_id:demo?(free?.id||null):ref,submitted_at:response?.submitted_at||new Date().toISOString(),mode:demo?'essai':'transmis',consent:true};
  forget();remember=false;busy=false;render();window.scrollTo(0,0);app.focus({preventScroll:true})
 }catch(e){err.textContent=e.message;const b=$('[data-do="submit"]');if(b){b.textContent='Réessayer';b.disabled=false}}
 finally{busy=false}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||busy)return;
 const [action,p]=el.dataset.do.split(':');
 switch(action){
 case 'step':go(Number(p));break;
 case 'home':go(-1);break;
 case 'start':go(first());break;
 case 'prev':go(page-1);break;
 case 'review':go(6);break;
 case 'missing':go(ETAPES.findIndex((s,i)=>!eligible(i)));break;
 case 'example':
  if(demo&&CONFIG.exemple&&!free&&!answered()&&!done.size){
   free=sansCoordonnees(CONFIG.exemple.free);a={...CONFIG.exemple.answers};done=new Set(ETAPES.map((_,i)=>i));
   consent=false;go(6);flash('Exemple fictif chargé. Les réponses sont modifiables.');
  }
  break;
 case 'import':$('#file').click();break;
 case 'submit':send();break;
 case 'close':modal.close();break;
 case 'privacy':dialog('Vos données',`<p>${demo?'Aucune réponse de cet essai n’est envoyée à ANKIRA. Le fichier importé est lu sur votre appareil.':'Votre lien personnel rattache vos réponses au bilan Découverte. Seul l’envoi final transmet vos réponses à ANKIRA pour préparer votre dossier.'}</p><p>Le brouillon facultatif reste dans votre navigateur jusqu’à son effacement ou la fin du questionnaire. Évitez de le conserver sur un appareil partagé. Les fichiers téléchargés restent sous votre contrôle.</p><p>Ne saisissez ni code d’accès, ni adresse précise, ni information médicale. Pour toute demande concernant votre dossier, utilisez votre échange avec ANKIRA.</p>${btn('close','Fermer')}`);break;
 case 'installInfo':dialog('Installer l’application','<p>Dans le menu de votre navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Sur iPhone, utilisez le menu de partage de Safari.</p><p>L’installation est facultative. Conservez votre lien personnel pour rouvrir le bilan sur le même appareil.</p>'+btn('close','Compris'));break;
 case 'download':download(free&&demo?dossier(free,receipt):{format:'ankira-complement-1',...receipt},'ANKIRA_'+(free&&demo?'Double_Bilan':'Complement')+'_'+(receipt.decouverte_id||'essai')+'.json');break;
 case 'print':{
  document.querySelector('.print')?.remove();
  const box=document.createElement('section');box.className='print';
  box.innerHTML='<h1>ANKIRA · Mes réponses complémentaires</h1>'+receipt.precisions.map(x=>'<div><h3>'+esc(x.question)+'</h3><p>'+esc(x.reponse)+'</p></div>').join('');
  document.body.append(box);window.addEventListener('afterprint',()=>box.remove(),{once:true});window.print();break;
 }
 case 'reset':dialog('Recommencer le bilan ?',"<p>Les réponses locales et le brouillon de cette session seront effacés. Les données déjà envoyées ou téléchargées resteront intactes.</p><div class='actions'>"+btn('close','Annuler','ghost')+btn('confirmReset','Effacer')+"</div>");break;
 case 'confirmReset':if(ready){modal.close();forget();remember=false;done.clear();a={};free=null;receipt=null;consent=false;go(-1)}break;
 case 'retry':boot();break;
 }
});
async function boot(){
 if(demo){
   $('#mode').hidden=false;$('#mode').textContent='Essai privé';ref='essai';
 }else{
   if(!token)token=new URLSearchParams(location.hash.slice(1)).get('acces')||'';
   if(location.hash)history.replaceState(null,'',location.pathname);
   if(!token){
     try{token=sessionStorage.getItem('ankira.perso.lien')||''}catch{}
   }
   if(!token){app.innerHTML='<section class="centered">'+ic('lock',32)+heading('Bilan Personnalisé · 19 € TTC','Ouvrez votre lien personnel','Après règlement, utilisez le lien transmis par ANKIRA pour retrouver votre bilan Découverte. Si vous l’avez perdu, indiquez votre référence à ANKIRA.')+btn('helpOpen','Comment ça marche ?','ghost')+'</section>'; $('[data-do="helpOpen"]').onclick=()=>$('#help').click();return}
   try{
    const v=await api({action:'check'});
    if(!v.id||!v.authorized)throw Error('Ce lien ne correspond à aucun accès actif.');
    ref=v.id;
    try{sessionStorage.setItem('ankira.perso.lien',token)}catch{}
    if(v.submitted){receipt={submitted:true};forget()}
   }catch(e){app.innerHTML='<section class="centered">'+heading('Accès au bilan','Accès non confirmé',e.message)+btn('retry','Réessayer')+'</section>';return}
 }
 ready=true;status();if(!receipt)restore();render()
}
window.addEventListener('hashchange',()=>{if(!demo&&location.hash.startsWith('#acces='))location.reload()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
boot();
