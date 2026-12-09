# Diseño: Programa de Fidelización y Panel Administrador (Firebase)

**Proyecto:** Terránea Coffee Bar & Ceramics  
**Fecha:** 2026-12-02  
**Stack:** React 19 + Vite (GitHub Pages con `base: './'`) + Firebase (Firestore + Authentication)

---

## 1. Resumen y Objetivos

Incorporar dos capacidades conectadas a la nube mediante **Firebase** manteniendo la compatibilidad con el hosting estático en **GitHub Pages**:

1. **Club Terránea (Fidelización de Clientes):** Formulario de inscripción para recibir promociones y obtener una **Tarjeta Digital Terránea** con código único y código QR, donde el cliente acumula sellos por pedido hasta desbloquear un premio canjeable en caja.
2. **Panel Administrador (`#/admin`):** Acceso exclusivo autenticado para el rol `admin` que permite gestionar el menú (CRUD completo: editar precios simples o con variantes `Simple`/`Doble`, agregar alternativas, pausar o eliminar) y administrar los sellos/canjes de los clientes en caja.

---

## 2. Arquitectura y Navegación

- **Routing compatible con GitHub Pages:** Se usará navegación por hash (`window.location.hash`: `#/` catálogo público, `#/fidelizacion` consulta/inscripción del cliente, `#/admin` panel administrador) para evitar errores `404` al recargar en GitHub Pages.
- **Fallback resiliente del catálogo:** Si las variables `VITE_FIREBASE_*` no están configuradas todavía o hay fallo de red en la carga inicial, la carta pública utiliza `src/data/products.js` como respaldo de solo lectura para no interrumpir la visualización del menú.
- **Lazy loading del SDK de Firebase y Panel Admin:** Los módulos de `#/admin` se cargarán bajo demanda (`React.lazy` + `Suspense`) para no penalizar el rendimiento/LCP de la página principal.

---

## 3. Modelo de Datos en Cloud Firestore

### 3.1 Colección `menu_items/{itemId}`
Almacena los productos del menú sincronizados en tiempo real con la carta pública.
- `code` (`string`): Ej. `"01"`, `"02"`.
- `name` (`string`): Ej. `"Súper Tonic"`.
- `category` (`string`): `"mocktails" | "bebidas-calientes" | "bebidas-frias" | "comida"`.
- `categoryLabel` (`string`): Nombre legible de la categoría.
- `description` (`string`): Descripción corta del producto.
- `price` (`string`): Precio mostrado (ej. `"$4.600"` o `"$2.300 / $2.800"`).
- `variants` (`Array<{ label: string, price: string }>`, opcional): Variantes como `Simple` / `Doble`.
- `image` (`string`): Ruta relativa local (`./menu/...`) o URL externa/Firebase Storage.
- `tags` (`string[]`): Ej. `["Vegano"]`, `["De Autor"]`.
- `featured` (`boolean`): Producto destacado.
- `isActive` (`boolean`): Si es `false`, se oculta de la carta pública pero permanece editable en el panel admin.
- `sortOrder` (`number`): Orden de aparición dentro de su categoría.
- `updatedAt` (`timestamp`): Última actualización.

### 3.2 Colección `loyalty_customers/{customerId}`
Almacena a los clientes inscritos en el programa de fidelización.
- `cardCode` (`string`, único): Código legible tipo `"TERR-4829"`.
- `name` (`string`): Nombre completo del cliente.
- `email` (`string`): Correo en minúsculas (indexado para consulta rápida).
- `phone` (`string`): WhatsApp normalizado (ej. `"+569..."`).
- `acceptsPromos` (`boolean`): Consentimiento explícito para recibir promociones.
- `stampsCount` (`number`): Sellos acumulados en el ciclo actual (`0` a `stampsRequired`).
- `totalOrders` (`number`): Histórico total de pedidos registrados.
- `rewardsAvailable` (`number`): Premios listos para canjear.
- `rewardsRedeemed` (`number`): Histórico de premios ya canjeados.
- `createdAt` (`timestamp`) / `updatedAt` (`timestamp`).

### 3.3 Subcolección `loyalty_customers/{customerId}/events/{eventId}`
Auditoría de movimientos de la tarjeta:
- `type`: `"stamp" | "redeem"`
- `delta`: `+1` o `-stampsRequired`
- `adminUid`: UID del administrador que registró el movimiento.
- `createdAt`: `timestamp`

