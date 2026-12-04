import {useState} from 'react'
import {Routes,Route,NavLink,Link,useParams,useNavigate} from 'react-router-dom'
import {useData,info,mad,uid,today,STAT,GSTAT,CERT,MODES,totalPaye} from './store.jsx'
import {Badge,Form,Table,csv,Bar} from './ui.jsx'

const nomC=c=>c.prenom+' '+c.nom
const matchQ=(c,q)=>[c.nom,c.prenom,c.passeport,c.tel,c.dossier,c.certNum].some(x=>(x||'').toLowerCase().includes(q.toLowerCase()))
const Print=()=><button className="sec no-print" onClick={()=>window.print()}>🖨 Imprimer</button>

function Dashboard(){
 const {d}=useData();const I=d.candidats.map(c=>({c,...info(d,c)}))
 const paye=I.reduce((s,x)=>s+x.paye,0),reste=I.reduce((s,x)=>s+Math.max(0,x.reste),0)
 const S=[['Candidats inscrits',d.candidats.length],['En formation',d.candidats.filter(c=>c.statut=='En cours de formation').length],['Formation terminée',d.candidats.filter(c=>c.statut=='Formation terminée').length],['Certificats délivrés',d.candidats.filter(c=>c.certStatut=='Certificat délivré').length],['En attente de certificat',d.candidats.filter(c=>c.statut=='Formation terminée'&&c.certStatut!='Certificat délivré').length],['Paiements reçus',mad(paye)],['Soldes restants',mad(reste)],['Payé intégralement',I.filter(x=>x.ps=='Payé intégralement').length]]
 const maxI=Math.max(1,...d.formations.map(f=>d.candidats.filter(c=>c.formationId==f.id).length))
 const pf=d.formations.map(f=>[f,I.filter(x=>x.c.formationId==f.id).reduce((s,x)=>s+x.paye,0)]);const maxP=Math.max(1,...pf.map(x=>x[1]))
 return <><h1>Tableau de bord</h1><div className="grid">{S.map(([l,v])=><div className="card stat" key={l}><small>{l}</small><b>{v}</b></div>)}</div>
 <div className="grid"><div className="card"><h3>Inscriptions par formation</h3>{d.formations.map(f=><Bar key={f.id} label={f.nom} val={d.candidats.filter(c=>c.formationId==f.id).length} max={maxI}/>)}</div>
 <div className="card"><h3>Paiements par formation</h3>{pf.map(([f,v])=><Bar key={f.id} label={f.nom} val={v} max={maxP} txt={mad(v)}/>)}</div></div></>
}

function Formations(){
 const {d,save,toast}=useData();const [ed,setEd]=useState(null)
 const F=[{k:'nom',l:'Nom',r:1},{k:'description',l:'Description'},{k:'duree',l:'Durée'},{k:'prix',l:'Prix (MAD)',t:'number',r:1},{k:'actif',l:'Statut',o:[['1','Active'],['0','Inactive']]}]
 return <><h1>Formations</h1><button onClick={()=>setEd({id:uid(),actif:'1'})}>+ Nouvelle formation</button>
 <div className="card"><Table rows={d.formations} cols={[{h:'Formation',r:f=><Link to={'/formations/'+f.id}>{f.nom}</Link>},{h:'Description',r:f=>f.description},{h:'Durée',r:f=>f.duree},{h:'Prix',r:f=>mad(f.prix)},{h:'Candidats',r:f=>d.candidats.filter(c=>c.formationId==f.id).length},{h:'Groupes',r:f=>d.groupes.filter(g=>g.formationId==f.id).length},{h:'Statut',r:f=><Badge s={f.actif?'Terminé':'Annulé'}/>},{h:'',r:f=><><button className="sec" onClick={()=>setEd({...f,actif:f.actif?'1':'0'})}>Modifier</button><button className="sec" onClick={()=>{save('formations',{...f,actif:!f.actif});toast(f.actif?'Formation désactivée':'Formation activée')}}>{f.actif?'Désactiver':'Activer'}</button></>}]}/></div>
 {ed&&<Form title="Formation" fields={F} init={ed} onCancel={()=>setEd(null)} onSave={v=>{save('formations',{...v,prix:Number(v.prix),actif:v.actif=='1'});setEd(null);toast('Formation enregistrée')}}/>}</>
}

