'use client';

import Link from 'next/link';
import { Heart, Shield, Users, Headphones } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';

const features = [
  {
    icon: Headphones,
    title: 'Chat Anónimo',
    description: 'Habla con alguien sin necesidad de registrarte. Tu privacidad es nuestra prioridad.',
    color: '#4A90A4',
  },
  {
    icon: Users,
    title: 'Voluntarios Capacitados',
    description: 'Personas comprometidas y entrenadas para brindarte contención emocional.',
    color: '#7CB8A6',
  },
  {
    icon: Shield,
    title: 'Seguro y Confidencial',
    description: 'Tus palabras permanecen entre tú y tu acompañante. Sin juicios, sin registros.',
    color: '#E8A87C',
  },
];

const categories = [
  { name: 'Ansiedad', color: '#4A90A4', bgColor: 'bg-[#4A90A4]/10' },
  { name: 'Depresión', color: '#7CB8A6', bgColor: 'bg-[#7CB8A6]/10' },
  { name: 'Adicciones', color: '#E8A87C', bgColor: 'bg-[#E8A87C]/10' },
  { name: 'Bienestar General', color: '#636E72', bgColor: 'bg-[#636E72]/10' },
];

export function FeatureCard({ icon: Icon, title, description, color }: typeof features[0]) {
  return (
    <Card hover className="text-center group">
      <div
        className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-transform group-hover:scale-110"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="w-8 h-8" style={{ color }} />
      </div>
      <h3 className="font-['Nunito'] font-bold text-lg text-[#2D3436] mb-2">
        {title}
      </h3>
      <p className="text-[#636E72]">
        {description}
      </p>
    </Card>
  );
}

export function CategoryCard({ name, color, bgColor }: typeof categories[0]) {
  return (
    <button
      className={`px-6 py-3 ${bgColor} rounded-full text-sm font-medium transition-all hover:scale-105`}
      style={{ color }}
    >
      {name}
    </button>
  );
}

export function HeroSection() {
  return (
    <section className="text-center py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#7CB8A6]/10 rounded-full text-[#7CB8A6] text-sm font-medium mb-6">
          <Heart className="w-4 h-4" fill="currentColor" />
          <span>Aquí estamos para ti</span>
        </div>
        
        <h1 className="font-['Nunito'] font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2D3436] mb-6 leading-tight">
          Cuando necesites hablar,
          <br />
          <span className="text-gradient">aquí estamos</span>
        </h1>
        
        <p className="text-xl text-[#636E72] max-w-2xl mx-auto mb-10">
          Una plataforma segura y anónima donde puedes expresar lo que sientes.
          No estás solo/a, alguien te está esperando.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/chat">
            <Button variant="emergency" size="lg" className="min-w-[280px]">
              Necesito hablar ahora
            </Button>
          </Link>
          <Link href="/assessment">
            <Button variant="outline" size="lg">
              Hacer autoevaluación
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-['Nunito'] font-bold text-3xl text-[#2D3436] mb-4">
            ¿Por qué elegirnos?
          </h2>
          <p className="text-[#636E72] max-w-xl mx-auto">
            Estamos comprometidos con tu bienestar emocional. Cada conversación es un paso hacia la sanación.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSection() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-['Nunito'] font-bold text-3xl text-[#2D3436] mb-4">
            Encuentra recursos para ti
          </h2>
          <p className="text-[#636E72]">
            Explora contenido diseñado para ayudarte en diferentes momentos
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4">
          {categories.map((cat) => (
            <CategoryCard key={cat.name} {...cat} />
          ))}
        </div>

        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-[#4A90A4]/5 to-[#7CB8A6]/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#4A90A4]/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-[#4A90A4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              </div>
              <div>
                <h3 className="font-['Nunito'] font-bold text-lg text-[#2D3436] mb-2">
                  Audio de Calma
                </h3>
                <p className="text-[#636E72] mb-4">
                  Escucha audios diseñados para reducir la ansiedad y encontrar paz interior.
                </p>
                <Button variant="ghost" size="sm">
                  Escuchar ahora
                </Button>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-[#E8A87C]/5 to-[#E76F51]/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8A87C]/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-[#E8A87C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-['Nunito'] font-bold text-lg text-[#2D3436] mb-2">
                  Mensajes de Esperanza
                </h3>
                <p className="text-[#636E72] mb-4">
                  Palabras de contención y motivación para recordarte que esto también pasará.
                </p>
                <Button variant="ghost" size="sm">
                  Leer mensajes
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="py-20 px-4 gradient-calm">
      <div className="max-w-4xl mx-auto text-center text-white">
        <h2 className="font-['Nunito'] font-bold text-3xl sm:text-4xl mb-6">
          ¿Quieres ayudar a otros?
        </h2>
        <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
          Si tienes experiencia en contención emocional y quieres marcar la diferencia,
         únete a nuestro equipo de voluntarios.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/volunteer/register">
            <Button variant="secondary" size="lg" className="bg-white text-[#4A90A4] hover:bg-white/90">
              Ser voluntario
            </Button>
          </Link>
          <Link href="/volunteer">
            <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-[#4A90A4]">
              Conocer más
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="py-6 px-4 bg-[#0a0a14] text-white/60">
      <div className="max-w-6xl mx-auto text-center text-sm">
        <p>© 2026 Sanando Juntos</p>
      </div>
    </footer>
  );
}
