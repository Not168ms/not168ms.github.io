import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { enviarEmailConfirmacion } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    // Verificar que es una llamada autorizada (cron job)
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const evento = await prisma.evento.findFirst({
      orderBy: { fecha: 'desc' }
    });

    if (!evento) {
      return NextResponse.json({ error: 'No hay evento configurado' }, { status: 404 });
    }

    // Verificar si el evento es mañana
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    manana.setHours(0, 0, 0, 0);

    const pasadaManana = new Date(manana);
    pasadaManana.setDate(pasadaManana.getDate() + 1);

    const eventoFecha = new Date(evento.fecha);
    eventoFecha.setHours(0, 0, 0, 0);

    if (eventoFecha < manana || eventoFecha >= pasadaManana) {
      return NextResponse.json({ message: 'El evento no es mañana, no se envían recordatorios' });
    }

    // Obtener todas las inscripciones PAGADO
    const compras = await prisma.compra.findMany({
      where: {
        eventoId: evento.id,
        estadoPago: 'PAGADO'
      }
    });

    let enviados = 0;
    let errores = 0;

    for (const compra of compras) {
      try {
        // Generar QR si no existe (el email lo genera internamente)
        await enviarEmailConfirmacion(compra, evento, true); // true = esRecordatorio
        enviados++;
      } catch (err) {
        console.error(`Error enviando recordatorio a ${compra.email}:`, err);
        errores++;
      }
    }

    return NextResponse.json({
      success: true,
      mensaje: `Recordatorios enviados: ${enviados}, errores: ${errores}`,
      evento: evento.nombre,
      fecha: evento.fecha
    });
  } catch (error) {
    console.error('Error en cron recordatorio:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}