/* Source commune à la PWA et à la fonction de réception. */
const VERSION='ankira-personnalise-1';
const ETAPES=[
 {title:"Votre quotidien",icon:"target",tone:"green",description:"Vos priorités et ce qui a changé",intro:"Nous repartons de votre bilan Découverte. Quelques mots sur votre situation actuelle nous aideront à comprendre ce qui compte le plus pour vous.",fields:[
  ["evolution","Qu’est-ce qui a changé depuis votre bilan Découverte ?","text","Une solution mise en place, un changement dans le foyer ou une correction à apporter.",false],
  ["scenario","Quel imprévu souhaitez-vous préparer en priorité ?","radio",["Une coupure d’électricité","Une coupure d’eau","Des courses impossibles","Un départ rapide","Une forte chaleur ou un grand froid","Un autre imprévu"],true],
  ["moment","Qu’est-ce qui rendrait cette situation difficile chez vous ?","text","Un moment de la journée, une contrainte de transport ou une expérience qui vous a marqué.",false],
  ["objectif","Dans 30 jours, qu’aimeriez-vous savoir faire ou avoir réglé ?","text","Par exemple, pouvoir organiser trois repas si la cuisson habituelle devient impossible.",true]
 ]},
 {title:"Eau potable",icon:"water",tone:"blue",description:"Accès, transport et réserves",intro:"L’eau disponible sur le papier n’est pas toujours facile à utiliser. Pensez aux bouteilles que vous pouvez atteindre, déplacer et ouvrir.",fields:[
  ["litres","Combien de litres d’eau potable pouvez-vous prendre et ouvrir sans aide ?","num","En litres, pour tout le foyer. Ne comptez ni l’eau de pluie ni les réserves dont la potabilité est incertaine.",true,"L"],
  ["formats","Quels formats et emplacements vous conviennent le mieux ?","text","Petites bouteilles, packs, étagère à portée de main… Signalez ce qui est trop lourd ou difficile d’accès.",false],
  ["eau_secours","Si la coupure se prolongeait, comment récupéreriez-vous de l’eau potable ?","radio",["Je peux aller en chercher et la transporter","Une personne m’a confirmé son aide","J’ai une piste à vérifier","Je n’ai pas encore de solution","Je ne sais pas"],true],
  ["eau_detail","Qu’est-ce qui limiterait ce ravitaillement ?","text","Quantité transportable en un trajet, déplacement sans voiture, disponibilité d’un proche ou stockage limité.",false]
 ]},
 {title:"Repas et cuisson",icon:"meal",tone:"orange",description:"Provisions et repas possibles",intro:"Partez de ce qu’il y a dans vos placards aujourd’hui. Un exemple de repas et quelques quantités seront plus utiles qu’une liste de produits idéale.",fields:[
  ["repas","Combien de repas pour tout le foyer pourriez-vous servir sans froid ni cuisson ?","num","Comptez chaque portion une seule fois. Donnez une estimation si nécessaire.",true,"repas"],
  ["placard","Quels aliments pourraient composer ces repas et en quelles quantités ?","text","Par exemple, deux boîtes de pois chiches de 130 g et un paquet de biscottes. Si vous n’avez rien de disponible, précisez-le.",true],
  ["besoins","Quels aliments ou formats faut-il privilégier ou éviter ?","text","Habitudes, portions adaptées, besoins des enfants ou des animaux. Aucun diagnostic médical n’est nécessaire.",false],
  ["cuisson","Comment pourriez-vous préparer un repas chaud sans vos appareils habituels ?","text","Précisez le matériel, le lieu d’utilisation et l’énergie disponible. Distinguez ce qui a déjà servi de ce qui reste à vérifier.",false]
 ]},
 {title:"Énergie et confort",icon:"power",tone:"gold",description:"Équipements et usages essentiels",intro:"Sans provoquer de coupure, imaginez votre première soirée sans courant. Qu’est-ce qui vous manquerait le plus vite ?",fields:[
  ["usage","Quel usage deviendrait difficile en premier ?","radio",["Éclairage ou recharge","Chauffage ou fraîcheur","Accès au logement ou mobilité","Conservation des aliments","Un autre usage indispensable","Aucun blocage identifié","Je ne sais pas"],true],
  ["relais","Que se passerait-il concrètement et quelle solution prendrait le relais ?","text","Décrivez l’usage, le délai avant la gêne et la solution possible, sans donnée médicale.",false],
  ["essais","Qu’avez-vous réussi à utiliser sans prise électrique ?","multi",["Une lampe","Un moyen de recharge","Une radio","Une solution de chauffage adaptée","Un autre équipement","Rien de testé","Je ne sais pas"],true],
  ["endurance","Jusqu’où vos solutions ont-elles tenu lors d’un essai ou d’un imprévu ?","text","Une soirée éclairée, deux recharges, une pièce utilisable malgré le froid ou la chaleur… Dites ce qui a coincé.",false]
 ]},
 {title:"Entraide et départ",icon:"home",tone:"violet",description:"Proches, trajet et matériel",intro:"Si les autorités demandaient de quitter la maison, les personnes disponibles pourraient changer entre le matin et le soir. Parlez des rôles, sans donner de nom ni d’adresse.",fields:[
  ["coordination","Si les appels et les messages échouaient, qu’auriez-vous déjà convenu ?","radio",["Un lieu où se retrouver","Une visite ou un passage prévu","Un autre moyen de transmettre des nouvelles","Une idée à confirmer","Aucun accord pour le moment","Je ne sais pas"],true],
  ["entraide","Qui pourrait intervenir et à quel moment manquerait-il une aide ?","text","Décrivez un rôle, une disponibilité ou une difficulté sur le trajet jusqu’à la sortie. Distinguez accord confirmé et simple possibilité.",false],
  ["depart","Où pourriez-vous aller et comment vous y rendriez-vous ?","text","Un type de destination et un moyen de transport suffisent. Pensez aux contraintes du foyer et des animaux.",false],
  ["manques","Qu’est-ce qui vous manquerait vraiment au moment de partir ?","text","Distinguez les objets absents, ceux qu’il faudrait retrouver et ceux à tester. « Rien » ou « Je ne sais pas » sont des réponses possibles.",true]
 ]},
 {title:"Budget et achats",icon:"wallet",tone:"rose",description:"Dépenses et économies possibles",intro:"Votre premier bilan portait sur trois mois. Ici, nous nous intéressons uniquement au mois qui vient et aux dépenses que vous aimeriez éviter.",fields:[
  ["budget","Quel plafond souhaitez-vous consacrer à vos priorités sur les 30 prochains jours ?","num","Déduisez les achats déjà réalisés et ne comptez pas le prix du bilan. Indiquez zéro si vous souhaitez commencer sans achat.",true,"€"],
  ["pertes","Quel achat ou gaspillage aimeriez-vous éviter ?","text","Article, prix, quantité, fréquence. Un achat unique se distingue d’une perte qui se répète chaque semaine.",false],
  ["contraintes","Quelles limites devons-nous respecter ?","multi",["Peu de place disponible","Objets légers ou faciles à ouvrir","Peu de temps","Pas de travaux","Pas d’achat ce mois-ci","Réutiliser le matériel existant"],false],
  ["libre","Quel détail pourrait changer nos conseils pour vous ?","text","Une priorité personnelle, une expérience ou une piste que vous avez déjà écartée. Nous tiendrons compte de cette précision en premier.",false]
 ]}
];
const FIELDS=ETAPES.flatMap(s=>s.fields);
function requis(q,a){return q[4]||(q[0]==='moment' && a.scenario==='Un autre imprévu')||(q[0]==='relais' && ['Un autre usage indispensable','Accès au logement ou mobilité'].includes(a.usage))}
function verifier(q,a){
 const [k,,kind,opts]=q,v=a[k];
 const vide=v===undefined||v===null||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length);
 if(vide) return requis(q,a)?'Ajoutez votre réponse pour continuer.':'';
 if(kind==='multi'){
  if(!Array.isArray(v)||new Set(v).size!==v.length||v.some(x=>!opts.includes(x))||(k==='essais'&&v.length>1&&v.some(x=>opts.slice(-2).includes(x)))) return 'Vérifiez vos choix.';
  if(k==='contraintes'&&v.includes('Pas d’achat ce mois-ci')&&Number(String(a.budget).replace(',','.'))>0)return 'Vous avez choisi de ne rien acheter. Indiquez un plafond de zéro ou retirez ce choix.';
 }else if(kind==='radio'){if(!opts.includes(v))return 'Choisissez une réponse dans la liste.'}
 else if(kind==='num'){
  if(v==='Je ne sais pas')return '';
  if((typeof v!=='number'&&typeof v!=='string')||!/^\d{1,7}([.,]\d{1,2})?$/.test(String(v))|| (k==='repas'&&!Number.isInteger(Number(String(v).replace(',','.')))))return k==='repas'?'Indiquez un nombre entier positif ou nul.':'Indiquez un nombre positif ou nul, avec deux décimales maximum.';
 }else if(typeof v!=='string'||v.length>1200||v.includes('\u0000'))return 'Limitez votre réponse à 1 200 caractères.';
 return '';
}
function preparer(a){
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).some(k=>!FIELDS.some(q=>q[0]===k)))throw Error('Données non reconnues.');
 const clean={},precisions=[];
 for(const q of FIELDS){
  let v=a[q[0]],err=verifier(q,a);
  if(err)throw Error(err);
  if(typeof v==='string')v=v.trim();
  if(v==null||v===''||(Array.isArray(v)&&v.length===0))continue;
  if(q[2]==='num'&&v!=='Je ne sais pas')v=Number(String(v).replace(',','.'));
  clean[q[0]]=v;
  precisions.push({cle:q[0],question:q[1],reponse:Array.isArray(v)?v.join(' • '):String(v)+(q[5]&&v!=='Je ne sais pas'?' '+q[5]:''),facultatif:!requis(q,a)});
 }
 return {schema_version:VERSION,answers:clean,precisions};
}
const OPTIONS_DECOUVERTE=["besoins_autre", "chiens_gabarit", "logement_autre", "acces_autre", "eau_litres", "eau_acces_detail", "traitement_modele", "cuisson_detail", "equipements_testes", "chauffage_detail", "chaleur_detail", "dependances", "dependances_detail", "risques_detail", "kit_manque", "ressources_utilisees", "essais_detail", "ce_qui_compte_autre", "declencheur", "objectif_trois_mois", "precision_finale"];
const ID_VALIDE=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function sansCoordonnees(data){
 const {email_bilan,code_postal,...answers}=data.answers;
 if(!Object.keys(answers).length)throw Error('Bilan Découverte vide.');
 return {id:data.id,created_at:data.created_at,schema_version:data.schema_version,answers,
  questions:(Array.isArray(data.questions)?data.questions:[]).filter(q=>q&&Object.hasOwn(answers,q.key)).map(q=>({id:q.id,key:q.key,question:q.question,value:answers[q.key]}))};
}
function dossier(free,plus){
 if(!free||!ID_VALIDE.test(free.id)||!free.answers||free.id!==plus.decouverte_id)throw Error('Le premier bilan ne correspond pas à ce complément.');
 const decouverte=sansCoordonnees(free);
 const facultatifs_decouverte=OPTIONS_DECOUVERTE.filter(k=>{
  const v=decouverte.answers[k];
  return v!=null && (Array.isArray(v)?v.length>0:String(v).trim()!=='');
 }).map(cle=>({cle,question:decouverte.questions.find(q=>q.key===cle)?.question||cle,reponse:decouverte.answers[cle]}));
 const facultatifs_personnalise=plus.precisions.filter(p=>p.facultatif);
 return {format:'ankira-complement-1',type:'ankira-double-bilan-v1',
  a_lire_en_priorite:{facultatifs_decouverte,facultatifs_personnalise},
  // L’alias data permet au normaliseur Découverte de lire directement ce même JSON.
  decouverte,data:decouverte,personnalise:plus,precisions:plus.precisions};
}
