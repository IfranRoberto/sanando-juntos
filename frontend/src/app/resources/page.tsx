'use client';

import Link from 'next/link';
import { Heart, MessageCircle, Phone } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing-sections';

export default function ResourcesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl mx-auto w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-xl sm:max-w-4xl mx-auto">
            <Link href="/chat" className="block">
              <div className="bg-gradient-to-r from-[#e94560] to-[#ff6b6b] rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-white hover:scale-105 transition-transform cursor-pointer shadow-lg shadow-[#e94560]/50 h-full flex flex-col justify-center items-center min-h-[160px] sm:min-h-[250px]">
                <MessageCircle className="w-12 h-12 sm:w-20 sm:h-20 mb-3 sm:mb-4" />
                <h2 className="font-bold text-xl sm:text-3xl mb-1 sm:mb-2">Chat Anónimo</h2>
                <p className="text-white/80 text-sm sm:text-base">Habla con alguien ahora</p>
              </div>
            </Link>

            <div className="bg-gradient-to-r from-[#00d9ff] to-[#0099ff] rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-white shadow-lg shadow-[#00d9ff]/50 h-full flex flex-col justify-center items-center min-h-[160px] sm:min-h-[250px]">
              <Phone className="w-12 h-12 sm:w-20 sm:h-20 mb-3 sm:mb-4" />
              <h2 className="font-bold text-xl sm:text-3xl mb-1 sm:mb-2">Emergencia</h2>
              <p className="text-white/80 text-xs sm:text-sm mb-1 sm:mb-2">Número de emergencia</p>
              <p className="text-4xl sm:text-6xl font-extrabold">911</p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
