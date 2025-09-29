import React from 'react';
export default function Cart({cart,setCart}){
  const total = cart.reduce((s,i)=>s+i.price*i.quantity,0).toFixed(2)
  function remove(id){ setCart(prev=> prev.filter(x=>x.id!==id)) }
  return (
    <div className="card cart">
      <h3>Cart</h3>
      {cart.length===0 ? <p style={{color:'#6b7280'}}>Empty</p> : (
        <div>
          {cart.map(i=> (
            <div key={i.id} style={{display:'flex',justifyContent:'space-between',padding:'8px 0'}}>
              <div>
                <div style={{fontWeight:600}}>{i.name}</div>
                <div style={{fontSize:13,color:'#6b7280'}}>{i.quantity} × ${i.price}</div>
              </div>
              <div>
                <button onClick={()=>remove(i.id)} style={{color:'#dc2626',background:'transparent',border:'none'}}>Remove</button>
              </div>
            </div>
          ))}
          <div style={{marginTop:12,fontWeight:700}}>Total: ${total}</div>
        </div>
      )}
    </div>
  )
}
