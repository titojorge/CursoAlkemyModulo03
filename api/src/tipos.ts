export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
  cooperativaId: number;
  imagenUrl: string;
}

export interface ProductoCatalogo {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  cooperativaId: number;
  imagenUrl: string;
}

export interface Cooperativa {
  id: number;
  nombre: string;
}

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  cooperativaId: number;
}

export interface ErrorHttp extends Error {
  status: number;
}
