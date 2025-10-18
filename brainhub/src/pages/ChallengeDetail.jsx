import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Trophy, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';

const ChallengeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUserPoints } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');


  useEffect(() => {
  const fetchChallenge = async () => {
    console.log('🧠 ID recibido:', id);
    try {
      const resReto = await fetch(`http://localhost:4000/retos/${id}`);
      const retoData = await resReto.json();

      const resPreguntas = await fetch(`http://localhost:4000/retos/${id}/preguntas`);
      const preguntasData = await resPreguntas.json();

      const retoConPreguntas = {
        ...retoData,
        questions: preguntasData.map(p => ({
          text: p.enunciado,
          options: [p.opcion_a, p.opcion_b, p.opcion_c, p.opcion_d],
          correctOption: ['A', 'B', 'C', 'D'].indexOf(p.respuesta_correcta)
        }))
      };

      setChallenge(retoConPreguntas);
      setSelectedAnswers(new Array(retoConPreguntas.questions.length).fill(null));
    } catch (err) {
      console.error('❌ Error al cargar reto:', err);
    }
  };

  fetchChallenge();
}, [id]);

  if (!challenge || !challenge.questions) {
    return (
      <div className="p-4 text-center">
        <p>Cargando reto...</p>
      </div>
    );
  }

  const question = challenge.questions[currentQuestion];

  const handleAnswerSelect = (optionIndex) => {
    const updated = [...selectedAnswers];
    updated[currentQuestion] = optionIndex;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentQuestion < challenge.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    let correct = 0;
    challenge.questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctOption) {
        correct++;
      }
    });

    const finalScore = correct;
    setScore(finalScore);
    setShowResults(true);

    const pointsEarned = correct * 10;
    updateUserPoints(pointsEarned);

    toast({
      title: "¡Reto completado! 🎉",
      description: `Has ganado ${pointsEarned} puntos`,
    });
  };

  const handleRatingSubmit = async () => {
  console.log('📨 Enviando calificación...');
  try {
    await fetch('http://localhost:4000/calificaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reto_id: challenge.id,
        usuario_id: user.id,
        estrellas: parseInt(rating),
        comentario: comment
      })
    });

    toast({
      title: '¡Gracias por tu calificación!',
      description: 'Tu opinión ha sido registrada exitosamente.',
    });

    setRating('');
    setComment('');
  } catch (err) {
    console.error('❌ Error al enviar calificación:', err);
    toast({
      title: 'Error',
      description: 'No se pudo guardar tu calificación',
      variant: 'destructive',
    });
  }
};

  if (!challenge) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Cargando...</p>
      </div>
    );
  }

  if (showResults) {
    return (
      <>
        <Helmet>
          <title>Resultados - Brain Hub</title>
          <meta name="description" content="Resultados del reto en Brain Hub." />
        </Helmet>

        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="glass-effect text-center">
              <CardHeader>
                <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
                <CardTitle className="text-3xl gradient-text">¡Reto Completado!</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="text-6xl font-bold text-purple-600 mb-2">
                    {score}/{challenge.questions.length}
                  </p>
                  <p className="text-muted-foreground">Respuestas correctas</p>
                </div>

                <div className="space-y-3">
                  {challenge.questions.map((q, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">Pregunta {index + 1}</span>
                      {selectedAnswers[index] === q.correctOption ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-6 text-left">
                <h3 className="text-lg font-semibold mb-2">¿Cómo calificarías este reto?</h3>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full border rounded p-2 mb-3"
                >
                <option value="">Selecciona estrellas</option>
                  {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n} estrella{n > 1 ? 's' : ''}</option>
                ))}
                </select>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Comentario opcional..."
                  className="w-full border rounded p-2 mb-4"
                  rows={3}
                />

                <Button onClick={handleRatingSubmit} disabled={!rating}>
                  Enviar calificación
                </Button>
                </div>

                <div className="flex gap-4">
                  <Button onClick={() => navigate('/explore')} className="flex-1">
                    Explorar más retos
                  </Button>
                  <Button onClick={() => window.location.reload()} variant="outline" className="flex-1">
                    Reintentar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </>
    );
  }
  console.log('🧩 challenge.titulo:', challenge?.titulo);
  return (
    <>
      <Helmet>
        <title>{challenge?.titulo ? `${challenge.titulo} - Brain Hub` : 'Cargando reto...'}</title>
        <meta name="description" content={challenge?.description || 'Descripción del reto'} />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate('/explore')} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="glass-effect mb-6">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary">{challenge.category}</Badge>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-semibold">{challenge.rating || 0}</span>
                </div>
              </div>
              <CardTitle className="text-2xl">{challenge.title}</CardTitle>
              <p className="text-muted-foreground">{challenge.description}</p>
            </CardHeader>
          </Card>

          <Card className="glass-effect">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-muted-foreground">
                  Pregunta {currentQuestion + 1} de {challenge.questions.length}
                </span>
                <Badge>{challenge.difficulty}</Badge>
              </div>
              <CardTitle className="text-xl">{question.text}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {question.options.map((option, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                    selectedAnswers[currentQuestion] === index
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswers[currentQuestion] === index
                        ? 'border-purple-500 bg-purple-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswers[currentQuestion] === index && (
                        <div className="w-3 h-3 rounded-full bg-white" />
                      )}
                    </div>
                    <span>{option}</span>
                  </div>
                </motion.button>
              ))}

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                  className="flex-1"
                >
                  Anterior
                </Button>
                {currentQuestion === challenge.questions.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={selectedAnswers.some(a => a === null)}
                    className="flex-1"
                  >
                    Finalizar
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    disabled={selectedAnswers[currentQuestion] === null}
                    className="flex-1"
                  >
                    Siguiente
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
};

export default ChallengeDetail;
  