import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/admin" element={<AdminPanel/>} />
      <Route path="/login" element={<Login/>} />
      <Route path="/*" element={<App/>} />
    </Routes>
  </BrowserRouter>
);
