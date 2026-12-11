import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const descuentos = await prisma.descuento.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(descuentos);
  } catch (error) {
    console.error('Error en GET /api/admin/descuentos:', error);
    return NextResponse.json({ error: 'Error al obtener descuentos' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Falta ID' }, { status: 400 });
    }

    // Validar porcentaje si se está actualizando
    if (data.porcentaje !== undefined && (data.porcentaje !== 50 && data.porcentaje !== 100)) {
      return NextResponse.json({ error: 'El porcentaje debe ser 50 o 100' }, { status: 400 });
    }

    const descuento = await prisma.descuento.update({
      where: { id },
      data
    });

    return NextResponse.json(descuento);
  } catch (error) {
    console.error('Error en PUT /api/admin/descuentos:', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'El código ya existe' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al actualizar descuento' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { codigo, porcentaje, maxUsos } = body;

    if (!codigo || !porcentaje) {
      return NextResponse.json({ error: 'Código y porcentaje son obligatorios' }, { status: 400 });
    }

    if (porcentaje !== 50 && porcentaje !== 100) {
      return NextResponse.json({ error: 'El porcentaje debe ser 50 o 100' }, { status: 400 });
    }

    const descuento = await prisma.descuento.create({
      data: {
        codigo: codigo.toUpperCase(),
        porcentaje,
        maxUsos: maxUsos || null,
        activo: true
      }
    });

    return NextResponse.json(descuento);
  } catch (error) {
    console.error('Error en POST /api/admin/descuentos:', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'El código ya existe' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al crear descuento' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID no proporcionado' }, { status: 400 });
    }

    await prisma.descuento.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error en DELETE /api/admin/descuentos:', error);
    return NextResponse.json({ error: 'Error al eliminar descuento' }, { status: 500 });
  }
}