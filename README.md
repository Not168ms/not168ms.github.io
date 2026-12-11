# Travesía a Nado Isla Gorriti - Sistema de Inscripción

## Instrucciones para correr el proyecto localmente

1. **Requisitos previos**: Tener instalado Node.js (v18+) y SQLite.
2. **Instalar dependencias**:
   ```bash
   npm install
   ```
3. **Configuración**:
   - Copiar `.env.example` a `.env` y completar los valores (DB, SMTP, MercadoPago).
4. **Base de datos**:
   ```bash
   npx prisma db push
   ```
5. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```
6. **Acceso**: Abrir `http://localhost:3000` en el navegador.

## Activación de MercadoPago

Para activar los pagos automáticos:
1. Asegurarse de que `MERCADOPAGO_ENABLED=true` en el archivo `.env`.
2. Completar las credenciales `MERCADOPAGO_ACCESS_TOKEN` y `MERCADOPAGO_PUBLIC_KEY` en el archivo `.env` con las credenciales de producción/test de tu cuenta de MercadoPago.
