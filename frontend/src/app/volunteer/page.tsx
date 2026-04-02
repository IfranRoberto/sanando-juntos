'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Users, Mail, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function VolunteerPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let result;
      if (isLogin) {
        result = await api.auth.login(formData.email, formData.password);
      } else {
        result = await api.auth.register({
          email: formData.email,
          password: formData.password,
          role: 'VOLUNTEER',
          displayName: formData.displayName,
        });
      }
      setAuth({
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        displayName: result.user.displayName,
      }, result.accessToken, result.refreshToken);
      router.push('/volunteer/dashboard');
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await api.auth.google();
      setAuth({
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        displayName: result.user.displayName,
      }, result.accessToken, result.refreshToken);
      router.push('/volunteer/dashboard');
    } catch (err: any) {
      setError('Google OAuth requiere configuración. Usa email y contraseña.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <header className="bg-transparent px-4 py-4 sm:py-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-[#e94560] to-[#ff6b6b] flex items-center justify-center">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="white" />
            </div>
            <span className="font-['Nunito'] font-bold text-lg sm:text-xl text-white">
              Sanando Juntos
            </span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-white text-sm sm:text-base">Volver</Button>
          </Link>
        </div>
      </header>

      <main className="py-8 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-[#e94560]/20 rounded-full text-[#e94560] text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              <Users className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Portal de Voluntarios</span>
            </div>

            <h1 className="font-['Nunito'] font-bold text-2xl sm:text-3xl md:text-5xl text-white mb-2 sm:mb-4">
              Conviértete en
              <br />
              <span className="bg-gradient-to-r from-[#e94560] to-[#ff6b6b] bg-clip-text text-transparent">
                acompañante emocional
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-white/70 max-w-xl mx-auto px-4">
              Tu presencia y escucha pueden salvar una vida.
            </p>
          </div>

          <Card padding="sm" className="max-w-sm sm:max-w-md mx-auto">
            <div className="text-center mb-4 sm:mb-6">
              <h2 className="font-['Nunito'] font-bold text-xl sm:text-2xl text-white mb-1 sm:mb-2">
                {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
              </h2>
              <p className="text-white/60 text-sm">
                {isLogin ? 'Usa tu cuenta para ayudar a otros' : 'Regístrate para comenzar'}
              </p>
            </div>

            {error && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-[#e94560]/20 text-[#ff6b6b] rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              {!isLogin && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-white/50" />
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-[#e94560]"
                    required={!isLogin}
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-white/50" />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-[#e94560]"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-white/50" />
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-[#e94560]"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full text-sm sm:text-base py-2.5 sm:py-3"
                isLoading={isLoading}
              >
                {isLogin ? 'Entrar' : 'Crear cuenta'}
              </Button>
            </form>

            <div className="my-4 sm:my-6 flex items-center gap-3 sm:gap-4">
              <div className="flex-1 h-px bg-white/20" />
              <span className="text-white/50 text-xs sm:text-sm">o</span>
              <div className="flex-1 h-px bg-white/20" />
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 sm:gap-3 py-2.5 sm:py-3 text-sm sm:text-base bg-white text-[#1a1a2e] rounded-xl font-medium hover:bg-gray-100 transition-colors"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>

            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-white/10">
              <p className="text-xs sm:text-sm text-white/50 text-center">
                {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-[#e94560] hover:underline"
                >
                  {isLogin ? 'Crea una' : 'Inicia sesión'}
                </button>
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
