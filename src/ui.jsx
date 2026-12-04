import {useState} from 'react'
const col={'Non payé':'red','Paiement partiel':'orange','Payé intégralement':'green','Inscrit':'blue','En cours de formation':'orange','Formation terminée':'green','Abandonné':'red','En attente':'orange','Certificat délivré':'green','Prévu':'blue','En cours':'orange','Terminé':'green','Annulé':'red'}
export const Badge=({s})=><span className={'badge '+(col[s]||'blue')}>{s}</span>
export function Form({title,fields,init,onSave,onCancel}){
 const [v,setV]=useState(init);const fs=typeof fields==='function'?fields(v):fields
 return <div className="modal"><form className="card form" onSubmit={e=>{e.preventDefault();onSave(v)}}><h3>{title}</h3>
 {fs.map(f=><label key={f.k}>{f.l}{f.o?<select value={v[f.k]??''} required={f.r} onChange={e=>setV({...v,[f.k]:e.target.value})}><option value="">—</option>{f.o.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>
 :<input type={f.t||'text'} step={f.t=='number'?'0.01':undefined} value={v[f.k]??''} required={f.r} onChange={e=>setV({...v,[f.k]:e.target.value})}/>}</label>)}
 <div className="row"><button>Enregistrer</button><button type="button" className="sec" onClick={onCancel}>Annuler</button></div></form></div>}
export function Table({cols,rows}){
 const [p,setP]=useState(0);const n=Math.ceil(rows.length/10)||1;const pg=Math.min(p,n-1)
 return <><table><thead><tr>{cols.map(c=><th key={c.h}>{c.h}</th>)}</tr></thead><tbody>{rows.slice(pg*10,pg*10+10).map(r=><tr key={r.id}>{cols.map(c=><td key={c.h}>{c.r(r)}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={cols.length}>Aucun résultat</td></tr>}</tbody></table>
 <div className="pager no-print"><button className="sec" disabled={pg==0} onClick={()=>setP(pg-1)}>◀</button> Page {pg+1}/{n} ({rows.length}) <button className="sec" disabled={pg>=n-1} onClick={()=>setP(pg+1)}>▶</button></div></>}
export function csv(name,head,rows){
 const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"'
 const b=new Blob(['\ufeff'+[head,...rows].map(r=>r.map(q).join(';')).join('\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name+'.csv';a.click()}
export const Bar=({label,val,max,txt})=><div className="bar"><span>{label}</span><div><i style={{width:(max?val/max*100:0)+'%'}}/></div><b>{txt??val}</b></div>
