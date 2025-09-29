import React, {useEffect, useState} from 'react';
import { adminList, adminCreate, adminUpdate, adminDelete, adminUpload } from '../api';

export default function AdminPanel(){
  const [token] = useState(()=> localStorage.getItem('token'));
  const [items,setItems] = useState([]);
  const [form,setForm] = useState({name:'',description:'',price:'',image:'',stock:0});
  const [file, setFile] = useState(null);
  const [err,setErr] = useState('');

  useEffect(()=>{ if(!token) return void(window.location.href='/login'); load(); }, []);

  async function load(){
    try{
      const res = await adminList(token);
      setItems(res);
    }catch(e){ console.error(e); if(e?.response?.status===401) window.location.href='/login' }
  }

  async function uploadAndCreate(){
    try{
      let imageUrl = form.image;
      if(file){
        const upl = await adminUpload(token, file);
        imageUrl = upl.url;
      }
      const p = await adminCreate(token, {...form, image: imageUrl});
      setItems(prev=>[p,...prev]);
      setForm({name:'',description:'',price:'',image:'',stock:0});
      setFile(null);
    }catch(e){ setErr(e?.response?.data?.error || 'Error') }
  }

  async function create(){ uploadAndCreate(); }

  async function update(id){
    const entry = items.find(x=>x.id===id);
    const name = prompt('Name', entry.name);
    if(name==null) return;
    const price = prompt('Price', entry.price);
    if(price==null) return;
    try{
      const p = await adminUpdate(token, id, {...entry, name, price});
      setItems(prev=> prev.map(x=> x.id===id ? p : x));
    }catch(e){ setErr('Update failed') }
  }

  async function remove(id){
    if(!confirm('Delete?')) return;
    await adminDelete(token,id);
    setItems(prev=> prev.filter(x=> x.id!==id));
  }

  return (
    <div style={{maxWidth:1000, margin:'24px auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <h2>Admin Panel</h2>
        <div>
          <button onClick={()=>{ localStorage.removeItem('token'); window.location.href='/'; }}>Logout</button>
        </div>
      </div>

      <div className="card" style={{marginBottom:12}}>
        <h3>Create product</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 160px',gap:8,alignItems:'center'}}>
          <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
          <input placeholder="Price" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
          <input placeholder="Image URL (or upload below)" value={form.image} onChange={e=>setForm({...form,image:e.target.value})} />
          <input placeholder="Stock" value={form.stock} onChange={e=>setForm({...form,stock:parseInt(e.target.value||0)})} />
          <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
        </div>
        <div style={{marginTop:8}}>
          <input type="file" onChange={e=>setFile(e.target.files[0])} />
          <button onClick={create}>Create</button>
          {err && <div style={{color:'red'}}>{err}</div>}
        </div>
      </div>

      <div>
        {items.map(it=> (
          <div key={it.id} className="card" style={{marginBottom:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <div style={{fontWeight:700}}>{it.name} — ${it.price}</div>
              <div style={{color:'#6b7280'}}>{it.description}</div>
              <div style={{fontSize:13,color:'#6b7280'}}>Stock: {it.stock}</div>
            </div>
            <div style={{display:'flex',gap:8}}>
              <button onClick={()=>update(it.id)}>Edit</button>
              <button onClick={()=>remove(it.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
