import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Mail, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast'; // Asegúrate de tener este hook

const Login = () => {
  const navigate = useNavigate();
  const { loginFromBackend } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      toast({ title: 'Correo inválido', description: 'Ingresa un correo válido', variant: 'destructive' });
      return;
    }
    if (formData.password.length < 6) {
      toast({ title: 'Contraseña muy corta', description: 'Debe tener al menos 6 caracteres', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('http://localhost:4000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          contrasena: formData.password,
        }),
        credentials: 'include'
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({
          title: 'Error de autenticación',
          description: err.error || 'Credenciales inválidas',
          variant: 'destructive',
        });
        return;
      }

      const user = await res.json();
      loginFromBackend(user);
      setFormData({ email: '', password: '' });
      navigate('/explore');
    } catch (err) {
      console.error('❌ Error en login:', err);
      toast({
        title: 'Error de red',
        description: 'No se pudo conectar con el servidor',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Iniciar Sesión - Brain Hub</title>
        <meta name="description" content="Inicia sesión en Brain Hub para acceder a retos educativos y más." />
      </Helmet>

      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card className="glass-effect border-2">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Brain className="w-16 h-16 text-purple-600" />
              </div>
              <CardTitle className="text-3xl gradient-text">Bienvenido de vuelta</CardTitle>
              <CardDescription>Ingresa tus credenciales para continuar</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      className="pl-10"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="pl-10 pr-20"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2 text-sm text-purple-600 hover:underline"
                    >
                      {showPassword ? 'Ocultar' : 'Mostrar'}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? 'Ingresando…' : 'Iniciar Sesión'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  ¿No tienes cuenta?{' '}
                  <Link to="/register" className="text-purple-600 hover:underline font-semibold">
                    Regístrate aquí
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
};

export default Login;
