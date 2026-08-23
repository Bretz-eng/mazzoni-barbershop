'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Layout,
  Sparkles,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  Coffee,
  Phone,
  Instagram,
  MapPin,
  Eye,
  Sliders,
} from 'lucide-react';

export default function AdminConfiguracoesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Banner / Hero
  const [heroBadge, setHeroBadge] = useState('Mazzoni Barbershop • Estilo & Precisão');
  const [heroTitle, setHeroTitle] = useState('ELEVE SEU ESTILO AO NÍVEL MÁXIMO');
  const [heroSubtitle, setHeroSubtitle] = useState('Especialistas em Cortes Modernos, Barba Alinhada e Pigmentação de Alta Definição.');

  // 4 Métricas
  const [stat1Number, setStat1Number] = useState('10k+');
  const [stat1Label, setStat1Label] = useState('Cortes Realizados');
  const [stat2Number, setStat2Number] = useState('Premium');
  const [stat2Label, setStat2Label] = useState('Experiência Única');
  const [stat3Number, setStat3Number] = useState('100%');
  const [stat3Label, setStat3Label] = useState('Pontualidade');
  const [stat4Number, setStat4Number] = useState('Online');
  const [stat4Label, setStat4Label] = useState('Agendamento 24h');

  // Conforto
  const [comfortTitle, setComfortTitle] = useState('Conforto & Cortesia');
  const [comfortText, setComfortText] = useState('Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.');

  // Contatos
  const [address, setAddress] = useState('Mazzoni Barbershop');
  const [phone, setPhone] = useState('(11) 99999-8888');
  const [whatsapp, setWhatsapp] = useState('5511999998888');
  const [instagram, setInstagram] = useState('https://www.instagram.com/mazzoni_barbers/');

  // Status
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'ADMIN') {
        router.push('/login');
      } else {
        loadSettings();
      }
    }
  }, [user, authLoading, router]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.settings) {
        const s = data.settings;
        setHeroBadge(s.heroBadge || '');
        setHeroTitle(s.heroTitle || '');
        setHeroSubtitle(s.heroSubtitle || '');
        setStat1Number(s.stat1Number || '');
        setStat1Label(s.stat1Label || '');
        setStat2Number(s.stat2Number || '');
        setStat2Label(s.stat2Label || '');
        setStat3Number(s.stat3Number || '');
        setStat3Label(s.stat3Label || '');
        setStat4Number(s.stat4Number || '');
        setStat4Label(s.stat4Label || '');
        setComfortTitle(s.comfortTitle || '');
        setComfortText(s.comfortText || '');
        setAddress(s.address || '');
        setPhone(s.phone || '');
        setWhatsapp(s.whatsapp || '');
        setInstagram(s.instagram || '');
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const payload = {
        heroBadge,
        heroTitle,
        heroSubtitle,
        stat1Number,
        stat1Label,
        stat2Number,
        stat2Label,
        stat3Number,
        stat3Label,
        stat4Number,
        stat4Label,
        comfortTitle,
        comfortText,
        address,
        phone,
        whatsapp,
        instagram,
      };

      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMessage('Alterações salvas com sucesso! O site principal já foi atualizado.');
      } else {
        setErrorMessage(data.error || 'Erro ao salvar configurações.');
      }
    } catch (err) {
      setErrorMessage('Erro de comunicação com o servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-dark-950">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin mb-3" />
        <p className="text-zinc-400 text-sm">Carregando painel de personalização...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dark-800">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-xs font-semibold text-gold-400 hover:text-gold-300 transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Dashboard</span>
            </Link>
            <h1 className="text-3xl font-serif font-black text-white flex items-center gap-3">
              <Sliders className="w-8 h-8 text-gold-400" />
              <span>Personalização & Textos do Site</span>
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Altere qualquer texto, frase, métricas de destaque e contatos da página inicial em tempo real.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-300 hover:text-gold-400 border border-dark-750 text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <Eye className="w-4 h-4" />
            <span>Visualizar Site</span>
          </Link>
        </div>

        {/* Feedback Alerts */}
        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-3 animate-in fade-in">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* CARD 1: BANNER PRINCIPAL (HERO) */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Banner Principal (Topo da Página)</h2>
                <p className="text-xs text-zinc-400">Personalize o primeiro texto que o cliente visualiza ao entrar no site.</p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Badge Superior */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Tag / Selo Superior
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mazzoni Barbershop • Estilo & Precisão"
                  value={heroBadge}
                  onChange={(e) => setHeroBadge(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>

              {/* Título Principal */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Título Principal do Banner
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: ELEVE SEU ESTILO AO NÍVEL MÁXIMO"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>

              {/* Subtítulo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Subtítulo / Descrição de Especialidades
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ex: Especialistas em Cortes Modernos, Barba Alinhada e Pigmentação de Alta Definição."
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          {/* CARD 2: 4 MÉTRICAS DE DESTAQUE */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">4 Destaques do Banner</h2>
                <p className="text-xs text-zinc-400">Configure os 4 blocos de métricas que aparecem abaixo dos botões de agendamento.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Destaque 1 */}
              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 1</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Número / Valor</label>
                  <input
                    type="text"
                    value={stat1Number}
                    onChange={(e) => setStat1Number(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Rótulo / Descrição</label>
                  <input
                    type="text"
                    value={stat1Label}
                    onChange={(e) => setStat1Label(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
              </div>

              {/* Destaque 2 */}
              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 2</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Número / Valor</label>
                  <input
                    type="text"
                    value={stat2Number}
                    onChange={(e) => setStat2Number(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Rótulo / Descrição</label>
                  <input
                    type="text"
                    value={stat2Label}
                    onChange={(e) => setStat2Label(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
              </div>

              {/* Destaque 3 */}
              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 3</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Número / Valor</label>
                  <input
                    type="text"
                    value={stat3Number}
                    onChange={(e) => setStat3Number(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Rótulo / Descrição</label>
                  <input
                    type="text"
                    value={stat3Label}
                    onChange={(e) => setStat3Label(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
              </div>

              {/* Destaque 4 */}
              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 4</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Número / Valor</label>
                  <input
                    type="text"
                    value={stat4Number}
                    onChange={(e) => setStat4Number(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Rótulo / Descrição</label>
                  <input
                    type="text"
                    value={stat4Label}
                    onChange={(e) => setStat4Label(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3: CONFORTO & CORTESIA */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Seção de Conforto & Cortesia</h2>
                <p className="text-xs text-zinc-400">Personalize o texto do card de comodidades.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Título do Card
                </label>
                <input
                  type="text"
                  value={comfortTitle}
                  onChange={(e) => setComfortTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Descrição das Cortesias
                </label>
                <textarea
                  rows={2}
                  value={comfortText}
                  onChange={(e) => setComfortText(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* CARD 4: CONTATOS & REDES SOCIAIS */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Contatos & Redes Sociais</h2>
                <p className="text-xs text-zinc-400">Informações de atendimento exibidas no rodapé e nos lembretes.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gold-400" />
                  <span>Telefone Principal</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-gold-400" />
                  <span>Instagram</span>
                </label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold-400" />
                  <span>Endereço da Barbearia</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>
          </div>

          {/* Botão de Ação */}
          <div className="flex items-center justify-end gap-4 pt-2">
            <Link
              href="/admin"
              className="px-6 py-3 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-300 text-sm font-semibold border border-dark-750 transition-colors"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold px-8 py-3 rounded-xl font-bold text-dark-950 text-sm flex items-center gap-2 shadow-gold hover:scale-105 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Salvar Textos do Site</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
