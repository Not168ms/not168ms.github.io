import Link from 'next/link';

export default function Confirmacion() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="max-w-md w-full bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-200/80 p-8 sm:p-10 text-center relative overflow-hidden">
        <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner text-emerald-600">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">¡Estás inscripto! 🏊</h1>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          Tu inscripción fue registrada correctamente. Te enviamos un correo electrónico con todos los detalles y tu ticket QR.
        </p>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 mb-8 text-left text-sm space-y-3.5">
          <p className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
            <span>📌</span> Recordatorios para el evento
          </p>
          <p className="text-slate-600 text-xs sm:text-sm">• Traé el <strong className="text-slate-900">deslinde de responsabilidad impreso y firmado</strong></p>
          <p className="text-slate-600 text-xs sm:text-sm">• Presentá tu <strong className="text-slate-900">certificado de aptitud física</strong></p>
          <p className="text-slate-600 text-xs sm:text-sm">• Concentración: <strong className="text-slate-900">Sábado 9 de enero 2027 · 05:45 hs</strong> en el Muelle del Puerto</p>
          <p className="text-slate-600 text-xs sm:text-sm">• Llegada: <strong className="text-slate-900">Playa Mansa Parada 9</strong></p>
        </div>

        <Link
          href="/"
          className="block w-full bg-sky-500 hover:bg-sky-400 text-white font-extrabold py-4 px-6 rounded-2xl shadow-cta transition active:scale-[0.98] text-base"
        >
          Volver a la página principal
        </Link>
      </div>
    </main>
  );
}
