'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Scissors, Mail, Lock, AlertCircle, Loader2, ArrowRight, Shield, User } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Preencha seu e-mail e senha.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await login(email, password);

      if (!result.success) {
        setError(result.error || 'Credenciais inválidas.');
        return;
      }

      if (result.user?.role === 'ADMIN' || result.user?.role === 'BARBER') {
        router.push('/admin');
      } else {
        router.push('/meus-agendamentos');
      }
    } catch (err) {
      setError('Erro ao processar login.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for demo convenience
  const fillCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative bg-dark-950">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-8 bg-dark-900/90 border border-dark-750 p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative z-10">
        
        {/* Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 flex items-center justify-center mx-auto shadow-gold">
            <Scissors className="w-7 h-7 text-dark-950 transform -rotate-45" />
          </div>
          <h2 className="mt-4 text-2xl sm:text-3xl font-serif font-black text-white uppercase tracking-wider">
            Acessar Conta
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            Entre para gerenciar seus horários e histórico
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs sm:text-sm flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold-400" />
              E-mail
            </label>
            <input
              type="email"
              required
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 text-sm transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-400" />
              Senha
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 text-sm transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full py-3.5 rounded-xl font-bold text-dark-950 flex items-center justify-center gap-2 shadow-gold hover:shadow-gold-lg transition-all text-sm mt-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Entrando...</span>
              </>
            ) : (
              <>
                <span>Entrar no Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Contas de Demonstração Rápidas */}
        <div className="pt-4 border-t border-dark-800">
          <p className="text-[11px] text-zinc-500 uppercase tracking-widest text-center font-bold mb-3">
            Acesso Rápido para Testes
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('admin@mazzoni.com', 'admin123')}
              className="p-2 rounded-lg bg-dark-800 hover:bg-dark-750 border border-gold-500/20 text-xs text-gold-300 font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin / Barbeiro</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('cliente@exemplo.com', 'cliente123')}
              className="p-2 rounded-lg bg-dark-800 hover:bg-dark-750 border border-dark-700 text-xs text-zinc-300 font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Cliente Teste</span>
            </button>
          </div>
        </div>

        {/* Link para Cadastro */}
        <div className="text-center pt-2">
          <p className="text-xs text-zinc-400">
            Ainda não possui uma conta?{' '}
            <Link href="/cadastro" className="text-gold-400 font-bold hover:underline">
              Cadastre-se gratuitamente
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
