'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ServiceItem } from '@/types';
import {
  Scissors,
  Plus,
  ArrowLeft,
  Clock,
  Sparkles,
  Loader2,
  X,
  CheckCircle,
  Trash2,
  Power,
  AlertCircle,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AdminServicosPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Modal Novo Serviço
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('CORTE');
  const [price, setPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [popular, setPopular] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadServices = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/services?all=true');
      const data = await res.json();
      if (res.ok) {
        setServices(data.services || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || (user.role !== 'ADMIN' && user.role !== 'BARBER')) {
        router.push('/login');
      } else {
        loadServices();
      }
    }
  }, [user, authLoading]);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      alert('Nome e preço são obrigatórios.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          price: parseFloat(price.replace(',', '.')),
          durationMinutes: parseInt(durationMinutes, 10),
          description,
          imageUrl: imageUrl || undefined,
          popular,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setShowModal(false);
        setName('');
        setPrice('');
        setDescription('');
        setImageUrl('');
        setPopular(false);
        loadServices();
      } else {
        alert(data.error || 'Erro ao cadastrar serviço.');
      }
    } catch (e) {
      alert('Erro de conexão ao cadastrar serviço.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (id: string, serviceName: string) => {
    const confirmed = window.confirm(
      `Deseja realmente remover o serviço "${serviceName}"? Ele deixará de aparecer para novos agendamentos.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/services/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok) {
        loadServices();
      } else {
        alert(data.error || 'Não foi possível remover o serviço.');
      }
    } catch (err) {
      alert('Erro ao excluir serviço.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch(`/api/services/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentActive }),
      });

      if (res.ok) {
        loadServices();
      }
    } catch (err) {
      alert('Erro ao alterar status do serviço.');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 bg-dark-950">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
        <p className="text-zinc-400 text-sm">Carregando catálogo de serviços...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] bg-dark-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dark-800">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-300 font-semibold mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Dashboard</span>
            </Link>
            <h1 className="text-3xl font-serif font-black text-white">
              Gestão de Serviços & Atendimentos
            </h1>
            <p className="text-zinc-400 text-sm">
              Cadastre novos cortes, tratamentos de barba, pigmentação e combos, ou remova os que não deseja
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="btn-gold px-5 py-3 rounded-xl font-bold text-dark-950 text-sm flex items-center gap-2 shadow-gold self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Novo Serviço</span>
          </button>
        </div>

        {/* Lista de Serviços */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
            <p className="text-zinc-400 text-sm">Carregando serviços...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-16 bg-dark-900 border border-dark-750 rounded-2xl space-y-3">
            <Scissors className="w-10 h-10 text-zinc-600 mx-auto" />
            <p className="text-zinc-300 font-medium">Nenhum serviço cadastrado.</p>
            <button
              onClick={() => setShowModal(true)}
              className="btn-gold px-4 py-2 rounded-xl text-xs font-bold text-dark-950 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Primeiro Serviço</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const isActive = service.active !== false;

              return (
                <div
                  key={service.id}
                  className={`bg-dark-900 border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 ${
                    isActive
                      ? 'border-dark-750 hover:border-gold-500/40'
                      : 'border-red-500/30 opacity-70 bg-dark-950'
                  }`}
                >
                  <div className="relative h-40 w-full overflow-hidden bg-dark-800">
                    <img
                      src={
                        service.imageUrl ||
                        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=400&fit=crop'
                      }
                      alt={service.name}
                      className={`w-full h-full object-cover ${!isActive ? 'grayscale' : ''}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/30 to-transparent" />
                    
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-dark-950/80 text-gold-300 border border-gold-500/20">
                        {service.category}
                      </span>
                      {service.popular && isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-dark-950 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Destaque
                        </span>
                      )}
                      {!isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/90 text-white">
                          Inativo
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 right-3 bg-dark-950/80 px-3 py-1 rounded-md border border-gold-500/30">
                      <span className="font-serif font-bold text-gold-400 text-base">
                        {formatCurrency(service.price)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2 flex-1">
                    <h3 className="font-serif font-bold text-white text-base flex items-center justify-between">
                      <span>{service.name}</span>
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Rodapé com Duração & Ações de Remoção */}
                  <div className="px-5 py-3 border-t border-dark-800 flex items-center justify-between text-xs bg-dark-850">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Clock className="w-3.5 h-3.5 text-gold-400" />
                      <span>{service.durationMinutes} min</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Alternar Ativo / Inativo */}
                      <button
                        onClick={() => handleToggleActive(service.id, isActive)}
                        title={isActive ? 'Desativar do catálogo' : 'Ativar no catálogo'}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isActive
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'text-zinc-400 bg-dark-800 border-dark-700 hover:text-white'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      {/* Botão de Remover Serviço */}
                      <button
                        onClick={() => handleDeleteService(service.id, service.name)}
                        disabled={deletingId === service.id}
                        title="Remover este serviço"
                        className="p-1.5 rounded-lg text-red-400 hover:text-white bg-dark-800 hover:bg-red-600 border border-dark-700 hover:border-red-600 transition-colors disabled:opacity-50"
                      >
                        {deletingId === service.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal Novo Serviço */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-dark-900 border border-dark-700 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-dark-800">
                <h3 className="font-serif font-bold text-xl text-white flex items-center gap-2">
                  <Scissors className="w-5 h-5 text-gold-400" />
                  <span>Cadastrar Novo Serviço</span>
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-dark-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateService} className="space-y-4 mt-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">Nome do Serviço *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pigmentação de Barba & Contorno"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Categoria *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-gold-400"
                    >
                      <option value="CORTE">Corte</option>
                      <option value="BARBA">Barba</option>
                      <option value="PIGMENTACAO">Pigmentação</option>
                      <option value="COMBO">Combo Especial</option>
                      <option value="TRATAMENTO">Tratamento / Outros</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Preço (R$) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="55.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Duração (Minutos) *</label>
                    <input
                      type="number"
                      required
                      placeholder="30"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="flex items-center space-x-2 bg-dark-800 border border-dark-700 px-3.5 py-2.5 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={popular}
                        onChange={(e) => setPopular(e.target.checked)}
                        className="rounded text-gold-500 focus:ring-0"
                      />
                      <span className="text-xs text-zinc-300 font-medium">Destacar (Popular)</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">URL da Imagem (Opcional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">Descrição do Serviço</label>
                  <textarea
                    rows={3}
                    placeholder="Descreva as técnicas, produtos e benefícios deste atendimento..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-3 border-t border-dark-800">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-dark-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold px-6 py-2.5 rounded-xl text-xs font-bold text-dark-950 flex items-center gap-2 shadow-gold"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Cadastrar Serviço'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
