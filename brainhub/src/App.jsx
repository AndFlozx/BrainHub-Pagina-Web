
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Explore from '@/pages/Explore';
import CreateChallenge from '@/pages/CreateChallenge';
import Trueque from '@/pages/Trueque';
import Profile from '@/pages/Profile';
import Admin from '@/pages/Admin';
import ChallengeDetail from '@/pages/ChallengeDetail';

function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/explore" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/explore" />} />
          <Route path="/explore" element={user ? <Explore /> : <Navigate to="/login" />} />
          <Route path="/challenge/:id" element={user ? <ChallengeDetail /> : <Navigate to="/login" />} />
          <Route path="/create" element={user ? <CreateChallenge /> : <Navigate to="/login" />} />
          <Route path="/trueque" element={user ? <Trueque /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
  