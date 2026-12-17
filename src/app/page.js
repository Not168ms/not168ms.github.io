"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [cupoLleno, setCupoLleno] = useState(false);

  useEffect(() => {
    const targetDate = new Date('2027-01-09T05:45:00').getTime();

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
      .then(data => setCupoLleno(data.lleno))
      .catch(() => {});

    return () => clearInterval(timer);
  }, []);

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center shadow-md">
            {/* Logo placeholder */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M2 16c2 0 2.5-1.5 4-1.5S8.5 16 10 16s2.5-1.5 4-1.5 2.5 1.5 4 1.5 2-1.5 4-1.5" />
              <path d="M2 20c2 0 2.5-1.5 4-1.5s2.5 1.5 4 1.5 2.5-1.5 4-1.5 2.5 1.5 4 1.5 2-1.5 4-1.5" />
              <circle cx="12" cy="6" r="3" />
            </svg>
          </div>
          <div>
            <p className="font-extrabold text-slate-900 leading-tight text-sm sm:text-base">Travesía a Nado Isla Gorriti</p>
            <p className="text-[11px] text-sky-600 font-semibold tracking-wide uppercase">Punta del Este · Enero 2027</p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 bg-sky-50 text-sky-700 text-xs font-bold px-3 py-1.5 rounded-full border border-sky-100">
          🏊 2500 m a nado
        </span>
      </header>

      {/* Hero */}
      <section className="relative w-full">
        <picture>
          <source media="(min-width: 768px)" srcSet="/images/evento-desktop.png" />
          <img
            src="/images/evento-movil.jpg"
            alt="Travesía a nado Isla Gorriti"
            className="w-full h-auto block"
          />
        </picture>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 relative z-10">
        {/* Countdown */}
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 sm:p-8 text-center mb-10">
          <p className="text-[11px] font-bold text-sky-600 uppercase tracking-[0.2em] mb-5">La travesía comienza en</p>
          <div className="flex justify-center gap-2 sm:gap-4">
            {[
              { v: pad(timeLeft.days), l: 'Días' },
              { v: pad(timeLeft.hours), l: 'Horas' },
              { v: pad(timeLeft.minutes), l: 'Min' },
              { v: pad(timeLeft.seconds), l: 'Seg' },
            ].map((item, i) => (
              <div key={i} className="flex-1 max-w-[110px]">
                <div className="bg-gradient-to-b from-blue-950 to-blue-900 text-white rounded-xl py-3 sm:py-4 shadow-lg">
                  <span className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight">{item.v}</span>
                </div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">{item.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Info + CTA */}
        <div className="grid md:grid-cols-5 gap-6 mb-10">
          <div className="md:col-span-3 bg-white rounded-2xl shadow-card border border-slate-100 p-6 sm:p-8">
            <h3 className="text-lg font-extrabold text-slate-900 mb-5 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">ℹ</span>
              Detalles del evento
            </h3>
            <ul className="space-y-4 text-[15px]">
              <li className="flex items-start gap-3">
                <span className="text-lg">📅</span>
                <div><p className="font-bold text-slate-800">Sábado 9 de enero de 2027</p><p className="text-slate-500 text-sm">Concentración 05:45 · Largada 07:00 · Fin 09:00</p></div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">📍</span>
                <div><p className="font-bold text-slate-800">Muelle del Puerto de Punta del Este</p><p className="text-slate-500 text-sm">Llegada: Playa Mansa Parada 9</p></div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">🏊</span>
                <div><p className="font-bold text-slate-800">2500 metros a nado</p><p className="text-slate-500 text-sm">Requiere certificado de aptitud física</p></div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">🎗️</span>
                <div><p className="font-bold text-slate-800">A beneficio de ONG Maestra Juana Guerra</p><p className="text-slate-500 text-sm">Toda la recaudación es donada</p></div>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 bg-gradient-to-b from-blue-950 to-blue-900 rounded-2xl shadow-card p-6 sm:p-8 text-white flex flex-col">
            <p className="text-sky-200 text-sm font-semibold uppercase tracking-wider">Entrada</p>
            <p className="text-5xl font-extrabold mt-1 mb-1">$ 1.850</p>
            <p className="text-sky-300/80 text-sm mb-6">pesos uruguayos · cupo limitado a 200 nadadores</p>
            <div className="mt-auto">
              {cupoLleno ? (
                <div className="w-full text-center bg-red-500/20 text-red-200 py-4 rounded-xl font-extrabold text-lg border border-red-400/40">
                  Cupo completo
                </div>
              ) : (
                <Link
                  href="/comprar"
                  className="block w-full text-center bg-sky-500 hover:bg-sky-400 text-white py-4 rounded-xl font-extrabold text-lg shadow-cta transition active:scale-[0.98]"
                >
                  Comprar entrada
                </Link>
              )}
              <p className="text-center text-sky-300/70 text-xs mt-3">🔒 Inscripción segura · confirmación por email</p>
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <div className="p-6 pb-4">
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">📍</span>
              Lugar de concentración
            </h3>
          </div>
          <iframe
            src="https://www.google.com/maps?q=-34.94185728708233,-54.947347936727326&z=15&output=embed"
            width="100%"
            height="320"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            title="Mapa del evento"
          ></iframe>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-950 text-sky-100">
        <div className="max-w-4xl mx-auto px-6 py-10 grid sm:grid-cols-2 gap-8 text-sm">
          <div>
            <p className="font-extrabold text-white text-base mb-3">Travesía a Nado Isla Gorriti</p>
            <p className="text-sky-300/80 leading-relaxed">Evento solidario a beneficio de la ONG Maestra Juana Guerra. Reembolsos aceptados hasta el 5 de enero de 2027, se acreditan luego de la travesía.</p>
          </div>
          <div>
            <p className="font-extrabold text-white text-base mb-3">Contacto</p>
            <p className="text-sky-300/80">📞 4223 6811 interno 145</p>
            <p className="text-sky-300/80">📱 Prof. Daniel Maciel: 098 840 600</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-sky-400/60">
          © 2027 Travesía Isla Gorriti · Punta del Este, Uruguay
        </div>
      </footer>
    </main>
  );
}
