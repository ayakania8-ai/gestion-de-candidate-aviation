import {createContext,useContext,useEffect,useState} from 'react'
const KEY='academie-data-v1'
export const uid=()=>Math.random().toString(36).slice(2,9)
export const today=()=>new Date().toISOString().slice(0,10)
export const mad=n=>new Intl.NumberFormat('fr-MA',{style:'currency',currency:'MAD'}).format(n||0)
export const totalPaye=c=>(c.paiements||[]).reduce((s,p)=>s+Number(p.montant||0),0)
export const payStatus=(paye,prix)=>paye<=0?'Non payé':paye>=prix?'Payé intégralement':'Paiement partiel'
export const info=(d,c)=>{const f=d.formations.find(x=>x.id===c.formationId)||{};const g=d.groupes.find(x=>x.id===c.groupeId)||{};const prix=Number(f.prix||0),paye=totalPaye(c);return{f,g,prix,paye,reste:prix-paye,ps:payStatus(paye,prix)}}
export const STAT=['Inscrit','En cours de formation','Formation terminée','Abandonné']
export const GSTAT=['Prévu','En cours','Terminé','Annulé']
export const CERT=['En attente','Certificat délivré']
export const MODES=['Espèces','Virement bancaire','Chèque','Autre']
function seed(){
 const L=[['a320','Airbus A320',35000],['b737','Boeing B737',35000],['b777','Boeing B777',45000],['a350','Airbus A350',48000],['b787','Boeing B787',45000]]
 const formations=L.map(([id,nom,prix])=>({id,nom,description:'Formation type rating '+nom,duree:'4 semaines',prix,actif:true}))
 const groupes=L.flatMap(([id,nom])=>[1,2].map(n=>({id:id+'-0'+n,nom:id.toUpperCase()+'-0'+n,formationId:id,debut:'2026-01-05',fin:'2026-02-02',max:12,formateur:'Formateur démo '+n,statut:n==1?'Terminé':'En cours',remarques:'',demo:true})))
 const C=(i,nom,prenom,fid,gid,statut,pay,cert)=>({id:'c'+i,dossier:'D-2026-00'+i,nom,prenom,cin:'AB10000'+i,passeport:'P00000'+i,expPasseport:'2030-01-01',tel:'0600000'+i+'0'+i,email:prenom.toLowerCase()+'@exemple.test',naissance:'1995-05-0'+i,formationId:fid,groupeId:gid,inscription:'2025-12-1'+i,statut,certStatut:cert?'Certificat délivré':'En attente',certNum:cert?'CERT-00'+i:'',certDate:cert?'2026-02-10':'',certRem:'',paiements:pay.map((m,k)=>({id:'p'+i+k,montant:m,date:'2025-12-2'+k,mode:'Virement bancaire',ref:'REF'+i+k,comment:''})),demo:true})
 const candidats=[C(1,'Alami','Karim','a320','a320-01','Formation terminée',[35000],1),C(2,'Benani','Sara','b737','b737-01','Formation terminée',[10000,5000],0),C(3,'Chraibi','Omar','b777','b777-02','En cours de formation',[],0),C(4,'Dahbi','Lina','a350','a350-02','En cours de formation',[20000],0),C(5,'El Fassi','Yassine','b787','b787-02','Inscrit',[],0),C(6,'Haddad','Nora','a320','a320-01','Formation terminée',[35000],0)]
 return{formations,groupes,candidats}
}
const Ctx=createContext()
export const useData=()=>useContext(Ctx)
export function Provider({children}){
 const [d,setD]=useState(()=>{try{return JSON.parse(localStorage.getItem(KEY))||seed()}catch{return seed()}})
 const [msg,setMsg]=useState(null)
 useEffect(()=>localStorage.setItem(KEY,JSON.stringify(d)),[d])
 const toast=(t,err)=>{setMsg({t,err});setTimeout(()=>setMsg(null),3000)}
 const save=(k,it)=>setD(x=>({...x,[k]:x[k].some(i=>i.id===it.id)?x[k].map(i=>i.id===it.id?it:i):[...x[k],it]}))
 const rm=(k,id)=>setD(x=>({...x,[k]:x[k].filter(i=>i.id!==id)}))
 return <Ctx.Provider value={{d,setD,save,rm,toast,seed}}>{children}{msg&&<div className={'toast '+(msg.err?'err':'')}>{msg.t}</div>}</Ctx.Provider>
}
