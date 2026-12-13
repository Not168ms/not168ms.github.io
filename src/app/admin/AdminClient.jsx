'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Html5Qrcode } from 'html5-qrcode';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const ESTADOS = {
  PAGADO: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  PENDIENTE: 'bg-amber-100 text-amber-700 border-amber-200',
  REEMBOLSADO: 'bg-red-100 text-red-700 border-red-200',
};

const COLORS = ['#0ea5e9', '#fbbf24', '#ef4444', '#22c55e', '#a855f7', '#ec4899'];

export default function AdminClient({ comprasIniciales, total, cupoMaximo, descuentosIniciales }) {
  const [compras, setCompras] = useState(comprasIniciales);
  const [descuentos, setDescuentos] = useState(descuentosIniciales);
  const [showModal, setShowModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scannedUser, setScannedUser] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [filtro, setFiltro] = useState('TODOS');
  const [form, setForm] = useState({
    nombre: '', cedula: '', email: '', telefono: '',
    codigoPais: '+598', sociedadMedica: '',
    contactoEmergencia: '', contactoEmergenciaTelefono: '', codigoPaisEmergencia: '+598',
    estadoPago: 'PAGADO', carnetFile: ''
  });
  const [qrScannedCount, setQrScannedCount] = useState(0);
  const [activeTab, setActiveTab] = useState('inscripciones'); // 'inscripciones' | 'descuentos' | 'estadisticas'
  const [nuevoDescuento, setNuevoDescuento] = useState({ codigo: '', porcentaje: 50, maxUsos: '' });
  const [creandoDescuento, setCreandoDescuento] = useState(false);
  const [eliminandoDescuento, setEliminandoDescuento] = useState(null);
  const router = useRouter();
  const scannerRef = useRef(null);
  const html5QrcodeRef = useRef(null);

  useEffect(() => {
    const pagados = compras.filter(c => c.estadoPago === 'PAGADO').length;
    const pendientes = compras.filter(c => c.estadoPago === 'PENDIENTE').length;
    const escaneados = compras.filter(c => c.qrEscaneado).length;
    setQrScannedCount(escaneados);
  }, [compras]);

  const startScanner = async () => {
    setCameraError(null);
    try {
      const html5Qrcode = new Html5Qrcode('reader');
      html5QrcodeRef.current = html5Qrcode;

      // Solicitar cámara trasera por defecto (environment)
      const cameras = await Html5Qrcode.getCameras();
      const backCamera = cameras.find(c => c.label.toLowerCase().includes('back') || c.label.toLowerCase().includes('trasera') || c.label.toLowerCase().includes('rear')) || cameras[0];

      await html5Qrcode.start(
        backCamera?.id || { facingMode: 'environment' },
        {
          fps: 10,
          // Marco cuadrado fijo independiente de la resolución del video
          qrbox: (viewfinderW, viewfinderH) => {
            const minDim = Math.min(viewfinderW, viewfinderH);
            const side = Math.min(Math.floor(minDim * 0.7), 240);
            return { width: side, height: side };
          }
        },
        onScanSuccess,
        onScanError
      );
      setScanning(true);
    } catch (err) {
      console.error('Error starting scanner:', err);
      setCameraError('No se pudo acceder a la cámara. Verificá que diste permisos y probá recargar la página.');
      setShowScanner(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      try {
        await html5QrcodeRef.current.stop();
      } catch (e) {}
      html5QrcodeRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    if (showScanner && !scanning) {
      startScanner();
    }
    return () => {
      stopScanner();
    };
  }, [showScanner]);

  async function onScanSuccess(decodedText) {
    // Detener el escáner inmediatamente al detectar un código
    await stopScanner();
    setShowScanner(false);

    try {
      const res = await fetch(`/api/admin/verificar?id=${decodedText}`);
      if (res.ok) {
        const user = await res.json();
        setScannedUser(user);

        // Marcar como escaneado si no lo estaba
        if (!user.qrEscaneado) {
          await fetch('/api/admin/escanear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: user.id })
          });
          setCompras(compras.map(c => c.id === user.id ? { ...c, qrEscaneado: true } : c));
        }
      } else {
        alert('Código inválido o participante no encontrado');
      }
    } catch (err) {
      alert('Error al verificar código');
    }
  }

  function onScanError(err) {
    // Errores de escaneo (silenciosos - son normales mientras no detecta)
  }

  const closeScanner = () => {
    stopScanner();
    setShowScanner(false);
    setScannedUser(null);
    setCameraError(null);
  };

  const handleManualAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/registrar', {
      method: 'POST',
      body: JSON.stringify(form),
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      setShowModal(false);
      setForm({
        nombre: '', cedula: '', email: '', telefono: '',
        codigoPais: '+598', sociedadMedica: '',
        contactoEmergencia: '', contactoEmergenciaTelefono: '', codigoPaisEmergencia: '+598',
        estadoPago: 'PAGADO', carnetFile: ''
      });
      window.location.reload();
    } else {
      alert('Error al registrar participante');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    const res = await fetch('/api/admin/actualizar', {
      method: 'PUT',
      body: JSON.stringify({ id, estadoPago: newStatus }),
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      setCompras(compras.map(c => c.id === id ? { ...c, estadoPago: newStatus } : c));
      router.refresh();
    } else {
      alert('Error al cambiar estado');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar este participante? Esta acción no se puede deshacer.')) {
      const res = await fetch(`/api/admin/eliminar?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCompras(compras.filter(c => c.id !== id));
        router.refresh();
      } else {
        alert('Error al eliminar');
      }
    }
  };

  const exportCSV = () => {
    const headers = 'Nombre,Cedula,Email,Telefono,CodigoPais,SociedadMedica,ContactoEmergencia,ContactoEmergenciaTelefono,CodigoPaisEmergencia,Estado,Metodo,Fecha,QREscaneado\n';
    const rows = compras.map(c =>
      `"${c.nombre}","${c.cedula}","${c.email}","${c.codigoPais} ${c.telefono}","${c.sociedadMedica}","${c.contactoEmergencia}","${c.codigoPaisEmergencia} ${c.contactoEmergenciaTelefono}","${c.estadoPago}","${c.metodoPago}","${new Date(c.fechaCompra).toLocaleString('es-UY')}","${c.qrEscaneado ? 'SI' : 'NO'}"`
    ).join('\n');
    const blob = new Blob(['﻿' + headers + rows], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inscripciones-travesia.csv';
    a.click();
  };

  const handleDescuentoChange = async (id, field, value) => {
    const updated = descuentos.map(d => d.id === id ? { ...d, [field]: value } : d);
    setDescuentos(updated);
    const res = await fetch('/api/admin/descuentos', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, [field]: value })
    });
    if (!res.ok) alert('Error al actualizar código de descuento');
  };

  const handleDescuentoToggle = async (id) => {
    const desc = descuentos.find(d => d.id === id);
    if (!desc) return;
    const updated = descuentos.map(d => d.id === id ? { ...d, activo: !d.activo } : d);
    setDescuentos(updated);
    const res = await fetch('/api/admin/descuentos', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, activo: !desc.activo })
    });
    if (!res.ok) alert('Error al actualizar código de descuento');
  };

  const handleCrearDescuento = async (e) => {
    e.preventDefault();
    const codigo = nuevoDescuento.codigo.trim().toUpperCase();
    if (!codigo) {
      alert('Ingresa un código');
      return;
    }
    setCreandoDescuento(true);
    try {
      const res = await fetch('/api/admin/descuentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo,
          porcentaje: parseInt(nuevoDescuento.porcentaje),
          maxUsos: nuevoDescuento.maxUsos ? parseInt(nuevoDescuento.maxUsos) : null
        })
      });
      if (res.ok) {
        const creado = await res.json();
        setDescuentos([creado, ...descuentos]);
        setNuevoDescuento({ codigo: '', porcentaje: 50, maxUsos: '' });
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Error al crear el código de descuento');
      }
    } catch {
      alert('Error al crear el código de descuento');
    } finally {
      setCreandoDescuento(false);
    }
  };

  const handleEliminarDescuento = async (id, codigo) => {
    if (!confirm(`¿Eliminar el código "${codigo}"? Los inscriptos ya no podrán usarlo. Esta acción no se puede deshacer.`)) return;
    setEliminandoDescuento(id);
    try {
      const res = await fetch(`/api/admin/descuentos?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDescuentos(descuentos.filter(d => d.id !== id));
      } else {
        alert('Error al eliminar el código de descuento');
      }
    } catch {
      alert('Error al eliminar el código de descuento');
    } finally {
      setEliminandoDescuento(null);
    }
  };

  const filtradas = filtro === 'TODOS' ? compras : compras.filter(c => c.estadoPago === filtro);
  const porcentaje = Math.min(100, Math.round((total / cupoMaximo) * 100));

  // Datos para gráficos y cálculos financieros
  const precioBase = 1850;
  const pagadosCompras = compras.filter(c => c.estadoPago === 'PAGADO');
  const pagados = pagadosCompras.length;
  const pendientes = compras.filter(c => c.estadoPago === 'PENDIENTE').length;
  const reembolsados = compras.filter(c => c.estadoPago === 'REEMBOLSADO').length;
  const listaEspera = Math.max(0, compras.length - cupoMaximo);

  const recaudadoTotal = pagadosCompras.reduce((acc, c) => {
    if (!c.codigoDescuentoUsado) return acc + precioBase;
    const d = descuentos.find(desc => desc.codigo === c.codigoDescuentoUsado);
    const porcentajeDesc = d ? d.porcentaje : (c.codigoDescuentoUsado.includes('50') ? 50 : (c.codigoDescuentoUsado.includes('100') ? 100 : 0));
    return acc + Math.round(precioBase * (1 - porcentajeDesc / 100));
  }, 0);

  const comision = Math.round(recaudadoTotal * 0.10); // 10% IVA incluido
  const netoOrganizador = recaudadoTotal - comision; // 90%
  const ventasPrecioFull = pagadosCompras.filter(c => !c.codigoDescuentoUsado).length;
  const ventasConDescuento = pagadosCompras.filter(c => c.codigoDescuentoUsado).length;

  const chartDataPie = [
    { name: 'Confirmados (PAGADO)', value: pagados, color: '#0ea5e9' },
    { name: 'Pendientes', value: pendientes, color: '#fbbf24' },
    { name: 'Reembolsados', value: reembolsados, color: '#ef4444' },
    { name: 'Lista de espera', value: listaEspera, color: '#64748b' },
  ].filter(d => d.value > 0);

  const chartDataBar = [
    { name: 'Vendidos', value: pagados, color: '#0ea5e9' },
    { name: 'Lista espera', value: listaEspera, color: '#fbbf24' },
    { name: 'Disponibles', value: Math.max(0, cupoMaximo - pagados), color: '#22c55e' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">Gestión de inscripciones</h1>
            <p className="text-slate-500 text-xs sm:text-sm">Travesía Isla Gorriti · 9 de enero 2027</p>
          </div>
          <Link href="/" className="self-start sm:self-auto bg-white border border-slate-300 text-slate-700 px-3.5 py-2 rounded-xl font-bold hover:bg-slate-50 transition text-xs sm:text-sm">
            ← Volver al inicio
          </Link>
        </div>

        {/* Tabs de navegación */}
        <div className="flex overflow-x-auto no-scrollbar gap-1 sm:gap-2 mb-6 border-b border-slate-200 -mx-3 px-3 sm:mx-0 sm:px-0">
          {[
            { key: 'inscripciones', label: '👥 Inscripciones' },
            { key: 'descuentos', label: '🎫 Descuentos' },
            { key: 'estadisticas', label: '📊 Estadísticas' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3.5 sm:px-5 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm border-b-2 transition whitespace-nowrap shrink-0 ${
                activeTab === t.key
                  ? 'border-sky-500 text-sky-600 bg-sky-50'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* PESTAÑA: INSCRIPCIONES */}
        {activeTab === 'inscripciones' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-3.5 sm:p-5">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Inscriptos confirmados</p>
                <p className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">{pagados}<span className="text-sm sm:text-lg text-slate-400 font-bold">/{cupoMaximo}</span></p>
                <div className="h-2 sm:h-2.5 bg-slate-100 rounded-full mt-2 sm:mt-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-full transition-all" style={{ width: `${porcentaje}%` }} />
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-3.5 sm:p-5">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Lugares disponibles</p>
                <p className="text-2xl sm:text-4xl font-extrabold text-sky-600 mt-1">{Math.max(0, cupoMaximo - pagados)}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-3.5 sm:p-5">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Check-in (QR)</p>
                <p className="text-2xl sm:text-4xl font-extrabold text-emerald-600 mt-1">{qrScannedCount}</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1">{pagados > 0 ? Math.round((qrScannedCount / pagados) * 100) : 0}% de confirmados</p>
              </div>
              <div className="col-span-2 lg:col-span-1 bg-white rounded-2xl shadow-card border border-slate-100 p-3.5 sm:p-5 flex flex-col justify-between">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Acciones rápidas</p>
                <div className="flex flex-col gap-2">
                  <button onClick={() => setShowScanner(true)} className="w-full bg-blue-900 text-white px-2 py-2 rounded-xl font-bold text-xs hover:bg-blue-800 shadow-cta transition flex items-center justify-center gap-1.5">
                    <span>📷</span> Escanear QR
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setShowModal(true)} className="bg-sky-500 text-white px-2 py-2 rounded-xl font-bold text-xs hover:bg-sky-400 shadow-cta transition flex items-center justify-center">
                      + Añadir
                    </button>
                    <button onClick={exportCSV} className="bg-emerald-600 text-white px-2 py-2 rounded-xl font-bold text-xs hover:bg-emerald-500 transition flex items-center justify-center">
                      ⬇ CSV
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div className="flex overflow-x-auto no-scrollbar gap-2 mb-4 pb-1 -mx-3 px-3 sm:mx-0 sm:px-0">
              {['TODOS', 'PAGADO', 'PENDIENTE', 'REEMBOLSADO'].map(f => (
                <button
                  key={f}
                  onClick={() => setFiltro(f)}
                  className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition ${
                    filtro === f ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f === 'TODOS' ? 'Todos' : f.charAt(0) + f.slice(1).toLowerCase()}
                  <span className="ml-1 opacity-60">({f === 'TODOS' ? compras.length : compras.filter(c => c.estadoPago === f).length})</span>
                </button>
              ))}
            </div>

            {/* Tabla - desktop */}
            <div className="hidden md:block bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="p-4">Nombre</th>
                    <th className="p-4">Cédula</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Teléfono</th>
                    <th className="p-4">Soc. Médica</th>
                    <th className="p-4">Emergencia</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">Fecha y Hora</th>
                    <th className="p-4">QR</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtradas.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="p-4 font-bold text-slate-900">
                        {c.nombre}
                        {c.codigoDescuentoUsado && (
                          <span className="ml-2 inline-flex items-center gap-1 bg-purple-100 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full text-[10px] font-bold align-middle" title={`Pagó con cupón: ${c.codigoDescuentoUsado}`}>
                            🎟️ {c.codigoDescuentoUsado}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-slate-600">{c.cedula}</td>
                      <td className="p-4 text-slate-600">{c.email}</td>
                      <td className="p-4 text-slate-600">{c.codigoPais} {c.telefono}</td>
                      <td className="p-4 text-slate-600 text-sm">{c.sociedadMedica}</td>
                      <td className="p-4 text-slate-600 text-sm">{c.contactoEmergencia} - {c.codigoPaisEmergencia} {c.contactoEmergenciaTelefono}</td>
                      <td className="p-4">
                        <select
                          value={c.estadoPago}
                          onChange={(e) => handleStatusChange(c.id, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer outline-none ${ESTADOS[c.estadoPago] || ''}`}
                        >
                          <option value="PENDIENTE">PENDIENTE</option>
                          <option value="PAGADO">PAGADO</option>
                          <option value="REEMBOLSADO">REEMBOLSADO</option>
                        </select>
                      </td>
                      <td className="p-4 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(c.fechaCompra).toLocaleString('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${c.qrEscaneado ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {c.qrEscaneado ? '✓' : '○'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDelete(c.id)} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100 transition">
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtradas.length === 0 && (
                    <tr><td colSpan="10" className="p-10 text-center text-slate-400">No hay inscripciones con este filtro</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Cards - mobile */}
            <div className="md:hidden space-y-3">
              {filtradas.map(c => (
                <div key={c.id} className="bg-white rounded-2xl shadow-card border border-slate-100 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-slate-900">
                        {c.nombre}
                        {c.codigoDescuentoUsado && (
                          <span className="ml-1.5 inline-flex items-center bg-purple-100 text-purple-700 border border-purple-200 px-1.5 py-0.5 rounded-full text-[9px] font-bold align-middle">
                            🎟️ {c.codigoDescuentoUsado}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">CI: {c.cedula}</p>
                    </div>
                    <select
                      value={c.estadoPago}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                      className={`text-[11px] font-bold px-2 py-1.5 rounded-lg border outline-none ${ESTADOS[c.estadoPago] || ''}`}
                    >
                      <option value="PENDIENTE">PENDIENTE</option>
                      <option value="PAGADO">PAGADO</option>
                      <option value="REEMBOLSADO">REEMBOLSADO</option>
                    </select>
                  </div>
                  <p className="text-sm text-slate-600">📧 {c.email}</p>
                  <p className="text-sm text-slate-600">📱 {c.codigoPais} {c.telefono}</p>
                  <p className="text-sm text-slate-600">🏥 {c.sociedadMedica}</p>
                  <p className="text-sm text-slate-600 mb-2">🆘 {c.contactoEmergencia} - {c.codigoPaisEmergencia} {c.contactoEmergenciaTelefono}</p>
                  <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500 font-medium">
                      🕒 {new Date(c.fechaCompra).toLocaleString('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      <span className={`ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${c.qrEscaneado ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {c.qrEscaneado ? '✓' : '○'}
                      </span>
                    </span>
                    <button onClick={() => handleDelete(c.id)} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100 transition">
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
              {filtradas.length === 0 && (
                <div className="bg-white rounded-2xl p-10 text-center text-slate-400 border border-slate-100">No hay inscripciones con este filtro</div>
              )}
            </div>

            {/* Modal añadir */}
            {showModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
                <div className="bg-white p-6 sm:p-8 rounded-2xl max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                  <h2 className="text-xl font-extrabold text-slate-900 mb-1">Añadir participante</h2>
                  <p className="text-sm text-slate-500 mb-5">Registro manual para pagos en efectivo o transferencia</p>
                  <form onSubmit={handleManualAdd} className="space-y-3">
                    <input required placeholder="Nombre completo *" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
                    <input required placeholder="Cédula *" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.cedula} onChange={e => setForm({...form, cedula: e.target.value})} />
                    <input required type="email" placeholder="Email *" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />

                    <div className="flex gap-3">
                      <select className="w-24 border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none bg-white" value={form.codigoPais} onChange={e => setForm({...form, codigoPais: e.target.value})}>
                        <option value="+598">+598 UY</option>
                        <option value="+54">+54 AR</option>
                        <option value="+55">+55 BR</option>
                        <option value="+56">+56 CL</option>
                        <option value="+51">+51 PE</option>
                        <option value="+57">+57 CO</option>
                        <option value="+1">+1 US/CA</option>
                        <option value="+34">+34 ES</option>
                      </select>
                      <input required placeholder="Teléfono *" className="flex-1 border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" inputMode="numeric" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value.replace(/[^0-9]/g, '')})} />
                    </div>

                    <input required placeholder="Sociedad médica *" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.sociedadMedica} onChange={e => setForm({...form, sociedadMedica: e.target.value})} />
                    <input required placeholder="Contacto de emergencia (nombre) *" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.contactoEmergencia} onChange={e => setForm({...form, contactoEmergencia: e.target.value})} />

                    <div className="flex gap-3">
                      <select className="w-24 border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none bg-white" value={form.codigoPaisEmergencia} onChange={e => setForm({...form, codigoPaisEmergencia: e.target.value})}>
                        <option value="+598">+598 UY</option>
                        <option value="+54">+54 AR</option>
                        <option value="+55">+55 BR</option>
                        <option value="+56">+56 CL</option>
                        <option value="+51">+51 PE</option>
                        <option value="+57">+57 CO</option>
                        <option value="+1">+1 US/CA</option>
                        <option value="+34">+34 ES</option>
                      </select>
                      <input required placeholder="Tel. emergencia *" className="flex-1 border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" inputMode="numeric" value={form.contactoEmergenciaTelefono} onChange={e => setForm({...form, contactoEmergenciaTelefono: e.target.value.replace(/[^0-9]/g, '')})} />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Estado de pago</label>
                      <select className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" value={form.estadoPago} onChange={e => setForm({...form, estadoPago: e.target.value})}>
                        <option value="PAGADO">PAGADO</option>
                        <option value="PENDIENTE">PENDIENTE</option>
                        <option value="REEMBOLSADO">REEMBOLSADO</option>
                      </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancelar</button>
                      <button type="submit" className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-400 shadow-cta transition">Guardar</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Scanner modal - Solo cámara, sin opción de archivo */}
            {showScanner && (
              <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white p-6 sm:p-8 rounded-2xl max-w-md w-full shadow-2xl text-center">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-extrabold text-slate-900">📷 Escanear código QR</h2>
                    <button onClick={closeScanner} className="text-slate-400 hover:text-slate-600 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100">×</button>
                  </div>

                  {/* Instrucciones visuales claras */}
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5">
                    <div className="flex items-center gap-2 text-blue-800 mb-2">
                      <span className="text-lg">📱</span>
                      <span className="font-bold text-sm">Cómo escanear:</span>
                    </div>
                    <ul className="text-sm text-blue-700 text-left space-y-1">
                      <li>• Apuntá la cámara al código QR del participante</li>
                      <li>• Mantené el celular estable</li>
                      <li>• El escáner se cierra solo al detectar el código</li>
                    </ul>
                  </div>

                  {/* Área de la cámara */}
                  <div className="relative mb-4">
                    <div id="reader" className="bg-slate-100 rounded-xl overflow-hidden [&_video]:w-full [&_video]:h-auto [&_video]:object-cover"></div>
                    {cameraError && (
                      <div className="absolute inset-0 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center p-4 m-2">
                        <div className="text-center text-red-700">
                          <p className="font-bold mb-1">⚠️ No se pudo acceder a la cámara</p>
                          <p className="text-sm">{cameraError}</p>
                          <button onClick={closeScanner} className="mt-3 text-red-600 underline text-sm">Cerrar</button>
                        </div>
                      </div>
                    )}
                    {!cameraError && !scanning && (
                      <div className="absolute inset-0 bg-slate-100/80 rounded-xl flex items-center justify-center">
                        <div className="text-center text-slate-500 p-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500 mx-auto mb-2"></div>
                          <p className="text-sm">Iniciando cámara...</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-400">El escáner se cerrará automáticamente al detectar un código válido</p>
                  <p className="text-xs text-sky-600 mt-1 font-medium">Escaneados en esta sesión: {qrScannedCount}</p>
                </div>
              </div>
            )}

            {/* Scanned user result modal */}
            {scannedUser && (
              <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white p-6 sm:p-8 rounded-2xl max-w-md w-full shadow-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">Participante verificado</h2>
                      <p className="text-sm text-slate-500">Código QR válido detectado</p>
                    </div>
                    <button onClick={closeScanner} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
                    <p className="text-sm font-bold text-emerald-800 flex items-center gap-2">
                      <span className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs">✓</span>
                      Código válido — Inscripción confirmada
                    </p>
                    {scannedUser.qrEscaneado && (
                      <p className="text-xs text-emerald-700 mt-1">✓ Este participante ya había hecho check-in</p>
                    )}
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-slate-500">Nombre:</span><span className="font-bold text-slate-900">{scannedUser.nombre}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Cédula:</span><span className="font-bold text-slate-900">{scannedUser.cedula}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Email:</span><span className="font-bold text-slate-900">{scannedUser.email}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Teléfono:</span><span className="font-bold text-slate-900">{scannedUser.codigoPais} {scannedUser.telefono}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Soc. Médica:</span><span className="font-bold text-slate-900">{scannedUser.sociedadMedica}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Emergencia:</span><span className="font-bold text-slate-900">{scannedUser.contactoEmergencia} - {scannedUser.codigoPaisEmergencia} {scannedUser.contactoEmergenciaTelefono}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Estado:</span><span className={`font-bold px-2 py-1 rounded text-xs ${ESTADOS[scannedUser.estadoPago] || ''}`}>{scannedUser.estadoPago}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Fecha:</span><span className="font-bold text-slate-900">{new Date(scannedUser.fechaCompra).toLocaleString('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Método:</span><span className="font-bold text-slate-900">{scannedUser.metodoPago}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">QR:</span><span className={`font-bold px-2 py-1 rounded text-xs ${scannedUser.qrEscaneado ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{scannedUser.qrEscaneado ? '✓ Escaneado' : '○ Pendiente'}</span></div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-400 text-center">ID: {scannedUser.id.substring(0, 12)}...</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* PESTAÑA: DESCUENTOS */}
        {activeTab === 'descuentos' && (
          <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-1 sm:mb-2">Códigos de descuento (Invitaciones)</h2>
            <p className="text-slate-500 text-xs sm:text-sm mb-4 sm:mb-6">Configura códigos para 50% y 100% de descuento. Se pueden usar las veces que quieras (máximo configurable).</p>

            {/* Formulario para crear nuevo código */}
            <form onSubmit={handleCrearDescuento} className="bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-100 rounded-xl p-4 sm:p-5 mb-6">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">➕ Añadir nuevo código</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="CÓDIGO (ej: INVITADO50)"
                  value={nuevoDescuento.codigo}
                  onChange={(e) => setNuevoDescuento({ ...nuevoDescuento, codigo: e.target.value.toUpperCase() })}
                  className="flex-1 border border-slate-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm font-mono uppercase"
                  required
                />
                <select
                  value={nuevoDescuento.porcentaje}
                  onChange={(e) => setNuevoDescuento({ ...nuevoDescuento, porcentaje: e.target.value })}
                  className="sm:w-40 border border-slate-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm bg-white font-bold"
                >
                  <option value="50">50% de descuento</option>
                  <option value="100">100% (gratis)</option>
                </select>
                <input
                  type="number"
                  min="1"
                  placeholder="Máx. usos (opcional)"
                  value={nuevoDescuento.maxUsos}
                  onChange={(e) => setNuevoDescuento({ ...nuevoDescuento, maxUsos: e.target.value.replace(/[^0-9]/g, '') })}
                  className="sm:w-44 border border-slate-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                />
                <button
                  type="submit"
                  disabled={creandoDescuento || !nuevoDescuento.codigo.trim()}
                  className="px-6 py-3 bg-sky-500 text-white rounded-xl font-bold text-sm hover:bg-sky-400 shadow-cta disabled:bg-slate-300 disabled:cursor-not-allowed transition whitespace-nowrap"
                >
                  {creandoDescuento ? 'Creando...' : 'Crear código'}
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {descuentos.map((d) => (
                <div key={d.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Encabezado e información del código */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center text-white font-extrabold text-xl sm:text-2xl shrink-0">
                      {d.porcentaje === 100 ? '🎁' : '🎟️'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="bg-white px-2.5 py-1 rounded-lg font-mono text-xs sm:text-sm border border-slate-200 text-slate-900 font-bold tracking-wider">
                          {d.codigo}
                        </code>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold ${d.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {d.activo ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                        <span className="px-2.5 py-0.5 bg-sky-100 text-sky-700 text-[10px] sm:text-xs font-bold rounded-full">
                          -{d.porcentaje}%
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500">
                        <span>Usos: <strong className="text-slate-800">{d.usos}</strong> / {d.maxUsos ? d.maxUsos : '∞'}</span>
                        <span>Creado: {new Date(d.createdAt).toLocaleDateString('es-UY')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Controles y edición */}
                  <div className="border-t lg:border-t-0 border-slate-200 pt-3 lg:pt-0 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-2 flex-1 sm:flex-none">
                      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Código:</span>
                      <input
                        type="text"
                        value={d.codigo}
                        onChange={(e) => handleDescuentoChange(d.id, 'codigo', e.target.value.toUpperCase())}
                        className="w-full sm:w-28 border border-slate-300 p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                      />
                    </div>

                    <div className="flex items-center gap-2 flex-1 sm:flex-none">
                      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Máx. usos:</span>
                      <input
                        type="number"
                        min="1"
                        max="9999"
                        value={d.maxUsos || ''}
                        onChange={(e) => handleDescuentoChange(d.id, 'maxUsos', e.target.value ? parseInt(e.target.value) : null)}
                        className="w-full sm:w-20 border border-slate-300 p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                        placeholder="∞"
                      />
                    </div>

                    <div className="flex items-center justify-between sm:justify-start gap-3 pt-1 sm:pt-0">
                      <label className="flex items-center gap-1.5 cursor-pointer bg-white px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={d.activo}
                          onChange={() => handleDescuentoToggle(d.id)}
                          className="w-4 h-4 accent-sky-600 rounded"
                        />
                        <span>Activo</span>
                      </label>

                      <button
                        onClick={() => handleEliminarDescuento(d.id, d.codigo)}
                        disabled={eliminandoDescuento === d.id}
                        className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100 transition disabled:opacity-50 border border-red-100 flex items-center gap-1"
                        title={`Eliminar código ${d.codigo}`}
                      >
                        {eliminandoDescuento === d.id ? '...' : '🗑 Eliminar'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {descuentos.length === 0 && (
                <div className="text-center py-10 text-slate-400">
                  <p>No hay códigos de descuento configurados.</p>
                  <p className="text-xs mt-1">Usa el formulario de arriba para crear el primero.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PESTAÑA: ESTADÍSTICAS */}
        {activeTab === 'estadisticas' && (
          <div className="space-y-6">
            {/* 1. CHECK-IN (ARRIBA DEL TODO - Solo QR escaneados y Total confirmados) */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                <span>📲</span> Check-in (Control de acceso QR)
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 sm:p-6 text-center">
                  <p className="text-3xl sm:text-5xl font-black text-emerald-600">{qrScannedCount}</p>
                  <p className="text-xs sm:text-sm text-emerald-800 font-bold mt-1">QR Escaneados</p>
                </div>
                <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 sm:p-6 text-center">
                  <p className="text-3xl sm:text-5xl font-black text-sky-600">{pagados}</p>
                  <p className="text-xs sm:text-sm text-sky-800 font-bold mt-1">Total Confirmados</p>
                </div>
              </div>
            </div>

            {/* 2. DESGLOSE DE GASTOS Y RECAUDACIÓN FINANCIERA */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
              <div className="mb-4">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <span>💵</span> Desglose de ingresos y comisiones
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Calculado sobre las {pagados} inscripciones confirmadas (Precio base: ${precioBase.toLocaleString('es-UY')} UYU)
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                {/* 1. Total Recaudado */}
                <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
                  <div>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recaudado</span>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-2">
                      $ {recaudadoTotal.toLocaleString('es-UY')} <span className="text-xs font-semibold text-slate-400">UYU</span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                    <span>{pagados} confirmados ({ventasPrecioFull} tarifa completa, {ventasConDescuento} c/descuento)</span>
                  </div>
                </div>

                {/* 2. Tu Comisión (10% IVA inc.) */}
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] sm:text-xs font-bold text-amber-100 uppercase tracking-wider">Tu Comisión</span>
                      <span className="bg-amber-400/40 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">10% IVA inc.</span>
                    </div>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-2">
                      $ {comision.toLocaleString('es-UY')} <span className="text-xs font-semibold text-amber-100">UYU</span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-amber-400/30 text-[11px] text-amber-100">
                    <span>Ganancia de la plataforma por gestión de ventas</span>
                  </div>
                </div>

                {/* 3. Neto Organizador */}
                <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] sm:text-xs font-bold text-emerald-100 uppercase tracking-wider">Neto Organizador</span>
                      <span className="bg-emerald-500/40 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">90%</span>
                    </div>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-2">
                      $ {netoOrganizador.toLocaleString('es-UY')} <span className="text-xs font-semibold text-emerald-100">UYU</span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-emerald-500/30 text-[11px] text-emerald-100">
                    <span>Monto a liquidar al organizador (Recaudado - Comisión)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. GRÁFICOS */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Gráfico de dona - Distribución de estados */}
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">Distribución de inscripciones</h3>
                <div className="h-72 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartDataPie}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="name"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                        labelLine={false}
                      >
                        {chartDataPie.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value, 'inscripciones']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-4">
                  {chartDataPie.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs sm:text-sm">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></span>
                      <span className="text-slate-600">{entry.name}: <span className="font-bold text-slate-900">{entry.value}</span></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gráfico de barras - Capacidad */}
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">Capacidad del evento</h3>
                <div className="h-72 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartDataBar} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={80} axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 'bold' }} />
                      <Tooltip formatter={(value) => [value, 'cupos']} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {chartDataBar.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 text-center">
                  <div className="bg-sky-50 rounded-xl p-3 sm:p-4">
                    <p className="text-xl sm:text-2xl font-extrabold text-sky-600">{pagados}</p>
                    <p className="text-[11px] sm:text-xs text-slate-500">Vendidos</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-3 sm:p-4">
                    <p className="text-xl sm:text-2xl font-extrabold text-amber-600">{listaEspera}</p>
                    <p className="text-[11px] sm:text-xs text-slate-500">Lista espera</p>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3 sm:p-4">
                    <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">{Math.max(0, cupoMaximo - pagados)}</p>
                    <p className="text-[11px] sm:text-xs text-slate-500">Disponibles</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Resumen porcentual */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">Resumen porcentual</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Confirmados', value: pagados, total: cupoMaximo, color: 'bg-sky-500' },
                  { label: 'Pendientes', value: pendientes, total: cupoMaximo, color: 'bg-amber-500' },
                  { label: 'Reembolsados', value: reembolsados, total: cupoMaximo, color: 'bg-red-500' },
                  { label: 'Lista de espera', value: listaEspera, total: cupoMaximo, color: 'bg-slate-500' },
                ].map((item, i) => (
                  <div key={i} className="bg-slate-50 rounded-xl p-3.5 sm:p-5 border border-slate-100">
                    <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 sm:mb-2">{item.label}</p>
                    <div className="flex items-end justify-between mb-2">
                      <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{item.value}</p>
                      <p className="text-xs text-slate-500">/ {item.total}</p>
                    </div>
                    <div className="h-2 sm:h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${item.color}`} style={{ width: `${item.total > 0 ? Math.min(100, Math.round((item.value / item.total) * 100)) : 0}%` }}></div>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500 mt-1 text-right">{item.total > 0 ? Math.round((item.value / item.total) * 100) : 0}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}