# Flujo general del backoffice

Backoffice del sistema de inventario: **React 19 + TypeScript (strict) + Vite**.
Consume los microservicios **solo a través del API Gateway**. El backend está en otro repositorio y su flujo se explica en su propio `FLUJO.md`.

---

## 1. Cómo encaja con el backend

```mermaid
flowchart LR
    U["Navegador<br/>localhost:5173"] --> V["Vite (dev)<br/>proxy /api"]
    V -->|"/api/**"| GW["API Gateway :8080"]
    GW --> AUTH[auth-service]
    GW --> PROD[producto-service]
    GW --> INV[inventario-service]
    GW --> MOV[movimiento-service]
    GW --> NOTI[notificacion-service]
```

- En desarrollo, **Vite reenvía `/api` al gateway** (`vite.config.ts`). El navegador ve un solo origen, así que no hay que pelear con CORS.
- El gateway solo acepta el origen `http://localhost:5173`. **Si levantas el BO en otro puerto, el login falla con 403.**

```bash
npm install
npm run dev        # http://localhost:5173 (con el backend levantado)
npm run typecheck  # revisa los tipos sin compilar
npm run build      # typecheck + build de producción en dist/
```

---

## 2. Estructura de carpetas

```
src/
├── app/                 Arranque: App, router, registro de módulos (menú + permisos), config
├── features/            Una carpeta por módulo de negocio
│   ├── auth/            Login, sesión (AuthContext), rutas protegidas, tipos del JWT
│   ├── dashboard/       Resumen: totales, stock bajo mínimo, últimas alertas
│   ├── productos/       Catálogo y categorías        → producto-service
│   ├── inventario/      Stock, movimientos e historial → inventario-service + movimiento-service
│   ├── notificaciones/  Alertas de stock              → notificacion-service
│   ├── usuarios/        Usuarios y roles              → auth-service
│   └── perfil/          Mis datos, foto y permisos    → auth-service
├── shared/
│   ├── api/             httpClient (tokens, refresh, errores), paginación, tokenStore
│   ├── hooks/           useCarga, useFormulario, useDebounce
│   ├── ui/              Componentes reutilizables (Boton, Campo, Modal, Paginacion, Exportar…)
│   ├── ilustraciones/   SVG propios (escena del almacén, cajas, cinta)
│   ├── layout/          Menú lateral + barra superior
│   └── utils/           Formatos, imágenes, exportación a PDF y Excel
└── styles/              global.css (sistema de diseño) e ilustraciones.css (animaciones)
```

Cada módulo trae su propio `xxxApi.ts`: es el **único lugar** donde se escriben las rutas del backend y los tipos de sus respuestas.

---

## 3. Sesión: login, tokens y refresh

```mermaid
sequenceDiagram
    actor U as Usuario
    participant BO as Backoffice
    participant GW as Gateway

    U->>BO: correo + contraseña
    BO->>GW: POST /api/auth/login
    GW-->>BO: accessToken + refreshToken
    BO->>BO: access → memoria · refresh → localStorage
    BO->>GW: GET /api/auth/me
    GW-->>BO: perfil (nombre, foto, roles, permisos)

    Note over BO: F5 / pestaña nueva: no hay access token en memoria
    BO->>GW: POST /api/auth/refresh (con el refresh de localStorage)
    GW-->>BO: tokens nuevos → GET /me → sesión restaurada

    Note over BO: el access token vence (15 min)
    BO->>GW: GET /api/productos → 401
    BO->>GW: POST /api/auth/refresh
    BO->>GW: reintenta GET /api/productos → 200
```

Todo esto vive en `shared/api/httpClient.ts`:

- **Access token solo en memoria.** Si alguien inyectara JavaScript, sería más difícil robarlo que si estuviera en localStorage.
- **Un 401 se reintenta una sola vez** después de refrescar los tokens. Si el refresh también falla, se cierra la sesión (evento `no-autorizado`).
- **Un solo refresh a la vez (*single-flight*):** si cinco peticiones reciben 401 al mismo tiempo, comparten **un único** refresh.
- **Entre pestañas** se usa `navigator.locks`. El backend **rota** el refresh token y detecta su reutilización: si dos pestañas refrescaran con el mismo token, el backend cerraría todas las sesiones.
- **Al navegar** entre módulos se vuelve a pedir `/me` (`useRefrescarPerfilAlNavegar`). Así, si un admin cambia tus roles, el menú se actualiza solo.

**Capa anticorrupción:** `features/auth/sesion.ts` traduce el `PerfilResponse` del backend al `UsuarioSesion` que usan las pantallas. Si el backend cambia, solo se toca ese archivo.

---

