'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { 
  Plus, Search, Edit2, Trash2, ArrowLeft, Package, 
  Tag, DollarSign, Layers, CheckCircle, AlertCircle, Folder, LogOut
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthGuard from '../../../src/components/AuthGuard';

interface TipoProducto {
  idTipoProducto?: number;
  idTipo?: number;
  id?: number;
  descripcion: string;
}

interface Producto {
  idProducto?: number;
  id?: number;
  descripcion: string;
  precio: number;
  stock: number;
  imagen?: string;
  idTipo: number;
  tipoProducto?: TipoProducto;
}

export default function GestionProductosPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [tiposProducto, setTiposProducto] = useState<TipoProducto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idEditando, setIdEditando] = useState<number | null>(null);

  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [idTipo, setIdTipo] = useState('');
  
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const resProds = await api.get('/productos');
      setProductos(resProds.data || []);

      try {
        const resTipos = await api.get('/tipo-producto');
        setTiposProducto(resTipos.data || []);
      } catch (err) {
        try {
          const resTiposAlt = await api.get('/tipo_producto');
          setTiposProducto(resTiposAlt.data || []);
        } catch (e) {
          console.warn('No se pudieron obtener los tipos de producto.');
        }
      }
    } catch (error) {
      console.error('Error al cargar inventario:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const cerrarSesion = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
    router.push('/login');
  };

  const abrirModalNuevo = () => {
    setModoEdicion(false);
    setIdEditando(null);
    setDescripcion('');
    setPrecio('');
    setStock('');
    setIdTipo(tiposProducto.length > 0 ? (tiposProducto[0].idTipoProducto || tiposProducto[0].id || 1).toString() : '1');
    setMensaje(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (prod: Producto) => {
    const idProd = prod.idProducto || prod.id;
    setModoEdicion(true);
    setIdEditando(idProd || null);
    setDescripcion(prod.descripcion || '');
    setPrecio(prod.precio ? prod.precio.toString() : '0');
    setStock(prod.stock ? prod.stock.toString() : '0');
    setIdTipo(prod.idTipo ? prod.idTipo.toString() : '1');
    setMensaje(null);
    setModalAbierto(true);
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    if (!descripcion.trim() || !precio || !stock || !idTipo) {
      setMensaje({ tipo: 'error', texto: 'Todos los campos son obligatorios.' });
      return;
    }

    try {
      const payload = {
        descripcion: descripcion.trim(),
        precio: parseFloat(precio),
        stock: parseInt(stock),
        idTipo: parseInt(idTipo),
      };

      if (modoEdicion && idEditando) {
        await api.put(`/productos/${idEditando}`, payload);
      } else {
        await api.post('/productos', payload);
      }

      setModalAbierto(false);
      cargarDatos();
    } catch (error: any) {
      setMensaje({ 
        tipo: 'error', 
        texto: error.response?.data?.message || 'Error al procesar la solicitud.' 
      });
    }
  };

  const eliminarProducto = async (prod: Producto) => {
    const idProd = prod.idProducto || prod.id;
    if (!idProd) return;

    if (!confirm(`¿Estás seguro de eliminar "${prod.descripcion}" del catálogo?`)) return;

    try {
      await api.delete(`/productos/${idProd}`);
      cargarDatos();
    } catch (error: any) {
      alert(error.response?.data?.message || 'No se pudo eliminar el producto.');
    }
  };

  const productosFiltrados = productos.filter((p) => {
    const idProd = p.idProducto || p.id || '';
    const desc = p.descripcion || '';
    return desc.toLowerCase().includes(busqueda.toLowerCase()) || idProd.toString().includes(busqueda);
  });

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Package className="text-blue-500" /> Administración del Catálogo
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Gestión e inventario de stock de prendas
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/ventas"
                className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition"
              >
                <ArrowLeft size={16} /> Ir a Ventas
              </Link>
              <button
                onClick={abrirModalNuevo}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg text-sm transition shadow-lg"
              >
                <Plus size={18} /> Nuevo Producto
              </button>
              <button
                onClick={cerrarSesion}
                className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 border border-rose-500/30"
              >
                <LogOut size={16} /> Cerrar Sesión
              </button>
            </div>
          </div>

          <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center gap-3">
            <Search className="text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Filtrar prendas por descripción o ID..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-transparent text-sm text-white focus:outline-none"
            />
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-xl">
            {loading ? (
              <div className="p-8 text-center text-gray-400">Cargando catálogo de productos...</div>
            ) : productosFiltrados.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                No hay productos registrados que coincidan con la búsqueda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-300">
                  <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs border-b border-gray-700">
                    <tr>
                      <th className="py-3 px-4"># ID</th>
                      <th className="py-3 px-4">Descripción de Prenda</th>
                      <th className="py-3 px-4">Categoría / Tipo</th>
                      <th className="py-3 px-4 text-right">Precio Unitario</th>
                      <th className="py-3 px-4 text-center">Stock</th>
                      <th className="py-3 px-4 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {productosFiltrados.map((prod, index) => {
                      const idProd = prod.idProducto || prod.id;
                      return (
                        <tr key={idProd || `prod-${index}`} className="hover:bg-gray-700/30 transition">
                          <td className="py-3 px-4 font-mono text-gray-400">#{idProd}</td>
                          <td className="py-3 px-4 font-medium text-white">{prod.descripcion}</td>
                          <td className="py-3 px-4 text-gray-400 text-xs">
                            {prod.tipoProducto?.descripcion || `Tipo #${prod.idTipo}`}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-emerald-400">
                            ${Number(prod.precio || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                                (prod.stock || 0) > 10
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : (prod.stock || 0) > 0
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              }`}
                            >
                              {prod.stock || 0} u.
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center space-x-2">
                            <button
                              onClick={() => abrirModalEditar(prod)}
                              className="inline-flex items-center gap-1 bg-amber-600/20 hover:bg-amber-600/40 text-amber-400 px-3 py-1.5 rounded-md text-xs transition"
                            >
                              <Edit2 size={14} /> Editar
                            </button>
                            <button
                              onClick={() => eliminarProducto(prod)}
                              className="inline-flex items-center gap-1 bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 px-3 py-1.5 rounded-md text-xs transition"
                            >
                              <Trash2 size={14} /> Eliminar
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

        {modalAbierto && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <h3 className="text-lg font-bold text-white">
                  {modoEdicion ? 'Editar Producto' : 'Nuevo Producto'}
                </h3>
                <button onClick={() => setModalAbierto(false)} className="text-gray-400 hover:text-white">
                  ✕
                </button>
              </div>

              {mensaje && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                    mensaje.tipo === 'error' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  <AlertCircle size={16} /> {mensaje.texto}
                </div>
              )}

              <form onSubmit={guardarProducto} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                    Descripción / Nombre *
                  </label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    <input
                      type="text"
                      placeholder="Ej: Remera Oversize Negra"
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                    Categoría / Tipo de Producto *
                  </label>
                  <div className="relative">
                    <Folder className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    {tiposProducto.length > 0 ? (
                      <select
                        value={idTipo}
                        onChange={(e) => setIdTipo(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500 text-white"
                        required
                      >
                        {tiposProducto.map((tipo) => {
                          const idT = tipo.idTipoProducto || tipo.idTipo || tipo.id;
                          return (
                            <option key={idT} value={idT}>
                              {tipo.descripcion}
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        type="number"
                        placeholder="ID Categoria (Ej: 1)"
                        value={idTipo}
                        onChange={(e) => setIdTipo(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500"
                        required
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                      Precio ($) *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 text-gray-500" size={16} />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="18500"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                      Stock Inicial *
                    </label>
                    <div className="relative">
                      <Layers className="absolute left-3 top-2.5 text-gray-500" size={16} />
                      <input
                        type="number"
                        placeholder="10"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-3 border-t border-gray-700">
                  <button
                    type="button"
                    onClick={() => setModalAbierto(false)}
                    className="w-1/2 bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg text-sm transition flex items-center justify-center gap-1 shadow-lg"
                  >
                    <CheckCircle size={16} /> {modoEdicion ? 'Actualizar' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}