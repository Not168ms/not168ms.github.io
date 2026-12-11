import prisma from '@/lib/prisma';
import Link from 'next/link';
import AdminClient from './AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ searchParams }) {
  const user = searchParams.user;
  const pass = searchParams.pass;

  if (user !== process.env.ADMIN_USER || pass !== process.env.ADMIN_PASSWORD) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-card border border-slate-100 w-full max-w-sm">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center mx-auto mb-5">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 018 0v4" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1 text-center">Panel administrativo</h1>
          <p className="text-slate-500 text-sm text-center mb-6">Travesía Isla Gorriti · Enero 2027</p>
          <form className="flex flex-col gap-4">
            <input required name="user" placeholder="Usuario" className="w-full border border-slate-300 p-3.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
            <input required name="pass" type="password" placeholder="Contraseña" className="w-full border border-slate-300 p-3.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
            <button type="submit" className="w-full bg-sky-500 text-white p-3.5 rounded-xl font-extrabold hover:bg-sky-400 shadow-cta transition">Ingresar</button>
          </form>
          <Link href="/" className="block mt-4 text-center text-slate-500 hover:text-sky-600 text-sm font-semibold">← Volver al sitio</Link>
        </div>
      </div>
    );
  }

  const compras = await prisma.compra.findMany({ orderBy: { fechaCompra: 'desc' } });
  const total = await prisma.compra.count({ where: { estadoPago: 'PAGADO' } });
  const cupoMaximo = 200;
  const descuentos = await prisma.descuento.findMany({ orderBy: { createdAt: 'desc' } });

  return <AdminClient comprasIniciales={compras} total={total} cupoMaximo={cupoMaximo} descuentosIniciales={descuentos} />;
}
