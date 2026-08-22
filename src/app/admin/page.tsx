'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  AppointmentItem,
  BarberItem,
  ServiceItem,
} from '@/types';
import {
  Calendar,
  Clock,
  Scissors,
  User,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  Plus,
  Loader2,
  Filter,
  Check,
  X,
  Sparkles,
  Layers,
  RefreshCw,
  Shield,
  LogOut,
} from 'lucide-react';
import { formatCurrency, formatPhoneNumber, cleanPhoneDigits, formatDatePtBR } from '@/lib/utils';

export default function AdminDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  // Metrics
  const [metrics, setMetrics] = useState<any>(null);

  // Appointments & Filter state
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [barbers, setBarbers] = useState<BarberItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Default to ALL so admin sees every appointment booked by any client on any date
  const [selectedDate, setSelectedDate] = useState<string>('ALL');
  const [selectedBarberId, setSelectedBarberId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal Agendamento Rápido
  const [showModal, setShowModal] = useState(false);
  const [modalClientName, setModalClientName] = useState('');
  const [modalClientPhone, setModalClientPhone] = useState('');
  const [modalServiceId, setModalServiceId] = useState('');
  const [modalBarberId, setModalBarberId] = useState('');
  const [modalDate, setModalDate] = useState(new Date().toISOString().split('T')[0]);
  const [modalTime, setModalTime] = useState('10:00');
  const [modalNotes, setModalNotes] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = tomorrowObj.toISOString().split('T')[0];

  // Load Data
  const loadDashboardData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const [metricsRes, barbersRes, servicesRes] = await Promise.all([
        fetch('/api/admin/metrics'),
        fetch('/api/barbers?all=true'),
        fetch('/api/services?all=true'),
      ]);

      if (metricsRes.ok) {
        const mData = await metricsRes.json();
        setMetrics(mData);
      }

      if (barbersRes.ok) {
        const bData = await barbersRes.json();
        setBarbers(bData.barbers || []);
      }

      if (servicesRes.ok) {
        const sData = await servicesRes.json();
        setServices(sData.services || []);
      }

      // Fetch appointments with active filters
      const queryParams = [];
      if (selectedDate && selectedDate !== 'ALL') queryParams.push(`date=${selectedDate}`);
      if (selectedBarberId && selectedBarberId !== 'ALL') queryParams.push(`barberId=${selectedBarberId}`);
      if (statusFilter && statusFilter !== 'ALL') queryParams.push(`status=${statusFilter}`);

      const queryUrl = `/api/appointments${queryParams.length > 0 ? `?${queryParams.join('&')}` : ''}`;
      const appRes = await fetch(queryUrl);
      if (appRes.ok) {
        const aData = await appRes.json();
        setAppointments(aData.appointments || []);
      }
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (user && (user.role === 'ADMIN' || user.role === 'BARBER')) {
        loadDashboardData();
        // Auto-refresh a cada 10 segundos para sincronizar agendamentos feitos por clientes
        const interval = setInterval(() => {
          loadDashboardData(true);
        }, 10000);
        return () => clearInterval(interval);
      }
    }
  }, [user, authLoading, selectedDate, selectedBarberId, statusFilter]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  // Update Status
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setAppointments((prev) =>
          prev.map((app) => (app.id === id ? { ...app, status: newStatus as any } : app))
        );
        // Recarregar métricas
        const mRes = await fetch('/api/admin/metrics');
        if (mRes.ok) setMetrics(await mRes.json());
      } else {
        alert('Não foi possível alterar o status.');
      }
    } catch (err) {
      alert('Erro ao atualizar status.');
    }
  };

  // Create Walk-in Booking
  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalClientName || !modalClientPhone || !modalServiceId || !modalBarberId) {
      alert('Preencha os campos obrigatórios.');
      return;
    }

    setModalSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: modalClientName,
          clientPhone: modalClientPhone,
          serviceId: modalServiceId,
          barberId: modalBarberId,
          date: modalDate,
          timeSlot: modalTime,
          notes: modalNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Erro ao criar agendamento.');
        return;
      }

      setShowModal(false);
      setModalClientName('');
      setModalClientPhone('');
      setModalNotes('');
      loadDashboardData();
    } catch (err) {
      alert('Erro de conexão ao criar agendamento.');
    } finally {
      setModalSubmitting(false);
    }
  };

  // Generate WhatsApp reminder link
  const getWhatsAppReminderLink = (app: AppointmentItem) => {
    const cleanPhone = cleanPhoneDigits(app.clientPhone);
    const msg = `💈 Olá *${app.clientName}*! Passando para lembrar do seu horário de *${app.service?.name || 'atendimento'}* no dia *${formatDatePtBR(app.date)}* às *${app.timeSlot}* na *Mazzoni Barbershop* com o barbeiro *${app.barber?.name || ''}*. Estamos te aguardando!`;
    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 bg-dark-950">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
        <p className="text-zinc-400 text-sm">Carregando painel da barbearia...</p>
      </div>
    );
  }

  // Se o usuário estiver conectado como CLIENTE, mostra aviso claro em vez de erro
  if (user && user.role === 'CLIENT') {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center bg-dark-950">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-lg">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-white mb-2">Painel Restrito a Administradores</h2>
        <p className="text-zinc-400 text-sm max-w-md mb-6 leading-relaxed">
          Você está atualmente conectado com a conta de cliente (<strong className="text-white">{user.name}</strong>). Para gerenciar a agenda geral da barbearia, faça login com a conta de Administrador.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={async () => {
              await logout();
              router.push('/login');
            }}
            className="btn-gold px-6 py-2.5 rounded-xl font-bold text-dark-950 text-sm flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Entrar como Administrador</span>
          </button>
          <Link
            href="/meus-agendamentos"
            className="px-5 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-300 text-sm font-semibold border border-dark-700 transition-colors"
          >
            Ver Meus Agendamentos
          </Link>
        </div>
      </div>
    );
  }

  // Se não estiver logado
  if (!user) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center bg-dark-950">
        <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400 mb-4 shadow-lg">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-white mb-2">Acesso Administrativo</h2>
        <p className="text-zinc-400 text-sm max-w-md mb-6">
          Faça login com sua conta de Administrador ou Barbeiro para acessar o painel.
        </p>
        <Link
          href="/login"
          className="btn-gold px-6 py-2.5 rounded-xl font-bold text-dark-950 text-sm inline-flex items-center gap-2"
        >
          <span>Fazer Login</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] bg-dark-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dark-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gold-500/10 text-gold-400 border border-gold-500/20">
                Painel Administrativo
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Tempo Real
              </span>
            </div>
            <h1 className="text-3xl font-serif font-black text-white mt-1 flex items-center gap-3">
              <span>Gestão da Barbearia</span>
              <button
                onClick={handleRefresh}
                className="p-1.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-400 hover:text-gold-400 border border-dark-750 transition-all"
                title="Atualizar Dados Agora"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-gold-400' : ''}`} />
              </button>
            </h1>
            <p className="text-zinc-400 text-sm">
              Acompanhe todos os agendamentos dos clientes em tempo real, equipe e faturamento
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/perfil"
              className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-200 hover:text-gold-400 text-sm font-semibold border border-dark-700 hover:border-gold-500/30 flex items-center gap-2 transition-colors shadow-sm"
            >
              <User className="w-4 h-4 text-gold-400" />
              <span>Minha Conta</span>
            </Link>

            <Link
              href="/admin/equipe"
              className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-200 hover:text-gold-400 text-sm font-semibold border border-dark-700 hover:border-gold-500/30 flex items-center gap-2 transition-colors shadow-sm"
            >
              <Users className="w-4 h-4 text-gold-400" />
              <span>Gestão de Equipe</span>
            </Link>

            <Link
              href="/admin/configuracoes"
              className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-200 hover:text-gold-400 text-sm font-semibold border border-dark-700 hover:border-gold-500/30 flex items-center gap-2 transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>Personalizar Site</span>
            </Link>

            <Link
              href="/admin/servicos"
              className="px-4 py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-zinc-200 hover:text-gold-400 text-sm font-semibold border border-dark-700 hover:border-gold-500/30 flex items-center gap-2 transition-colors shadow-sm"
            >
              <Layers className="w-4 h-4 text-gold-400" />
              <span>Gerenciar Serviços</span>
            </Link>

            <button
              onClick={() => {
                if (barbers.length > 0) setModalBarberId(barbers[0].id);
                if (services.length > 0) setModalServiceId(services[0].id);
                setShowModal(true);
              }}
              className="btn-gold px-5 py-2.5 rounded-xl font-bold text-dark-950 text-sm flex items-center gap-2 shadow-gold hover:scale-105 transition-transform"
            >
              <Plus className="w-4 h-4" />
              <span>Agendamento Balcão</span>
            </button>
          </div>
        </div>

        {/* Cards de Métricas */}
        {metrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-dark-900 border border-dark-750 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                  Agendamentos Hoje
                </span>
                <Calendar className="w-5 h-5 text-gold-400" />
              </div>
              <p className="text-3xl font-serif font-black text-white mt-2">
                {metrics.todayCount}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                <span className="text-emerald-400 font-bold">{metrics.todayConfirmed} confirmados</span> •{' '}
                <span className="text-blue-400 font-bold">{metrics.todayCompleted} concluídos</span>
              </p>
            </div>

            <div className="bg-dark-900 border border-dark-750 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                  Faturamento Previsto Hoje
                </span>
                <DollarSign className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-3xl font-serif font-black text-gold-gradient mt-2">
                {formatCurrency(metrics.todayRevenue)}
              </p>
              <p className="text-xs text-zinc-400 mt-1">Soma dos serviços agendados para hoje</p>
            </div>

            <div className="bg-dark-900 border border-dark-750 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                  Clientes Cadastrados
                </span>
                <Users className="w-5 h-5 text-indigo-400" />
              </div>
              <p className="text-3xl font-serif font-black text-white mt-2">
                {metrics.totalClients}
              </p>
              <p className="text-xs text-zinc-400 mt-1">Base de clientes ativos no sistema</p>
            </div>

            <div className="bg-dark-900 border border-dark-750 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                  Faturamento Total
                </span>
                <Sparkles className="w-5 h-5 text-gold-400" />
              </div>
              <p className="text-3xl font-serif font-black text-gold-400 mt-2">
                {formatCurrency(metrics.totalRevenue)}
              </p>
              <p className="text-xs text-zinc-400 mt-1">Total de agendamentos no sistema: {metrics.totalAppointments}</p>
            </div>
          </div>
        )}

        {/* Barra de Filtros e Busca */}
        <div className="bg-dark-900 border border-dark-750 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Atalhos Rápidos de Data */}
            <div className="flex items-center gap-1.5 bg-dark-850 p-1 rounded-xl border border-dark-750">
              <button
                onClick={() => setSelectedDate('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDate === 'ALL'
                    ? 'bg-gold-500 text-dark-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Todos os Dias
              </button>
              <button
                onClick={() => setSelectedDate(todayStr)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDate === todayStr
                    ? 'bg-gold-500 text-dark-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Hoje
              </button>
              <button
                onClick={() => setSelectedDate(tomorrowStr)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDate === tomorrowStr
                    ? 'bg-gold-500 text-dark-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Amanhã
              </button>
            </div>

            {/* Seletor de Data Específica */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Data:</span>
              <input
                type="date"
                value={selectedDate === 'ALL' ? '' : selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || 'ALL')}
                className="bg-dark-800 border border-dark-700 rounded-xl px-3 py-1.5 text-white text-xs sm:text-sm focus:outline-none focus:border-gold-400"
              />
            </div>

            {/* Seletor de Barbeiro */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Barbeiro:</span>
              <select
                value={selectedBarberId}
                onChange={(e) => setSelectedBarberId(e.target.value)}
                className="bg-dark-800 border border-dark-700 rounded-xl px-3 py-1.5 text-white text-xs sm:text-sm focus:outline-none focus:border-gold-400"
              >
                <option value="">Todos os Barbeiros</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filtro de Status */}
          <div className="flex items-center gap-1.5 bg-dark-850 p-1 rounded-xl border border-dark-750">
            {[
              { id: 'ALL', label: 'Todos' },
              { id: 'CONFIRMED', label: 'Confirmados' },
              { id: 'COMPLETED', label: 'Concluídos' },
              { id: 'CANCELLED', label: 'Cancelados' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === st.id
                    ? 'bg-gold-500 text-dark-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabela de Agendamentos */}
        <div className="bg-dark-900 border border-dark-750 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-6 py-4 border-b border-dark-800 flex items-center justify-between">
            <h3 className="font-serif font-bold text-white text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-gold-400" />
              <span>
                Agenda de Atendimentos{' '}
                {selectedDate === 'ALL'
                  ? '(Todos os Agendamentos)'
                  : selectedDate === todayStr
                  ? '(Hoje)'
                  : selectedDate === tomorrowStr
                  ? '(Amanhã)'
                  : `(${formatDatePtBR(selectedDate)})`}
              </span>
            </h3>
            <span className="text-xs text-zinc-400">
              {appointments.length} {appointments.length === 1 ? 'atendimento listado' : 'atendimentos listados'}
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
              <p className="text-zinc-400 text-sm">Carregando atendimentos...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <Calendar className="w-10 h-10 text-zinc-600 mx-auto" />
              <p className="text-zinc-300 font-medium">Nenhum agendamento encontrado para estes filtros.</p>
              <p className="text-xs text-zinc-500">Clique em "Todos os Dias" para ver todos os horários marcados.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-zinc-300">
                <thead className="bg-dark-850 text-[11px] uppercase tracking-wider text-zinc-400 font-semibold border-b border-dark-800">
                  <tr>
                    <th className="px-6 py-4">Data & Horário</th>
                    <th className="px-6 py-4">Cliente & WhatsApp</th>
                    <th className="px-6 py-4">Serviço & Preço</th>
                    <th className="px-6 py-4">Barbeiro</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações Rápidas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {appointments.map((app) => {
                    const isToday = app.date === todayStr;
                    const isTomorrow = app.date === tomorrowStr;

                    return (
                      <tr key={app.id} className="hover:bg-dark-850/50 transition-colors">
                        {/* Data & Horário */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-black text-gold-400 text-base">
                              {app.timeSlot}
                            </span>
                            {isToday && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                Hoje
                              </span>
                            )}
                            {isTomorrow && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                Amanhã
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-zinc-400">{formatDatePtBR(app.date)}</span>
                        </td>

                        {/* Cliente */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-semibold text-white">{app.clientName}</p>
                          <a
                            href={`https://wa.me/55${cleanPhoneDigits(app.clientPhone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-emerald-400 hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{app.clientPhone}</span>
                          </a>
                          {app.notes && (
                            <p className="text-[11px] text-zinc-400 italic mt-0.5 max-w-xs truncate">
                              Obs: {app.notes}
                            </p>
                          )}
                        </td>

                        {/* Serviço */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-medium text-zinc-200">{app.service?.name}</p>
                          <p className="text-xs font-serif font-bold text-gold-400 mt-0.5">
                            {formatCurrency(app.service?.price || 0)} • {app.service?.durationMinutes} min
                          </p>
                        </td>

                        {/* Barbeiro */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-dark-750 text-gold-400 flex items-center justify-center text-xs font-bold">
                              {app.barber?.name?.charAt(0) || 'B'}
                            </span>
                            <span className="text-zinc-300 font-medium text-xs sm:text-sm">
                              {app.barber?.name}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {app.status === 'CONFIRMED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <Check className="w-3 h-3" />
                              Confirmado
                            </span>
                          )}
                          {app.status === 'COMPLETED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                              <CheckCircle className="w-3 h-3" />
                              Concluído
                            </span>
                          )}
                          {app.status === 'CANCELLED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                              <X className="w-3 h-3" />
                              Cancelado
                            </span>
                          )}
                        </td>

                        {/* Ações */}
                        <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                          {/* Botão WhatsApp */}
                          <a
                            href={getWhatsAppReminderLink(app)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium border border-emerald-500/30 transition-colors"
                            title="Enviar lembrete via WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          {/* Concluir Atendimento */}
                          {app.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleUpdateStatus(app.id, 'COMPLETED')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-xs font-medium border border-blue-500/30 transition-colors"
                              title="Marcar como Concluído"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Concluir</span>
                            </button>
                          )}

                          {/* Cancelar Atendimento */}
                          {app.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleUpdateStatus(app.id, 'CANCELLED')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/30 transition-colors"
                              title="Cancelar Horário"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancelar</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal de Agendamento Balcão */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-950/80 backdrop-blur-sm animate-in fade-in">
            <div className="bg-dark-900 border border-gold-500/30 rounded-3xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-dark-800">
                <div className="flex items-center space-x-2">
                  <Scissors className="w-5 h-5 text-gold-400" />
                  <h3 className="font-serif font-bold text-lg text-white">Agendamento de Balcão</h3>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateWalkIn} className="space-y-4 mt-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">Nome do Cliente *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Silva"
                    value={modalClientName}
                    onChange={(e) => setModalClientName(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">WhatsApp / Celular *</label>
                  <input
                    type="tel"
                    required
                    placeholder="(11) 99999-9999"
                    value={modalClientPhone}
                    onChange={(e) => setModalClientPhone(formatPhoneNumber(e.target.value))}
                    className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Serviço *</label>
                    <select
                      value={modalServiceId}
                      onChange={(e) => setModalServiceId(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-gold-400"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatCurrency(s.price)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Barbeiro *</label>
                    <select
                      value={modalBarberId}
                      onChange={(e) => setModalBarberId(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-gold-400"
                    >
                      {barbers.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Data *</label>
                    <input
                      type="date"
                      required
                      value={modalDate}
                      onChange={(e) => setModalDate(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-300">Horário *</label>
                    <input
                      type="time"
                      required
                      value={modalTime}
                      onChange={(e) => setModalTime(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-300">Observações (Opcional)</label>
                  <textarea
                    rows={2}
                    placeholder="Ex: Cliente tem preferência por fade alto..."
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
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
                    disabled={modalSubmitting}
                    className="btn-gold px-6 py-2.5 rounded-xl text-xs font-bold text-dark-950 flex items-center gap-2 shadow-gold"
                  >
                    {modalSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span>Confirmar Agendamento</span>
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
