import React, {useState} from 'react';
import { login } from '../api';
export default function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState('');
  async function submit(e){
    e.preventDefault();
    try{
      const res = await login(email,password);
      localStorage.setItem('token', res.token);
      window.location.href = '/admin';
    }catch(e){ setErr(e?.response?.data?.error || 'Login failed') }
  }
  return (
    <div style={{maxWidth:420,margin:'40px auto'}}>
      <div className="card">
        <h2>Admin Login</h2>
        <form onSubmit={submit}>
          <div style={{marginBottom:8}}>
            <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%',padding:8}} />
          </div>
          <div style={{marginBottom:8}}>
            <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%',padding:8}} />
          </div>
          {err && <div style={{color:'red',marginBottom:8}}>{err}</div>}
          <button style={{padding:'8px 12px'}}>Login</button>
        </form>
      </div>
    </div>
  )
}
