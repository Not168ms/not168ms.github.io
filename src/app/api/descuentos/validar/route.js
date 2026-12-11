import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { codigo } = body;

    if (!codigo) {
      return NextResponse.json({ error: 'Código requerido' }, { status: 400 });
    }

    const descuento = await prisma.descuento.findUnique({
      where: { codigo: codigo.toUpperCase() }
    });

    if (!descuento) {
      return NextResponse.json({ error: 'Código de descuento inválido' }, { status: 404 });
    }

    if (!descuento.activo) {
      return NextResponse.json({ error: 'Este código de descuento no está activo' }, { status: 400 });
    }

    if (descuento.maxUsos && descuento.usos >= descuento.maxUsos) {
      return NextResponse.json({ error: 'Este código de descuento ha agotado sus usos' }, { status: 400 });
    }

    return NextResponse.json({
      codigo: descuento.codigo,
      porcentaje: descuento.porcentaje
    });
  } catch (error) {
    console.error('Error en POST /api/descuentos/validar:', error);
    return NextResponse.json({ error: 'Error al validar código' }, { status: 500 });
  }
}