
import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Brain, Trophy, Users, Zap, Star, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Home = () => {
  const demoRetos = [
    {
      id: 1,
      title: "Inglés básico #1",
      category: "Idiomas",
      difficulty: "Fácil",
      rating: 4.6,
      description: "Pronunciación y vocabulario básico."
    },
    {
      id: 2,
      title: "Álgebra: ecuaciones lineales",
      category: "Matemáticas",
      difficulty: "Medio",
      rating: 4.2,
      description: "Resuelve ecuaciones lineales paso a paso."
    },
    {
      id: 3,
      title: "Python: tipos básicos",
      category: "Programación",
      difficulty: "Fácil",
      rating: 4.8,
      description: "¿Cuál NO es un tipo básico?"
    }
  ];

  return (
    <>
      <Helmet>
        <title>Brain Hub - Plataforma Educativa Gamificada</title>
        <meta name="description" content="Aprende, compite y crece con Brain Hub. Plataforma educativa gamificada con retos, intercambio de conocimientos y más." />
      </Helmet>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-100 via-blue-100 to-cyan-100 opacity-50" />
        
        <section className="relative container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="flex justify-center mb-6">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Brain className="w-20 h-20 text-purple-600" />
              </motion.div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 gradient-text">
              Bienvenido a Nuestra Página Web BRAINHUB
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              ¡Despierta tu intelecto! Participa en nuestra Competencia de Conocimiento y retos y demuestra el poder de tu saber. Es tu oportunidad de aprender, competir y crecer en un ambiente vibrante y lleno de curiosidades. ¡Inscríbete ahora y sé parte de la experiencia que te impulsará al próximo nivel!
            </p>
            
            <Link to="/register">
              <Button size="lg" className="text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all">
                Descubrir Más
                <Zap className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </section>

        <section className="relative container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-center mb-12 gradient-text">
              PONTE A PRUEBA
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {demoRetos.map((reto, index) => (
                <motion.div
                  key={reto.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="glass-effect hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                          {reto.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold">{reto.rating}</span>
                        </div>
                      </div>
                      <CardTitle className="text-xl">{reto.title}</CardTitle>
                      <CardDescription>{reto.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Dificultad: <span className="font-semibold">{reto.difficulty}</span>
                        </span>
                        <Link to="/register">
                          <Button size="sm" variant="outline">
                            Ver más
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="relative container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-4xl font-bold mb-12 gradient-text">
              Acerca de Nosotros
            </h2>
            
            <div className="max-w-3xl mx-auto glass-effect p-8 rounded-2xl">
              <p className="text-lg text-muted-foreground leading-relaxed">
                La plataforma permitirá a los usuarios registrarse, publicar servicios para trueque e intercambiar conocimientos. Adicionalmente, integrará el módulo 'Aprende Enseñando', en el cual los usuarios podrán crear y resolver retos (quizzes simples) con un sistema básico de puntos, niveles y reputación.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect p-6 rounded-xl"
              >
                <Trophy className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Gamificación</h3>
                <p className="text-muted-foreground">Sistema de puntos, niveles y logros</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect p-6 rounded-xl"
              >
                <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Comunidad</h3>
                <p className="text-muted-foreground">Intercambio de conocimientos</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect p-6 rounded-xl"
              >
                <BookOpen className="w-12 h-12 text-cyan-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Aprendizaje</h3>
                <p className="text-muted-foreground">Retos educativos variados</p>
              </motion.div>
            </div>
          </motion.div>
        </section>
      </div>
    </>
  );
};

export default Home;
  