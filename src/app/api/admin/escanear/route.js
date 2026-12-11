import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Falta ID' }, { status: 400 });
    }

    const compra = await prisma.compra.findUnique({
      where: { id }
    });

    if (!compra) {
      return NextResponse.json({ error: 'Participante no encontrado' }, { status: 404 });
    }

    // Solo permitir escanear si está PAGADO
    if (compra.estadoPago !== 'PAGADO') {
      return NextResponse.json({ error: 'Solo se pueden escanear participantes con estado PAGADO' }, { status: 400 });
    }

    if (compra.qrEscaneado) {
      return NextResponse.json({
        success: true,
        compra,
        message: 'Este QR ya fue escaneado anteriormente'
      });
    }

    const updated = await prisma.compra.update({
      where: { id },
      data: {
        qrEscaneado: true,
        fechaEscaneo: new Date()
      }
    });

    return NextResponse.json({ success: true, compra: updated });
  } catch (error) {
    console.error('Error en POST /api/admin/escanear:', error);
    return NextResponse.json({ error: 'Error al escanear QR' }, { status: 500 });
  }
}