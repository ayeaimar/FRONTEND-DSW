'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { Search, LogOut, Package, Eye, Plus, Pencil, Trash2, X, ShoppingCart } from 'lucide-react';

interface Producto {
  idProducto?: number;
  id?: number;
  descripciónProducto?: string;
  descripcionProducto?: string;
  descripcion?: string;
  nombreProducto?: string;
  nombre?: string;
  precio: number;
  stock: number;
  idTipo?: number;
  idProveedor?: number;
}

export default function ProductosPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);

  // Estados para Modales
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  const [productoAEditar, setProductoAEditar] = useState<Producto | null>(null);

  // Campos para Crear / Editar
  const [nombreForm, setNombreForm] = useState('');
  const [precioForm, setPrecioForm] = useState('');
  const [stockForm, setStockForm] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarProductos();
  }, [router]);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/productos');
      setProductos(res.data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  // --- CREAR PRODUCTO ---
  const handleCrearProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGuardando(true);
      const payload = {
        descripciónProducto: nombreForm,
        descripcionProducto: nombreForm,
        descripcion: nombreForm,
        nombre: nombreForm,
        precio: Number(precioForm),
        stock: Number(stockForm),
        idTipo: 1,
        idProveedor: 1
      };

      await api.post('/productos', payload);
      limpiarFormulario();
      setMostrarModalCrear(false);
      await cargarProductos();
      alert('¡Producto guardado exitosamente!');
    } catch (error: any) {
      console.error('Error al crear:', error.response?.data);
      alert('Error al guardar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  // --- ABRIR MODAL EDITAR ---
  const abrirEditar = (prod: Producto) => {
    const nombre =
      prod.descripciónProducto ||
      prod.descripcionProducto ||
      prod.descripcion ||
      prod.nombreProducto ||
      prod.nombre ||
      '';
    setProductoAEditar(prod);
    setNombreForm(nombre);
    setPrecioForm(prod.precio.toString());
    setStockForm(prod.stock.toString());
  };

  // --- GUARDAR EDICIÓN (PUT) ---
  const handleEditarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productoAEditar) return;

    const id = productoAEditar.idProducto || productoAEditar.id;
    try {
      setGuardando(true);
      const payload = {
        descripciónProducto: nombreForm,
        descripcionProducto: nombreForm,
        descripcion: nombreForm,
        precio: Number(precioForm),
        stock: Number(stockForm),
        idTipo: productoAEditar.idTipo || 1
      };

      await api.put(`/productos/${id}`, payload);
      limpiarFormulario();
      setProductoAEditar(null);
      await cargarProductos();
      alert('¡Producto actualizado correctamente!');
    } catch (error: any) {
      console.error('Error al editar:', error.response?.data);
      alert('Error al actualizar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  // --- ELIMINAR PRODUCTO (DELETE) ---
  const handleEliminarProducto = async (prod: Producto) => {
    const id = prod.idProducto || prod.id;
    const nombre =
      prod.descripciónProducto ||
      prod.descripcionProducto ||
      prod.nombreProducto ||
      'este producto';

    if (!confirm(`¿Estás segura de que querés eliminar "${nombre}"?`)) return;

    try {
      await api.delete(`/productos/${id}`);
      await cargarProductos();
      alert('Producto eliminado exitosamente.');
    } catch (error: any) {
      console.error('Error al eliminar:', error.response?.data);
      alert('No se pudo eliminar el producto.');
    }
  };

  const limpiarFormulario = () => {
    setNombreForm('');
    setPrecioForm('');
    setStockForm('');
  };

  // Filtro por nombre
  const productosFiltrados = productos.filter((p: any) => {
    const nombre =
      p.descripciónProducto ||
      p.descripcionProducto ||
      p.descripcion ||
      p.nombreProducto ||
      p.nombre ||
      '';
    return nombre.toLowerCase().includes(busqueda.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Encabezado Principal */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600/20 text-blue-400 rounded-lg">
              <Package size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Catálogo de Productos</h1>
              <p className="text-sm text-gray-400">Gestión e inventario de stock</p>
            </div>
          </div>

          {/* Grupo de Botones de Navegación */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => router.push('/ventas')}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition duration-200 shadow-md"
            >
              <ShoppingCart size={18} />
              Ir a Ventas
            </button>

            <button
              onClick={() => {
                localStorage.removeItem('token');
                router.push('/login');
              }}
              className="flex items-center gap-2 bg-red-600/80 hover:bg-red-600 text-white text-sm px-4 py-2.5 rounded-lg transition duration-200"
            >
              <LogOut size={16} />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Filtro y Nuevo Producto */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-800/50 p-4 rounded-xl border border-gray-700/60">
          <div className="relative w-full md:w-96">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Filtrar por nombre de producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={() => {
              limpiarFormulario();
              setMostrarModalCrear(true);
            }}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition duration-200"
          >
            <Plus size={18} />
            Nuevo Producto
          </button>
        </div>

        {/* Tabla de Productos */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Cargando productos...</div>
          ) : productosFiltrados.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No se encontraron productos.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-gray-900/80 text-xs uppercase text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Producto</th>
                    <th className="px-6 py-4">Precio</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {productosFiltrados.map((item: any, index: number) => {
                    const id = item.idProducto || item.id || index + 1;
                    const nombre =
                      item.descripciónProducto ||
                      item.descripcionProducto ||
                      item.descripcion ||
                      item.nombreProducto ||
                      item.nombre ||
                      'Producto sin nombre';

                    return (
                      <tr key={id} className="hover:bg-gray-700/30 transition duration-150">
                        <td className="px-6 py-4 font-mono text-gray-400">#{id}</td>
                        <td className="px-6 py-4 font-medium text-white">{nombre}</td>
                        <td className="px-6 py-4 text-emerald-400 font-semibold">${item.precio}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              item.stock > 5
                                ? 'bg-green-900/40 text-green-300 border border-green-700'
                                : 'bg-red-900/40 text-red-300 border border-red-700'
                            }`}
                          >
                            {item.stock} unidades
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setProductoSeleccionado(item)}
                              className="inline-flex items-center gap-1 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 px-2.5 py-1.5 rounded-md transition"
                              title="Ver Detalle"
                            >
                              <Eye size={14} />
                              Detalle
                            </button>

                            <button
                              onClick={() => abrirEditar(item)}
                              className="inline-flex items-center gap-1 text-xs bg-amber-600/80 hover:bg-amber-600 text-white px-2.5 py-1.5 rounded-md transition"
                              title="Editar"
                            >
                              <Pencil size={14} />
                              Editar
                            </button>

                            <button
                              onClick={() => handleEliminarProducto(item)}
                              className="inline-flex items-center gap-1 text-xs bg-red-600/80 hover:bg-red-600 text-white px-2.5 py-1.5 rounded-md transition"
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                              Borrar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* MODAL: Ver Detalle */}
        {productoSeleccionado && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
              <button
                onClick={() => setProductoSeleccionado(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
              
              <h3 className="text-xl font-bold text-white border-b border-gray-700 pb-3 pr-6">
                {productoSeleccionado.descripciónProducto ||
                  productoSeleccionado.descripcionProducto ||
                  'Detalle del Producto'}
              </h3>
              
              <div className="space-y-3 text-sm text-gray-300">
                <p><strong className="text-gray-400">ID del Producto:</strong> #{productoSeleccionado.idProducto || productoSeleccionado.id}</p>
                <p><strong className="text-gray-400">Precio Unitario:</strong> <span className="text-emerald-400 font-bold">${productoSeleccionado.precio}</span></p>
                <p><strong className="text-gray-400">Stock Actual:</strong> {productoSeleccionado.stock} unidades</p>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setProductoSeleccionado(null)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Crear Producto */}
        {mostrarModalCrear && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
              <button
                onClick={() => setMostrarModalCrear(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-white border-b border-gray-700 pb-3">
                Agregar Nuevo Producto
              </h3>

              <form onSubmit={handleCrearProducto} className="space-y-4 text-sm">
                <div>
                  <label className="block text-gray-300 mb-1">Nombre / Descripción</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Campera de Jean"
                    value={nombreForm}
                    onChange={(e) => setNombreForm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 mb-1">Precio ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="35000"
                      value={precioForm}
                      onChange={(e) => setPrecioForm(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-1">Stock</label>
                    <input
                      type="number"
                      required
                      placeholder="12"
                      value={stockForm}
                      onChange={(e) => setStockForm(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-700">
                  <button
                    type="button"
                    onClick={() => setMostrarModalCrear(false)}
                    className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    {guardando ? 'Guardando...' : 'Guardar Producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: Editar Producto */}
        {productoAEditar && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
              <button
                onClick={() => setProductoAEditar(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-white border-b border-gray-700 pb-3">
                Editar Producto #{productoAEditar.idProducto || productoAEditar.id}
              </h3>

              <form onSubmit={handleEditarProducto} className="space-y-4 text-sm">
                <div>
                  <label className="block text-gray-300 mb-1">Nombre / Descripción</label>
                  <input
                    type="text"
                    required
                    value={nombreForm}
                    onChange={(e) => setNombreForm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 mb-1">Precio ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={precioForm}
                      onChange={(e) => setPrecioForm(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-1">Stock</label>
                    <input
                      type="number"
                      required
                      value={stockForm}
                      onChange={(e) => setStockForm(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-700">
                  <button
                    type="button"
                    onClick={() => setProductoAEditar(null)}
                    className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    {guardando ? 'Actualizando...' : 'Actualizar Producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}