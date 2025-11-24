import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './apps/landing/Landing';
import Dashboard from './apps/dashboard/Dashboard';
import Chat from './apps/chat/Chat';
import CVDetail from './apps/cv-detail/CVDetail';
import MainLayout from './components/layout/MainLayout';

function App() {
  return (
    <Routes>
      {/* Landing page without menu */}
      <Route path="/" element={<Landing />} />
      
      {/* Protected routes with menu */}
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/cv-detail" element={<CVDetail />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
