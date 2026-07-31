'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, CheckCircle, Package, AlertCircle, X, History, LogOut } from 'lucide-react';
import Link from 'next/link';
import AuthGuard from '../../src/components/AuthGuard';

interface Producto {
  idProducto?: number;
  id?: number;
  descripcionProducto?: string;
  descripcion?: string;
  precio: number;
  stock: number;
}

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export default function VentasPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(false);
  
  // Estado para alertas y errores personalizados
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  const manejarErrorApi = (error: any, mensajePorDefecto: string) => {
    console.error(error);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      router.push('/login');
      return;
    }
    const msg = error.response?.data?.message || error.response?.data?.error || mensajePorDefecto;
    setMensajeError(msg);
  };

  const cargarProductos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/productos');
      setProductos(res.data);
    } catch (error) {
      manejarErrorApi(error, 'Error al cargar los productos. Verifique la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  };

  const agregarAlCarrito = (producto: Producto) => {
    const idProd = producto.idProducto || producto.id;
    const existe = carrito.find((item) => (item.producto.idProducto || item.producto.id) === idProd);

    if (existe) {
      if (existe.cantidad + 1 > producto.stock) {
        setMensajeError(`No hay suficiente stock. Límite disponible: ${producto.stock} unidades.`);
        return;
      }
      setCarrito(
        carrito.map((item) =>
          (item.producto.idProducto || item.producto.id) === idProd
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      if (producto.stock < 1) {
        setMensajeError('El producto seleccionado no tiene stock disponible.');
        return;
      }
      setCarrito([...carrito, { producto, cantidad: 1 }]);
    }
  };

  const cambiarCantidad = (idProd: number, delta: number) => {
    setCarrito(
      carrito
        .map((item) => {
          const id = item.producto.idProducto || item.producto.id;
          if (id === idProd) {
            const nuevaCantidad = item.cantidad + delta;
            if (nuevaCantidad > item.producto.stock) {
              setMensajeError(`Alcanzaste el límite de stock disponible (${item.producto.stock} u.).`);
              return item;
            }
            return { ...item, cantidad: nuevaCantidad };
          }
          return item;
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (idProd: number) => {
    setCarrito(carrito.filter((item) => (item.producto.idProducto || item.producto.id) !== idProd));
  };

  const calcularTotal = () => {
    return carrito.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);
  };

  const handleConfirmarVenta = async () => {
    if (carrito.length === 0) return;

    try {
      setProcesando(true);

      const token = localStorage.getItem('token');
      if (!token) {
        alert('No se encontró sesión activa. Por favor, volvé a iniciar sesión.');
        router.push('/login');
        return;
      }

      const payload = {
        detalles: carrito.map((item) => ({
          idProducto: item.producto.idProducto || item.producto.id,
          cantidad: item.cantidad,
        })),
      };

      await api.post('/ventas', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMensajeExito(true);
      setCarrito([]);
      await cargarProductos();
    } catch (error: any) {
      console.error('Error al confirmar venta:', error);
      alert('Error 401: El servidor rechazó la autenticación. Verificá tu sesión.');
    } finally {
      setProcesando(false);
    }
  };

  const productosFiltrados = productos.filter((p: any) => {
    const nombre = p.descripcionProducto || p.descripcion || p.nombre || '';
    return nombre.toLowerCase().includes(busqueda.toLowerCase());
  });

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-900 text-white p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Banner de Notificación de Error */}
          {mensajeError && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center justify-between gap-3 text-red-400 shadow-lg animate-in fade-in duration-200">
              <div className="flex items-center gap-3">
                <AlertCircle className="shrink-0" size={20} />
                <p className="text-sm font-medium">{mensajeError}</p>
              </div>
              <button
                onClick={() => setMensajeError(null)}
                className="p-1 hover:bg-red-500/20 rounded-lg transition text-red-300"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Encabezado y Barra de Acciones */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => router.push('/productos/gestion')}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition text-gray-300"
                title="Gestión de Productos"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="p-3 bg-blue-600/20 text-blue-400 rounded-lg">
                <ShoppingCart size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Registro de Ventas</h1>
                <p className="text-sm text-gray-400">Punto de Venta / Salida de Stock</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <Link
                href="/historial"
                className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 border border-gray-600 transition"
              >
                <History size={16} className="text-blue-400" /> Ver Historial
              </Link>

              <button
                onClick={cerrarSesion}
                className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white px-4 py-2.5 rounded-lg text-sm font-medium transition flex items-center gap-2 border border-rose-500/30"
              >
                <LogOut size={16} /> Cerrar Sesión
              </button>
            </div>
          </div>

          {/* Layout de 2 columnas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Columna Izquierda: Selección de Productos */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                <input
                  type="text"
                  placeholder="Buscar prenda por nombre..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 px-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden p-4">
                {loading ? (
                  <p className="text-center text-gray-400 py-8">Cargando catálogo...</p>
                ) : productosFiltrados.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">No se encontraron productos.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                    {productosFiltrados.map((item: any) => {
                      const id = item.idProducto || item.id;
                      const nombre = item.descripcionProducto || item.descripcion || 'Producto sin nombre';
                      const sinStock = item.stock <= 0;

                      return (
                        <div
                          key={id}
                          className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                            sinStock ? 'bg-gray-900/40 border-gray-800 opacity-60' : 'bg-gray-900 border-gray-700 hover:border-gray-600'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-white">{nombre}</p>
                            <div className="flex justify-between items-center mt-2 text-xs">
                              <span className="text-emerald-400 font-bold text-sm">${item.precio}</span>
                              <span className={item.stock > 5 ? 'text-gray-400' : 'text-red-400 font-medium'}>
                                Stock: {item.stock} u.
                              </span>
                            </div>
                          </div>

                          <button
                            disabled={sinStock}
                            onClick={() => agregarAlCarrito(item)}
                            className="w-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-800 disabled:text-gray-600 text-white text-xs font-medium py-2 rounded-lg transition"
                          >
                            <Plus size={14} /> Agregar a la Venta
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Columna Derecha: Detalle del Comprobante */}
            <div className="lg:col-span-5">
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 space-y-4 sticky top-6 shadow-xl">
                <h2 className="text-lg font-bold text-white border-b border-gray-700 pb-3 flex items-center justify-between">
                  <span>Resumen de Venta</span>
                  <span className="text-xs font-normal bg-gray-700 px-2.5 py-1 rounded-full text-gray-300">
                    {carrito.length} ítems
                  </span>
                </h2>

                {carrito.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 space-y-2">
                    <Package className="mx-auto text-gray-600" size={36} />
                    <p className="text-sm">No agregaste productos a la venta aún.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {carrito.map((item) => {
                      const id = item.producto.idProducto || item.producto.id || 0;
                      const nombre = item.producto.descripcionProducto || item.producto.descripcion || 'Producto';
                      const subtotal = item.producto.precio * item.cantidad;

                      return (
                        <div key={id} className="flex items-center justify-between bg-gray-900/80 p-3 rounded-lg border border-gray-700/50">
                          <div className="space-y-1 max-w-[160px]">
                            <p className="text-sm font-medium text-white truncate">{nombre}</p>
                            <p className="text-xs text-emerald-400 font-semibold">${subtotal.toFixed(2)}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => cambiarCantidad(id, -1)}
                              className="p-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-bold w-5 text-center">{item.cantidad}</span>
                            <button
                              onClick={() => cambiarCantidad(id, 1)}
                              className="p-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded"
                            >
                              <Plus size={12} />
                            </button>
                            <button
                              onClick={() => eliminarDelCarrito(id)}
                              className="p-1 text-red-400 hover:text-red-300 ml-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Total y Botón */}
                <div className="border-t border-gray-700 pt-4 space-y-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span className="text-gray-300">Total a Cobrar:</span>
                    <span className="text-emerald-400 text-xl">${calcularTotal().toFixed(2)}</span>
                  </div>

                  <button
                    disabled={carrito.length === 0 || procesando}
                    onClick={handleConfirmarVenta}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white font-medium py-3 rounded-lg transition duration-200 shadow-lg disabled:cursor-not-allowed"
                  >
                    {procesando ? 'Procesando Venta...' : 'Confirmar Venta'}
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Modal de Éxito */}
        {mensajeExito && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
              <CheckCircle className="mx-auto text-emerald-400" size={48} />
              <h3 className="text-xl font-bold text-white">¡Venta Registrada!</h3>
              <p className="text-sm text-gray-300">
                La venta fue procesada y el stock se actualizó correctamente en la base de datos.
              </p>
              <button
                onClick={() => setMensajeExito(false)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition"
              >
                Continuar
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}