import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { enviarEmailConfirmacion } from '@/lib/email';

export async function PUT(request) {
  try {
    const { id, estadoPago } = await request.json();

    if (!id || !estadoPago) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });
    }

    const compraActualizada = await prisma.compra.update({
      where: { id },
      data: { estadoPago }
    });

    // Obtener evento para el email
    const evento = await prisma.evento.findFirst({
      orderBy: { fecha: 'desc' }
    });

    // Si el administrador lo pasa a PAGADO, enviamos el mail de confirmación
    if (estadoPago === 'PAGADO') {
      await enviarEmailConfirmacion(compraActualizada, evento);
    }

    return NextResponse.json(compraActualizada);
  } catch (error) {
    console.error('Error en PUT /api/admin/actualizar:', error);
    return NextResponse.json({ error: 'Error al actualizar estado' }, { status: 500 });
  }
}
