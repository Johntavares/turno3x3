import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

type AuthMode = 'login' | 'register';

interface AuthViewProps {
  onAdminLogin?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAdminLogin }) => {
  const { isAuthenticated, login, register, isLoading, authError, clearError } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // Detecção rápida de admin
    const isAdminEmail = cleanEmail.includes('admin') || cleanEmail.includes('silva');
    const isAdminPass = cleanPass === 'admin3x3' || cleanPass === 'silva123' || cleanPass === 'admin';

    if (mode === 'login' && isAdminEmail && isAdminPass) {
      await login(email, password);
      onAdminLogin?.();
      return;
    }

    if (mode === 'login') {
      await login(email, password);
    } else {
      if (!name.trim()) return;
      await register(name.trim(), email, password);
    }
  };

  const handleQuickDemo = async () => {
    await login('operador@turno3x3.com');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 flex flex-col justify-center px-4 py-8">
      <div className="mx-auto w-full max-w-sm">
        
        {/* Cabeçalho Clean */}
        <div className="text-center mb-6">
          <img
            src="/logo.png"
            alt="Turno 3x3"
            className="mx-auto h-16 w-16 rounded-2xl object-contain shadow-sm mb-3"
          />
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Turno 3x3
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Gestão simplificada e objetiva da sua escala
          </p>
        </div>

        {/* Card do Formulário */}
        <div className="bg-white dark:bg-zinc-900/90 rounded-2xl border border-slate-200/70 dark:border-zinc-800 p-5 shadow-xs">
          
          {/* Seletor de Modo (Entrar / Criar Conta) */}
          <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                clearError();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                clearError();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
              }`}
            >
              Criar Conta
            </button>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                  Seu Nome
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="João Silva"
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operador@empresa.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 pl-9 pr-9 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span>Conectando...</span>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="h-4 w-4" /> Entrar na Escala
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" /> Criar Conta
                </>
              )}
            </button>
          </form>

          {/* Divisor */}
          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100 dark:border-zinc-800" />
            </div>
            <span className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] uppercase font-bold text-slate-400">
              Ou
            </span>
          </div>

          {/* Acesso rápido */}
          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/60 text-slate-600 dark:text-zinc-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Acessar Modo Demonstração</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Rodapé Clean */}
        <p className="text-center text-[11px] text-slate-400 dark:text-zinc-500 mt-5">
          Turno 3x3 • Revezamento Contínuo
        </p>
      </div>
    </div>
  );
};
