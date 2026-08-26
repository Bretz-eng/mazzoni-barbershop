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
  Scissors,
  Clock,
  MessageSquare,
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

  // Seção de Diferenciais (TODA A ABA)
  const [diffSubtitle, setDiffSubtitle] = useState('Por que escolher a Mazzoni?');
  const [diffTitle, setDiffTitle] = useState('Mais que um corte, uma experiência exclusiva');
  const [diff1Title, setDiff1Title] = useState('Visagismo Personalizado');
  const [diff1Text, setDiff1Text] = useState('Analisamos a geometria do seu rosto e o tipo de cabelo para criar um corte sob medida que valorize seus traços.');
  const [diff2Title, setDiff2Title] = useState('Pigmentação de Alta Definição');
  const [diff2Text, setDiff2Text] = useState('Preenchimento de falhas de barba e acabamento degradê impecável com produtos hipoalergênicos e longa durabilidade.');
  const [diff3Title, setDiff3Title] = useState('Conforto & Cortesia');
  const [diff3Text, setDiff3Text] = useState('Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.');

  // Horários de Atendimento
  const [hoursWeekday, setHoursWeekday] = useState('09:00 às 20:00');
  const [hoursSaturday, setHoursSaturday] = useState('09:00 às 19:00');
  const [hoursSunday, setHoursSunday] = useState('08:00 às 12:00');

  // Contatos, Endereço e Redes Sociais
  const [address, setAddress] = useState('Rua VP-2 2993');
  const [phone, setPhone] = useState('31991985648');
  const [whatsapp, setWhatsapp] = useState('5531991985648');
  const [instagram, setInstagram] = useState('https://www.instagram.com/mazzoni_barbers/');
  const [footerAbout, setFooterAbout] = useState('Tradição, estilo e sofisticação no coração da cidade. Especialistas em visagismo masculino, cortes clássicos e modernos, tratamentos de barba e pigmentação de alta definição.');

  // Banner Final CTA
  const [ctaTitle, setCtaTitle] = useState('Pronto para Renovar o Visual?');
  const [ctaSubtitle, setCtaSubtitle] = useState('Garanta seu horário com poucos cliques. Escolha o serviço, selecione seu barbeiro e receba a confirmação instantânea no seu WhatsApp.');

  // Status
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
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
        setHeroBadge(s.heroBadge ?? 'Mazzoni Barbershop • Estilo & Precisão');
        setHeroTitle(s.heroTitle ?? 'ELEVE SEU ESTILO AO NÍVEL MÁXIMO');
        setHeroSubtitle(s.heroSubtitle ?? 'Especialistas em Cortes Modernos, Barba Alinhada e Pigmentação de Alta Definição.');
        setStat1Number(s.stat1Number ?? '10k+');
        setStat1Label(s.stat1Label ?? 'Cortes Realizados');
        setStat2Number(s.stat2Number ?? 'Premium');
        setStat2Label(s.stat2Label ?? 'Experiência Única');
        setStat3Number(s.stat3Number ?? '100%');
        setStat3Label(s.stat3Label ?? 'Pontualidade');
        setStat4Number(s.stat4Number ?? 'Online');
        setStat4Label(s.stat4Label ?? 'Agendamento 24h');
        setDiffSubtitle(s.diffSubtitle ?? 'Por que escolher a Mazzoni?');
        setDiffTitle(s.diffTitle ?? 'Mais que um corte, uma experiência exclusiva');
        setDiff1Title(s.diff1Title ?? 'Visagismo Personalizado');
        setDiff1Text(s.diff1Text ?? '');
        setDiff2Title(s.diff2Title ?? 'Pigmentação de Alta Definição');
        setDiff2Text(s.diff2Text ?? '');
        setDiff3Title(s.diff3Title || s.comfortTitle || 'Conforto & Cortesia');
        setDiff3Text(s.diff3Text || s.comfortText || '');
        setHoursWeekday(s.hoursWeekday ?? '09:00 às 20:00');
        setHoursSaturday(s.hoursSaturday ?? '09:00 às 19:00');
        setHoursSunday(s.hoursSunday ?? '08:00 às 12:00');
        setAddress(s.address ?? 'Rua VP-2 2993');
        setPhone(s.phone ?? '31991985648');
        setWhatsapp(s.whatsapp ?? '5531991985648');
        setInstagram(s.instagram ?? 'https://www.instagram.com/mazzoni_barbers/');
        setFooterAbout(s.footerAbout ?? '');
        setCtaTitle(s.ctaTitle ?? 'Pronto para Renovar o Visual?');
        setCtaSubtitle(s.ctaSubtitle ?? '');
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setSavedSuccess(false);
    setSubmitting(true);

    try {
      const payload = {
        heroBadge: heroBadge.trim(),
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
        stat1Number: stat1Number.trim(),
        stat1Label: stat1Label.trim(),
        stat2Number: stat2Number.trim(),
        stat2Label: stat2Label.trim(),
        stat3Number: stat3Number.trim(),
        stat3Label: stat3Label.trim(),
        stat4Number: stat4Number.trim(),
        stat4Label: stat4Label.trim(),
        diffSubtitle: diffSubtitle.trim(),
        diffTitle: diffTitle.trim(),
        diff1Title: diff1Title.trim(),
        diff1Text: diff1Text.trim(),
        diff2Title: diff2Title.trim(),
        diff2Text: diff2Text.trim(),
        diff3Title: diff3Title.trim(),
        diff3Text: diff3Text.trim(),
        comfortTitle: diff3Title.trim(),
        comfortText: diff3Text.trim(),
        hoursWeekday: hoursWeekday.trim(),
        hoursSaturday: hoursSaturday.trim(),
        hoursSunday: hoursSunday.trim(),
        address: address.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        instagram: instagram.trim(),
        footerAbout: footerAbout.trim(),
        ctaTitle: ctaTitle.trim(),
        ctaSubtitle: ctaSubtitle.trim(),
      };

      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setSavedSuccess(true);
        setSuccessMessage('✓ Alterações salvas com sucesso! O site principal, rodapé e diferenciais foram atualizados.');
        setTimeout(() => setSavedSuccess(false), 4000);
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
    <div className="min-h-screen bg-dark-950 py-10 px-4 sm:px-6 lg:px-8 pb-36">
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
              <span>Personalização Completa do Site</span>
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Altere textos do banner, toda a seção de diferenciais, contatos, redes sociais, horários e rodapé em tempo real.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-300 hover:text-gold-400 border border-dark-750 text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto shadow-md"
          >
            <Eye className="w-4 h-4" />
            <span>Visualizar Site</span>
          </Link>
        </div>

        {/* Feedback Alerts no Topo */}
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

        <form onSubmit={handleSave} className="space-y-8">
          
          {/* CARD 1: BANNER PRINCIPAL (HERO) */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">1. Banner Principal (Topo do Site)</h2>
                <p className="text-xs text-zinc-400">Personalize o primeiro texto e selo de destaque no topo da página inicial.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Tag / Selo Superior
                </label>
                <input
                  type="text"
                  placeholder="Ex: Mazzoni Barbershop • Estilo & Precisão"
                  value={heroBadge}
                  onChange={(e) => setHeroBadge(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Título Principal
                </label>
                <input
                  type="text"
                  placeholder="Ex: ELEVE SEU ESTILO AO NÍVEL MÁXIMO"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Subtítulo / Descrição de Especialidades
                </label>
                <textarea
                  rows={3}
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
                <h2 className="text-lg font-serif font-bold text-white">2. Os 4 Blocos de Destaque</h2>
                <p className="text-xs text-zinc-400">Métricas exibidas logo abaixo dos botões do banner principal.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 1</span>
                <input
                  type="text"
                  placeholder="Número (ex: 10k+)"
                  value={stat1Number}
                  onChange={(e) => setStat1Number(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Texto (ex: Cortes Realizados)"
                  value={stat1Label}
                  onChange={(e) => setStat1Label(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>

              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 2</span>
                <input
                  type="text"
                  placeholder="Número (ex: Premium)"
                  value={stat2Number}
                  onChange={(e) => setStat2Number(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Texto (ex: Experiência Única)"
                  value={stat2Label}
                  onChange={(e) => setStat2Label(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>

              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 3</span>
                <input
                  type="text"
                  placeholder="Número (ex: 100%)"
                  value={stat3Number}
                  onChange={(e) => setStat3Number(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Texto (ex: Pontualidade)"
                  value={stat3Label}
                  onChange={(e) => setStat3Label(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>

              <div className="p-4 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-[11px] font-bold uppercase text-gold-400">Bloco 4</span>
                <input
                  type="text"
                  placeholder="Número (ex: Online)"
                  value={stat4Number}
                  onChange={(e) => setStat4Number(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Texto (ex: Agendamento 24h)"
                  value={stat4Label}
                  onChange={(e) => setStat4Label(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* CARD 3: TODA A SEÇÃO DE DIFERENCIAIS */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">3. Seção Completa de Diferenciais & Experiência</h2>
                <p className="text-xs text-zinc-400">Personalize o título, subtítulo e todos os 3 cards da seção.</p>
              </div>
            </div>

            {/* Cabeçalho da Seção */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-dark-800">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Tag / Subtítulo Superior
                </label>
                <input
                  type="text"
                  value={diffSubtitle}
                  onChange={(e) => setDiffSubtitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Título Principal da Seção
                </label>
                <input
                  type="text"
                  value={diffTitle}
                  onChange={(e) => setDiffTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            {/* 3 Cards de Diferenciais */}
            <div className="space-y-6">
              {/* Card 1 */}
              <div className="p-5 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-xs font-bold uppercase text-gold-400 flex items-center gap-2">
                  <Scissors className="w-4 h-4" />
                  <span>Card 1 (Ícone Tesoura)</span>
                </span>
                <input
                  type="text"
                  placeholder="Título do Card 1"
                  value={diff1Title}
                  onChange={(e) => setDiff1Title(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-sm font-semibold"
                />
                <textarea
                  rows={2}
                  placeholder="Descrição do Card 1"
                  value={diff1Text}
                  onChange={(e) => setDiff1Text(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs resize-none"
                />
              </div>

              {/* Card 2 */}
              <div className="p-5 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-xs font-bold uppercase text-gold-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Card 2 (Ícone Brilho)</span>
                </span>
                <input
                  type="text"
                  placeholder="Título do Card 2"
                  value={diff2Title}
                  onChange={(e) => setDiff2Title(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-sm font-semibold"
                />
                <textarea
                  rows={2}
                  placeholder="Descrição do Card 2"
                  value={diff2Text}
                  onChange={(e) => setDiff2Text(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs resize-none"
                />
              </div>

              {/* Card 3 (Conforto & Cortesia) */}
              <div className="p-5 rounded-2xl bg-dark-850 border border-dark-750 space-y-3">
                <span className="text-xs font-bold uppercase text-gold-400 flex items-center gap-2">
                  <Coffee className="w-4 h-4" />
                  <span>Card 3 (Ícone Café / Conforto & Cortesia)</span>
                </span>
                <input
                  type="text"
                  placeholder="Título do Card 3"
                  value={diff3Title}
                  onChange={(e) => setDiff3Title(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-sm font-semibold"
                />
                <textarea
                  rows={2}
                  placeholder="Descrição do Card 3"
                  value={diff3Text}
                  onChange={(e) => setDiff3Text(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-white text-xs resize-none"
                />
              </div>
            </div>
          </div>

          {/* CARD 4: HORÁRIOS DE ATENDIMENTO */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">4. Horários de Atendimento (Exibidos no Rodapé)</h2>
                <p className="text-xs text-zinc-400">Informe os horários de funcionamento da barbearia.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Segunda a Sexta
                </label>
                <input
                  type="text"
                  value={hoursWeekday}
                  onChange={(e) => setHoursWeekday(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Sábado
                </label>
                <input
                  type="text"
                  value={hoursSaturday}
                  onChange={(e) => setHoursSaturday(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Domingo
                </label>
                <input
                  type="text"
                  value={hoursSunday}
                  onChange={(e) => setHoursSunday(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>
          </div>

          {/* CARD 5: CONTATOS & REDES SOCIAIS (RODAPÉ E BOTÃO FLUTUANTE) */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">5. Contatos, Endereço & Redes Sociais</h2>
                <p className="text-xs text-zinc-400">Essas informações são aplicadas em todo o rodapé, confirmações de agendamento e no botão flutuante do WhatsApp.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gold-400" />
                  <span>Telefone Principal (Exibição no Rodapé)</span>
                </label>
                <input
                  type="text"
                  placeholder="(31) 99198-5648"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>WhatsApp (Para Botão Flutuante e Notificações)</span>
                </label>
                <input
                  type="text"
                  placeholder="Ex: 5531991985648 ou (31) 99198-5648"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-pink-400" />
                  <span>URL Completa do Instagram</span>
                </label>
                <input
                  type="text"
                  placeholder="https://www.instagram.com/mazzoni_barbers/"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold-400" />
                  <span>Endereço Completo da Barbearia</span>
                </label>
                <input
                  type="text"
                  placeholder="Rua VP-2 2993"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Texto "Sobre a Barbearia" (Coluna 1 do Rodapé)
                </label>
                <textarea
                  rows={2}
                  value={footerAbout}
                  onChange={(e) => setFooterAbout(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* CARD 6: BANNER FINAL CTA */}
          <div className="bg-dark-900 border border-dark-750 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-dark-800">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-white">6. Banner Final (Chamada para Agendamento)</h2>
                <p className="text-xs text-zinc-400">Bloco de chamada exibido no final da página antes do rodapé.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Título do Banner Final
                </label>
                <input
                  type="text"
                  value={ctaTitle}
                  onChange={(e) => setCtaTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Descrição / Mensagem de Incentivo
                </label>
                <textarea
                  rows={2}
                  value={ctaSubtitle}
                  onChange={(e) => setCtaSubtitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* BARRA FIXA DE AÇÃO INFERIOR */}
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-dark-950/90 backdrop-blur-xl border-t border-dark-800 py-4 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-zinc-400 flex items-center gap-2">
                {savedSuccess && (
                  <span className="text-emerald-400 font-bold flex items-center gap-1 animate-in fade-in">
                    <CheckCircle className="w-4 h-4" />
                    Alterações salvas com sucesso no site!
                  </span>
                )}
                {errorMessage && (
                  <span className="text-red-400 font-medium flex items-center gap-1 animate-in fade-in">
                    <AlertCircle className="w-4 h-4" />
                    {errorMessage}
                  </span>
                )}
                {!savedSuccess && !errorMessage && (
                  <span>Clique no botão ao lado para salvar suas alterações.</span>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <Link
                  href="/admin"
                  className="px-5 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-300 text-xs font-semibold border border-dark-750 transition-colors"
                >
                  Cancelar
                </Link>

                <button
                  type="button"
                  onClick={() => handleSave()}
                  disabled={submitting}
                  className={`px-8 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50 ${
                    savedSuccess
                      ? 'bg-emerald-500 text-dark-950 shadow-emerald-500/30'
                      : 'btn-gold text-dark-950 hover:scale-105 shadow-gold'
                  }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando no Banco...</span>
                    </>
                  ) : savedSuccess ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Salvo com Sucesso!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Salvar Todas as Configurações</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
