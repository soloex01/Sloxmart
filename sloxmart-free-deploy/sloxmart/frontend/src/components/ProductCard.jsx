import React from 'react';
export default function ProductCard({product,onAdd}){
  return (
    <div className="card">
      {product.image ? <img src={product.image} alt="" /> : <div style={{height:140,display:'flex',alignItems:'center',justifyContent:'center',background:'#f3f4f6',borderRadius:8}}>Image</div>}
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div className="row">
        <div style={{fontWeight:700}}>${product.price}</div>
        <button onClick={onAdd} style={{padding:'6px 10px',borderRadius:6}}>Add</button>
      </div>
    </div>
  )
}