## 4. Permisos: qué ve cada usuario

`app/modulos.ts` es el registro de módulos. Cada uno declara el permiso que necesita:

| Módulo | Permiso |
|---|---|
| Dashboard, Mi perfil | cualquier usuario con sesión |
| Productos | `producto:leer` |
| Inventario | `inventario:leer` |
| Alertas de stock | `notificacion:leer` |
| Usuarios y roles | `usuario:gestionar` |

- **El menú y las rutas** se generan desde ese registro: un módulo sin permiso no aparece y su URL muestra "sin acceso" (`RequireModule`).
- **Los botones** también dependen del permiso: *Nuevo producto* solo aparece con `producto:escribir`, *Registrar movimiento* con `movimiento:registrar`, etc.
- **Esto es comodidad visual, no seguridad.** La seguridad real la aplican el gateway y cada microservicio. Aunque alguien "active" un botón desde DevTools, el backend responde 403.

---

## 5. Flujo de cada módulo

### Productos (producto-service)
- Listado paginado con búsqueda por nombre o filtro por categoría. El backend no permite combinar los dos, así que si hay texto se busca por nombre.
- **Crear un producto** también crea su **inventario inicial** (stock y mínimo) en inventario-service, si el usuario tiene `inventario:escribir`.
- Eliminar es un **borrado lógico** (soft delete) en el backend: el producto deja de listarse pero se conserva el historial.

### Inventario (inventario-service + movimiento-service)
- **Stock:** tabla con el filtro *Todos* o *Solo bajo mínimo*.
- **Nombres de producto:** inventario solo guarda el `productoId`, porque cada microservicio es dueño de sus datos. `useCatalogo` trae el catálogo una vez y cruza los nombres en el cliente (**composición en el cliente**). Con miles de productos convendría un endpoint agregador (BFF) en el backend.
- **Registrar movimiento:** Entrada o Salida → `POST /api/movimientos`.
  - **201:** completado; se recarga el stock.
  - **422:** la Saga falló (por ejemplo, *stock insuficiente*). El formulario muestra el `detalleError` que viene en el movimiento FALLIDO.
- **Historial** por producto (paginado, del más reciente al más antiguo) y **cambio del stock mínimo**. Si el stock queda por debajo del mínimo nuevo, el backend genera una alerta.

### Alertas de stock (notificacion-service)
- Lista paginada de los eventos `stock.bajo-minimo` que inventario-service publicó en RabbitMQ y notificacion-service guardó en MongoDB.

### Usuarios y roles (auth-service)
- Crear usuarios (con roles), cambiar roles y activar o desactivar.
- **Las acciones se ocultan en tu propia fila:** el backend no permite que un admin se desactive ni se cambie los roles a sí mismo.
- La pestaña *Roles* muestra cada rol con sus permisos (solo lectura).

### Mi perfil
- Datos y permisos de solo lectura. **La foto** se recorta en el navegador y se sube al momento (`PUT /api/auth/me/foto`, multipart). El nombre, el correo y la contraseña los gestiona el administrador.

### Dashboard
- No existe un endpoint `/dashboard`: **cada tarjeta consulta al microservicio dueño del dato** y solo aparece si tienes el permiso.

---

## 6. Errores y carga

- El backend responde con **ProblemDetail**. `httpClient` lo convierte en un `ApiError(mensaje, status, detalles, cuerpo)`:
  - `detalles` → errores por campo; `useFormulario.errorDe("campo")` los pinta debajo de cada input.
  - `cuerpo` → la respuesta completa (se usa para leer el movimiento FALLIDO de un 422).
- **Indicador de carga global:** si una petición tarda más de 250 ms, aparece la capa de carga. Las peticiones rápidas no muestran nada, para evitar parpadeos.
- **Exportar a PDF y Excel:** trae **todas** las páginas (no solo la visible) y las librerías se descargan solo al pulsar el botón.

---

## 7. Decisiones técnicas (resumen)

| Decisión | Por qué |
|---|---|
| TypeScript en modo `strict` | Los errores de tipos (componentes borrados, props mal escritas) aparecen al compilar, no en producción |
| Un `xxxApi.ts` por módulo | Las rutas y los tipos del backend están en un solo lugar |
| Access token en memoria y refresh token en localStorage | Equilibrio entre seguridad y sobrevivir al F5. Mejora futura: refresh en cookie httpOnly |
| Páginas con `lazy()` | Cada módulo se descarga solo cuando se abre |
| Permisos en el cliente solo para la UI | La seguridad real está en el gateway y en los servicios |
| SVG y CSS propios, sin librerías de UI | Diseño propio, ligero y animado sin dependencias |
