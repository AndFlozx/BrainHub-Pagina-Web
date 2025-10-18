import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Plus, Star, MessageCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';

const Trueque = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
  });

  const [misIntercambios, setMisIntercambios] = useState([]);

  useEffect(() => {
    const storedServices = JSON.parse(localStorage.getItem('brainhub_services') || '[]');
    setServices(storedServices);
  }, []);

  useEffect(() => {
    // Cargar intercambios relacionados con el usuario
    if (!user || !user.id) return;
    const fetchIntercambios = async () => {
      try {
        const res = await fetch(`http://localhost:4000/intercambios?usuario_id=${user.id}`);
        if (!res.ok) throw new Error('Error al obtener intercambios');
        const data = await res.json();
        setMisIntercambios(data);
      } catch (err) {
        console.error('❌ Error cargando intercambios:', err);
      }
    };
    fetchIntercambios();
  }, [user]);

  const handleCreateService = (e) => {
    e.preventDefault();

    const newService = {
  id: Date.now().toString(),
  ...formData,
  userId: user.id,
  userName: user.name || user.nombre || 'Usuario',
  rating: 0,
  createdAt: new Date().toISOString(),
};


    const updatedServices = [...services, newService];
    setServices(updatedServices);
    localStorage.setItem('brainhub_services', JSON.stringify(updatedServices));

    toast({
      title: "¡Servicio publicado! 🎉",
      description: "Tu servicio está disponible para intercambio",
    });

    setFormData({ title: '', description: '', category: '' });
    setShowCreateDialog(false);
  };

  const handlePropose = async (service) => {
  if (!service) return;

  // Evitar proponer a uno mismo
  if (String(service.userId) === String(user.id)) {
    toast({ title: 'No puedes proponerte a ti mismo', variant: 'destructive' });
    return;
  }

  try {
    const res = await fetch('http://localhost:4000/intercambios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        solicitante_id: user.id,
        oferente_id: service.userId,
        servicio_solicitado: service.title,
        servicio_ofrecido: 'A definir',
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('POST intercambios fallo:', res.status, text);
      toast({ title: 'Error al proponer intercambio', variant: 'destructive' });
      return;
    }

    const created = await res.json();

    const oferenteNombre =
      service.userName || created.oferente_nombre || created.oferenteNombre || 'el usuario';

    toast({
      title: 'Intercambio propuesto 🎉',
      description: `Has propuesto un intercambio a ${oferenteNombre}`,
    });

    // refrescar lista de intercambios
    const list = await fetch(`http://localhost:4000/intercambios?usuario_id=${user.id}`);
    if (list.ok) {
      const data = await list.json();
      setMisIntercambios(data);
    }
  } catch (err) {
    console.error('Error red al proponer intercambio:', err);
    toast({ title: 'Error de red', variant: 'destructive' });
  }
};



  const actualizarEstado = async (id, nuevoEstado) => {
    try {
      const res = await fetch(`http://localhost:4000/intercambios/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (!res.ok) throw new Error('Error actualizando estado');

      toast({ title: `Intercambio ${nuevoEstado}` });

      // refrescar lista
      const refresh = await fetch(`http://localhost:4000/intercambios?usuario_id=${user.id}`);
      if (refresh.ok) {
        const data = await refresh.json();
        setMisIntercambios(data);
      }
    } catch (err) {
      console.error('❌ Error al actualizar estado:', err);
      toast({
        title: 'Error',
        description: 'No se pudo actualizar el estado',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Trueque de Servicios - Brain Hub</title>
        <meta name="description" content="Intercambia servicios educativos con otros usuarios en Brain Hub." />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold gradient-text">Trueque de Servicios</h1>
              <p className="text-muted-foreground">Intercambia conocimientos y servicios educativos</p>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Ofrecer Servicio
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Publicar Servicio</DialogTitle>
                  <DialogDescription>
                    Ofrece tus conocimientos o servicios educativos
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateService} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título del Servicio</Label>
                    <Input
                      id="title"
                      placeholder="Ej: Clases de inglés A1"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Input
                      id="category"
                      placeholder="Ej: Idiomas"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe tu servicio..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full">Publicar</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {services.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No hay servicios disponibles</h2>
            <p className="text-muted-foreground mb-4">¡Sé el primero en ofrecer uno!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-effect hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300 h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">{service.category}</Badge>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold">{service.rating}</span>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{service.title}</CardTitle>
                    <CardDescription>Por {service.userName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                      {service.description}
                    </p>
                    <Button onClick={() => handlePropose(service)} className="w-full">
                      Proponer Intercambio
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Sección Mis Intercambios */}
        <h2 className="text-2xl font-bold mt-8 mb-4">Mis Intercambios</h2>
        <div className="space-y-4">
          {misIntercambios.length === 0 ? (
            <div className="text-sm text-muted-foreground">No tienes intercambios aún.</div>
          ) : (
            misIntercambios.map((intercambio) => (
              <Card key={intercambio.id}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {intercambio.servicio_solicitado} ↔ {intercambio.servicio_ofrecido}
                  </CardTitle>
                  <CardDescription>
                    Estado: <Badge>{intercambio.estado}</Badge>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2 items-center">
                  <div className="flex-1 text-sm">
                    <div>Solicitante: {intercambio.solicitante_id}</div>
                    <div>Oferente: {intercambio.oferente_id}</div>
                    <div className="text-muted-foreground text-xs">Creado: {new Date(intercambio.creado_en).toLocaleString()}</div>
                  </div>

                  {intercambio.oferente_id === user.id && intercambio.estado === 'propuesto' && (
                    <div className="flex gap-2">
                      <Button onClick={() => actualizarEstado(intercambio.id, 'aceptado')}>Aceptar</Button>
                      <Button variant="destructive" onClick={() => actualizarEstado(intercambio.id, 'rechazado')}>Rechazar</Button>
                    </div>
                  )}

                  {intercambio.solicitante_id === user.id && intercambio.estado === 'propuesto' && (
                    <div className="flex gap-2">
                      <Button variant="ghost" onClick={() => actualizarEstado(intercambio.id, 'completado')}>Marcar como completado</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default Trueque;
