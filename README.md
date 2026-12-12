# 🛒 JKR Electronic - Sistema de Gestión de Inventario

Sistema web completo para la gestión de inventario de componentes de robótica y electrónica, desarrollado para el negocio real **JKR Electronic**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Objetivo](#-objetivo)
- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Arquitectura](#-arquitectura)
- [Roles y Permisos](#-roles-y-permisos)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Instalación](#-instalación)
- [Credenciales de Prueba](#-credenciales-de-prueba)
- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Estado del Proyecto](#-estado-del-proyecto)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Roadmap](#-roadmap)
- [Autor](#-autor)

---

## 📖 Descripción

**JKR Electronic** es un sistema de gestión de inventario diseñado a medida para un negocio real de venta de componentes de robótica y electrónica. El sistema permite:

- Controlar el stock de productos en **dos ubicaciones** (Tienda y Almacén).
- Registrar **ventas** con múltiples métodos de pago (Efectivo y QR).
- Gestionar la **caja diaria** de cada vendedor con apertura y cierre de turno.
- Generar **reportes descargables** por ubicación.
- Visualizar **estadísticas** del negocio en tiempo real.

El proyecto nace como parte de la materia **Desarrollo Web Backend** de la carrera de Informática de la **Universidad Mayor de San Andrés (UMSA)**, pero está pensado para ser utilizado en producción por el negocio familiar.

---

## 🎯 Objetivo

> **Desarrollar un sistema web que digitalice y automatice el control de inventario de JKR Electronic, permitiendo al administrador y a los vendedores gestionar productos, ventas y caja de manera eficiente, segura y accesible desde dispositivos móviles.**

### Objetivos específicos:
- ✅ Eliminar el uso de hojas de cálculo Excel para el control de stock.
- ✅ Alertar automáticamente sobre productos con bajo stock.
- ✅ Registrar quién vendió qué y cuándo.
- ✅ Facilitar el cierre de caja diario con arqueo automático.
- ✅ Generar reportes para la toma de decisiones.

---

## ✨ Características

### 🔐 Seguridad
- Autenticación con **login y contraseña** encriptada (bcrypt).
- **CAPTCHA** para prevenir ataques de fuerza bruta.
- **Bloqueo de cuenta** tras 3 intentos fallidos (30 segundos).
- **Recuperación de contraseña** vía correo electrónico.
- **Medidor de fortaleza** de contraseña (Débil / Intermedia / Fuerte).
- **Roles y permisos** diferenciados (Administrador / Vendedor).
- **Logs de auditoría** (usuario, IP, evento, navegador, fecha y hora).

### 📦 Inventario
- CRUD completo de productos con **eliminación lógica**.
- **Imágenes** de productos (subida y visualización).
- Categorías predefinidas (Placas, Sensores, Actuadores, Componentes, Cables, Prototipado, Herramientas).
- **Stock mínimo** configurable por producto → alertas automáticas.
- **Dos ubicaciones**: Tienda y Almacén.
- **Escaneo de códigos** de barras/QR (simulado, preparado para cámara real).
- **Generación automática de códigos** si el producto no tiene uno.

### 🛒 Ventas
- **Carrito de venta** con múltiples productos.
- Selección de **método de pago**: Efectivo o QR.
- **Cálculo automático de cambio** cuando se paga en efectivo.
- **QR estático** del negocio para pagos con transferencia.
- Descuento automático de stock al confirmar.
- Bloqueo de venta si **no hay caja abierta**.

### 💰 Caja
- **Apertura de turno** con saldo inicial (efectivo + QR).
- **Cierre de turno** con arqueo y detección de diferencias.
- **Ingresos y retiros de efectivo** por parte del administrador.
- Historial completo de movimientos de caja.
- Visualización de ventas del turno (producto por producto).

### 📊 Reportes
- **Inventario actual** (por Tienda, Almacén o Ambos).
- **Productos con bajo stock** (por ubicación).
- **Movimientos por fecha** (con rango seleccionable).
- Descarga en formato de texto estructurado (listo para PDF en la siguiente fase).

### 📈 Estadísticas
- Gráfico de **stock por categoría** (dona).
- **Distribución Tienda vs Almacén** (pastel).
- **Movimientos mensuales** (barras entradas vs salidas).
- **Top 5 productos más vendidos**.
- **Métodos de pago** utilizados.
- **Tendencia de ventas** de los últimos 7 días.
- Filtros por período (7 días, 30 días, todo el historial).

### 🎨 Interfaz
- **Modo claro / oscuro** persistente.
- **100% responsive** (móvil, tablet, escritorio).
- Paleta de colores centralizada en Tailwind.
- Componentes reutilizables (`card`, `input-field`, `btn-primary`, `badge-*`).
- Iconografía profesional con **Lucide React**.
- **Toasts** de notificación.

---

## 🛠️ Tecnologías

### Frontend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| **React** | 19 | Framework de UI |
| **Vite** | 8 | Bundler y dev server |
| **React Router DOM** | 7 | Enrutamiento SPA |
| **TailwindCSS** | 3 | Estilos utilitarios |
| **Recharts** | 2 | Gráficos estadísticos |
| **Lucide React** | latest | Iconografía |
| **date-fns** | latest | Manejo de fechas |

### Backend (en desarrollo)
| Tecnología | Versión | Uso |
|------------|---------|-----|
| **NestJS** | 11 | Framework de backend |
| **TypeORM** | latest | ORM para PostgreSQL |
| **PostgreSQL** | 16 | Base de datos |
| **JWT** | latest | Autenticación |
| **bcrypt** | latest | Encriptación de contraseñas |
| **Swagger** | latest | Documentación de API |
| **Nodemailer** | latest | Envío de correos |

### DevOps (próximamente)
- **Docker** y **Docker Compose**.
- **Kubernetes** (Minikube).
- **GitHub Actions** para CI/CD.

---

## 🏗️ Arquitectura

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────┐
│  React (Vite)   │────▶│  NestJS (API)    │────▶│  PostgreSQL  │
│  Frontend       │     │  + Swagger       │     │              │
└─────────────────┘     └──────────────────┘     └──────────────┘
        │                        │
        │                        ├── JWT + Roles
        │                        ├── bcrypt (passwords)
        │                        ├── PDFKit (reportes)
        │                        └── Winston (logs)
        │
        └── Recharts (gráficos)
        └── TailwindCSS (estilos)
        └── Lucide (iconos)
```

### Estructura de Contextos (Frontend)

```
ThemeContext      → Modo claro/oscuro
AuthContext       → Usuario, rol, login/logout
UsuariosContext   → CRUD de usuarios (localStorage)
CartContext       → Carrito de ventas
SalidasContext    → Carrito de salidas
MovimientosContext→ Historial de movimientos
CajaContext       → Cajas, ventas del turno, arqueo
```

---

## 👥 Roles y Permisos

| Funcionalidad | Administrador | Vendedor |
|---------------|:---:|:---:|
| Login | ✅ | ✅ |
| Dashboard completo | ✅ | ❌ |
| Dashboard personal | ❌ | ✅ |
| Ver productos | ✅ | ✅ |
| Crear/Editar/Eliminar productos | ✅ | ❌ |
| Aumentar stock | ✅ | ❌ |
| Salidas manuales (merma/traslado) | ✅ | ❌ |
| Escanear código | ✅ | ✅ |
| Agregar a carrito de ventas | ✅ | ✅ |
| Confirmar venta | ✅ | ✅ |
| Abrir/Cerrar caja | ✅ | ✅ |
| Ingresar/Retirar efectivo de cajas | ✅ | ❌ |
| Crear usuarios | ✅ | ❌ |
| Ver auditoría | ✅ | ❌ |
| Ver reportes | ✅ | ❌ |
| Ver estadísticas completas | ✅ | ❌ |
| Ver QR de pago | ✅ | ✅ |

---

## 🧩 Módulos del Sistema

### 1. Autenticación y Seguridad
Login con CAPTCHA, validación de contraseña, bloqueo por intentos, recuperación de contraseña, roles y permisos.

### 2. Usuarios
CRUD con eliminación lógica, asignación de roles, filtros y auditoría integrada.

### 3. Productos (Inventario)
CRUD con imágenes, categorías, control de stock mínimo, ubicación (Tienda/Almacén), escaneo de códigos.

### 4. Movimientos
Registro de entradas y salidas con precio, motivo, ubicación y usuario responsable.

### 5. Ventas
Carrito de ventas con método de pago (Efectivo/QR), cálculo de cambio, conexión con caja.

### 6. Cajas
Apertura/cierre de turno con arqueo, ingresos/retiros de efectivo por el admin, historial.

### 7. Reportes
3 reportes × 3 ubicaciones, descarga en texto estructurado (PDF en backend).

### 8. Estadísticas
6 gráficos con filtros por período (7d, 30d, todo).

### 9. Auditoría
Logs de acceso (usuario, IP, evento, navegador, fecha y hora).

---

## 🚀 Instalación

### Requisitos previos
- **Node.js** 20 LTS o superior ([descargar](https://nodejs.org/))
- **npm** 10 o superior
- **Git** ([descargar](https://git-scm.com/))
- Navegador moderno (Chrome, Firefox, Edge, Safari)

### Pasos

#### 1. Clonar el repositorio
```bash
git clone https://github.com/wilderqq/jkr-electronic.git
cd jkr-electronic
```

#### 2. Instalar dependencias del frontend
```bash
cd frontend
npm install
```

#### 3. Ejecutar el frontend en modo desarrollo
```bash
npm run dev
```

El frontend estará disponible en: **http://localhost:5173**

#### 4. Compilar para producción (opcional)
```bash
npm run build
npm run preview
```

### Backend (próximamente)
```bash
cd backend
npm install
npm run start:dev
```
El backend estará disponible en: **http://localhost:3001**  
Swagger: **http://localhost:3001/api/docs**

---

## 🔑 Credenciales de Prueba

### Administrador
- **Email:** `admin@jkr.com`
- **Contraseña:** `Admin123!`

### Vendedor
- **Email:** `maria@jkr.com`
- **Contraseña:** `Vendedor123!`

> ⚠️ **Importante:** No olvides marcar el CAPTCHA antes de iniciar sesión.
> Si la contraseña falla 3 veces, la cuenta se bloquea por 30 segundos.

---

## 📸 Capturas de Pantalla

### 🔐 Login
![Login](docs/screenshots/login.png)

### 📊 Dashboard Administrador
![Dashboard Admin](docs/screenshots/dashboard-admin.png)

### 📦 Productos
![Productos](docs/screenshots/productos.png)

### 🛒 Carrito de Ventas
![Venta](docs/screenshots/venta.png)

### 💰 Mi Caja (Vendedor)
![Mi Caja](docs/screenshots/mi-caja.png)

### 📈 Estadísticas
![Estadísticas](docs/screenshots/estadisticas.png)

### 📄 Reportes
![Reportes](docs/screenshots/reportes.png)

### 🌙 Modo Oscuro
![Modo Oscuro](docs/screenshots/modo-oscuro.png)

---

## 📊 Estado del Proyecto

| Fase | Módulo | Estado |
|------|--------|:------:|
| **Fase 1** | Frontend completo (React + Vite + Tailwind) | ✅ Completado |
| **Fase 1** | Autenticación simulada + roles | ✅ Completado |
| **Fase 1** | CRUD Productos + carrito ventas/salidas | ✅ Completado |
| **Fase 1** | Cajas (apertura/cierre/arqueo) | ✅ Completado |
| **Fase 1** | Reportes (3 × 3 ubicaciones) | ✅ Completado |
| **Fase 1** | Estadísticas (6 gráficos) | ✅ Completado |
| **Fase 1** | Modo oscuro + responsive | ✅ Completado |
| **Fase 2** | Backend NestJS + PostgreSQL | 🚧 En desarrollo |
| **Fase 2** | Auth real (JWT + bcrypt) | 🚧 Pendiente |
| **Fase 2** | PDF real con PDFKit | 🚧 Pendiente |
| **Fase 2** | Swagger / Scalar | 🚧 Pendiente |
| **Fase 3** | Docker + Docker Compose | ⏳ Pendiente |
| **Fase 3** | Kubernetes (Minikube) | ⏳ Pendiente |
| **Fase 3** | Despliegue en Render + Vercel | ⏳ Pendiente |
| **Fase 4** | Agente inteligente (opcional) | ⏳ Pendiente |

---

## 📂 Estructura del Proyecto

```
jkr-electronic/
├── frontend/                    # Aplicación React
│   ├── public/
│   │   └── images/              # Imágenes locales
│   ├── src/
│   │   ├── components/          # Componentes reutilizables
│   │   │   ├── AperturaCajaModal.jsx
│   │   │   ├── CierreCajaModal.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── EscanerModal.jsx
│   │   │   ├── ImagenProducto.jsx
│   │   │   ├── PagoQRModal.jsx
│   │   │   ├── PasswordStrength.jsx
│   │   │   ├── ProductoFormModal.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SalidaModal.jsx
│   │   │   ├── SalidaPanel.jsx
│   │   │   ├── StockModal.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   ├── UsuarioFormModal.jsx
│   │   │   └── VentaPanel.jsx
│   │   ├── config/
│   │   │   └── menuConfig.js    # Menús por rol
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CajaContext.jsx
│   │   │   ├── CartContext.jsx
│   │   │   ├── MovimientosContext.jsx
│   │   │   ├── SalidasContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── UsuariosContext.jsx
│   │   ├── data/
│   │   │   └── productos.js     # Mock data
│   │   ├── pages/
│   │   │   ├── Cajas.jsx
│   │   │   ├── Estadisticas.jsx
│   │   │   ├── Inicio.jsx
│   │   │   ├── InicioAdmin.jsx
│   │   │   ├── InicioVendedor.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MiCaja.jsx
│   │   │   ├── Movimientos.jsx
│   │   │   ├── Productos.jsx
│   │   │   ├── RecuperarPassword.jsx
│   │   │   ├── Reportes.jsx
│   │   │   ├── Usuarios.jsx
│   │   │   └── Ventas.jsx
│   │   ├── utils/
│   │   │   └── generarReporte.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                     # API NestJS (próximamente)
│   └── ...
│
├── docs/                        # Documentación
│   ├── screenshots/             # Capturas
│   ├── DISENO.md               # Documento de diseño
│   └── API.md                  # Documentación de API
│
├── docker/                      # Dockerfiles (próximamente)
├── k8s/                         # Manifiestos Kubernetes (próximamente)
│
├── .gitignore
└── README.md
```

---

## 🗺️ Roadmap

### ✅ Fase 1: Frontend (Completado)
- [x] Estructura del proyecto con Vite + React
- [x] Sistema de temas (claro/oscuro)
- [x] Autenticación simulada con roles
- [x] CRUD de productos con imágenes
- [x] Carrito de ventas (efectivo/QR)
- [x] Carrito de salidas (merma/traslado)
- [x] Sistema de cajas (apertura/cierre)
- [x] CRUD de usuarios
- [x] Reportes por ubicación
- [x] Estadísticas con 6 gráficos
- [x] Dashboard diferenciado por rol
- [x] Modo responsive completo
- [x] Auditoría (mock)

### 🚧 Fase 2: Backend (En desarrollo)
- [ ] Configuración de NestJS + PostgreSQL
- [ ] Auth real (JWT + bcrypt)
- [ ] CRUD de productos con TypeORM
- [ ] Subida de imágenes (Upstash/Firebase)
- [ ] Sistema de cajas persistente
- [ ] Reportes PDF con PDFKit
- [ ] Swagger / Scalar
- [ ] Envío de correos (recuperación)
- [ ] Logs de auditoría reales

### ⏳ Fase 3: DevOps
- [ ] Dockerfile para frontend y backend
- [ ] Docker Compose
- [ ] Manifiestos de Kubernetes
- [ ] Despliegue en Render (backend)
- [ ] Despliegue en Vercel (frontend)
- [ ] GitHub Actions (CI/CD)

### ⏳ Fase 4: Extras
- [ ] Agente inteligente (chatbot con Gemini/OpenAI)
- [ ] Notificaciones push
- [ ] PWA (Progressive Web App)

---

## 🎓 Contexto Académico

- **Universidad:** Universidad Mayor de San Andrés (UMSA)
- **Carrera:** Informática
- **Materia:** Desarrollo Web Backend
- **Docente:** Jhonny Felipe Andrade
- **Semestre:** 2026/2
- **Estudiante:** Wilder Quelca Quispe
- **Repositorio:** [github.com/wilderqq/jkr-electronic](https://github.com/wilderqq/jkr-electronic)

### Requisitos de la materia cubiertos:
- ✅ Objetivo bien definido (negocio real)
- ✅ Aplicación con menú
- ✅ CRUD con eliminación lógica
- ✅ Frontend en React
- ⏳ Backend en NestJS (Fase 2)
- ✅ Validaciones en campos de entrada
- ✅ Reportes descargables
- ✅ Gráficos estadísticos
- ✅ Validación de contraseña (débil/intermedio/fuerte)
- ✅ Autenticación con login y permisos
- ✅ CAPTCHA
- ✅ Bloqueo tras 3 intentos fallidos
- ✅ Recuperación de contraseña
- ✅ Logs de acceso (auditoría)
- ✅ Responsive (móvil)
- ⏳ Swagger / Scalar (Fase 2)
- ⏳ Docker (Fase 3)
- ⏳ Kubernetes (Fase 3)
- ⏳ Despliegue en sitio gratuito (Fase 3)
- ⏳ Agente inteligente (opcional, Fase 4)

---

## 🤝 Contribuciones

Este es un proyecto académico individual, pero se aceptan sugerencias y mejoras.

### Cómo contribuir
1. Fork del proyecto.
2. Crea una rama nueva (`git checkout -b feature/nueva-mejora`).
3. Commit de tus cambios (`git commit -m "Añade nueva mejora"`).
4. Push a tu rama (`git push origin feature/nueva-mejora`).
5. Abre un Pull Request.

---

## 📄 Licencia

Este proyecto es de uso académico y personal. Para uso comercial, contactar al autor.

---

## 👨‍💻 Autor

**Wilder Quelca Quispe**

- 🎓 Estudiante de Informática - UMSA
- 📧 Email: wquelca3@umsa.bo
- 🐙 GitHub: [@WILDERQQ](https://github.com/wilderqq)

---

## 🙏 Agradecimientos

- **JKR Electronic** por confiar en este proyecto para digitalizar su negocio.
- **Docente Jhonny Felipe Andrade** por las guías de NestJS.
- **Comunidad React, NestJS y Tailwind** por la excelente documentación.

---

## 📞 Soporte

Si tienes problemas al instalar o usar el sistema:

1. Revisa la sección de [Instalación](#-instalación).
2. Verifica que tengas las versiones correctas de Node.js.
3. Abre un [issue](https://github.com/wilderqq/jkr-electronic/issues) en GitHub.

---

<div align="center">

**⭐ Si este proyecto te fue útil, dale una estrella en GitHub ⭐**

Hecho con ❤️ en Bolivia 🇧🇴

</div>