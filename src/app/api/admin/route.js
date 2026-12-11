import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Autenticación básica
  const authHeader = request.headers.get('authorization');

  // En una app real, usar JWT o Sessions. Aquí usamos una validación simple de credenciales.
  // Nota: Esto es un placeholder de lógica de admin.
  return NextResponse.json({ message: 'Panel protegido' });
}

export async function POST(request) {
    // Lógica para añadir participante manual
    const data = await request.json();
    const nuevaCompra = await prisma.compra.create({
        data: {
            ...data,
            metodoPago: 'MANUAL',
            estadoPago: 'PAGADO'
        }
    });
    return NextResponse.json(nuevaCompra);
}
