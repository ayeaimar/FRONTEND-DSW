'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { Search, Calendar, User, Eye, ArrowLeft, ShoppingBag, Printer, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthGuard from '../../src/components/AuthGuard';

interface LineaVenta {
  id?: number;
  cantidad: number;
  precioUnitario: number;
  producto?: {
    id?: number;
    nombre: string;
    precio: number;
  };
  Producto?: {
    id?: number;
    nombre: string;
    precio: number;
  };
}

interface Venta {
  id: number;
  fecha: string;
  total: number;
  empleado?: {
    nombre: string;
    apellido: string;
    email: string;
  };
  Empleado?: {
    nombre: string;
    apellido: string;
    email: string;
  };
  lineasVenta?: LineaVenta[];
  DetalleVentas?: LineaVenta[];
}

export default function HistorialVentasPage() {
  const router = useRouter();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [ventaSeleccionada, setVentaSeleccionada] = useState<Venta | null>(null);

  const cargarVentas = async () => {
    try {
      setLoading(true);
      const res = await api.get('/ventas');
      setVentas(res.data);
    } catch (error) {
      console.error('Error al cargar historial de ventas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarVentas();
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  };

  const ventasFiltradas = ventas.filter((v) => {
    const emp = v.empleado || v.Empleado;
    const idVenta = v.id || (v as any).idVenta || '';
    const nombreEmpleado = `${emp?.nombre || ''} ${emp?.apellido || ''} ${emp?.email || ''}`.toLowerCase();
    const coincideTexto = nombreEmpleado.includes(busqueda.toLowerCase()) || idVenta.toString().includes(busqueda);
    const coincideFecha = filtroFecha ? v.fecha?.startsWith(filtroFecha) : true;

    return coincideTexto && coincideFecha;
  });

  const imprimirTicket = () => {
    window.print();
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Encabezado */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <ShoppingBag className="text-blue-500" /> Historial de Ventas
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Registro transaccional de ventas realizadas en el sistema
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/ventas"
                className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition"
              >
                <ArrowLeft size={16} /> Volver a Punto de Venta
              </Link>

              <button
                onClick={cerrarSesion}
                className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 border border-rose-500/30"
              >
                <LogOut size={16} /> Cerrar Sesión
              </button>
            </div>
          </div>

          {/* Filtros */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-800 p-4 rounded-xl border border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-500" size={18} />
              <input
                type="text"
                placeholder="Buscar por vendedor o N° venta..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-3 text-gray-500" size={18} />
              <input
                type="date"
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500 text-gray-300"
              />
            </div>

            {(busqueda || filtroFecha) && (
              <button
                onClick={() => {
                  setBusqueda('');
                  setFiltroFecha('');
                }}
                className="text-xs text-blue-400 hover:underline flex items-center justify-center border border-dashed border-gray-600 rounded-lg py-2"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {/* Tabla */}
          <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-xl">
            {loading ? (
              <div className="p-8 text-center text-gray-400">Cargando ventas desde el servidor...</div>
            ) : ventasFiltradas.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                No se encontraron registros que coincidan con la búsqueda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-300">
                  <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs border-b border-gray-700">
                    <tr>
                      <th className="py-3 px-4"># Venta</th>
                      <th className="py-3 px-4">Fecha y Hora</th>
                      <th className="py-3 px-4">Vendedor</th>
                      <th className="py-3 px-4 text-right">Total Cobrado</th>
                      <th className="py-3 px-4 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {ventasFiltradas.map((v, index) => {
                      const emp = v.empleado || v.Empleado;
                      const idVenta = v.id || (v as any).idVenta;
                      return (
                        <tr key={idVenta || `venta-${index}`} className="hover:bg-gray-700/30 transition">
                          <td className="py-3 px-4 font-mono font-bold text-blue-400">
                            #{idVenta}
                          </td>
                          <td className="py-3 px-4">
                            {v.fecha ? new Date(v.fecha).toLocaleString('es-AR') : 'N/A'}
                          </td>
                          <td className="py-3 px-4">
                            <span className="flex items-center gap-1.5">
                              <User size={14} className="text-gray-400" />
                              {emp ? `${emp.nombre || ''} ${emp.apellido || ''}` : 'Sistema / Admin'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-400">
                            ${Number(v.total || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => setVentaSeleccionada(v)}
                              className="inline-flex items-center gap-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1.5 rounded-md text-xs transition"
                            >
                              <Eye size={14} /> Detalle
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal Ver Detalle & Ticket */}
        {ventaSeleccionada && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
              
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <h3 className="text-lg font-bold text-white">
                  Detalle de Venta #{ventaSeleccionada.id || (ventaSeleccionada as any).idVenta}
                </h3>
                <button
                  onClick={() => setVentaSeleccionada(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* ÁREA IMPRESA / TICKET CONTENEDOR */}
              <div id="ticket-comprobante" className="bg-white text-black p-5 rounded-lg space-y-3 font-mono text-xs shadow-inner">
                <div className="text-center border-b border-dashed border-gray-400 pb-2">
                  <h2 className="text-base font-bold uppercase tracking-wider">TIENDA DE INDUMENTARIA</h2>
                  <p className="text-[10px] text-gray-600">Comprobante No Valido como Factura</p>
                  <p className="mt-1 font-bold">Venta #{ventaSeleccionada.id || (ventaSeleccionada as any).idVenta}</p>
                  <p className="text-[10px]">{ventaSeleccionada.fecha ? new Date(ventaSeleccionada.fecha).toLocaleString('es-AR') : ''}</p>
                </div>

                <div className="text-[10px] border-b border-dashed border-gray-400 pb-2">
                  <p>Vendedor: {(ventaSeleccionada.empleado || ventaSeleccionada.Empleado)?.nombre || 'Atención General'}</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold border-b border-gray-300 pb-1">
                    <span>Cant. Producto</span>
                    <span>Total</span>
                  </div>
                  {(ventaSeleccionada.lineasVenta || ventaSeleccionada.DetalleVentas || []).map((item, index) => {
                    const prod = item.producto || item.Producto;
                    return (
                      <div key={item.id || index} className="flex justify-between text-[11px]">
                        <span>{item.cantidad}x {prod?.nombre || 'Prenda'}</span>
                        <span>${(item.cantidad * item.precioUnitario).toLocaleString('es-AR')}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-dashed border-gray-400 pt-2 flex justify-between font-bold text-sm">
                  <span>TOTAL PAID:</span>
                  <span>${Number(ventaSeleccionada.total || 0).toLocaleString('es-AR')}</span>
                </div>

                <div className="text-center pt-2 text-[9px] text-gray-500 border-t border-gray-200">
                  ¡Gracias por su compra!
                </div>
              </div>

              {/* Botonera del Modal */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={imprimirTicket}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
                >
                  <Printer size={16} /> Imprimir / Descargar Ticket
                </button>

                <button
                  onClick={() => setVentaSeleccionada(null)}
                  className="bg-gray-700 hover:bg-gray-600 text-white font-medium px-4 py-2 rounded-lg text-sm transition"
                >
                  Cerrar
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}