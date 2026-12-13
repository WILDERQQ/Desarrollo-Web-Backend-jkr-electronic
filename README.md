# 🛒 JKR Electronic - Sistema de Gestión de Inventario

Sistema web completo para la gestión de inventario de componentes de robótica y electrónica, desarrollado para el negocio real **JKR Electronic**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?logo=jsonwebtokens)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?logo=swagger&logoColor=black)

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
- [Contexto Académico](#-contexto-académico)
- [Contribuciones](#-contribuciones)
- [Licencia](#-licencia)
- [Autor](#-autor)

---

## 📖 Descripción

**JKR Electronic** es un sistema de gestión de inventario diseñado a medida para un negocio real de venta de componentes de robótica y electrónica. El sistema permite:

- Controlar el stock de productos en **dos ubicaciones** (Tienda y Almacén).
- Registrar **ventas** con múltiples métodos de pago (Efectivo y QR).
- Gestionar la **caja diaria** de cada vendedor con apertura y cierre de turno.
- Generar **reportes PDF** con vista previa en pantalla.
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
- ✅ Generar reportes PDF profesionales con tablas.

---

## ✨ Características

### 🔐 Seguridad
- Autenticación con **login y contraseña** encriptada con **bcrypt**.
- **CAPTCHA de texto** (imagen SVG generada en el backend con `svg-captcha`).
- **Bloqueo de cuenta** tras 3 intentos fallidos (1 minuto en pruebas).
- **Medidor de fortaleza** de contraseña (Débil / Intermedia / Fuerte).
- **Roles y permisos** diferenciados (Administrador / Vendedor) con Guards de NestJS.
- **Logs de auditoría** (usuario, IP, evento, navegador, fecha y hora) en PostgreSQL.
- **JWT** para autenticación de rutas.

### 📦 Inventario
- CRUD completo de productos con **eliminación lógica** (`activo: boolean`).
- **Imágenes** de productos (campo URL, listo para subida a Cloudinary/S3).
- Categorías predefinidas (Placas, Sensores, Actuadores, Componentes, Cables, Prototipado, Herramientas).
- **Stock mínimo** configurable por producto → alertas automáticas.
- **Dos ubicaciones**: Tienda y Almacén.
- **Escaneo de códigos** de barras/QR (simulado, preparado para cámara real con `html5-qrcode`).
- **Generación automática de códigos** si el producto no tiene uno.
- **Movimiento de entrada automático** al crear un producto (stock inicial).
- **Movimiento de entrada automático** al aumentar stock.

### 🛒 Ventas
- **Carrito de venta** con múltiples productos.
- Selección de **método de pago**: Efectivo o QR.
- **Cálculo automático de cambio** cuando se paga en efectivo.
- **QR estático** del negocio para pagos con transferencia.
- **Descuento automático de stock** al confirmar.
- **Actualización automática de la caja** del vendedor (`ventasEfectivo` / `ventasQr`).
- Bloqueo de venta si **no hay caja abierta**.

### 💰 Caja
- **Apertura de turno** con saldo inicial (efectivo + QR).
- **Cierre de turno** con arqueo y detección de diferencias.
- **Ingresos y retiros de efectivo** por parte del administrador.
- **Caja por vendedor y por turno** (cada usuario abre la suya).
- Historial completo de cajas (abiertas y cerradas) en PostgreSQL.
- Visualización de ventas del turno (producto por producto).

### 📄 Reportes PDF
- **Inventario actual** (por Tienda, Almacén o Ambos).
- **Productos con bajo stock** (por ubicación).
- **Movimientos por fecha** (con rango seleccionable).
- **Vista previa en pantalla** dentro de un modal con `<iframe>`.
- **Descarga directa** del PDF con un botón.
- **Tablas profesionales** con `pdfkit-table` (cabeceras, bordes, filas alternadas).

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
| **Axios** | latest | Cliente HTTP con interceptores |
| **date-fns** | latest | Manejo de fechas |

### Backend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| **NestJS** | 11 | Framework de backend |
| **TypeORM** | latest | ORM para PostgreSQL |
| **PostgreSQL** | 16 | Base de datos |
| **JWT** | latest | Autenticación |
| **bcrypt** | latest | Encriptación de contraseñas |
| **svg-captcha** | latest | CAPTCHA de texto |
| **pdfkit-table** | latest | Reportes PDF con tablas |
| **Swagger** | latest | Documentación de API |

### DevOps (próximamente)
- **Docker** y **Docker Compose**.
- **Kubernetes** (Minikube).
- **Render** (backend) + **Vercel** (frontend).
- **GitHub Actions** para CI/CD.

---

## 🏗️ Arquitectura

```text
┌─────────────────┐      ┌──────────────────┐      ┌──────────────┐
│  React (Vite)   │─────▶│   NestJS (API)   │─────▶│  PostgreSQL  │
│    Frontend     │      │ + JWT + Swagger  │      │              │
└─────────────────┘      └──────────────────┘      └──────────────┘
        │                         │
        │                         ├── JWT + Roles (Guards)
        │                         ├── bcrypt (contraseñas)
        │                         ├── svg-captcha (CAPTCHA)
        │                         ├── pdfkit-table (PDFs)
        │                         └── Auditoría (logs en BD)
        │
        ├── Axios (interceptores)
        ├── Recharts (gráficos)
        ├── TailwindCSS (estilos)
        └── Lucide (iconos)
```

### Estructura de Contextos (Frontend)
```text
ThemeContext       → Modo claro/oscuro
AuthContext        → Usuario, rol, login/logout con JWT
CartContext        → Carrito de ventas
SalidasContext     → Carrito de salidas
MovimientosContext → Historial de movimientos
```

### Hooks personalizados
```text
useCaptcha → Carga y valida CAPTCHA del backend
useCaja    → Maneja la caja del vendedor (abrir/cerrar/consultar)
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
| Ver todas las cajas | ✅ | ❌ |
| Ingresar/Retirar efectivo de cajas | ✅ | ❌ |
| Crear usuarios | ✅ | ❌ |
| Ver auditoría | ✅ | ❌ |
| Ver reportes | ✅ | ❌ |
| Ver estadísticas completas | ✅ | ❌ |
| Ver QR de pago | ✅ | ✅ |

---

## 🧩 Módulos del Sistema

1. **Autenticación y Seguridad:** Login con CAPTCHA de texto, validación de contraseña, bloqueo por intentos, JWT, roles y permisos, logs de auditoría.
2. **Usuarios:** CRUD con eliminación lógica, asignación de roles, filtros y pestaña de auditoría integrada.
3. **Productos (Inventario):** CRUD con imágenes, categorías, control de stock mínimo, ubicación (Tienda/Almacén), escaneo de códigos.
4. **Movimientos:** Registro de entradas y salidas con precio, motivo, ubicación y usuario responsable. Movimientos automáticos al crear productos y aumentar stock.
5. **Ventas:** Carrito de ventas con método de pago (Efectivo/QR), cálculo de cambio, actualización automática de caja y descuento de stock.
6. **Cajas:** Apertura/cierre de turno con arqueo, ingresos/retiros de efectivo por el admin, historial persistente en PostgreSQL.
7. **Reportes PDF:** 3 reportes × 3 ubicaciones, con **vista previa en pantalla** y descarga directa. Tablas profesionales con `pdfkit-table`.
8. **Estadísticas:** 6 gráficos con filtros por período (7d, 30d, todo).
9. **Auditoría:** Logs de acceso (usuario, IP, evento, navegador, fecha y hora) en PostgreSQL.

---

## 🚀 Instalación

### Requisitos previos
- **Node.js** 20 LTS o superior ([descargar](https://nodejs.org/))
- **npm** 10 o superior
- **Git** ([descargar](https://git-scm.com/))
- **PostgreSQL** 16 ([descargar](https://www.postgresql.org/download/))
- Navegador moderno (Chrome, Firefox, Edge, Safari)

### Pasos

#### 1. Clonar el repositorio
```bash
git clone https://github.com/WILDERQQ/jkr-electronic.git
cd jkr-electronic
```

#### 2. Configurar el backend
```bash
cd backend
npm install
```

Crea un archivo `.env` en `backend/` con:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=jkr_inventory
JWT_SECRET=jkr-secret-key-super-seguro-2026
PORT=3001
```

Crea la base de datos en PostgreSQL:
```sql
CREATE DATABASE jkr_inventory;
```

Ejecuta el backend:
```bash
npm run start:dev
```
- **API Backend:** `http://localhost:3001`
- **Documentación Swagger:** `http://localhost:3001/api/docs`

#### 3. Configurar el frontend
```bash
cd ../frontend
npm install
npm run dev
```
- **Aplicación Web:** `http://localhost:5173`

---

## 🔑 Credenciales de Prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| **Administrador** | `admin@jkr.com` | `Admin123!` |
| **Vendedor** | `maria@jkr.com` | `Vendedor123!` |

> ⚠️ **Importante:** No olvides escribir el texto del CAPTCHA antes de iniciar sesión. Si la contraseña falla 3 veces, la cuenta se bloquea por 1 minuto.

---

## 📸 Capturas de Pantalla

Las capturas se encuentran almacenadas en la carpeta `docs/screenshots/`.

- **🔐 Login**
  ![Login](docs/screenshots/login.png)

- **📊 Dashboard Administrador**
  ![Dashboard Administrador](docs/screenshots/dashboard-admin.png)

- **📦 Productos**
  ![Productos](docs/screenshots/productos.png)

- **🛒 Carrito de Ventas**
  ![Carrito de Ventas](docs/screenshots/venta.png)

- **💰 Mi Caja (Vendedor)**
  ![Mi Caja](docs/screenshots/mi-caja.png)

- **📈 Estadísticas**
  ![Estadísticas](docs/screenshots/estadisticas.png)

- **📄 Reportes PDF**
  ![Reportes PDF](docs/screenshots/reportes.png)

- **🌙 Modo Oscuro**
  ![Modo Oscuro](docs/screenshots/modo-oscuro.png)

---

## 📊 Estado del Proyecto

| Fase | Módulo | Estado |
|:----:|--------|:------:|
| Fase 1 | Frontend completo (React + Vite + Tailwind) | ✅ Completado |
| Fase 1 | Backend NestJS + PostgreSQL | ✅ Completado |
| Fase 1 | Auth real (JWT + bcrypt) | ✅ Completado |
| Fase 1 | CAPTCHA de texto (`svg-captcha`) | ✅ Completado |
| Fase 1 | CRUD Productos con eliminación lógica | ✅ Completado |
| Fase 1 | Movimientos (entradas, salidas, ventas) | ✅ Completado |
| Fase 1 | Cajas persistentes (apertura/cierre/arqueo) | ✅ Completado |
| Fase 1 | Reportes PDF con vista previa y tablas | ✅ Completado |
| Fase 1 | Estadísticas (6 gráficos) | ✅ Completado |
| Fase 1 | Modo oscuro + responsive | ✅ Completado |
| Fase 1 | Auditoría de accesos | ✅ Completado |
| Fase 2 | Docker + Docker Compose | ⏳ Pendiente |
| Fase 2 | Kubernetes (Minikube) | ⏳ Pendiente |
| Fase 2 | Despliegue en Render + Vercel | ⏳ Pendiente |
| Fase 2 | Swagger / Scalar | ⏳ Pendiente |
| Fase 3 | Subida de imágenes a Cloudinary | ⏳ Pendiente |
| Fase 3 | Escáner real con cámara (`html5-qrcode`) | ⏳ Pendiente |
| Fase 3 | Agente inteligente (opcional) | ⏳ Pendiente |

---

## 📂 Estructura del Proyecto

```text
jkr-electronic/
├── frontend/                    # Aplicación React
│   ├── src/
│   │   ├── api/                 # Servicios Axios
│   │   ├── components/          # Componentes reutilizables
│   │   ├── config/              # Menús por rol
│   │   ├── context/             # Contextos (Auth, Cart, Theme)
│   │   ├── hooks/               # useCaptcha, useCaja
│   │   ├── pages/               # Páginas de la app
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                     # API NestJS
│   └── src/
│       ├── auth/                # Login, JWT, guards, roles
│       ├── captcha/             # CAPTCHA de texto (svg-captcha)
│       ├── usuarios/            # CRUD de usuarios
│       ├── productos/           # CRUD de productos
│       ├── movimientos/         # Entradas y salidas
│       ├── cajas/               # Apertura/cierre/arqueo
│       ├── reportes/            # PDFs con pdfkit-table
│       ├── auditoria/           # Logs de acceso
│       ├── app.module.ts
│       └── main.ts
│
├── docs/
│   └── screenshots/             # Capturas de pantalla del sistema
│
├── docker/                      # Dockerfiles (próximamente)
├── k8s/                         # Manifiestos Kubernetes (próximamente)
│
├── .gitignore
├── index.html                   # Página con datos del estudiante
└── README.md
```

---

## 🗺️ Roadmap

### ✅ Fase 1: Frontend + Backend (Completado)
- [x] Estructura del proyecto con Vite + React
- [x] Sistema de temas (claro/oscuro)
- [x] Autenticación real con JWT y roles
- [x] CAPTCHA de texto con `svg-captcha`
- [x] CRUD de productos con eliminación lógica
- [x] Carrito de ventas (efectivo/QR)
- [x] Carrito de salidas (merma/traslado)
- [x] Sistema de cajas persistente en PostgreSQL
- [x] CRUD de usuarios
- [x] Reportes PDF con vista previa y tablas
- [x] Estadísticas con 6 gráficos
- [x] Dashboard diferenciado por rol
- [x] Modo responsive completo
- [x] Auditoría real (logs en BD)

### ⏳ Fase 2: DevOps
- [ ] Dockerfile para frontend y backend
- [ ] Docker Compose
- [ ] Manifiestos de Kubernetes
- [ ] Despliegue en Render (backend)
- [ ] Despliegue en Vercel (frontend)
- [ ] Swagger publicado
- [ ] GitHub Actions (CI/CD)

### ⏳ Fase 3: Extras
- [ ] Subida de imágenes a Cloudinary
- [ ] Escáner real con cámara (`html5-qrcode`)
- [ ] Agente inteligente (chatbot con Gemini/OpenAI)
- [ ] PWA (Progressive Web App)

---

## 🎓 Contexto Académico

- **Universidad:** Universidad Mayor de San Andrés (UMSA)
- **Carrera:** Informática
- **Materia:** Desarrollo Web Backend
- **Docente:** Jhonny Felipe Andrade
- **Semestre:** 2026/2
- **Estudiante:** Wilder Quelca Quispe
- **Repositorio:** [github.com/WILDERQQ/jkr-electronic](https://github.com/WILDERQQ/jkr-electronic)

### Requisitos de la materia cubiertos:
- ✅ Objetivo bien definido (negocio real)
- ✅ Aplicación con menú
- ✅ CRUD con eliminación lógica
- ✅ Frontend en React
- ✅ Backend en NestJS
- ✅ Validaciones en campos de entrada
- ✅ Reportes en PDF (con vista previa)
- ✅ Gráficos estadísticos
- ✅ Validación de contraseña (débil/intermedio/fuerte)
- ✅ Autenticación con login y permisos
- ✅ CAPTCHA
- ✅ Bloqueo tras 3 intentos fallidos
- ⏳ Recuperación de contraseña (pendiente de Nodemailer)
- ✅ Logs de acceso (auditoría)
- ✅ Responsive (móvil)
- ⏳ Swagger / Scalar (Fase 2)
- ⏳ Docker (Fase 2)
- ⏳ Kubernetes (Fase 2)
- ⏳ Despliegue en sitio gratuito (Fase 2)
- ⏳ Agente inteligente (opcional, Fase 3)

---

## 🤝 Contribuciones

Este es un proyecto académico individual, pero se aceptan sugerencias y mejoras.

1. Haz un Fork del proyecto.
2. Crea una rama nueva (`git checkout -b feature/nueva-mejora`).
3. Haz commit de tus cambios (`git commit -m "Añade nueva mejora"`).
4. Haz push a tu rama (`git push origin feature/nueva-mejora`).
5. Abre un Pull Request.

---

## 📄 Licencia

Este proyecto es de uso académico y personal. Para uso comercial, contactar al autor.

---

## 👨‍💻 Autor

**Wilder Quelca Quispe**
- 🎓 Estudiante de Informática - UMSA
- 📧 Email: [wquelca3@umsa.bo](mailto:wquelca3@umsa.bo)
- 🐙 GitHub: [@WILDERQQ](https://github.com/WILDERQQ)

---

## 🙏 Agradecimientos

- **JKR Electronic** por confiar en este proyecto para digitalizar su negocio.
- Docente **Jhonny Felipe Andrade** por las guías de NestJS.
- Comunidad **React**, **NestJS** y **Tailwind** por la excelente documentación.

---

## 📞 Soporte

Si tienes problemas al instalar o usar el sistema:
1. Revisa la sección de [Instalación](#-instalación).
2. Verifica que tengas las versiones correctas de Node.js y PostgreSQL.
3. Abre un *issue* en GitHub.

---

<div align="center">

⭐ **Si este proyecto te fue útil, dale una estrella en GitHub** ⭐

Hecho con ❤️ en Bolivia 🇧🇴

</div>