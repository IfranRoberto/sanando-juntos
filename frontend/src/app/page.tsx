'use client';

import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing-sections';
import { Button } from '@/components/ui/button';
import { MessageCircle, Phone, Heart } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl w-full text-center">
          <div className="mb-8">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-r from-[#e94560] to-[#ff6b6b] flex items-center justify-center animate-pulse">
              <Heart className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="white" />
            </div>
            <h1 className="font-['Nunito'] font-extrabold text-3xl sm:text-5xl md:text-7xl text-white mb-3 sm:mb-4">
              Sanando Juntos
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-[#e94560] font-medium">
              Cuando necesites hablar, aquí estamos
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-xl sm:max-w-2xl mx-auto">
            <Link href="/chat" className="block">
              <div className="bg-gradient-to-r from-[#e94560] to-[#ff6b6b] rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white hover:scale-105 transition-transform cursor-pointer shadow-lg shadow-[#e94560]/50 h-full flex flex-col justify-center items-center min-h-[140px] sm:min-h-[180px]">
                <MessageCircle className="w-10 h-10 sm:w-16 sm:h-16 mb-3 sm:mb-4" />
                <h2 className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2">Chat Anónimo</h2>
                <p className="text-white/80 text-sm sm:text-base">Habla con alguien ahora</p>
              </div>
            </Link>

            <div className="bg-gradient-to-r from-[#00d9ff] to-[#0099ff] rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-lg shadow-[#00d9ff]/50 h-full flex flex-col justify-center items-center min-h-[140px] sm:min-h-[180px]">
              <Phone className="w-10 h-10 sm:w-16 sm:h-16 mb-3 sm:mb-4" />
              <h2 className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2">Emergencia</h2>
              <p className="text-3xl sm:text-5xl font-extrabold">911</p>
            </div>
          </div>

          <div className="mt-8 sm:mt-12">
            <Link href="/volunteer">
              <Button variant="ghost" className="text-white hover:text-[#e94560] text-base sm:text-lg px-6 py-3">
                Ser voluntario →
              </Button>
            </Link>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