function FormationPage(){
 const {id}=useParams();const {d}=useData();const f=d.formations.find(x=>x.id==id);const [t,setT]=useState('Candidats')
 if(!f)return <p>Formation introuvable.</p>
 const P={Candidats:<Candidats fid={id}/>,Groupes:<Groupes fid={id}/>,Paiements:<Paiements fid={id}/>,Certificats:<Certificats fid={id}/>}
 return <><h1>{f.nom}</h1><div className="tabs no-print">{Object.keys(P).map(k=><button key={k} className={t==k?'on':''} onClick={()=>setT(k)}>{k}</button>)}</div>{P[t]}</>
}

function Candidats({fid}){
 const {d,save,rm,toast}=useData();const nav=useNavigate()
 const [q,setQ]=useState(''),[fl,setFl]=useState({formationId:fid||'',groupeId:'',statut:'',ps:'',certStatut:''}),[ed,setEd]=useState(null)
 const rows=d.candidats.map(c=>({...c,...info(d,c)})).filter(c=>(!q||matchQ(c,q))&&(!fl.formationId||c.formationId==fl.formationId)&&(!fl.groupeId||c.groupeId==fl.groupeId)&&(!fl.statut||c.statut==fl.statut)&&(!fl.ps||c.ps==fl.ps)&&(!fl.certStatut||c.certStatut==fl.certStatut))
 const fields=v=>[{k:'nom',l:'Nom',r:1},{k:'prenom',l:'Prénom',r:1},{k:'cin',l:'CIN'},{k:'passeport',l:'N° passeport'},{k:'expPasseport',l:'Expiration passeport',t:'date'},{k:'tel',l:'Téléphone'},{k:'email',l:'E-mail',t:'email'},{k:'naissance',l:'Date de naissance',t:'date'},{k:'formationId',l:'Formation',r:1,o:d.formations.filter(f=>f.actif||f.id==v.formationId).map(f=>[f.id,f.nom])},{k:'groupeId',l:'Groupe',o:d.groupes.filter(g=>g.formationId==v.formationId).map(g=>[g.id,g.nom])},{k:'inscription',l:"Date d'inscription",t:'date'},{k:'statut',l:'Statut formation',o:STAT}]
 const onSave=v=>{const g=d.groupes.find(x=>x.id==v.groupeId);if(g&&g.formationId!=v.formationId)v={...v,groupeId:''}
  if(v.groupeId&&d.candidats.filter(c=>c.groupeId==v.groupeId&&c.id!=v.id).length>=Number(g.max)){toast('Groupe complet',1);return}
  const n=d.candidats.length+1;save('candidats',{paiements:[],certStatut:'En attente',certNum:'',certDate:'',statut:'Inscrit',...v,dossier:v.dossier||'D-'+new Date().getFullYear()+'-'+String(n).padStart(3,'0')+uid().slice(0,2).toUpperCase()});setEd(null);toast('Candidat enregistré')}
 const sel=(k,o)=><select value={fl[k]} disabled={k=='formationId'&&fid} onChange={e=>setFl({...fl,[k]:e.target.value})}><option value="">{k=='formationId'?'Toutes formations':k=='groupeId'?'Tous groupes':k=='statut'?'Tout statut':k=='ps'?'Tout paiement':'Tout certificat'}</option>{o.map(x=>Array.isArray(x)?<option key={x[0]} value={x[0]}>{x[1]}</option>:<option key={x}>{x}</option>)}</select>
 return <>{!fid&&<h1>Candidats</h1>}<div className="card no-print"><input placeholder="Recherche (nom, passeport, tél, dossier)" value={q} onChange={e=>setQ(e.target.value)}/>{sel('formationId',d.formations.map(f=>[f.id,f.nom]))}{sel('groupeId',d.groupes.filter(g=>!fl.formationId||g.formationId==fl.formationId).map(g=>[g.id,g.nom]))}{sel('statut',STAT)}{sel('ps',['Non payé','Paiement partiel','Payé intégralement'])}{sel('certStatut',CERT)}
 <button onClick={()=>setEd({id:uid(),formationId:fid||'',inscription:today(),statut:'Inscrit'})}>+ Candidat</button><button className="sec" onClick={()=>csv('candidats',['Dossier','Nom','Prénom','CIN','Passeport','Exp. passeport','Téléphone','E-mail','Naissance','Formation','Groupe','Inscription','Statut','Paiement','Certificat'],rows.map(c=>[c.dossier,c.nom,c.prenom,c.cin,c.passeport,c.expPasseport,c.tel,c.email,c.naissance,c.f.nom,c.g.nom,c.inscription,c.statut,c.ps,c.certStatut]))}>Export CSV</button><Print/></div>
 <div className="card"><Table rows={rows} cols={[{h:'Dossier',r:c=>c.dossier},{h:'Candidat',r:c=><Link to={'/candidats/'+c.id}>{nomC(c)}</Link>},{h:'CIN',r:c=>c.cin},{h:'Passeport',r:c=>c.passeport+(c.expPasseport?' ('+c.expPasseport+')':'')},{h:'Tél',r:c=>c.tel},{h:'Formation',r:c=>c.f.nom},{h:'Groupe',r:c=>c.g.nom},{h:'Formation',r:c=><Badge s={c.statut}/>},{h:'Paiement',r:c=><Badge s={c.ps}/>},{h:'Certificat',r:c=><Badge s={c.certStatut}/>},{h:'',r:c=><span className="no-print"><button className="sec" onClick={()=>setEd(c)}>✎</button><button className="dng" onClick={()=>{if(confirm('Supprimer le dossier de '+nomC(c)+' ?')){rm('candidats',c.id);toast('Dossier supprimé')}}}>🗑</button></span>}]}/></div>
 {ed&&<Form title="Candidat" fields={fields} init={ed} onCancel={()=>setEd(null)} onSave={onSave}/>}</>
}

