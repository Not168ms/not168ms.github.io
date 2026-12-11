import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Falta ID' }, { status: 400 });
    }

    const compra = await prisma.compra.findUnique({
      where: { id }
    });

    if (!compra) {
      return NextResponse.json({ error: 'Participante no encontrado' }, { status: 404 });
    }

    return NextResponse.json(compra);
  } catch (error) {
    return NextResponse.json({ error: 'Error al verificar' }, { status: 500 });
  }
}