### 3.4 Documento `settings/loyalty`
Configuración global de la tarjeta:
- `stampsRequired` (`number`, default `10`, configurable entre `5` y `12`).
- `rewardTitle` (`string`, default `"1 café o mocktail gratis a elección"`).

### 3.5 Colección `admins/{uid}`
Control de acceso por rol:
- Existencia del documento con `{ email, role: "admin", active: true }`.

---

## 4. Flujos de Usuario

### 4.1 Flujo del Cliente — Inscripción y Tarjeta Digital (`#/fidelizacion` y acceso directo desde la web)
1. **Inscripción:** El cliente completa Nombre, Email, WhatsApp y marca si desea recibir promociones.
   - Se valida que no exista otra tarjeta con el mismo email o WhatsApp; si ya existe, se muestra su tarjeta actual sin duplicarla.
   - Si es nuevo, se crea el documento en `loyalty_customers` con `stampsCount: 0`, `rewardsAvailable: 0` y un `cardCode` único.
2. **Visualización de Tarjeta Digital:**
   - Muestra el nombre del titular, `cardCode` (ej. `TERR-4829`), código QR generado localmente en SVG (sin peticiones externas) y una grilla visual de sellos (`0 / 10`).
   - Cuando `rewardsAvailable > 0`, muestra un banner destacado indicando **"¡Tienes un premio disponible!"** para presentar en caja.
3. **Consulta de Tarjeta Existente:**
   - El cliente puede ingresar su **Email**, **WhatsApp** o **Código de Tarjeta** para recuperar su tarjeta digital en cualquier momento.

### 4.2 Flujo del Administrador (`#/admin`)
1. **Autenticación y Verificación de Rol:**
   - Pantalla de login con Email y Contraseña (`signInWithEmailAndPassword`).
   - Al iniciar sesión, se verifica que exista su UID en `admins/{uid}` con `active == true`. Si no es administrador, se cierra la sesión y se muestra acceso denegado.
2. **Pestaña 1 — Menú (CRUD):**
   - **Carga inicial (Seed):** Si `menu_items` está vacío en Firestore, botón de un clic para importar los 29 productos actuales de `products.js` a Firestore.
   - **Listado:** Filtro por categoría y buscador rápido.
   - **Crear / Editar:** Formulario modal para nombre, categoría, código, descripción, precio único o variantes (`Simple` / `Doble`), etiquetas (`Vegano`, `De Autor`, etc.), imagen (selector de imágenes existentes o URL personalizada) y estado activo/oculto.
   - **Eliminar:** Confirmación explícita antes de borrar.
3. **Pestaña 2 — Fidelización en Caja:**
   - Buscador por `cardCode`, email o teléfono.
   - Acciones rápidas: **"+1 Sello"** (si alcanza `stampsRequired`, reinicia `stampsCount` a `0` e incrementa `rewardsAvailable` en `1` usando transacción atómica de Firestore) y **"Canjear Premio"** (decrementa `rewardsAvailable` e incrementa `rewardsRedeemed`).
   - Editor de regla del programa (`stampsRequired` y `rewardTitle`).
   - Listado de suscriptores con `acceptsPromos == true` y botón para exportar a CSV.

---

## 5. Seguridad (Reglas de Firestore)

Las reglas de Firestore (`firestore.rules` incluidas en el repositorio) garantizarán que:
- `menu_items` y `settings/loyalty`: lectura pública (`allow read: if true`), escritura **solo** para usuarios autenticados que existan en `admins/{request.auth.uid}` con `active == true`.
- `loyalty_customers`:
  - Creación pública permitida únicamente al registrarse con campos iniciales válidos (`stampsCount == 0`, `rewardsAvailable == 0`, `rewardsRedeemed == 0`).
  - Lectura controlada por consulta puntual o por `admin`.
  - Actualización de `stampsCount`, `rewardsAvailable`, `rewardsRedeemed` y escritura en `events`: **exclusiva** para `admin` autenticado.
- `admins`: lectura solo del propio UID autenticado; sin escritura desde el cliente.

---

## 6. Configuración Requerida en Firebase Console (al implementar)

Se entregará un archivo `.env.example` y guía paso a paso para:
1. Crear proyecto en Firebase Console y registrar la App Web (`VITE_FIREBASE_*`).
2. Habilitar **Authentication** (proveedor *Email/Password*) y crear el usuario administrador + su documento en `admins/{uid}`.
3. Habilitar **Cloud Firestore** y pegar las reglas de `firestore.rules` incluidas.
