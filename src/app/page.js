"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [cupoData, setCupoData] = useState({ lleno: false, total: 0, cupoMaximo: 200 });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const targetDate = new Date('2027-01-09T05:45:00-03:00').getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else {
        clearInterval(timer);
      }
    }, 1000);

    fetch('/api/cupo')
      .then(res => res.json())
      .then(data => setCupoData(data))
      .catch(error => console.error('Error fetching cupo data:', error));

    return () => clearInterval(timer);
  }, []);

  const pad = (n) => String(n).padStart(2, '0');
  const cuposRestantes = Math.max(0, (cupoData.cupoMaximo || 200) - (cupoData.total || 0));
  const porcentajeOcupacion = Math.min(100, Math.round(((cupoData.total || 0) / (cupoData.cupoMaximo || 200)) * 100));
  const hayUrgencia = !cupoData.lleno && cuposRestantes > 0 && cuposRestantes <= 50;

  const CTAButton = ({ children, fullWidth = true, className = '' }) => (
    <Link
      href="/comprar"
      className={`group relative inline-flex items-center justify-center gap-2 ${fullWidth ? 'w-full' : ''} px-6 py-4 rounded-2xl font-extrabold text-white
        bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-700
        shadow-lg shadow-sky-500/25
        hover:from-sky-400 hover:via-blue-500 hover:to-indigo-600
        hover:shadow-xl hover:shadow-sky-500/40
        transition-all duration-300
        hover:-translate-y-1
        active:translate-y-0 active:scale-[0.98]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2
        ${className}`}
    >
      {children}
      <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </Link>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-sky-200 selection:text-slate-900">
      {/* ================= NAVBAR ================= */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center text-white shadow-lg shadow-sky-500/30">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 16c2 0 2.5-1.5 4-1.5S8.5 16 10 16s2.5-1.5 4-1.5 2.5 1.5 4 1.5 2-1.5 4-1.5" />
                  <path d="M2 20c2 0 2.5-1.5 4-1.5s2.5 1.5 4 1.5 2.5-1.5 4-1.5 2.5 1.5 4 1.5 2-1.5 4-1.5" />
                  <circle cx="12" cy="6" r="3" />
                </svg>
              </div>
              <span className="font-extrabold text-slate-900 tracking-tight">Travesía <span className="text-sky-600">Isla Gorriti</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <a href="#detalles" className="text-slate-600 hover:text-sky-600 transition">Detalles</a>
              <a href="#cupo" className="text-slate-600 hover:text-sky-600 transition">Cupos</a>
              <a href="#faq" className="text-slate-600 hover:text-sky-600 transition">Preguntas</a>
              <CTAButton fullWidth={false}>Inscribirme</CTAButton>
            </div>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-sky-600"
              aria-label="Abrir menú"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <nav className="flex flex-col gap-4">
              <a href="#detalles" onClick={() => setIsMenuOpen(false)} className="text-lg font-bold text-slate-900 px-2 py-1">Detalles</a>
              <a href="#cupo" onClick={() => setIsMenuOpen(false)} className="text-lg font-bold text-slate-900 px-2 py-1">Cupos</a>
              <a href="#faq" onClick={() => setIsMenuOpen(false)} className="text-lg font-bold text-slate-900 px-2 py-1">Preguntas</a>
            </nav>
            <CTAButton onClick={() => setIsMenuOpen(false)}>Inscribirme ahora</CTAButton>
          </div>
        )}
      </header>

      {/* ================= HERO ================= */}
      <section className="pt-20 pb-12 sm:pt-24 sm:pb-16 relative overflow-hidden min-h-[600px] flex items-center bg-slate-950">
        <div className="absolute inset-0 z-0 bg-slate-950">
          <picture>
            <source media="(min-width: 768px)" srcSet="/images/evento-desktop.png" />
            <img
              src="/images/evento-movil.jpg"
              alt="Travesía a nado Isla Gorriti"
              className="w-full h-full object-cover object-center opacity-25 sm:opacity-35"
              style={{ filter: 'contrast(1.2) brightness(0.4)' }}
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-bold tracking-wider mb-6 backdrop-blur-sm">
              🏊 2500 metros a nado
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight mb-6 drop-shadow-xl">
              Travesía a Nado<br />
              <span className="text-sky-400 bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-blue-400">Isla Gorriti · 2027</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-200 mb-10 max-w-xl mx-auto leading-relaxed font-medium drop-shadow-md">
              Únete a la travesía solidaria más emblemática de Punta del Este a beneficio de la ONG Maestra Juana Guerra.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <CTAButton className="text-lg px-10 py-5 shadow-2xl">Comprar entrada</CTAButton>
              <Link href="#detalles" className="px-8 py-5 rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md text-white font-bold hover:bg-white/20 transition-all hover:scale-105 active:scale-95 shadow-xl">
                Ver detalles
              </Link>
            </div>

            {hayUrgencia && (
              <div className="mt-10 inline-flex items-center gap-2 animate-pulse bg-amber-500/20 border border-amber-400/40 text-amber-300 px-6 py-3 rounded-2xl font-bold text-sm backdrop-blur-md">
                ⚠️ ¡Solo quedan {cuposRestantes} cupos disponibles!
              </div>
            )}
          </div>

          {/* Countdown */}
          <div className="mt-16 sm:mt-24 border-t border-white/10 pt-10">
            <p className="text-xs sm:text-sm font-bold text-sky-400 uppercase tracking-[0.2em] mb-6 text-center">Comienza en</p>
            <div className="flex justify-center gap-3 sm:gap-6">
              {[
                { v: pad(timeLeft.days), l: 'Días' },
                { v: pad(timeLeft.hours), l: 'Horas' },
                { v: pad(timeLeft.minutes), l: 'Min' },
                { v: pad(timeLeft.seconds), l: 'Seg' },
              ].map((item, i) => (
                <div key={i} className="w-20 sm:w-28">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 sm:p-5 text-center shadow-xl">
                    <span className="block text-3xl sm:text-5xl font-black text-white tabular-nums tracking-tighter leading-none mb-1 sm:mb-2">{item.v}</span>
                    <span className="block text-[10px] sm:text-xs font-bold text-sky-300/90 uppercase tracking-widest">{item.l}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS BAR ================= */}
      <section className="bg-white border-y border-slate-200 py-12 sm:py-16 relative z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12">
            {[
              { value: '2500 m', label: 'Distancia', icon: '🏊' },
              { value: '200', label: 'Cupos totales', icon: '👥' },
              { value: '9 Ene', label: '2027 · Punta del Este', icon: '📅' },
              { value: '100%', label: 'Solidario', icon: '🎗️' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center gap-3 text-center group">
                <div className="text-3xl sm:text-4xl font-black text-slate-900 group-hover:text-sky-600 transition-colors">{stat.value}</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</span>
                  <span className="text-lg mt-1">{stat.icon}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= DETALLES ================= */}
      <section id="detalles" className="py-24 sm:py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">Todo lo que necesitás saber</h2>
            <div className="w-20 h-1.5 bg-sky-500 mx-auto rounded-full mb-8"></div>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">Información clave para que te prepares y disfrutes la travesía.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Fecha */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-8 text-3xl shadow-inner">📅</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">Sábado 9 de enero 2027</h3>
              <ul className="text-slate-600 space-y-4 font-medium">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-400"></div>
                  Concentración: 05:45 hs
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-400"></div>
                  Largada: 07:00 hs
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-400"></div>
                  Final estimada: 09:00 hs
                </li>
              </ul>
            </div>

            {/* Distancia */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-8 text-3xl shadow-inner">🏊</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">2500 metros a nado</h3>
              <ul className="text-slate-600 space-y-4 font-medium">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  Aguas abiertas
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  Circuito boyado
                </li>
                <li className="flex items-center gap-3 font-bold text-slate-900">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  Certificado médico obligatorio
                </li>
              </ul>
            </div>

            {/* Lugar */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-8 text-3xl shadow-inner">📍</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">Recorrido</h3>
              <ul className="text-slate-600 space-y-4 font-medium">
                <li className="flex items-center gap-3 text-slate-900 font-bold">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                  Largada: Isla Gorriti
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                  Cruce directo
                </li>
                <li className="flex items-center gap-3 text-slate-900 font-bold">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                  Llegada: Parada 9 Mansa
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CUPOS ================= */}
      <section id="cupo" className="py-24 sm:py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-8 tracking-tight">Cupos limitados</h2>
              <p className="text-slate-600 text-lg mb-10 leading-relaxed">
                Solo <span className="font-bold text-slate-900">200 nadadores</span> podrán ser parte de esta edición exclusiva. La inscripción incluye el traslado a la isla, hidratación, seguridad náutica y kit del corredor.
              </p>

              <div className="space-y-8">
                {hayUrgencia ? (
                  <div className="p-8 rounded-[2rem] bg-amber-50 border border-amber-200 relative overflow-hidden shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="text-3xl">⚡</span>
                      <p className="font-black text-amber-800 text-xl uppercase tracking-tighter">Últimos lugares</p>
                    </div>
                    <p className="text-amber-700 text-lg font-bold">¡Solo quedan {cuposRestantes} cupos disponibles!</p>
                  </div>
                ) : (
                  <div className="p-8 rounded-[2rem] bg-sky-50 border border-sky-100 flex items-center gap-5 shadow-sm">
                    <span className="text-4xl drop-shadow-md">👥</span>
                    <div>
                      <p className="font-black text-sky-800 text-xs uppercase tracking-[0.2em] mb-1">Disponibles</p>
                      <p className="text-sky-900 text-2xl font-black">{cuposRestantes} de 200 cupos</p>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Progreso de inscripciones</span>
                    <span className="text-2xl font-black text-slate-900">{porcentajeOcupacion}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-5 overflow-hidden border border-slate-200 p-1 shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${porcentajeOcupacion > 80 ? 'from-orange-400 to-red-500' : 'from-sky-400 to-blue-600'}`}
                      style={{ width: `${porcentajeOcupacion}%` }}
                    />
                  </div>
                </div>

                <CTAButton className="text-xl px-10 py-6 shadow-2xl">Inscribirme ahora</CTAButton>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-10 bg-sky-100 rounded-full blur-3xl opacity-50 -z-10 animate-pulse" />
              <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10 sm:p-14 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full -mr-16 -mt-16" />
                <h3 className="text-3xl font-black text-slate-900 mb-10 tracking-tight">Pasos para inscribirte</h3>
                <div className="space-y-10 relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200 -z-10" />

                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-sky-500 text-sky-600 flex items-center justify-center text-xl font-black shadow-lg group-hover:bg-sky-500 group-hover:text-white transition-all">1</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xl mb-1">Formulario online</h4>
                      <p className="text-slate-500 font-medium">Completá tus datos personales y de emergencia.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-sky-500 text-sky-600 flex items-center justify-center text-xl font-black shadow-lg group-hover:bg-sky-500 group-hover:text-white transition-all">2</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xl mb-1">Pago seguro</h4>
                      <p className="text-slate-500 font-medium">A través de MercadoPago o en efectivo.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-sky-500 text-sky-600 flex items-center justify-center text-xl font-black shadow-lg group-hover:bg-sky-500 group-hover:text-white transition-all">3</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xl mb-1">Confirmación</h4>
                      <p className="text-slate-500 font-medium">Recibí tu comprobante y deslinde por email.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRECIO ================= */}
      <section className="py-24 sm:py-32 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_-20%,#38bdf8,transparent)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-6 tracking-tight">Inscripción General</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Asegurá tu lugar en la travesía más esperada del verano.</p>
          </div>

          <div className="max-w-xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 rounded-[3rem] blur-xl opacity-25 group-hover:opacity-50 transition duration-1000" />
              <div className="relative bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 sm:p-16 text-center shadow-2xl">
                <span className="px-4 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-400 text-xs font-black uppercase tracking-[0.2em]">Única preventa</span>
                <div className="mt-10 mb-8">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-slate-400 text-2xl font-bold font-sans">$</span>
                    <span className="text-7xl sm:text-8xl font-black tracking-tighter">1.850</span>
                  </div>
                  <span className="text-slate-500 text-xl font-bold uppercase tracking-widest mt-2 block">Pesos Uruguayos</span>
                </div>

                <div className="space-y-4 mb-12 text-left bg-white/5 p-6 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3 text-slate-300 font-medium">
                    <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    Traslado en barco a la isla
                  </div>
                  <div className="flex items-center gap-3 text-slate-300 font-medium">
                    <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    Kit (Número, Medalla, Hidratación)
                  </div>
                  <div className="flex items-center gap-3 text-slate-300 font-medium">
                    <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    Cobertura médica y seguridad
                  </div>
                </div>

                <CTAButton className="text-2xl px-12 py-7 shadow-sky-500/40">Comprar entrada</CTAButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section id="faq" className="py-24 sm:py-32 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">Preguntas frecuentes</h2>
            <p className="text-slate-600 text-lg">Todo lo que necesitás saber antes de inscribirte.</p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: '¿Necesito certificado de aptitud física?',
                a: 'Sí. Es obligatorio presentar un certificado médico de aptitud física vigente el día del evento al momento de la acreditación.'
              },
              {
                q: '¿Dónde es la concentración?',
                a: 'En el Muelle del Puerto de Punta del Este a las 05:45 hs para el embarque hacia la isla.'
              },
              {
                q: '¿Cuál es el recorrido exacto?',
                a: 'La largada es desde la playa de la Isla Gorriti, con un cruce directo de 2500 metros hasta la Parada 9 de la Playa Mansa.'
              },
              {
                q: '¿Cómo se realiza el pago?',
                a: 'Podés pagar online con cualquier tarjeta de crédito o débito vía MercadoPago, o en efectivo mencionando "Travesía Isla Gorriti" en Abitab/Redpagos.'
              },
              {
                q: '¿Qué sucede por mal tiempo?',
                a: 'La seguridad es prioridad. Si Prefectura determina que las condiciones no son aptas, el evento se reprograma o se suspende.'
              },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-8 py-6 text-left group"
                >
                  <span className="font-bold text-slate-900 text-lg pr-4">{item.q}</span>
                  <div className={`w-8 h-8 rounded-full bg-slate-50 text-sky-500 flex items-center justify-center transition-all ${openFaq === i ? 'bg-sky-500 text-white rotate-180' : 'group-hover:bg-sky-500 group-hover:text-white'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-8 pb-8 text-slate-600 font-medium leading-relaxed animate-in fade-in duration-200">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MAPA ================= */}
      <section className="py-24 sm:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">Ubicación</h2>
            <p className="text-slate-600 text-lg">Punto de encuentro: Muelle del Puerto de Punta del Este.</p>
          </div>
          <div className="rounded-[3rem] overflow-hidden border-8 border-slate-50 shadow-2xl aspect-video sm:aspect-[21/9]">
            <iframe
              src="https://www.google.com/maps?q=-34.94185728708233,-54.947347936727326&z=15&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              title="Mapa del evento"
              className="grayscale-[0.2] contrast-[1.1]"
            />
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-950 text-white py-20 sm:py-28 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-16 mb-20">
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center text-2xl shadow-lg">🏊</div>
                <span className="font-black text-2xl tracking-tighter">Travesía Isla Gorriti</span>
              </Link>
              <p className="text-slate-400 text-lg leading-relaxed max-w-md mb-8 font-medium">
                Evento solidario anual a beneficio de la <span className="text-white font-bold">ONG Maestra Juana Guerra</span>. Una experiencia única en las aguas de Punta del Este.
              </p>
              <div className="flex gap-4">
                {[1, 2, 3].map((i) => (
                  <a key={i} href="#" className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-sky-500 hover:border-sky-500 transition-all group">
                    <div className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors">
                      <svg fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.209-7.719-2.178-10.148-5.144 1.294 1.847 2.812 3.162 4.52 3.241-.952-.862-2.005-1.931-1.649-3.254 1.617 2.728 4.438 4.582 7.722 4.363-2.087 1.617-4.655 1.074-6.536-0.309 2.243 3.063 6.954 3.896 11.268 3.359-2.779 2.437-6.482 3.432-10.491 3.011 3.384-.383 6.4-1.939 8.285-4.803-1.133 1.391-2.589 2.537-4.207 3.373 1.17-.631 1.993-1.747 2.433-3.038-1.152.602-2.375.97-3.697.97-.69 0-1.368-.059-2.035-.162 1.406 2.203 4.441 3.735 7.168 3.735.449 0 .897-.015 1.346-.043 2.407-1.193 3.831-3.531 3.831-6.603 0-1.21-.091-2.39-.259-3.557 1.194.713 2.552 1.083 3.977 1.083 4.775 0 8.652-3.868 8.652-8.64 0-.132-.004-.262-.013-.392.669-.494 1.3-1.013 1.903-1.614"/></svg>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-black text-white text-lg mb-8 uppercase tracking-widest">Contacto</h4>
              <ul className="space-y-4 font-medium text-slate-400">
                <li className="flex items-center gap-3">
                  <span className="text-sky-500">📞</span>
                  4223 6811 int 145
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-sky-500">📱</span>
                  098 840 600
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-sky-500">📍</span>
                  Punta del Este, UY
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-white text-lg mb-8 uppercase tracking-widest">Legal</h4>
              <ul className="space-y-4 font-medium text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Términos y condiciones</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Deslinde de responsabilidad</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Política de privacidad</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-slate-500 font-bold text-sm">© 2027 Travesía Isla Gorriti</p>
            <div className="flex gap-8 text-slate-500 font-bold text-sm uppercase tracking-widest">
              <span>9 de enero 2027</span>
              <span>Punta del Este</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ================= STICKY MOBILE CTA ================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] px-4 py-4 safe-area-inset-bottom">
        <div className="flex items-center justify-between gap-6">
          <div className="min-w-fit">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Inscripción</p>
            <p className="text-2xl font-black text-slate-900 leading-none">$1.850</p>
          </div>
          {cupoData.lleno ? (
            <div className="flex-1 text-center bg-red-50 text-red-600 border border-red-100 py-4 rounded-2xl font-black text-sm uppercase tracking-wider">
              Cupo completo
            </div>
          ) : (
            <CTAButton className="flex-1 py-4 text-sm shadow-xl shadow-sky-500/20">¡Inscribirme!</CTAButton>
          )}
        </div>
      </div>
    </main>
  );
}
