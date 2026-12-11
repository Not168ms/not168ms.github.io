import nodemailer from 'nodemailer'
import QRCode from 'qrcode'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
})

export async function enviarEmailConfirmacion(compra, evento, esRecordatorio = false) {
  if (!process.env.SMTP_HOST || process.env.SMTP_HOST === 'smtp.example.com') {
    console.log('SMTP no configurado, simulando envío de correo a:', compra.email);
    console.log('ID para QR:', compra.id, esRecordatorio ? '(RECORDATORIO)' : '');
    return true;
  }

  try {
    // Generar código QR (data URL)
    const qrDataUrl = await QRCode.toDataURL(compra.id, {
      margin: 2,
      width: 250,
      color: {
        dark: '#0f172a', // slate-900
        light: '#ffffff'
      }
    });

    const subject = esRecordatorio
      ? `⏰ Recordatorio: Mañana es la ${evento?.nombre || 'Travesía a Nado Isla Gorriti'}`
      : `Confirmación de inscripción - ${evento?.nombre || 'Travesía a Nado Isla Gorriti'}`;

    const html = esRecordatorio
      ? `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #f59e0b; text-align: center;">⏰ Recordatorio: El evento es MAÑANA</h2>
          <p>Hola <strong>${compra.nombre}</strong>,</p>
          <p>Te recordamos que la <strong>${evento?.nombre || 'Travesía a nado Isla Gorriti - Enero 2027'}</strong> se realizará <strong>mañana</strong>. Aquí tienes tu código de acceso QR para el check-in.</p>

          <div style="text-align: center; margin: 30px 0;">
            <p style="font-weight: bold; color: #0f172a; margin-bottom: 10px;">TU CÓDIGO DE ACCESO (QR):</p>
            <img src="cid:qrcode" alt="Código QR de inscripción" style="width: 200px; height: 200px; border: 4px solid #f1f5f9; border-radius: 12px;" />
            <p style="font-size: 11px; color: #64748b; mt: 8px;">Presenta este código desde tu celular en la acreditación.</p>
          </div>

          <div style="background-color: #f0f9ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #075985;">Detalles de tu inscripción:</h3>
            <p><strong>Número de inscripción:</strong> ${compra.id.substring(0, 8).toUpperCase()}</p>
            <p><strong>Cédula:</strong> ${compra.cedula}</p>
            <p><strong>Email:</strong> ${compra.email}</p>
            <p><strong>Teléfono:</strong> ${compra.telefono}</p>
            <p><strong>Estado del pago:</strong> ${compra.estadoPago}</p>
            <p><strong>Fecha del evento:</strong> 9 de enero de 2027</p>
            <p><strong>Concentración:</strong> 05:45 hs en Muelle del Puerto de Punta del Este</p>
          </div>

          <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #92400e;">
              <strong>⚠️ Checklist para mañana:</strong><br>
              1. Traer <strong>certificado de aptitud física</strong> original.<br>
              2. Traer <strong>deslinde de responsabilidad</strong> impreso y firmado.<br>
              3. Llegar a las <strong>05:45 hs</strong> al Muelle del Puerto de Punta del Este.<br>
              4. Tener este <strong>código QR</strong> listo en tu celular (captura de pantalla recomendada).
            </p>
          </div>

          <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0;">
            <p style="margin: 0; font-size: 13px; color: #92400e;">
              <strong>🏥 Datos médicos de emergencia:</strong><br>
              Sociedad médica: ${compra.sociedadMedica}<br>
              Contacto: ${compra.contactoEmergencia} - ${compra.codigoPaisEmergencia} ${compra.contactoEmergenciaTelefono}
            </p>
          </div>

          <p style="text-align: center; color: #64748b; font-size: 12px; margin-top: 30px;">
            Travesía a nado Isla Gorriti - A beneficio de la ONG Maestra Juana Guerra
          </p>
        </div>
      `
      : `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0369a1; text-align: center;">¡Inscripción Confirmada!</h2>
          <p>Hola <strong>${compra.nombre}</strong>,</p>
          <p>Tu inscripción para la <strong>${evento?.nombre || 'Travesía a nado Isla Gorriti - Enero 2027'}</strong> ha sido registrada con éxito.</p>

          <div style="text-align: center; margin: 30px 0;">
            <p style="font-weight: bold; color: #0f172a; margin-bottom: 10px;">TU CÓDIGO DE ACCESO (QR):</p>
            <img src="cid:qrcode" alt="Código QR de inscripción" style="width: 200px; height: 200px; border: 4px solid #f1f5f9; border-radius: 12px;" />
            <p style="font-size: 11px; color: #64748b; mt: 8px;">Presenta este código desde tu celular el día del evento.</p>
          </div>

          <div style="background-color: #f0f9ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #075985;">Detalles de la inscripción:</h3>
            <p><strong>Número de inscripción:</strong> ${compra.id.substring(0, 8).toUpperCase()}</p>
            <p><strong>Cédula:</strong> ${compra.cedula}</p>
            <p><strong>Email:</strong> ${compra.email}</p>
            <p><strong>Teléfono:</strong> ${compra.telefono}</p>
            <p><strong>Estado del pago:</strong> ${compra.estadoPago}</p>
            <p><strong>Fecha del evento:</strong> 9 de enero de 2027</p>
            <p><strong>Concentración:</strong> 05:45 hs en Muelle del Puerto de Punta del Este</p>
          </div>

          <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #92400e;">
              <strong>⚠️ Recordatorios importantes para el día del evento:</strong><br>
              1. Presentar certificado de aptitud física.<br>
              2. Traer el deslinde de responsabilidad impreso y firmado.<br>
              3. Respetar horario de concentración (05:45 hs).
            </p>
          </div>

          <p style="text-align: center; color: #64748b; font-size: 12px; margin-top: 30px;">
            Travesía a nado Isla Gorriti - A beneficio de la ONG Maestra Juana Guerra
          </p>
        </div>
      `;

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Travesía a Nado" <noreply@travesianado.uy>',
      to: compra.email,
      subject,
      html,
      attachments: [
        {
          filename: 'qrcode.png',
          content: qrDataUrl.split(',')[1],
          encoding: 'base64',
          cid: 'qrcode' // mismo que el img src="cid:qrcode"
        }
      ]
    });
    return true;
  } catch (error) {
    console.error('Error enviando email:', error);
    return false;
  }
}
