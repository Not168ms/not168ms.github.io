"use client";

import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center shadow-md">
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
            className="w-full h-[360px] sm:h-[420px] lg:h-[480px] object-cover bg-slate-950"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 relative z-10">
        {/* Countdown card */}
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 mb-6 shadow-lg overflow-hidden -mt-8 sm:-mt-10">
          <p className="text-[10px] font-bold text-sky-600 uppercase tracking-[0.15em] mb-3 px-4">La travesía comienza en</p>
          <div className="flex justify-center gap-1.5 sm:gap-3 px-4">
            {[
              { v: '0', l: 'Días' },
              { v: '15', l: 'Horas' },
              { v: '30', l: 'Min' },
              { v: '45', l: 'Seg' },
            ].map((item, i) => (
              <div key={i} className="flex-1 max-w-[90px] sm:max-w-[100px]">
                <div className="bg-gradient-to-b from-blue-950 to-blue-900 text-white rounded-2xl py-2.5 sm:py-3 shadow-md">
                  <span className="text-2xl sm:text-4xl font-extrabold tabular-nums tracking-tight">{item.v}</span>
                </div>
                <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">{item.l}</p>
              </div>
            ))}
          </div>
          <div className="absolute top-0 right-0 -mt-1.5 -mr-1.5 bg-slate-950 rounded-full h-8 w-8 flex items-center justify-center pulse-dot" aria-hidden="true" />
        </div>

        {/* Info + CTA grid */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {/* Detalles del evento card */}
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200/80 p-5 sm:p-6">
            <h3 className="text-base font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center text-sm">ℹ</span>
              Detalles del evento
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <span className="text-base">📅</span>
                <div>
                  <p className="font-bold text-slate-800 text-sm">Sábado 9 de enero de 2027</p>
                  <p className="text-slate-500 text-xs">Concentración 05:45 · Largada 07:00 · Fin 09:00</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-base">📍</span>
                <div>
                  <p className="font-bold text-slate-800 text-sm">Muelle del Puerto de Punta del Este</p>
                  <p className="text-slate-500 text-xs">Llegada: Playa Mansa Parada 9</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-base">🏊</span>
                <div>
                  <p className="font-bold text-slate-800 text-sm">2500 metros a nado</p>
                  <p className="text-slate-500 text-xs">Requiere certificado de aptitud física</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-base">🎗️</span>
                <div>
                  <p className="font-bold text-slate-800 text-sm">A beneficio de ONG Maestra Juana Guerra</p>
                  <p className="text-slate-500 text-xs">Toda la recaudación es donada</p>
                </div>
              </li>
            </ul>
          </div>

          {/* CTA card */}
          <div className="md:col-span-2 bg-gradient-to-b from-blue-950 to-blue-900 rounded-2xl shadow-card p-5 sm:p-6 text-white flex flex-col">
            <p className="text-sky-200 text-xs font-semibold uppercase tracking-wider">Entrada</p>
            <p className="text-4xl font-extrabold mt-0.5 mb-0.5">$ 1.850</p>
            <p className="text-sky-300/80 text-xs mb-4">pesos uruguayos · cupo limitado a 200 nadadores</p>
            <div className="mt-auto">
              <Link
                href="/comprar"
                className="block w-full text-center bg-sky-500 hover:bg-sky-400 text-white py-3.5 rounded-2xl font-extrabold text-base shadow-cta transition active:scale-[0.98]"
              >
                Comprar entrada
              </Link>
            </div>
            <p className="text-center text-sky-300/70 text-[10px] mt-2">🔒 Inscripción segura · confirmación por email</p>
          </div>
        </div>

        {/* Mapa card */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200/80 overflow-hidden shadow-lg">
          <div className="p-4 pb-2">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center text-sm">📍</span>
              Lugar de concentración
            </h3>
          </div>
          <iframe
            src="https://www.google.com/maps?q=-34.94185728708233,-54.947347936727326&z=15&output=embed"
            width="100%"
            height="280"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            title="Mapa del evento"
          ></iframe>
        </div>

        {/* Footer */}
        <footer className="bg-slate-950 border-t border-slate-800 py-8">
          <div className="max-w-4xl mx-auto px-6 grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="font-extrabold text-white text-sm mb-2">Travesía a Nado Isla Gorriti</p>
              <p className="text-slate-300/70 leading-snug text-xs">Evento solidario a beneficio de la ONG Maestra Juana Guerra. Reembolsos hasta el 5 de enero de 2027.</p>
            </div>
            <div>
              <p className="font-extrabold text-white text-sm mb-2">Contacto</p>
              <p className="text-slate-300/70 text-xs">📞 4223 6811 int. 145</p>
              <p className="text-slate-300/70 text-xs">📱 Prof. Daniel Maciel: 098 840 600</p>
            </div>
          </div>
          <div className="border-t border-white/10 mt-6 py-3 text-center text-[10px] text-slate-400/60">
            © 2027 Travesía Isla Gorriti · Punta del Este, Uruguay
          </div>
        </footer>
      </div>
    </main>
  );
}