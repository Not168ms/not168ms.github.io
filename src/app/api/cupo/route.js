import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const total = await prisma.compra.count({
    where: { estadoPago: 'PAGADO' }
  });

  return NextResponse.json({
    total,
    cupoMaximo: 200,
    lleno: total >= 200
  });
}
