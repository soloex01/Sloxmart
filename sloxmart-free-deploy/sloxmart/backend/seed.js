const db = require('./db');
const bcrypt = require('bcryptjs');

const products = [
  { name: 'Cozy Hoodie', description: 'Soft cotton hoodie.', price_cents: 4500, image: '', stock: 10 },
  { name: 'Wireless Earbuds', description: 'Noise-cancelling buds.', price_cents: 7999, image: '', stock: 25 },
  { name: 'Ceramic Mug', description: '12oz mug.', price_cents: 1299, image: '', stock: 50 }
];

const insert = db.prepare('INSERT INTO products (name,description,price_cents,image,stock) VALUES (?,?,?,?,?)');
const clear = db.prepare('DELETE FROM products');
clear.run();

const insertMany = db.transaction((items) => {
  for (const p of items) insert.run(p.name, p.description, p.price_cents, p.image, p.stock);
});
insertMany(products);
console.log('Seeded products');

// create admin user
const adminEmail = 'admin@example.com';
const adminPassword = 'password123';
const hashed = bcrypt.hashSync(adminPassword, 10);
try {
  db.prepare('INSERT INTO users (email,password_hash,is_admin) VALUES (?,?,1)').run(adminEmail, hashed);
  console.log('Created admin user ->', adminEmail, adminPassword);
} catch(e){
  console.log('Admin user exists or error:', e.message);
}
