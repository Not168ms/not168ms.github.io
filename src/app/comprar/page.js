"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ComprarPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    email: '',
    telefono: '',
    codigoPais: '+598',
    sociedadMedica: '',
    contactoEmergencia: '',
    contactoEmergenciaTelefono: '',
    codigoPaisEmergencia: '+598',
    codigoDescuento: ''
  });
  const [accepted, setAccepted] = useState({ reglamento: false, terminosPago: false });
const [carnetFile, setCarnetFile] = useState(null);
const [carnetError, setCarnetError] = useState('');
  const [acordeonPago, setAcordeonPago] = useState('tarjetas'); // 'tarjetas' | 'efectivo'
  const [metodoSeleccionado, setMetodoSeleccionado] = useState('');
  const [error, setError] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);
  const [descuentoAplicado, setDescuentoAplicado] = useState(null);
  const [errorDescuento, setErrorDescuento] = useState('');
  const [cargandoDescuento, setCargandoDescuento] = useState(false);
  const router = useRouter();

  const PRECIO_BASE = 1850;
  const totalAPagar = descuentoAplicado
    ? Math.round(PRECIO_BASE * (1 - descuentoAplicado.porcentaje / 100))
    : PRECIO_BASE;
  const fmt = (n) => n.toLocaleString('es-UY');

  const aplicarDescuento = async () => {
    const codigo = formData.codigoDescuento.trim().toUpperCase();
    if (!codigo) return;

    setCargandoDescuento(true);
    setErrorDescuento('');

    try {
      const res = await fetch('/api/descuentos/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo })
      });

      const data = await res.json();

      if (res.ok) {
        const precioOriginal = 1850;
        const descuento = data.porcentaje;
        const total = Math.round(precioOriginal * (1 - descuento / 100));

        setDescuentoAplicado({
          codigo,
          porcentaje: descuento,
          totalFormateado: total.toLocaleString('es-UY')
        });
      } else {
        setErrorDescuento(data.error || 'Código inválido');
        setDescuentoAplicado(null);
      }
    } catch (err) {
      setErrorDescuento('Error al validar código');
      setDescuentoAplicado(null);
    } finally {
      setCargandoDescuento(false);
    }
  };

  const handleDataNext = (e) => {
    e.preventDefault();
    const nuevosErrores = {};

    if (!formData.nombre.trim()) nuevosErrores.nombre = 'Ingresa tu nombre completo.';
    if (!formData.cedula.trim()) nuevosErrores.cedula = 'Ingresa tu cédula de identidad.';
    else if (!/^[0-9.-]+$/.test(formData.cedula)) {
      nuevosErrores.cedula = 'La cédula solo puede contener números, puntos y guiones.';
    }
    if (!formData.email.trim()) {
      nuevosErrores.email = 'Debes ingresar una dirección de correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nuevosErrores.email = 'No se aceptó ese correo. Debes ingresar una dirección de correo electrónico válida (ej: nombre@dominio.com).';
    }
    if (!formData.telefono.trim()) {
      nuevosErrores.telefono = 'Ingresa tu número de teléfono.';
    } else if (!/^[0-9]+$/.test(formData.telefono)) {
      nuevosErrores.telefono = 'El teléfono solo puede contener números.';
    }
    if (!formData.sociedadMedica.trim()) nuevosErrores.sociedadMedica = 'Ingresa tu sociedad médica.';
    if (!formData.contactoEmergencia.trim()) nuevosErrores.contactoEmergencia = 'Ingresa el nombre del contacto de emergencia.';
    if (!formData.contactoEmergenciaTelefono.trim()) nuevosErrores.contactoEmergenciaTelefono = 'Ingresa el teléfono del contacto de emergencia.';
    else if (!/^[0-9]+$/.test(formData.contactoEmergenciaTelefono)) {
      nuevosErrores.contactoEmergenciaTelefono = 'El teléfono solo puede contener números.';
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      setError('Revisá los campos marcados en rojo.');
      return;
    }
    setError('');
    setStep(3);
  };

  const handleComprar = async () => {
    if (!metodoSeleccionado) {
      setError('Debes seleccionar un método de pago para confirmar la inscripción.');
      return;
    }
    if (!accepted.terminosPago) {
      setError('Debes aceptar los términos y condiciones.');
      return;
    }
    if (!carnetFile) {
      setError('Debes adjuntar tu carnet de aptitud física.');
      return;
    }

    setCargando(true);
    setError('');

    // Convertir archivo a base64
    const carnetBase64 = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(carnetFile);
    });

    const formDataToSend = new FormData();
    formDataToSend.append('nombre', formData.nombre);
    formDataToSend.append('cedula', formData.cedula);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('telefono', formData.telefono);
    formDataToSend.append('codigoPais', formData.codigoPais);
    formDataToSend.append('sociedadMedica', formData.sociedadMedica);
    formDataToSend.append('contactoEmergencia', formData.contactoEmergencia);
    formDataToSend.append('contactoEmergenciaTelefono', formData.contactoEmergenciaTelefono);
    formDataToSend.append('codigoPaisEmergencia', formData.codigoPaisEmergencia);
    formDataToSend.append('carnetFile', carnetBase64);
    formDataToSend.append('metodoDetallado', metodoSeleccionado);
    formDataToSend.append('codigoDescuento', formData.codigoDescuento);

    const res = await fetch('/api/comprar', {
      method: 'POST',
      body: formDataToSend
    });
    if (res.ok) router.push('/confirmacion');
    else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Error al procesar la inscripción.');
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header azul de la web */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex justify-between items-center sticky top-0 z-20">
        <Link href="/" className="flex items-center gap-2.5 text-slate-700 hover:text-sky-600 font-bold text-sm">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center text-white text-xs">
            🏊
          </div>
          <span>Travesía Isla Gorriti</span>
        </Link>
        <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-sky-600">
          ← Volver al inicio
        </Link>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Stepper numérico en nuestra estética azul */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[
            { num: 1, label: 'Deslinde' },
            { num: 2, label: 'Tus datos' },
            { num: 3, label: 'Pago' },
          ].map((item, i) => {
            const activo = item.num === step;
            const hecho = item.num < step;
            return (
              <div key={i} className="flex items-center">
                {i > 0 && <div className={`w-8 sm:w-16 h-[2px] ${hecho || activo ? 'bg-sky-500' : 'bg-slate-200'}`} />}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold transition">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center ${activo ? 'bg-sky-500 text-white shadow' : hecho ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {hecho ? '✓' : item.num}
                  </div>
                  <span className={activo ? 'text-sky-600' : 'text-slate-400'}>{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Paso 1: Reglamento */}
        {step === 1 && (
          <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-card border border-slate-100 p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Deslinde y Reglamento</h1>
            <p className="text-slate-500 text-sm mb-6">Por favor lee y acepta las condiciones para continuar.</p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-1.5 mb-6">
              <p className="font-bold text-amber-950">⚠️ Recordatorios:</p>
              <p>• Debes presentar certificado de aptitud física el día del evento.</p>
              <p>• Concentración 05:45 hs en Muelle del Puerto de Punta del Este.</p>
              <p>• Reembolsos hasta el 5 de enero de 2027.</p>
            </div>

            <a
              href="LINK_DESLINDE"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-sky-50 text-sky-700 font-bold py-3.5 rounded-xl border border-sky-200 hover:bg-sky-100 transition mb-6 text-sm"
            >
              📄 Descargar Deslinde de Responsabilidad (PDF)
            </a>

            <div className="space-y-4 mb-6">
              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl border border-slate-100 hover:bg-slate-50">
                <input type="checkbox" className="w-5 h-5 mt-0.5 accent-sky-600 shrink-0" onChange={(e) => setAccepted({...accepted, reglamento: e.target.checked})} />
                <span className="text-xs sm:text-sm text-slate-700">Descargué, leí y acepto el <strong>reglamento</strong> y deslinde de responsabilidad.</span>
              </label>

              {/* Subida de carnet de aptitud física */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <label className="block text-sm font-bold text-slate-700 mb-3">📋 Adjuntar carnet de aptitud física <span className="text-red-500">*</span></label>
                <div className={`border-2 border-dashed rounded-xl p-6 text-center transition ${carnetFile ? 'border-sky-500 bg-sky-50' : 'border-slate-300 hover:border-sky-400'}`}>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="absolute w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          setCarnetError('El archivo no puede superar 5MB');
                          setCarnetFile(null);
                          return;
                        }
                        if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
                          setCarnetError('Solo se permiten imágenes (JPG, PNG) o PDF');
                          setCarnetFile(null);
                          return;
                        }
                        setCarnetError('');
                        setCarnetFile(file);
                      }
                    }}
                  />
                  {carnetFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="w-12 h-12 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-left">
                        <p className="font-semibold text-slate-800">{carnetFile.name}</p>
                        <p className="text-xs text-slate-500">{(carnetFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <svg className="w-12 h-12 mx-auto text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="mt-2 text-slate-600">Haz clic o arrastra tu archivo aquí</p>
                      <p className="text-xs text-slate-400">JPG, PNG o PDF · Máx. 5MB</p>
                    </div>
                  )}
                </div>
                {carnetError && <p className="text-red-600 text-xs font-semibold mt-2">{carnetError}</p>}
                {!carnetFile && !carnetError && <p className="text-red-600 text-xs font-semibold mt-2">Debes adjuntar tu carnet de aptitud física para continuar</p>}
              </div>
            </div>

            <button
              disabled={!accepted.reglamento || !carnetFile}
              onClick={() => setStep(2)}
              className="w-full bg-sky-500 text-white py-4 rounded-xl font-extrabold text-base shadow-cta hover:bg-sky-400 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition"
            >
              Continuar a tus datos
            </button>
          </div>
        )}

        {/* Paso 2: Datos */}
        {step === 2 && (
          <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-card border border-slate-100 p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Tus Datos</h1>
            <p className="text-slate-500 text-sm mb-6">Ingresa la información del participante.</p>

            {error && <p className="bg-red-50 text-red-600 text-xs font-semibold p-3 rounded-xl border border-red-100 mb-4">{error}</p>}

            <form onSubmit={handleDataNext} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nombre completo <span className="text-red-500">*</span>
                </label>
                <input
                  placeholder="Ej: Juan Pérez"
                  className={`w-full border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.nombre ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                  value={formData.nombre}
                  onChange={e => { setFormData({...formData, nombre: e.target.value}); if (errores.nombre) setErrores({...errores, nombre: undefined}); }}
                />
                {errores.nombre && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.nombre}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Cédula de identidad <span className="text-red-500">*</span>
                </label>
                <input
                  placeholder="Ej: 1.234.567-8"
                  className={`w-full border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.cedula ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                  value={formData.cedula}
                  onChange={e => { setFormData({...formData, cedula: e.target.value}); if (errores.cedula) setErrores({...errores, cedula: undefined}); }}
                />
                {errores.cedula && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.cedula}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="correo@ejemplo.com"
                  className={`w-full border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.email ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                  value={formData.email}
                  onChange={e => { setFormData({...formData, email: e.target.value}); if (errores.email) setErrores({...errores, email: undefined}); }}
                />
                {errores.email
                  ? <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.email}</p>
                  : <p className="text-[11px] text-slate-400 mt-1">Enviaremos la confirmación a este correo</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Teléfono móvil <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <select
                    className="w-24 border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm border-slate-300 bg-white"
                    value={formData.codigoPais}
                    onChange={e => setFormData({...formData, codigoPais: e.target.value})}
                  >
                    <option value="+598">+598 UY</option>
                    <option value="+54">+54 AR</option>
                    <option value="+55">+55 BR</option>
                    <option value="+56">+56 CL</option>
                    <option value="+51">+51 PE</option>
                    <option value="+57">+57 CO</option>
                    <option value="+1">+1 US/CA</option>
                    <option value="+34">+34 ES</option>
                  </select>
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="Ej: 099123456"
                    className={`flex-1 border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.telefono ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                    value={formData.telefono}
                    onChange={e => {
                      const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                      setFormData({...formData, telefono: soloNumeros});
                      if (errores.telefono) setErrores({...errores, telefono: undefined});
                    }}
                  />
                </div>
                {errores.telefono && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.telefono}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Sociedad médica <span className="text-red-500">*</span>
                </label>
                <input
                  placeholder="Ej: Círculo Católico, COMERO, etc."
                  className={`w-full border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.sociedadMedica ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                  value={formData.sociedadMedica}
                  onChange={e => { setFormData({...formData, sociedadMedica: e.target.value}); if (errores.sociedadMedica) setErrores({...errores, sociedadMedica: undefined}); }}
                />
                {errores.sociedadMedica && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.sociedadMedica}</p>}
              </div>
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 text-red-500">Contacto de emergencia (obligatorio)</p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nombre completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    placeholder="Ej: María González"
                    className={`w-full border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.contactoEmergencia ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                    value={formData.contactoEmergencia}
                    onChange={e => { setFormData({...formData, contactoEmergencia: e.target.value}); if (errores.contactoEmergencia) setErrores({...errores, contactoEmergencia: undefined}); }}
                  />
                  {errores.contactoEmergencia && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.contactoEmergencia}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Teléfono con característica <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-3">
                    <select
                      className="w-24 border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm border-slate-300 bg-white"
                      value={formData.codigoPaisEmergencia || '+598'}
                      onChange={e => setFormData({...formData, codigoPaisEmergencia: e.target.value})}
                    >
                      <option value="+598">+598 UY</option>
                      <option value="+54">+54 AR</option>
                      <option value="+55">+55 BR</option>
                      <option value="+56">+56 CL</option>
                      <option value="+51">+51 PE</option>
                      <option value="+57">+57 CO</option>
                      <option value="+1">+1 US/CA</option>
                      <option value="+34">+34 ES</option>
                    </select>
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="Ej: 099123456"
                      className={`flex-1 border p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm ${errores.contactoEmergenciaTelefono ? 'border-red-400 bg-red-50/40' : 'border-slate-300'}`}
                      value={formData.contactoEmergenciaTelefono}
                      onChange={e => {
                        const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                        setFormData({...formData, contactoEmergenciaTelefono: soloNumeros});
                        if (errores.contactoEmergenciaTelefono) setErrores({...errores, contactoEmergenciaTelefono: undefined});
                      }}
                    />
                  </div>
                  {errores.contactoEmergenciaTelefono && <p className="text-red-600 text-xs font-semibold mt-1.5">{errores.contactoEmergenciaTelefono}</p>}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setStep(1)} className="flex-1 bg-slate-100 text-slate-700 py-3.5 rounded-xl font-bold text-sm hover:bg-slate-200">
                  Volver
                </button>
                <button type="submit" className="flex-1 bg-sky-500 text-white py-3.5 rounded-xl font-extrabold text-sm shadow-cta hover:bg-sky-400">
                  Continuar al pago
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Paso 3: Selección de Pago con NUESTRA ESTÉTICA AZUL/SLATE + Menú desplegable y logos */}
        {step === 3 && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Columna 1: Menús desplegables de métodos de pago */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 mb-1">Selecciona la forma de pago</h2>
              <p className="text-slate-500 text-sm mb-4">Elige la opción que prefieras para completar tu inscripción.</p>

              {/* Código de descuento */}
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  ¿Tienes un código de invitación/descuento?
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Ej: INVITADO50, ORGANIZADOR100"
                    className="flex-1 border border-slate-300 p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm uppercase"
                    value={formData.codigoDescuento}
                    onChange={(e) => {
                      setFormData({...formData, codigoDescuento: e.target.value.toUpperCase()});
                      if (descuentoAplicado) setDescuentoAplicado(null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={aplicarDescuento}
                    disabled={!formData.codigoDescuento.trim() || cargandoDescuento}
                    className="px-4 py-3.5 bg-sky-500 text-white rounded-xl font-bold text-sm hover:bg-sky-400 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                  >
                    {cargandoDescuento ? '...' : 'Aplicar'}
                  </button>
                </div>
                {descuentoAplicado && (
                  <p className="mt-2 text-sm font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                    ✓ ¡Código aplicado! Descuento del {descuentoAplicado.porcentaje}% — Total: ${descuentoAplicado.totalFormateado}
                  </p>
                )}
                {errorDescuento && (
                  <p className="mt-2 text-sm font-semibold text-red-600">{errorDescuento}</p>
                )}
              </div>

              {/* Acordeón 1: Tarjetas */}
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAcordeonPago(acordeonPago === 'tarjetas' ? '' : 'tarjetas')}
                  className="w-full p-5 flex justify-between items-center text-left font-bold text-slate-800 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center text-sm">💳</span>
                    <span>Tarjetas de débito, prepago y crédito</span>
                  </span>
                  <span className="text-lg font-bold text-sky-600">{acordeonPago === 'tarjetas' ? '▲' : '▼'}</span>
                </button>

                {acordeonPago === 'tarjetas' && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-3">
                    {/* Opción Tarjetas Locales con SVGs de logos */}
                    <label className={`flex items-start gap-4 p-4 bg-white rounded-xl border cursor-pointer transition ${metodoSeleccionado === 'tarjetas_locales' ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input
                        type="radio"
                        name="metodo"
                        value="tarjetas_locales"
                        checked={metodoSeleccionado === 'tarjetas_locales'}
                        onChange={(e) => setMetodoSeleccionado(e.target.value)}
                        className="w-5 h-5 mt-1 accent-sky-600 shrink-0"
                      />
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-sm mb-2">Tarjetas de crédito o débito</p>
                        {/* Logos de marcas */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="h-6 px-2 bg-blue-900 text-white font-black text-[10px] rounded tracking-widest italic flex items-center">VISA</span>
                          <span className="h-6 px-2 bg-red-600 text-white font-bold text-[10px] rounded flex items-center gap-0.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block -mr-1 opacity-90"></span>
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block opacity-90"></span>
                            Mastercard
                          </span>
                          <span className="h-6 px-2 bg-sky-600 text-white font-extrabold text-[9px] rounded tracking-wider flex items-center">AMEX</span>
                          <span className="h-6 px-2 bg-blue-800 text-white font-extrabold text-[10px] rounded italic flex items-center">OCA</span>
                          <span className="h-6 px-2 bg-slate-700 text-white font-bold text-[9px] rounded flex items-center tracking-wide">Diners</span>
                        </div>
                      </div>
                    </label>

                    {/* Opción MercadoPago */}
                    <label className={`flex items-start gap-4 p-4 bg-white rounded-xl border cursor-pointer transition ${metodoSeleccionado === 'mercadopago_tarjeta' ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input
                        type="radio"
                        name="metodo"
                        value="mercadopago_tarjeta"
                        checked={metodoSeleccionado === 'mercadopago_tarjeta'}
                        onChange={(e) => setMetodoSeleccionado(e.target.value)}
                        className="w-5 h-5 mt-1 accent-sky-600 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-slate-800 text-sm mb-1 flex items-center gap-2">
                          <span className="px-2 h-6 bg-sky-400 text-white font-black text-[10px] rounded flex items-center shadow-sm">MercadoPago</span>
                          <span className="px-2 py-0.5 bg-sky-100 text-sky-700 text-[10px] font-extrabold rounded-full uppercase">Recomendado</span>
                        </p>
                        <p className="text-xs text-slate-500">Paga en cuotas con tu cuenta o tarjeta registrada en MercadoPago.</p>
                      </div>
                    </label>

                    <p className="text-[11px] text-slate-400 italic">
                      * MercadoPago: Para cuentas fuera de Uruguay deberás seleccionar la opción "Sin Cuenta".
                    </p>
                  </div>
                )}
              </div>

              {/* Acordeón 2: Efectivo */}
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAcordeonPago(acordeonPago === 'efectivo' ? '' : 'efectivo')}
                  className="w-full p-5 flex justify-between items-center text-left font-bold text-slate-800 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">💵</span>
                    <span>Pago en efectivo (Redes de cobranza)</span>
                  </span>
                  <span className="text-lg font-bold text-sky-600">{acordeonPago === 'efectivo' ? '▲' : '▼'}</span>
                </button>

                {acordeonPago === 'efectivo' && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-3">
                    <label className={`flex items-center gap-4 p-4 bg-white rounded-xl border cursor-pointer transition ${metodoSeleccionado === 'abitab' ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input
                        type="radio"
                        name="metodo"
                        value="abitab"
                        checked={metodoSeleccionado === 'abitab'}
                        onChange={(e) => setMetodoSeleccionado(e.target.value)}
                        className="w-5 h-5 accent-sky-600 shrink-0"
                      />
                      <div className="flex items-center gap-3">
                        <span className="px-3 h-6 bg-red-600 text-white font-extrabold text-[11px] rounded-md shadow-sm flex items-center tracking-wide">Abitab</span>
                        <span className="text-xs text-slate-600 font-medium">Pago en cualquier sucursal Abitab del país</span>
                      </div>
                    </label>

                    <label className={`flex items-center gap-4 p-4 bg-white rounded-xl border cursor-pointer transition ${metodoSeleccionado === 'redpagos' ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input
                        type="radio"
                        name="metodo"
                        value="redpagos"
                        checked={metodoSeleccionado === 'redpagos'}
                        onChange={(e) => setMetodoSeleccionado(e.target.value)}
                        className="w-5 h-5 accent-sky-600 shrink-0"
                      />
                      <div className="flex items-center gap-3">
                        <span className="px-3 h-6 bg-blue-700 text-white font-extrabold text-[11px] rounded-md shadow-sm flex items-center tracking-wide">Redpagos</span>
                        <span className="text-xs text-slate-600 font-medium">Pago en cualquier local Redpagos del país</span>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Columna 2: Resumen en nuestra estética azul marino */}
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-card border border-slate-100 p-6 sticky top-20">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4 pb-3 border-b border-slate-100">Resumen de la compra</h3>

              <div className="bg-slate-50 rounded-xl p-4 mb-5 space-y-1 text-xs text-slate-600 border border-slate-100">
                <p className="font-bold text-slate-800 text-sm">{formData.nombre || 'Nombre'}</p>
                <p>CI: {formData.cedula}</p>
                <p>Email: {formData.email}</p>
                <p>Tel: {formData.codigoPais} {formData.telefono}</p>
                <p>Soc. Médica: {formData.sociedadMedica || '-'}</p>
                <p>Emergencia: {formData.contactoEmergencia || '-'} - {formData.codigoPaisEmergencia} {formData.contactoEmergenciaTelefono || '-'}</p>
              </div>

              <div className="space-y-2.5 text-sm mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Inscripción (1 ticket)</span>
                  <span className="font-semibold text-slate-800">$ {fmt(PRECIO_BASE)}</span>
                </div>
                {descuentoAplicado && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Cupón {descuentoAplicado.codigo} (-{descuentoAplicado.porcentaje}%)</span>
                    <span className="font-semibold">- $ {fmt(PRECIO_BASE - totalAPagar)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Cargo de servicio</span>
                  <span className="font-semibold text-emerald-600">$ 0</span>
                </div>
                <div className="flex justify-between text-slate-900 text-base font-extrabold pt-3 border-t border-slate-100">
                  <span>Total a pagar</span>
                  <span className={`text-xl ${descuentoAplicado ? 'text-emerald-600' : 'text-sky-600'}`}>$ {fmt(totalAPagar)}</span>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-600">
                  <input
                    type="checkbox"
                    className="w-4 h-4 mt-0.5 accent-sky-600 shrink-0"
                    checked={accepted.terminosPago}
                    onChange={(e) => setAccepted({...accepted, terminosPago: e.target.checked})}
                  />
                  <span>
                    Acepto los <strong className="text-sky-600">términos y condiciones</strong> del evento y la política de privacidad.
                  </span>
                </label>

                {error && <p className="bg-red-50 text-red-600 text-xs font-semibold p-3 rounded-xl border border-red-100">{error}</p>}
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleComprar}
                  disabled={cargando}
                  className="w-full bg-sky-500 hover:bg-sky-400 text-white font-extrabold py-4 rounded-xl shadow-cta transition text-base disabled:bg-slate-300"
                >
                  {cargando ? 'Procesando...' : 'Confirmar inscripción'}
                </button>
                <button type="button" onClick={() => setStep(2)} className="w-full text-slate-500 hover:text-slate-700 text-xs font-semibold py-1">
                  ← Modificar mis datos
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
