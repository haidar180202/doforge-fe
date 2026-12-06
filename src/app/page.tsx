'use client';
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthCard from '@/components/AuthCard';
import Dashboard from '@/components/Dashboard';
import { apiFetch } from '@/lib/api';
import { User } from '@/types';

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('docforge_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiFetch<User>('/auth/me')
      .then((res) => {
        setUserEmail(res.email);
      })
      .catch(() => {
        localStorage.removeItem('docforge_token');
        setUserEmail(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('docforge_token');
    setUserEmail(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 text-sm">
        Memuat aplikasi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar userEmail={userEmail} onLogout={handleLogout} />
      <main className="flex-1">
        {!userEmail ? (
          <div className="py-16 px-4">
            <AuthCard onSuccess={(email) => setUserEmail(email)} />
          </div>
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}
