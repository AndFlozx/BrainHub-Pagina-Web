import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Trophy, Star, Award, BookOpen, Target } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const Profile = () => {
  const { user } = useAuth();

  // Valores seguros para mostrar antes de que user esté disponible
  const displayName = user?.name || user?.nombre || 'Usuario';
  const displayEmail = user?.email || 'No registrado';
  const initials = (String(displayName).charAt(0) || '?').toUpperCase();

  const [userChallenges, setUserChallenges] = useState([]);
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Esperar hasta que user exista
    if (!user || !user.id) {
      setUserChallenges([]);
      setCompletedChallenges([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const challenges = JSON.parse(localStorage.getItem('brainhub_challenges') || '[]');

      const created = challenges.filter(c =>
        String(c.authorId || c.author_id || c.userId || '') === String(user.id)
      );

      const completed = challenges.filter(c => {
        if (Array.isArray(c.completedBy)) return c.completedBy.includes(user.id);
        if (c.completed_by) return String(c.completed_by) === String(user.id);
        if (c.completedById) return String(c.completedById) === String(user.id);
        return false;
      });

      setUserChallenges(created);
      setCompletedChallenges(completed);
    } catch (err) {
      console.error('Error leyendo retos desde localStorage', err);
      setUserChallenges([]);
      setCompletedChallenges([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const stats = [
    { label: 'Puntos', value: user?.points ?? 0, icon: Trophy, color: 'text-yellow-500' },
    { label: 'Nivel', value: user?.level ?? 1, icon: Star, color: 'text-purple-500' },
    { label: 'Retos Creados', value: userChallenges.length, icon: BookOpen, color: 'text-blue-500' },
    { label: 'Retos Completados', value: completedChallenges.length, icon: Target, color: 'text-green-500' },
  ];

  // Si no hay usuario, mostrar mensaje claro
  if (!user || !user.id) {
    return (
      <>
        <Helmet>
          <title>Mi Perfil - Brain Hub</title>
        </Helmet>
        <div className="container mx-auto px-4 py-8">
          <Card className="glass-effect p-6 text-center">
            <CardTitle className="text-xl mb-2">No estás autenticado</CardTitle>
            <p className="text-muted-foreground">Inicia sesión para ver tu perfil y tus retos.</p>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Mi Perfil - Brain Hub</title>
        <meta name="description" content="Perfil de usuario en Brain Hub." />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-effect mb-8">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-3xl font-bold">
                  {initials}
                </div>
                <div>
                  <CardTitle className="text-3xl gradient-text">{displayName}</CardTitle>
                  <p className="text-muted-foreground">{displayEmail}</p>
                  <Badge className="mt-2">
                    {user?.role === 'admin' ? 'Administrador' : user?.role === 'teacher' ? 'Profesor' : 'Estudiante'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                <Card className="glass-effect hover:shadow-xl transition-all">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                        <p className="text-3xl font-bold">{stat.value}</p>
                      </div>
                      <stat.icon className={`w-12 h-12 ${stat.color}`} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-500" />
                  Logros
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Cargando...</div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Aún no tienes logros</p>
                    <p className="text-sm">¡Completa retos para desbloquearlos!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-500" />
                  Mis Retos Creados
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Cargando...</div>
                ) : userChallenges.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No has creado retos aún</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userChallenges.map(challenge => (
                      <div key={challenge.id} className="p-3 rounded-lg bg-muted/50">
                        <p className="font-semibold">{challenge.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">{challenge.category}</Badge>
                          <span className="text-xs text-muted-foreground">{challenge.difficulty}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Profile;
