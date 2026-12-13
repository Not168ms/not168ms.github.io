import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { enviarEmailConfirmacion } from '@/lib/email';

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let data;

    if (contentType.includes('multipart/form-data')) {
      // Handle FormData with file upload
      const formData = await request.formData();
      data = {
        nombre: formData.get('nombre'),
        cedula: formData.get('cedula'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
        codigoPais: formData.get('codigoPais') || '+598',
        sociedadMedica: formData.get('sociedadMedica'),
        contactoEmergencia: formData.get('contactoEmergencia'),
        contactoEmergenciaTelefono: formData.get('contactoEmergenciaTelefono'),
        codigoPaisEmergencia: formData.get('codigoPaisEmergencia') || '+598',
        carnetFile: formData.get('carnetFile'), // base64 string
        codigoDescuento: formData.get('codigoDescuento')
      };
    } else {
      data = await request.json();
    }

    const {
      nombre, cedula, email, telefono, codigoPais,
      sociedadMedica, contactoEmergencia, contactoEmergenciaTelefono, codigoPaisEmergencia,
      carnetFile, codigoDescuento
    } = data;

    // 0. Validaciones básicas
    if (!nombre?.trim() || !cedula?.trim() || !email?.trim() || !telefono?.trim()) {
      return NextResponse.json({ error: 'Faltan datos obligatorios' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Debes ingresar una dirección de correo electrónico válida' }, { status: 400 });
    }
    if (!/^[0-9]+$/.test(telefono)) {
      return NextResponse.json({ error: 'El teléfono solo puede contener números' }, { status: 400 });
    }
    if (!sociedadMedica?.trim()) {
      return NextResponse.json({ error: 'Ingresa tu sociedad médica' }, { status: 400 });
    }
    if (!contactoEmergencia?.trim()) {
      return NextResponse.json({ error: 'Ingresa el nombre del contacto de emergencia' }, { status: 400 });
    }
    if (!contactoEmergenciaTelefono?.trim()) {
      return NextResponse.json({ error: 'Ingresa el teléfono del contacto de emergencia' }, { status: 400 });
    }
    if (!/^[0-9]+$/.test(contactoEmergenciaTelefono)) {
      return NextResponse.json({ error: 'El teléfono de emergencia solo puede contener números' }, { status: 400 });
    }
    if (!carnetFile) {
      return NextResponse.json({ error: 'Debes adjuntar tu carnet de aptitud física' }, { status: 400 });
    }

    // Validar código de descuento si se proporciona
    let descuentoAplicado = null;
    if (codigoDescuento?.trim()) {
      const descuento = await prisma.descuento.findUnique({
        where: { codigo: codigoDescuento.trim().toUpperCase() }
      });

      if (!descuento) {
        return NextResponse.json({ error: 'Código de descuento inválido' }, { status: 400 });
      }
      if (!descuento.activo) {
        return NextResponse.json({ error: 'Este código de descuento no está activo' }, { status: 400 });
      }
      if (descuento.maxUsos && descuento.usos >= descuento.maxUsos) {
        return NextResponse.json({ error: 'Este código de descuento ha agotado sus usos' }, { status: 400 });
      }
      descuentoAplicado = descuento;
    }

    // 1. Validar cupo
    const totalVendidas = await prisma.compra.count({
      where: { estadoPago: 'PAGADO' }
    });

    if (totalVendidas >= 200) {
      return NextResponse.json({ error: 'Cupo completo' }, { status: 400 });
    }

    // 2. Crear registro. Si el cupón cubre el 100%, la inscripción es gratis:
    // queda PAGADA directamente y se envía el email de confirmación.
    const esGratis = descuentoAplicado && descuentoAplicado.porcentaje >= 100;
    const compra = await prisma.compra.create({
      data: {
        nombre,
        cedula,
        email,
        telefono,
        codigoPais,
        sociedadMedica,
        contactoEmergencia,
        contactoEmergenciaTelefono,
        codigoPaisEmergencia,
        carnetFile,
        estadoPago: esGratis ? 'PAGADO' : 'PENDIENTE',
        metodoPago: esGratis ? 'CORTESIA' : (process.env.MERCADOPAGO_ENABLED === 'true' ? 'MERCADOPAGO' : 'MANUAL'),
        codigoDescuentoUsado: descuentoAplicado ? descuentoAplicado.codigo : null
      }
    });

    // Si se aplicó un descuento, incrementar contador de usos
    if (descuentoAplicado) {
      await prisma.descuento.update({
        where: { id: descuentoAplicado.id },
        data: { usos: { increment: 1 } }
      });
    }

    // Cupón 100%: enviar email de confirmación inmediatamente
    if (esGratis) {
      const evento = await prisma.evento.findFirst({ orderBy: { fecha: 'desc' } });
      const emailEnviado = await enviarEmailConfirmacion(compra, evento);
      console.log(`[Cupón 100%] Email de confirmación ${emailEnviado ? 'enviado' : 'FALLÓ'} a ${compra.email}`);
      return NextResponse.json({ success: true, compraId: compra.id, metodo: 'CORTESIA', descuento: descuentoAplicado.porcentaje });
    }

    // 3. Si MercadoPago está desactivado, retornar éxito simulado y enviar mail
    if (process.env.MERCADOPAGO_ENABLED !== 'true') {
      return NextResponse.json({ success: true, compraId: compra.id, metodo: 'MANUAL', descuento: descuentoAplicado ? descuentoAplicado.porcentaje : 0 });
    }

    // 4. Integrar con MercadoPago (aquí iría la lógica de creación de Preference)
    return NextResponse.json({ success: true, compraId: compra.id, metodo: 'MERCADOPAGO', descuento: descuentoAplicado ? descuentoAplicado.porcentaje : 0 });

  } catch (error) {
    console.error('Error en POST /api/comprar:', error);
    return NextResponse.json({ error: 'Error al procesar la compra' }, { status: 500 });
  }
}
