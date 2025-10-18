
import React, { useState, useEffect } from 'react';     
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, Trophy } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const Explore = () => {
  const [challenges, setChallenges] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  useEffect(() => {
    const fetchChallenges = async () => {
    try {
      const res = await fetch('http://localhost:4000/retos');
      const data = await res.json();
      setChallenges(data);
    } catch (err) {
      console.error('❌ Error al cargar retos:', err);
    }
  };
  fetchChallenges();  
  }, []);

  const filteredChallenges = challenges.filter(challenge => {
    const matchesSearch = challenge.titulo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || challenge.category === categoryFilter;  
    const matchesDifficulty = difficultyFilter === 'all' || challenge.difficulty === difficultyFilter;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const categories = ['Idiomas', 'Matemáticas', 'Programación', 'Lógica', 'Ciencias'];
  const difficulties = ['Fácil', 'Medio', 'Difícil'];

  return (
    <>
      <Helmet>
        <title>Explorar Retos - Brain Hub</title>
        <meta name="description" content="Explora y resuelve retos educativos en Brain Hub." />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 gradient-text">Explorar Retos</h1>
          <p className="text-muted-foreground">Descubre desafíos educativos y pon a prueba tus conocimientos</p>
        </motion.div>

        <div className="glass-effect p-6 rounded-xl mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar retos..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger>
                <Trophy className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Dificultad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {difficulties.map(diff => (
                  <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredChallenges.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No hay retos disponibles</h2>
            <p className="text-muted-foreground mb-4">¡Sé el primero en crear uno!</p>
            <Link to="/create">
              <Button>Crear Reto</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map((challenge, index) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-effect hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300 h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">{challenge.categoria}</Badge>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold">{challenge.rating || 0}</span>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{challenge.titulo}</CardTitle>
                    <CardDescription className="line-clamp-2">{challenge.descripcion}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-muted-foreground">
                        Dificultad: <span className="font-semibold">{challenge.dificultad}</span>
                      </span>
                    </div>
                    <Link to={`/challenge/${challenge.id}`}>
                      <Button className="w-full">Resolver Reto</Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Explore;
  