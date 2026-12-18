# 🛒 Desarrollo Web Backend - JKR Electronic - Sistema de Gestión de Inventario

Sistema web completo para la gestión de inventario de componentes de robótica y electrónica, desarrollado para el negocio real **JKR Electronic**.

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Objetivo](#-objetivo)
- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Arquitectura](#-arquitectura)
- [Roles y Permisos](#-roles-y-permisos)
- [Instalación](#-instalación)
- [Credenciales de Prueba](#-credenciales-de-prueba)
- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Docker y Kubernetes](#-docker-y-kubernetes)
- [Despliegue en Producción](#-despliegue-en-producción)
- [Estado del Proyecto](#-estado-del-proyecto)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Contexto Académico](#-contexto-académico)
- [Autor](#-autor)

---

## 📖 Descripción

**JKR Electronic** es un sistema de gestión de inventario para un negocio real de venta de componentes de robótica. Permite controlar stock en dos ubicaciones (Tienda y Almacén), registrar ventas con métodos de pago Efectivo/QR, gestionar cajas diarias con arqueo, generar reportes PDF con vista previa, visualizar estadísticas en tiempo real y usar un agente inteligente con IA.

El proyecto nace como parte de la materia **Desarrollo Web Backend** de la carrera de Informática de la **Universidad Mayor de San Andrés (UMSA)**.

## 🎯 Objetivo

> Desarrollar un sistema web que digitalice y automatice el control de inventario de JKR Electronic, permitiendo al administrador y vendedores gestionar productos, ventas y caja de manera eficiente, segura y accesible desde dispositivos móviles.

## ✨ Características

### 🔐 Seguridad

* Login con **JWT** y contraseña encriptada con **bcrypt**.

* **CAPTCHA de texto** (imagen SVG generada en el backend con `svg-captcha`).

* **Bloqueo de cuenta** tras 3 intentos fallidos (1 minuto).

* **Recuperación de contraseña por correo** con **Resend** + código temporal.

* Medidor de fortaleza de contraseña (Débil / Intermedia / Fuerte).

* Roles y permisos (Administrador / Vendedor) con Guards de NestJS.

* **Logs de auditoría** (usuario, IP, evento, navegador, fecha y hora) en PostgreSQL.

### 📦 Inventario

* CRUD de productos con **eliminación lógica**.

* **Subida de imágenes a Cloudinary** (integración real).

* Categorías, stock mínimo, ubicaciones (Tienda / Almacén).

* **Movimiento de entrada automático** al crear producto y al aumentar stock.

* **Escáner real de códigos de barras/QR** con la cámara (`html5-qrcode`).

### 🛒 Ventas

* Carrito con múltiples productos.

* Métodos de pago: Efectivo y QR.

* Cálculo automático de cambio.

* Actualización automática de la caja del vendedor.

* Descuento de stock al confirmar.

### 💰 Caja

* Apertura/cierre de turno con arqueo.

* Ingresos y retiros de efectivo por el administrador.

* Caja por vendedor y por turno.

* Historial persistente en PostgreSQL.

### 📄 Reportes PDF

* Inventario actual, productos con bajo stock, movimientos por fecha.

* **Vista previa en pantalla** (iframe) + descarga directa.

* Tablas profesionales con **`pdfkit-table`**.

### 📈 Estadísticas

* Stock por categoría, distribución Tienda vs Almacén.

* Movimientos mensuales, top 5 productos vendidos.

* Métodos de pago, tendencia de ventas.

### 🤖 Agente Inteligente (Gemini)

* Chat en lenguaje natural consultando la base de datos real.

* **Recomendaciones de compra** basadas en stock bajo.

* **Notificaciones por correo** (Resend) de stock crítico.

* **Búsqueda semántica** en el inventario.

* **Consulta de sugerencias** basado en la base de datos.

* Contexto por sesión.

### 🎨 Interfaz

* Modo claro / oscuro persistente.

* 100% responsive (móvil, tablet, escritorio).

* Componentes reutilizables con TailwindCSS.

## 🛠️ Tecnologías

| Capa | Tecnologías | 
| ----- | ----- | 
| **Frontend** | React 19, Vite, React Router, TailwindCSS, Recharts, Lucide, Axios, html5-qrcode | 
| **Backend** | NestJS 11, TypeORM, PostgreSQL 16, JWT, bcrypt, svg-captcha, pdfkit-table, Resend, Cloudinary, Gemini AI | 
| **DevOps** | Docker, Docker Compose, Kubernetes (Docker Desktop), Render, Vercel | 

## 🏗️ Arquitectura

```text
┌─────────────────┐     ┌──────────────────┐     ┌──────────────┐
│  React (Vite)   │────▶│  NestJS (API)    │────▶│  PostgreSQL  │
│  Frontend       │     │  + JWT + Swagger │     │              │
└─────────────────┘     └──────────────────┘     └──────────────┘
        │                        │
        │                        ├── JWT + Roles (Guards)
        │                        ├── bcrypt (contraseñas)
        │                        ├── svg-captcha (CAPTCHA)
        │                        ├── Resend (correos)
        │                        ├── Cloudinary (imágenes)
        │                        ├── pdfkit-table (PDFs)
        │                        └── Gemini (agente IA)
        │
        └── Axios (interceptores)
        └── Recharts (gráficos)
        └── TailwindCSS (estilos)
```

## 👥 Roles y Permisos

| Funcionalidad | Administrador | Vendedor | 
| ----- | :---: | :---: | 
| Login | ✅ | ✅ | 
| Dashboard completo | ✅ | ❌ | 
| Dashboard personal | ❌ | ✅ | 
| Ver productos | ✅ | ✅ | 
| Crear/Editar/Eliminar productos | ✅ | ❌ | 
| Aumentar stock | ✅ | ❌ | 
| Vender | ✅ | ✅ | 
| Abrir/Cerrar caja | ✅ | ✅ | 
| Ver todas las cajas | ✅ | ❌ | 
| Crear usuarios | ✅ | ❌ | 
| Ver reportes / estadísticas | ✅ | ❌ | 
| Ver auditoría | ✅ | ❌ | 
| Usar agente inteligente | ✅ | ❌ | 

## 🚀 Instalación

### Requisitos

* Node.js 20+, npm 10+, PostgreSQL 16+, Git

### Backend

```bash
cd backend
npm install
```

Crea `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=jkr_inventory
JWT_SECRET=jkr-secret-key-super-seguro-2026
PORT=3001
RESEND_API_KEY=re_tu_api_key
RESEND_FROM_EMAIL=onboarding@resend.dev
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
GEMINI_API_KEY=AIza_tu_api_key
ADMIN_EMAIL=tu_correo@gmail.com
```

Crea la BD:

```sql
CREATE DATABASE jkr_inventory;
```

Ejecuta:

```bash
npm run start:dev
```

* **Backend:** `http://localhost:3001`

* **Swagger:** `http://localhost:3001/api/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

* **Frontend:** `http://localhost:5173`

---

## 👤 Crear el primer usuario (Base de datos vacía)

La base de datos empieza vacía. No existe ningún usuario para hacer login. El registro desde el frontend requiere CAPTCHA y no se puede usar sin sesión. Por eso, el primer Administrador debe crearse manualmente con **EchoAPI/Postman** (o cualquier cliente HTTP).

### Paso 1: Obtener un CAPTCHA
```http
GET http://localhost:3001/captcha
```

Respuesta:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "image": "data:image/svg+xml;base64,PHN2Zy..."
}
```
Copia el `id` y abre la imagen (el data URL en el navegador) para ver las letras.

### Paso 2: Registrar el Admin
```http
POST http://localhost:3001/auth/register
Content-Type: application/json

{
  "nombre": "Admin JKR",
  "email": "admin@jkr.com",
  "password": "Admin123!",
  "rol": "Administrador",
  "captchaId": "EL_ID_DEL_PASO_1",
  "captchaText": "LAS_LETRAS_QUE_VISTE"
}
```

Respuesta esperada:
```json
{ "mensaje": "Usuario registrado exitosamente", "id": 1 }
```

### Paso 3: Iniciar sesión
1. Abre `http://localhost:5173`.
2. Inicia sesión con `admin@jkr.com` / `Admin123!` + CAPTCHA.

### Paso 4: Crear el Vendedor (opcional)
Una vez logueado como Admin, ve a **Usuarios → Nuevo Usuario** y crea un vendedor con:
- **Nombre:** Vendedor JKR
- **Email:** `vende@jkr.com`
- **Contraseña:** `Vende123!`
- **Rol:** Vendedor

> ⚠️ Si usas Docker Compose, la BD del contenedor también empieza vacía. Debes hacer el mismo proceso contra `http://localhost:3001`.

---

## 🔑 Credenciales de Prueba

* **Admin:** `admin@jkr.com` / `Admin123!`

* **Vendedor:** `vende@jkr.com` / `Vende123!`

## 📸 Capturas de Pantalla

Las capturas se encuentran en la carpeta `docs/screenshots/`.

### 🔐 Login
![Login](docs/screenshots/login.png)

### 📊 Dashboard Administrador
![Dashboard Administrador](docs/screenshots/dashboard-admin.png)

### 📦 Productos
![Productos](docs/screenshots/productos.png)

### 🛒 Carrito de Ventas
![Carrito de Ventas](docs/screenshots/venta.png)

### 💰 Mi Caja (Vendedor)
![Mi Caja](docs/screenshots/mi-caja.png)

### 📈 Estadísticas
![Estadísticas](docs/screenshots/estadisticas.png)

### 📄 Reportes PDF
![Reportes PDF](docs/screenshots/reportes.png)
![Reportes PDF](docs/screenshots/reportes1.png)

### 🌙 Modo Oscuro
![Modo Oscuro](docs/screenshots/modo-oscuro.png)
![Modo Oscuro](docs/screenshots/modo-oscuro1.png)

### Agente IA
![Modo Oscuro](docs/screenshots/agente.png)

## 🐳 Docker y Kubernetes

### Docker Compose

```bash
docker compose up -d
```

* Backend en `http://localhost:3001`

* PostgreSQL en `localhost:5433`

### Kubernetes (Docker Desktop)

```bash
kubectl create secret generic backend-env --from-env-file=.env.k8s
kubectl apply -f k8s/
kubectl get pods
```

Escalar:

```bash
kubectl scale deployment backend --replicas=3
```

## 🌐 Despliegue en Producción

* **Backend:** [Render](https://render.com) → `https://jkr-backend.onrender.com`

* **Frontend:** [Vercel](https://vercel.com) → `https://jkr-electronic-ttau.vercel.app`

* **Base de datos:** PostgreSQL en Render (gratis, expira a los 30 días)

### Variables de entorno en Render

`DATABASE_URL`, `JWT_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY`, `ADMIN_EMAIL`, `PORT`

## 📊 Estado del Proyecto

| Fase | Módulo | Estado | 
| ----- | ----- | :---: | 
| **Fase 1** | Frontend React + Tailwind + modo oscuro | ✅ | 
| **Fase 1** | Backend NestJS + PostgreSQL | ✅ | 
| **Fase 1** | Auth con JWT + CAPTCHA + bloqueo | ✅ | 
| **Fase 1** | CRUD Productos + eliminación lógica | ✅ | 
| **Fase 1** | Movimientos + Ventas + Cajas | ✅ | 
| **Fase 1** | Reportes PDF con vista previa | ✅ | 
| **Fase 1** | Estadísticas (6 gráficos) | ✅ | 
| **Fase 1** | Recuperación de contraseña por correo | ✅ | 
| **Fase 1** | Subida de imágenes (Cloudinary) | ✅ | 
| **Fase 1** | Escáner real de códigos de barras | ✅ | 
| **Fase 1** | Agente inteligente con Gemini | ✅ | 
| **Fase 2** | Docker + Docker Compose | ✅ | 
| **Fase 2** | Kubernetes (Docker Desktop) | ✅ | 
| **Fase 2** | Despliegue Render + Vercel | ✅ | 
| **Fase 2** | Swagger / Scalar | ✅ | 
| **Fase 3** | Agente inteligente  | ✅ | 

## 📂 Estructura del Proyecto

```text
jkr-electronic/
├── frontend/
│   ├── src/
│   │   ├── api/              # Servicios Axios
│   │   ├── components/       # Componentes reutilizables
│   │   ├── config/           # Menús por rol
│   │   ├── context/          # Auth, Cart, Theme
│   │   ├── hooks/            # useCaptcha, useCaja
│   │   ├── pages/            # Páginas
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   └── src/
│       ├── auth/             # Login, JWT, guards, recuperación
│       ├── captcha/          # CAPTCHA de texto
│       ├── usuarios/         # CRUD usuarios
│       ├── productos/        # CRUD productos + upload
│       ├── movimientos/      # Entradas y salidas
│       ├── cajas/            # Apertura/cierre/arqueo
│       ├── reportes/         # PDFs con pdfkit-table
│       ├── auditoria/        # Logs de acceso
│       ├── mail/             # Resend
│       ├── cloudinary/       # Subida de imágenes
│       ├── agente/           # Agente IA con Gemini
│       ├── app.module.ts
│       └── main.ts
│
├── docs/
│   └── screenshots/
│
├── k8s/
│   ├── deployment.yaml
│   └── service.yaml
│
├── docker-compose.yml
├── .env.k8s
├── .gitignore
├── index.html
└── README.md
```

## 🎓 Contexto Académico

* **Universidad:** Universidad Mayor de San Andrés (UMSA)

* **Carrera:** Informática

* **Materia:** Desarrollo Web Backend

* **Docente:** Jhonny Felipe Andrade

* **Semestre:** 2026/2

* **Estudiante:** Wilder Quelca Quispe

* **Repositorio:** [github.com/WILDERQQ/jkr-electronic](https://github.com/WILDERQQ/jkr-electronic)

* **Sitio desplegado:** [jkr-electronic-ttau.vercel.app](https://jkr-electronic-ttau.vercel.app)

### Requisitos cubiertos

* ✅ Objetivo bien definido (negocio real)

* ✅ Aplicación con menú

* ✅ CRUD con eliminación lógica

* ✅ Frontend en React

* ✅ Backend en NestJS

* ✅ Validaciones en campos de entrada

* ✅ Reportes en PDF (con vista previa)

* ✅ Gráficos estadísticos

* ✅ Validación de contraseña (débil/intermedio/fuerte)

* ✅ Autenticación con login y permisos

* ✅ CAPTCHA

* ✅ Bloqueo tras 3 intentos fallidos

* ✅ Recuperación de contraseña por correo

* ✅ Logs de acceso (auditoría)

* ✅ Responsive (móvil)

* ✅ Documentación con Swagger

* ✅ Subido a GitHub

* ✅ Desplegado en sitio gratuito

* ✅ Docker + Kubernetes

* ✅ Agente inteligente (opcional)

## 👨‍💻 Autor

**Wilder Quelca Quispe**

* 🎓 Estudiante de Informática - UMSA

* 📧 Email: wilderquelcaquispe@gmail.com

* 🐙 GitHub: [@WILDERQQ](https://github.com/WILDERQQ)

---

<div align="center">

**⭐ Si este proyecto te fue útil, dale una estrella en GitHub ⭐**

Hecho con ❤️ en Bolivia 🇧🇴

</div>