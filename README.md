# Conflux

Plataforma web que conecta a quienes organizan eventos con las administraciones de espacios. El cliente busca un espacio, lo reserva y lo paga, y gestiona los invitados de su evento. La administración publica sus espacios y recibe las reservas.

Trabajo final universitario, desarrollado con la metodología ICONIX.

## Funcionalidades

- **Espacios:** publicación, disponibilidad y precios, servicios y packs, imágenes y búsqueda.
- **Reservas:** reserva con servicios, pago, cancelación, calificación y vinculación a un evento.
- **Eventos:** invitados, invitaciones y comunicaciones, página del evento y acreditación con código.
- **Soporte:** consultas con un asistente, derivación al equipo y centro de ayuda.

## Tecnologías

Next.js 16, React 19, TypeScript, MongoDB con Mongoose, Auth.js, Tailwind CSS y Zod.

## Instalación

Requiere Node.js 24 y una base MongoDB que admita transacciones (MongoDB Atlas o un replica set local).

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Crear un archivo `.env` en la raíz:

   | Variable | Contenido |
   | --- | --- |
   | `MONGODB_URI` | Conexión a la base de datos |
   | `AUTH_SECRET` | Texto secreto que firma las sesiones |
   | `AUTH_URL` | `http://localhost:3000/api/auth` |
   | `MOCK_VERIFICATION_CODE` | Código para activar cuentas y recuperar la contraseña |
   | `SEED_PASSWORD` | Contraseña de las cuentas de prueba |

3. Cargar los datos de prueba. Borra todo lo que haya en la base:

   ```bash
   npm run seed
   ```

4. Iniciar la aplicación en `http://localhost:3000`:

   ```bash
   npm run dev
   ```

## Cuentas de prueba

Todas usan la contraseña definida en `SEED_PASSWORD`.

| Rol | Email |
| --- | --- |
| Cliente con plan Profesional | `cliente.profesional@example.com` |
| Cliente con plan Premium | `cliente.premium@example.com` |
| Cliente sin plan | `cliente.sinplan@example.com` |
| Administrador de espacios | `admin@example.com` |
| Super Admin | `superadmin@example.com` |

## Servicios simulados

En esta versión no se usan servicios externos:

- **Pago:** una pasarela propia que siempre aprueba.
- **Correos:** se muestran en la consola del servidor.
- **Imágenes:** se guardan en `public/uploads`.
- **Asistente de soporte:** responde con los datos del cliente y los artículos del centro de ayuda.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia la aplicación en desarrollo |
| `npm run build` y `npm run start` | Compila e inicia la versión de producción |
| `npm run seed` | Borra la base y carga los datos de prueba |
| `npm run cron` | Aplica las transiciones automáticas pendientes |
| `npm test` | Ejecuta las pruebas |
| `npm run typecheck` y `npm run lint` | Verifican los tipos y el estilo del código |

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `app/` | Páginas y rutas |
| `components/` | Componentes de la interfaz |
| `lib/` | Acciones del servidor, lecturas, validaciones y lógica de negocio |
| `models/` | Modelos de la base de datos |
