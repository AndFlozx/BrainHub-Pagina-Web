import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';

const CreateChallenge = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    titulo: '',
    description: '',
    category: '',
    difficulty: '',
  });

  const [questions, setQuestions] = useState([
    { text: '', options: ['', '', '', ''], correctOption: 0 }
  ]);

  const categories = ['Idiomas', 'Matemáticas', 'Programación', 'Lógica', 'Ciencias'];
  const difficulties = ['Fácil', 'Medio', 'Difícil'];

  const addQuestion = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''], correctOption: 0 }]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titulo || !formData.category || !formData.difficulty) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos",
        variant: "destructive",
      });
      return;
    }

    if (questions.some(q => !q.text || q.options.some(o => !o))) {
      toast({
        title: "Error",
        description: "Por favor completa todas las preguntas y opciones",
        variant: "destructive",
      });
      return;
    }

  try {

  const payload = {
  titulo: formData.titulo,
  descripcion: formData.description,
  categoria: formData.category,
  dificultad: formData.difficulty,
  questions,
  creador_id: user.id
};
  console.log('Datos enviados:', payload);  

  const res = await fetch('http://localhost:4000/retos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    toast({
      title: "¡Reto creado! 🎉",
      description: "Tu reto ha sido publicado exitosamente",
    });
    navigate('/explore');
  } else {
    throw new Error('Error en la respuesta del servidor');
  }
} catch (err) {
  toast({
    title: "Error",
    description: "No se pudo guardar el reto",
    variant: "destructive",
  });
}
};

  return (
    <>
      <Helmet>
        <title>Crear Reto - Brain Hub</title>
        <meta name="description" content="Crea un nuevo reto educativo en Brain Hub." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold mb-4 gradient-text">Crear Reto</h1>
          <p className="text-muted-foreground mb-8">Comparte tu conocimiento creando un nuevo desafío</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Información del Reto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título del Reto</Label>
                  <Input
                    id="titulo"
                    placeholder="Ej: Python: tipos básicos"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe brevemente el reto..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Dificultad</Label>
                    <Select value={formData.difficulty} onValueChange={(value) => setFormData({ ...formData, difficulty: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona dificultad" />
                      </SelectTrigger>
                      <SelectContent>
                        {difficulties.map(diff => (
                          <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {questions.map((question, qIndex) => (
              <Card key={qIndex} className="glass-effect">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Pregunta {qIndex + 1}</CardTitle>
                    {questions.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeQuestion(qIndex)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Enunciado</Label>
                    <Input
                      placeholder="Escribe la pregunta..."
                      value={question.text}
                      onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Opciones</Label>
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIndex}`}
                          checked={question.correctOption === oIndex}
                          onChange={() => updateQuestion(qIndex, 'correctOption', oIndex)}
                          className="w-4 h-4"
                        />
                        <Input
                          placeholder={`Opción ${oIndex + 1}`}
                          value={option}
                          onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                          required
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={addQuestion} className="flex-1">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Pregunta
              </Button>
              <Button type="submit" className="flex-1">
                <Save className="w-4 h-4 mr-2" />
                Publicar Reto
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default CreateChallenge;
  