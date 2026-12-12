// src/data/productos.js
export const productosMock = [
  { 
    id: 1, codigo: 'ARD-001', nombre: 'Arduino Uno R3', categoria: 'Placas', ubicacion: 'Tienda', 
    stock: 15, stockMinimo: 5, precio: 50.0,
    imagen: 'https://shop.cretechs.in/wp-content/uploads/2021/06/8.png'
  },
  { 
    id: 2, codigo: 'SEN-002', nombre: 'Sensor Ultrasónico HC-SR04', categoria: 'Sensores', ubicacion: 'Almacén', 
    stock: 3, stockMinimo: 10, precio: 15.0,
    imagen: 'https://www.grupoelectrostore.com/wp-content/uploads/2025/03/photo_A_OS-03261_SensorUltrasonico_HC-SR04_03_1500x1500.png'
  },
  { 
    id: 3, codigo: 'COM-003', nombre: 'Resistencias 220 Ohm (x100)', categoria: 'Componentes', ubicacion: 'Tienda', 
    stock: 50, stockMinimo: 20, precio: 5.0,
    imagen: 'https://http2.mlstatic.com/D_Q_NP_2X_685077-MLA80141849779_102024-E.webp'
  },
  { 
    id: 4, codigo: 'PLA-004', nombre: 'Placa de Pruebas (Breadboard)', categoria: 'Prototipado', ubicacion: 'Almacén ', 
    stock: 8, stockMinimo: 10, precio: 12.0,
    imagen: 'https://centroniks.com/cdn/shop/products/CE-BRB-04-02.jpg'
  },
  { 
    id: 5, codigo: 'SEN-005', nombre: 'Sensor de Temperatura DHT11', categoria: 'Sensores', ubicacion: 'Tienda', 
    stock: 25, stockMinimo: 8, precio: 8.5,
    imagen: 'https://protobox.com.ar/wp-content/uploads/2019/04/DHT11SEN.jpg'
  },
  { 
    id: 6, codigo: 'MOT-006', nombre: 'Servomotor SG90', categoria: 'Actuadores', ubicacion: 'Almacén', 
    stock: 2, stockMinimo: 5, precio: 10.0,
    imagen: 'https://bestarduino.com/upload/201902/06/201902061139001202.jpg'
  },
  { 
    id: 7, codigo: 'ARD-007', nombre: 'Arduino Nano', categoria: 'Placas', ubicacion: 'Tienda', 
    stock: 12, stockMinimo: 4, precio: 35.0,
    imagen: 'https://tienda.tettsa.gt/wp-content/uploads/2021/03/Nano-Ori-1.jpg'
  },
  { 
    id: 8, codigo: 'CAB-008', nombre: 'Cables Dupont (Pack 40)', categoria: 'Cables', ubicacion: 'Tienda', 
    stock: 30, stockMinimo: 15, precio: 7.0,
    imagen: 'https://tioled.cl/wp-content/uploads/2023/04/1026-Pack-40-Cables-Dupont-10-cm-Hembra-Hembra.jpg'
  },
];

export const usuariosMock = [
  { id: 1, nombre: 'Admin JKR', email: 'admin@jkr.com', rol: 'Administrador', estado: 'Activo' },
  // { id: 2, nombre: 'Carlos (Socio)', email: 'carlos@jkr.com', rol: 'Vendedor', estado: 'Activo' },
  { id: 3, nombre: 'María (Ventas)', email: 'maria@jkr.com', rol: 'Vendedor', estado: 'Activo' },
];