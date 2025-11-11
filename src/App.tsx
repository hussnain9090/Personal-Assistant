
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import Navbar from './components/Navbar';
import Chat from './components/Chat';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen bg-pink-50 dark:bg-gray-900">
            <LoadingSpinner />
        </div>
    );
  }
  
  return (
    <div className="flex flex-col h-screen bg-pink-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      <Navbar session={session} />
      <main className="flex-grow overflow-y-auto">
        <Routes>
          <Route path="/" element={!session ? <Landing /> : <Navigate to="/chat" />} />
          <Route path="/login" element={!session ? <Login /> : <Navigate to="/chat" />} />
          <Route path="/signup" element={!session ? <Signup /> : <Navigate to="/chat" />} />
          <Route path="/chat" element={session ? <Chat /> : <Navigate to="/login" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
