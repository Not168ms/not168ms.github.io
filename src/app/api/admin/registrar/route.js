import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { enviarEmailConfirmacion } from '@/lib/email';

export async function POST(request) {
  try {
    const {
      nombre, cedula, email, telefono, codigoPais,
      sociedadMedica, contactoEmergencia, contactoEmergenciaTelefono, codigoPaisEmergencia,
      estadoPago, metodoPago, carnetFile
    } = await request.json();

    // Registro manual desde el panel admin
    const nuevaCompra = await prisma.compra.create({
      data: {
        nombre,
        cedula,
        email,
        telefono,
        codigoPais: codigoPais || '+598',
        sociedadMedica: sociedadMedica || '',
        contactoEmergencia: contactoEmergencia || '',
        contactoEmergenciaTelefono: contactoEmergenciaTelefono || '',
        codigoPaisEmergencia: codigoPaisEmergencia || '+598',
        carnetFile,
        estadoPago: estadoPago || 'PAGADO',
        metodoPago: metodoPago || 'MANUAL',
      }
    });

    // Obtener evento para el email
    const evento = await prisma.evento.findFirst({
      orderBy: { fecha: 'desc' }
    });

    // Si el registro manual se hace como PAGADO, enviamos el mail
    if (nuevaCompra.estadoPago === 'PAGADO') {
      const emailEnviado = await enviarEmailConfirmacion(nuevaCompra, evento);
      console.log(`[Registro manual] Email de confirmación ${emailEnviado ? 'enviado' : 'FALLÓ'} a ${nuevaCompra.email}`);
    }

    return NextResponse.json(nuevaCompra);
  } catch (error) {
    console.error('Error en POST /api/admin/registrar:', error);
    return NextResponse.json({ error: 'Error al registrar manualmente' }, { status: 500 });
  }
}
