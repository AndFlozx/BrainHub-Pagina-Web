
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from '@/components/ui/use-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('brainhub_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Nuevo: guardar usuario que viene del backend
  const loginFromBackend = (userData) => {
    const safeUser = { ...userData };
    delete safeUser.contrasena;
    delete safeUser.password;

    setUser(safeUser);
    localStorage.setItem('brainhub_user', JSON.stringify(safeUser));
  };

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('brainhub_users') || '[]');
    const foundUser = users.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      const userWithoutPassword = { ...foundUser };
      delete userWithoutPassword.password;
      setUser(userWithoutPassword);
      localStorage.setItem('brainhub_user', JSON.stringify(userWithoutPassword));
      toast({
        title: "¡Bienvenido de vuelta! 🎉",
        description: `Hola ${foundUser.name}`,
      });
      return true;
    }
    
    toast({
      title: "Error de autenticación",
      description: "Credenciales incorrectas",
      variant: "destructive",
    });
    return false;
  };

  const register = (userData) => {
    const users = JSON.parse(localStorage.getItem('brainhub_users') || '[]');
    
    if (users.find(u => u.email === userData.email)) {
      toast({
        title: "Error",
        description: "El email ya está registrado",
        variant: "destructive",
      });
      return false;
    }

    const newUser = {
      id: Date.now().toString(),
      ...userData,
      role: userData.role || 'user',
      points: 0,
      level: 1,
      achievements: [],
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('brainhub_users', JSON.stringify(users));
    
    const userWithoutPassword = { ...newUser };
    delete userWithoutPassword.password;
    setUser(userWithoutPassword);
    localStorage.setItem('brainhub_user', JSON.stringify(userWithoutPassword));
    
    toast({
      title: "¡Registro exitoso! 🎊",
      description: "Bienvenido a Brain Hub",
    });
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('brainhub_user');
    toast({
      title: "Sesión cerrada",
      description: "¡Hasta pronto!",
    });
  };

  const updateUserPoints = (points) => {
    if (user) {
      const updatedUser = { ...user, points: user.points + points };
      setUser(updatedUser);
      localStorage.setItem('brainhub_user', JSON.stringify(updatedUser));
      
      const users = JSON.parse(localStorage.getItem('brainhub_users') || '[]');
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], points: updatedUser.points };
        localStorage.setItem('brainhub_users', JSON.stringify(users));
      }
    }
  };

  const value = {
    user,
    loading,
    loginFromBackend,
    login,
    register,
    logout,
    updateUserPoints,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
  