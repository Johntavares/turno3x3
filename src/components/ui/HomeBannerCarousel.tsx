import React, { useState, useEffect } from 'react';
import {
  Share2,
  Check,
  Calendar,
  Copy,
  MessageCircle,
} from 'lucide-react';
import { shareApp } from '../../utils/share';
import { useAuthStore } from '../../stores/authStore';

export const HomeBannerCarousel: React.FC = () => {
  const { user } = useAuthStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const totalSlides = 2;

  // Auto-play a cada 4.5s
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  // Suporte a swipe no celular
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setIsPaused(true);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    setIsPaused(false);
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 40) handleNext();
    else if (distance < -40) handlePrev();
  };

  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await shareApp();
    if (res.method === 'clipboard' && res.success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSponsorClick = () => {
    const whatsappLink =
      'https://wa.me/5594988026574?text=Ol%C3%A1!%20Vim%20pelo%20app%20Turno%203x3%20e%20gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o.';
    window.open(whatsappLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="w-full select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* 1. CONTAINER DO BANNER (PROPORÇÃO PANORÂMICA 2:1 / 1200×500px COM CANTOS ARREDONDADOS) */}
      <div className="w-full relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200/80 dark:border-zinc-800 bg-slate-900 aspect-[2/1]">
        
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {/* SLIDE 1: BANNER DE INDICAÇÃO & COMPARTILHAMENTO (ESTILO APP MODERNO / TRAMPOU) */}
          <div
            onClick={handleShareClick}
            className="w-full h-full shrink-0 relative bg-linear-to-r from-blue-700 via-indigo-700 to-slate-950 p-3 sm:p-4 flex items-center justify-between overflow-hidden cursor-pointer group"
          >
            {/* Efeitos de Luz de Fundo */}
            <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 right-10 w-36 h-36 rounded-full bg-indigo-500/25 blur-2xl pointer-events-none" />

            {/* LADO ESQUERDO: TEXTOS & CTA */}
            <div className="relative z-10 max-w-[62%] flex flex-col justify-between h-full py-0.5">
              <div>
                {/* Logo & Marca */}
                <div className="flex items-center gap-1.5 mb-1">
                  <img
                    src="/logo.png"
                    alt="Logo"
                    className="h-4 w-4 rounded-xs object-contain"
                  />
                  <span className="text-[10px] font-black tracking-tight text-white uppercase leading-none">
                    Turno 3x3
                  </span>
                  <span className="text-[9px] font-extrabold text-blue-200 bg-white/15 px-1.5 py-0.2 rounded-full">
                    Turma {user?.team || 'A'}
                  </span>
                </div>

                {/* Headline em destaque */}
                <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                  Compartilhe o <br />
                  <span className="text-amber-300">Turno 3x3!</span>
                </h3>

                {/* Subtexto */}
                <p className="text-[9px] sm:text-[10px] text-blue-100/90 leading-tight mt-1 line-clamp-2">
                  Indique colegas e ajude a equipe a acompanhar plantões e folgas.
                </p>
              </div>

              {/* Botão de Ação */}
              <div className="mt-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-white bg-white/20 hover:bg-white/30 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/25 transition-all shadow-xs group-hover:scale-[1.02]">
                  <Share2 className="h-3 w-3 text-amber-300" />
                  <span>Compartilhar Agora</span>
                </span>
              </div>
            </div>

            {/* LADO DIREITO: MOCKUP DO APP & ÍCONES FLUTUANTES */}
            <div className="relative z-10 h-full flex items-center justify-center shrink-0 pr-1">
              
              {/* Smartphone Mockup 3D */}
              <div className="relative w-16 sm:w-20 aspect-[9/18] bg-slate-950 rounded-xl border-2 border-slate-700/80 shadow-2xl p-1 flex flex-col justify-between transform rotate-[-6deg] group-hover:rotate-0 transition-transform duration-300">
                {/* Notch */}
                <div className="w-4 h-1 bg-slate-700 rounded-full mx-auto" />
                
                {/* Tela do App */}
                <div className="flex-1 my-0.5 rounded-lg bg-blue-900/60 p-1 flex flex-col items-center justify-center text-center">
                  <Calendar className="h-3.5 w-3.5 text-amber-300 mb-0.5" />
                  <span className="text-[7px] font-black text-white leading-none">ESCALA</span>
                  <span className="text-[6px] text-emerald-300 font-bold mt-0.5">● TRABALHO</span>
                </div>

                {/* Botão de dentro */}
                <div className="w-full py-0.5 bg-blue-600 rounded-xs text-[5px] font-bold text-white text-center">
                  COMPARTILHAR
                </div>
              </div>

              {/* Ícones Sociais Flutuantes ao lado */}
              <div className="flex flex-col gap-1 ml-1.5 sm:ml-2">
                <span className="h-5 w-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30 text-[9px] font-bold">
                  <MessageCircle className="h-3 w-3" />
                </span>
                <span className="h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30 text-[9px] font-bold">
                  <Share2 className="h-2.5 w-2.5" />
                </span>
                <span className="h-5 w-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30 text-[9px] font-bold">
                  <Copy className="h-2.5 w-2.5" />
                </span>
              </div>
            </div>

            {/* Toast flutuante de sucesso */}
            {copied && (
              <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center gap-2 text-white font-extrabold text-xs animate-in fade-in">
                <Check className="h-4 w-4 text-emerald-400" /> Link de indicação copiado!
              </div>
            )}
          </div>

          {/* SLIDE 2: BANNER DO PARCEIRO OFICIAL (DAIANA TIMÓTEO) */}
          <div
            onClick={handleSponsorClick}
            className="w-full h-full shrink-0 relative cursor-pointer overflow-hidden bg-[#F0E6F6] flex items-center justify-center"
          >
            <img
              src="/banner-daiana-timoteo.png"
              alt="Daiana Timóteo - Estética Facial"
              className="w-full h-auto object-contain"
              style={{ imageRendering: '-webkit-optimize-contrast' }}
            />
            {/* Overlay sutil de toque */}
            <div className="absolute inset-0 bg-black/0 hover:bg-black/5 active:bg-black/10 transition-colors" />
          </div>
        </div>
      </div>

      {/* 2. PONTOS DE PAGINAÇÃO ABAIXO DO BANNER (EXTERNOS, IGUAL AO EXEMPLO) */}
      <div className="flex items-center justify-center gap-1.5 mt-2">
        {[0, 1].map((idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentIndex === idx
                ? 'w-6 bg-blue-600 dark:bg-blue-500 shadow-xs'
                : 'w-1.5 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400'
            }`}
            aria-label={`Ir para slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