function Fiche(){
 const {id}=useParams();const {d,save,toast}=useData();const [m,setM]=useState(null);const c0=d.candidats.find(x=>x.id==id)
 if(!c0)return <p>Candidat introuvable.</p>
 const c=c0,I=info(d,c)
 const PF=[{k:'montant',l:'Montant (MAD)',t:'number',r:1},{k:'date',l:'Date',t:'date',r:1},{k:'mode',l:'Mode',o:MODES,r:1},{k:'ref',l:'Référence'},{k:'comment',l:'Commentaire'}]
 const CF=[{k:'certStatut',l:'Statut',o:CERT,r:1},{k:'certNum',l:'N° certificat'},{k:'certDate',l:'Date de délivrance',t:'date'},{k:'certRem',l:'Remarques'}]
 const Row=({l,v})=><p><b>{l} :</b> {v||'—'}</p>
 return <><h1>Fiche {c.dossier}</h1><div className="no-print"><button onClick={()=>setM('p')}>+ Paiement</button><button onClick={()=>setM('c')}>Mettre à jour le certificat</button><Print/><Link className="btn sec" to="/candidats">← Candidats</Link></div>
 <div className="grid"><div className="card"><h3>1. Informations personnelles</h3><Row l="Nom" v={nomC(c)}/><Row l="CIN" v={c.cin}/><Row l="Passeport" v={c.passeport}/><Row l="Expiration" v={c.expPasseport}/><Row l="Téléphone" v={c.tel}/><Row l="E-mail" v={c.email}/><Row l="Naissance" v={c.naissance}/></div>
 <div className="card"><h3>2-3. Formation et groupe</h3><Row l="Formation" v={I.f.nom}/><Row l="Groupe" v={I.g.nom}/><Row l="Début" v={I.g.debut}/><Row l="Fin" v={I.g.fin}/><Row l="Inscription" v={c.inscription}/><p><b>Statut :</b> <Badge s={c.statut}/></p>
 <select className="no-print" value={c.statut} onChange={e=>{save('candidats',{...c,statut:e.target.value});toast('Statut mis à jour')}}>{STAT.map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="card"><h3>5. Situation financière</h3><Row l="Prix" v={mad(I.prix)}/><Row l="Total payé" v={mad(I.paye)}/><Row l="Reste" v={mad(I.reste)}/><Badge s={I.ps}/></div>
 <div className="card"><h3>7. Certificat</h3><p><Badge s={c.certStatut}/></p><Row l="N°" v={c.certNum}/><Row l="Date" v={c.certDate}/><Row l="Remarques" v={c.certRem}/></div></div>
 <div className="card"><h3>4. Historique des paiements</h3><Table rows={c.paiements} cols={[{h:'Date',r:p=>p.date},{h:'Montant',r:p=>mad(p.montant)},{h:'Mode',r:p=>p.mode},{h:'Référence',r:p=>p.ref},{h:'Commentaire',r:p=>p.comment},{h:'',r:p=><Link className="btn sec" to={'/recu/'+c.id+'/'+p.id}>Reçu</Link>}]}/></div>
 {m=='p'&&<Form title="Nouveau paiement" fields={PF} init={{id:uid(),date:today(),mode:'Espèces'}} onCancel={()=>setM(null)} onSave={v=>{if(Number(v.montant)<=0){toast('Montant invalide',1);return}save('candidats',{...c,paiements:[...c.paiements,{...v,montant:Number(v.montant)}]});setM(null);toast('Paiement enregistré')}}/>}
 {m=='c'&&<Form title="Certificat" fields={CF} init={c} onCancel={()=>setM(null)} onSave={v=>{if(v.certStatut=='Certificat délivré'&&(!v.certNum||!v.certDate)){toast('Numéro et date obligatoires',1);return}save('candidats',{...c,certStatut:v.certStatut,certNum:v.certNum,certDate:v.certDate,certRem:v.certRem});setM(null);toast('Certificat mis à jour')}}/>}</>
}

function Recu(){
 const {cid,pid}=useParams();const {d}=useData();const c=d.candidats.find(x=>x.id==cid);const p=c?.paiements.find(x=>x.id==pid)
 if(!p)return <p>Reçu introuvable.</p>;const I=info(d,c)
 return <div className="card"><button onClick={()=>window.print()}>🖨 Imprimer / Enregistrer en PDF</button><h1>Reçu de paiement</h1><p>Référence : {p.ref||p.id} — Date : {p.date}</p><p>Reçu de <b>{nomC(c)}</b> (dossier {c.dossier})</p><p>Formation : {I.f.nom}</p><h2>Montant : {mad(p.montant)}</h2><p>Mode : {p.mode}</p><p>Total payé : {mad(I.paye)} / {mad(I.prix)} — Reste : {mad(I.reste)}</p></div>
}

function Groupes({fid}){
 const {d,save,rm,toast}=useData();const [ed,setEd]=useState(null),[sel,setSel]=useState(null)
 const F=[{k:'nom',l:'Nom du groupe',r:1},{k:'formationId',l:'Formation',r:1,o:d.formations.map(f=>[f.id,f.nom])},{k:'debut',l:'Début',t:'date'},{k:'fin',l:'Fin',t:'date'},{k:'max',l:'Max candidats',t:'number',r:1},{k:'formateur',l:'Formateur'},{k:'statut',l:'Statut',o:GSTAT,r:1},{k:'remarques',l:'Remarques'}]
 const rows=d.groupes.filter(g=>!fid||g.formationId==fid);const g=d.groupes.find(x=>x.id==sel)
 const move=(c,gid)=>{const t=d.groupes.find(x=>x.id==gid);if(t&&d.candidats.filter(x=>x.groupeId==gid).length>=Number(t.max)){toast('Groupe complet',1);return}save('candidats',{...c,groupeId:gid});toast('Candidat déplacé')}
 return <>{!fid&&<h1>Groupes</h1>}<button onClick={()=>setEd({id:uid(),formationId:fid||'',statut:'Prévu',max:12})}>+ Groupe</button>
 <div className="card"><Table rows={rows} cols={[{h:'Groupe',r:g=><a href="#" onClick={e=>{e.preventDefault();setSel(g.id)}}>{g.nom}</a>},{h:'Formation',r:g=>d.formations.find(f=>f.id==g.formationId)?.nom},{h:'Dates',r:g=>g.debut+' → '+g.fin},{h:'Candidats',r:g=>d.candidats.filter(c=>c.groupeId==g.id).length+'/'+g.max},{h:'Formateur',r:g=>g.formateur},{h:'Statut',r:g=><Badge s={g.statut}/>},{h:'',r:g=><><button className="sec" onClick={()=>setEd(g)}>✎</button><button className="dng" onClick={()=>{if(confirm('Supprimer le groupe '+g.nom+' ?')){d.candidats.filter(c=>c.groupeId==g.id).forEach(c=>save('candidats',{...c,groupeId:''}));rm('groupes',g.id);toast('Groupe supprimé')}}}>🗑</button></>}]}/></div>
 {g&&<div className="card"><h3>Candidats du groupe {g.nom}</h3><Print/><Table rows={d.candidats.filter(c=>c.groupeId==g.id)} cols={[{h:'Candidat',r:c=><Link to={'/candidats/'+c.id}>{nomC(c)}</Link>},{h:'Dossier',r:c=>c.dossier},{h:'Déplacer vers',r:c=><select className="no-print" value="" onChange={e=>e.target.value&&move(c,e.target.value)}><option value="">—</option>{d.groupes.filter(x=>x.formationId==g.formationId&&x.id!=g.id).map(x=><option key={x.id} value={x.id}>{x.nom}</option>)}</select>}]}/></div>}
 {ed&&<Form title="Groupe" fields={F} init={ed} onCancel={()=>setEd(null)} onSave={v=>{if(v.debut&&v.fin&&v.fin<v.debut){toast('Date de fin invalide',1);return}save('groupes',{...v,max:Number(v.max)});setEd(null);toast('Groupe enregistré')}}/>}</>
}

function Paiements({fid}){
 const {d}=useData();const [only,setOnly]=useState(true)
 const rows=d.candidats.filter(c=>!fid||c.formationId==fid).map(c=>({...c,...info(d,c)})).filter(c=>!only||c.reste>0)
 return <>{!fid&&<h1>Paiements</h1>}<div className="card no-print"><label><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> Seulement les soldes restants</label>
 <button className="sec" onClick={()=>csv('paiements',['Dossier','Candidat','Formation','Prix','Payé','Reste','Statut'],rows.map(c=>[c.dossier,nomC(c),c.f.nom,c.prix,c.paye,c.reste,c.ps]))}>Export CSV</button><Print/></div>
 <div className="card"><Table rows={rows} cols={[{h:'Dossier',r:c=>c.dossier},{h:'Candidat',r:c=><Link to={'/candidats/'+c.id}>{nomC(c)}</Link>},{h:'Formation',r:c=>c.f.nom},{h:'Prix',r:c=>mad(c.prix)},{h:'Payé',r:c=>mad(c.paye)},{h:'Reste',r:c=>mad(c.reste)},{h:'Statut',r:c=><Badge s={c.ps}/>}]}/></div></>
}

function Certificats({fid}){
 const {d,save,toast}=useData();const [f,setF]=useState('tous'),[q,setQ]=useState(''),[ed,setEd]=useState(null)
 const rows=d.candidats.filter(c=>!fid||c.formationId==fid).map(c=>({...c,...info(d,c)})).filter(c=>(!q||matchQ(c,q))&&(f=='tous'||(f=='delivre'&&c.certStatut==CERT[1])||(f=='attente'&&c.certStatut!=CERT[1])||(f=='termine'&&c.statut=='Formation terminée'&&c.certStatut!=CERT[1])))
 const CF=[{k:'certStatut',l:'Statut',o:CERT,r:1},{k:'certNum',l:'N° certificat'},{k:'certDate',l:'Date de délivrance',t:'date'},{k:'certRem',l:'Remarques'}]
 return <>{!fid&&<h1>Certificats</h1>}<div className="card no-print"><input placeholder="Nom, dossier ou n° certificat" value={q} onChange={e=>setQ(e.target.value)}/><select value={f} onChange={e=>setF(e.target.value)}><option value="tous">Tous</option><option value="delivre">Certificat délivré</option><option value="attente">En attente</option><option value="termine">Formation terminée sans certificat</option></select>
 <button className="sec" onClick={()=>csv('certificats',['Nom','Dossier','Formation','Groupe','Fin','Statut','N°','Date','Remarques'],rows.map(c=>[nomC(c),c.dossier,c.f.nom,c.g.nom,c.g.fin,c.certStatut,c.certNum,c.certDate,c.certRem]))}>Export CSV</button><Print/></div>
 <div className="card"><Table rows={rows} cols={[{h:'Candidat',r:c=><Link to={'/candidats/'+c.id}>{nomC(c)}</Link>},{h:'Dossier',r:c=>c.dossier},{h:'Formation',r:c=>c.f.nom},{h:'Groupe',r:c=>c.g.nom},{h:'Fin',r:c=>c.g.fin},{h:'Certificat',r:c=><Badge s={c.certStatut}/>},{h:'N°',r:c=>c.certNum},{h:'Délivré le',r:c=>c.certDate},{h:'Remarques',r:c=>c.certRem},{h:'',r:c=><button className="sec no-print" onClick={()=>setEd(c)}>Modifier</button>}]}/></div>
 {ed&&<Form title="Certificat" fields={CF} init={ed} onCancel={()=>setEd(null)} onSave={v=>{if(v.certStatut==CERT[1]&&(!v.certNum||!v.certDate)){toast('Numéro et date obligatoires',1);return}const c=d.candidats.find(x=>x.id==ed.id);save('candidats',{...c,certStatut:v.certStatut,certNum:v.certNum,certDate:v.certDate,certRem:v.certRem});setEd(null);toast('Certificat mis à jour')}}/>}</>
}

function Parametres(){
 const {d,setD,toast,seed}=useData()
 const exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download='sauvegarde-academie-'+today()+'.json';a.click()}
 const imp=e=>{const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j.formations||!j.candidats||!j.groupes)throw 0;setD(j);toast('Sauvegarde importée')}catch{toast('Fichier invalide',1)}};r.readAsText(e.target.files[0])}
 return <><h1>Paramètres</h1><div className="warn">⚠ Les données sont stockées localement dans ce navigateur. Faites des sauvegardes JSON régulières. Ne saisissez jamais d'informations de carte bancaire.</div>
 <div className="card"><h3>Sauvegarde</h3><button onClick={exp}>Exporter (JSON)</button> <input type="file" accept=".json" onChange={imp}/></div>
 <div className="card"><h3>Données de démonstration</h3><button className="sec" onClick={()=>{if(confirm('Supprimer les données de démonstration ?')){setD(x=>({...x,candidats:x.candidats.filter(c=>!c.demo),groupes:x.groupes.filter(g=>!g.demo)}));toast('Démo supprimée')}}}>Supprimer les données de démo</button>
 <button className="dng" onClick={()=>{if(confirm('Réinitialiser TOUTES les données ?')){setD(seed());toast('Données réinitialisées')}}}>Réinitialiser</button></div></>
}

export default function App(){
 const M=[['/','Tableau de bord'],['/formations','Formations'],['/candidats','Candidats'],['/groupes','Groupes'],['/paiements','Paiements'],['/certificats','Certificats'],['/parametres','Paramètres']]
 return <div className="app"><nav className="side"><h2>✈ Académie Aéro</h2>{M.map(([p,l])=><NavLink key={p} to={p} end={p=='/'}>{l}</NavLink>)}<small>Données de démo incluses</small></nav>
 <main className="main"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/formations" element={<Formations/>}/><Route path="/formations/:id" element={<FormationPage/>}/><Route path="/candidats" element={<Candidats/>}/><Route path="/candidats/:id" element={<Fiche/>}/><Route path="/recu/:cid/:pid" element={<Recu/>}/><Route path="/groupes" element={<Groupes/>}/><Route path="/paiements" element={<Paiements/>}/><Route path="/certificats" element={<Certificats/>}/><Route path="/parametres" element={<Parametres/>}/></Routes></main></div>
}
