
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Menu, X, User, LogOut, Trophy, BookOpen, Users, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Brain className="w-8 h-8 text-purple-600" />
            </motion.div>
            <span className="text-2xl font-bold gradient-text">BRAINHUB</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <>
                <Link to="/explore" className="flex items-center gap-2 hover:text-purple-600 transition-colors">
                  <BookOpen className="w-4 h-4" />
                  <span>Explorar</span>
                </Link>
                <Link to="/create" className="flex items-center gap-2 hover:text-purple-600 transition-colors">
                  <Trophy className="w-4 h-4" />
                  <span>Crear Reto</span>
                </Link>
                <Link to="/trueque" className="flex items-center gap-2 hover:text-purple-600 transition-colors">
                  <Users className="w-4 h-4" />
                  <span>Trueque</span>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="flex items-center gap-2 hover:text-purple-600 transition-colors">
                    <Shield className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link to="/profile" className="flex items-center gap-2 hover:text-purple-600 transition-colors">
                  <User className="w-4 h-4" />
                  <span>{user.name}</span>
                </Link>
                <Button onClick={handleLogout} variant="outline" size="sm">
                  <LogOut className="w-4 h-4 mr-2" />
                  Salir
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Iniciar Sesión</Button>
                </Link>
                <Link to="/register">
                  <Button>Registrarse</Button>
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden py-4 space-y-3"
          >
            {user ? (
              <>
                <Link to="/explore" className="block py-2 hover:text-purple-600" onClick={() => setMobileMenuOpen(false)}>
                  Explorar
                </Link>
                <Link to="/create" className="block py-2 hover:text-purple-600" onClick={() => setMobileMenuOpen(false)}>
                  Crear Reto
                </Link>
                <Link to="/trueque" className="block py-2 hover:text-purple-600" onClick={() => setMobileMenuOpen(false)}>
                  Trueque
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block py-2 hover:text-purple-600" onClick={() => setMobileMenuOpen(false)}>
                    Admin
                  </Link>
                )}
                <Link to="/profile" className="block py-2 hover:text-purple-600" onClick={() => setMobileMenuOpen(false)}>
                  Perfil
                </Link>
                <Button onClick={handleLogout} className="w-full">
                  Cerrar Sesión
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full">Iniciar Sesión</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Registrarse</Button>
                </Link>
              </>
            )}
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
  