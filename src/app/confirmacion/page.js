import Link from 'next/link';

export default function Confirmacion() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-card border border-slate-100 p-8 text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">¡Estás inscripto! 🏊</h1>
        <p className="text-slate-500 mb-7">Tu inscripción fue registrada correctamente. Te enviamos un correo con todos los detalles.</p>

        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 mb-7 text-left text-sm space-y-3">
          <p className="font-extrabold text-slate-800 text-[13px] uppercase tracking-wide">📌 Para el día del evento:</p>
          <p className="text-slate-600">• Traé el <strong className="text-slate-800">deslinde de responsabilidad impreso y firmado</strong></p>
          <p className="text-slate-600">• Presentá tu <strong className="text-slate-800">certificado de aptitud física</strong></p>
          <p className="text-slate-600">• Concentración: <strong className="text-slate-800">Muelle del Puerto de Punta del Este, 05:45 hs</strong></p>
          <p className="text-slate-600">• Llegada: <strong className="text-slate-800">Playa Mansa Parada 9</strong></p>
        </div>

        <Link
          href="/"
          className="block w-full bg-emerald-600 text-white font-extrabold py-4 px-6 rounded-xl shadow-lg hover:bg-emerald-500 transition active:scale-[0.98]"
        >
          Volver a la página principal
        </Link>
      </div>
    </div>
  );
}
