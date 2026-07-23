import axios from 'axios';

// Creamos la instancia base apuntando al puerto de tu backend (cambialo si usás otro puerto)
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Este interceptor se ejecuta ANTES de mandar cualquier petición al backend
api.interceptors.request.use(
  (config) => {
    // Intentamos buscar el token JWT guardado en el navegador (localStorage)
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    // Si hay un token, se lo inyectamos de forma automática en las cabeceras como Bearer Token
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;