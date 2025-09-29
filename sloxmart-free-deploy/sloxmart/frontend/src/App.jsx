import React, {useEffect, useState} from 'react';
import { fetchProducts, createCheckoutSession, saveCart, fetchCart, createOrder } from './api';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import './styles.css';
import { v4 as uuidv4 } from 'uuid';

export default function App(){
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartToken, setCartToken] = useState(()=> localStorage.getItem('cart_token') || '');

  useEffect(()=>{ fetchProducts().then(setProducts).catch(console.error) }, []);

  // load server-side cart if token exists
  useEffect(()=>{
    if(!cartToken) return;
    fetchCart(cartToken).then(res=>{
      if(res && res.items) setCart(res.items);
    }).catch(()=>{});
  }, [cartToken]);

  // initialize token if missing
  useEffect(()=>{
    if(!cartToken){
      const t = uuidv4();
      setCartToken(t);
      localStorage.setItem('cart_token', t);
    }
  }, []);

  // save to server whenever cart changes
  useEffect(()=>{
    if(!cartToken) return;
    saveCart(cartToken, cart).catch(console.error);
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart, cartToken]);

  function addToCart(product){
    setCart(prev=>{
      const copy = [...prev];
      const found = copy.find(x=>x.id===product.id);
      if(found) found.quantity++;
      else copy.push({...product, quantity:1});
      return copy;
    })
  }

  async function checkout(){
    const items = cart.map(i=>({id:i.id,quantity:i.quantity,name:i.name,price_cents:Math.round(i.price*100)}));
    // create order and get checkout URL
    const res = await createOrder({ cart_token: cartToken, items, create_checkout: true });
    if(res && res.checkout_url){
      window.location.href = res.checkout_url;
    } else if(res && res.order){
      alert('Order placed: ' + res.order.id);
    }
  }

  return (
    <div>
      <header className="site-header">
        <div className="brand"><img src="/logo-placeholder.png" alt="logo" />Sloxmart</div>
        <div className="header-actions">
          <a href="/admin" className="admin-link">Admin</a>
          <button className="checkout-btn" onClick={checkout}>Checkout ({cart.reduce((s,i)=>s+i.quantity,0)})</button>
        </div>
      </header>
      <main className="container">
        <section className="products">
          {products.map(p=> <ProductCard key={p.id} product={p} onAdd={()=>addToCart(p)} />)}
        </section>
        <aside className="sidebar">
          <Cart cart={cart} setCart={setCart} />
        </aside>
      </main>
    </div>
  )
}
