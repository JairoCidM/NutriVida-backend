# NutriVida · Backend

API REST de la **Clínica Nutricional NutriVida** (caso Forma D, Temuco), construida con Node.js, Express, PostgreSQL y JWT.

- **Asignatura:** DSY1104 Desarrollo Fullstack II · Duoc UC · 2026
- **Equipo 6:** Jairo Cid (jair.cid@duocuc.cl), Anita Olivares (anit.olivares@duocuc.cl), Isidora Quinteros (isi.quinteros@duocuc.cl)
- **Frontend (React):** https://github.com/IsidoraQuinterosA/NutriVida

## Estado del trabajo

Avance al 29 de noviembre de 2026 (entrega de la Evaluación Parcial 3). Cada operación tiene uno de estos estados:

- **Probado:** implementado y comprobado en Swagger, Postman o el frontend, con el resultado guardado en la base de datos.
- **Implementado:** el código está en el repositorio, pero falta probarlo.
- **Diseñado:** definido en este README, sin código todavía.
- **Pendiente:** aún no se diseña.

| Operación | Ruta | Estado | Cómo se comprobó |
|---|---|---|---|
| Tabla de usuarios | `db/esquema.sql` | Probado | Tablas `roles` y `usuarios` en PostgreSQL. Los datos siguen después de reiniciar la API. Contraseñas con hash bcrypt |
| Registro de paciente | `POST /api/v1/auth/register` | Probado | 201 con el usuario creado y rol `paciente`; 400 con datos inválidos; 409 con RUN o correo repetido |
| Inicio de sesión | `POST /api/v1/auth/login` | Probado | 200 con JWT y vigencia; 401 genérico con credenciales incorrectas o cuenta desactivada |
| Usuario autenticado | `GET /api/v1/auth/me` | Probado | 200 con token válido; 401 sin token o con token alterado |
| Listar usuarios | `GET /api/v1/usuarios` | Probado | 200 para administrador, con filtro `?rol=`; 403 para otros roles |
| Ver un usuario | `GET /api/v1/usuarios/{id}` | Probado | 200 para el administrador o la misma persona; 403 si el id es de otra persona; 404 si no existe |
| Crear usuario con rol | `POST /api/v1/usuarios` | Probado | 201 para administrador, con rol y perfil de nutricionista |
| Modificar usuario | `PUT /api/v1/usuarios/{id}` | Probado | 200 con datos válidos; 403 si un no administrador intenta cambiar rol o estado; 409 si el administrador intenta cambiar su propio rol |
| Desactivar usuario | `DELETE /api/v1/usuarios/{id}` | Probado | 204 y la cuenta ya no inicia sesión; 409 si el administrador intenta desactivarse a sí mismo |
| Documentación Swagger | `/api/docs` | Probado | Todos los endpoints con ejemplos ficticios y errores. Con **Authorize** y un token de administrador, `GET /api/v1/usuarios` responde 200 |
| Inicio de sesión desde el frontend | Página Iniciar sesión (Axios) | Probado | El formulario muestra "Ingresando...", entra al panel del rol y muestra el error genérico si las credenciales son incorrectas |
| Registro desde el frontend | Página Crear cuenta (Axios) | Probado | Muestra "Creando cuenta...", luego el aviso de éxito en Iniciar sesión, y los errores 400 y 409 de la API |
| Sesión en el frontend | `SesionProvider` y `sessionStorage` | Probado | La sesión sigue al recargar la página y se borra al cerrar sesión o si el token vence |
| Administración de usuarios desde el frontend | Páginas Admin · Usuarios (Axios) | Probado | Listar, crear, editar, activar y desactivar desde el panel; 409 con RUN o correo repetido |
| Tablas del catálogo y las citas | `db/esquema.sql` | Probado | `categorias`, `servicios`, `citas` y `cita_servicios`, con 4 categorías y 18 servicios iniciales |
| Catálogo público | `GET /api/v1/servicios`, `/servicios/{codigo}`, `/categorias`, `/categorias/{id}` | Probado | 200 sin token, con filtros `?categoria=` y `?q=`; 404 si no existe |
| Gestión del catálogo | `POST`, `PUT` y `DELETE` en `/servicios` y `/categorias` | Probado | 201, 200 y 204 para administrador; 401 sin token; 403 para otros roles; 409 con código repetido o categoría con servicios activos |
| Reservar cita | `POST /api/v1/citas` | Probado | 201 para paciente, con uno o más servicios y el total calculado por la API; 400 fuera de la agenda del nutricionista; **409 si el horario está ocupado** |
| Ver citas | `GET /api/v1/citas`, `/citas/{id}` | Probado | El paciente ve solo las suyas, el nutricionista solo su agenda y el administrador todas; **403 con la cita de otra persona** |
| Cambiar estado de una cita | `PUT /api/v1/citas/{id}/estado` | Probado | El paciente solo cancela (403 si intenta confirmar); el nutricionista y el administrador confirman, atienden o marcan inasistencia |
| Catálogo y citas desde el frontend | Servicios, Categorías, Confirmar cita, Mis citas, Mi agenda, Admin · Servicios, Categorías y Citas | Probado | Recorrido completo en Chromium contra la API desplegada en la EC2 |
| Despliegue con Amazon RDS | Guía 18 | Pendiente | Mismo código; solo cambian las variables de conexión |

## Alcance

El backend cubre lo que hoy el frontend guarda en el navegador:

- **Usuarios, autenticación y roles:** registro de pacientes, inicio de sesión con JWT, roles Administrador, Nutricionista y Paciente, y gestión de usuarios por el administrador.
- **Catálogo:** servicios y planes nutricionales, con su CRUD para el administrador.
- **Citas:** solicitar, listar, ver y cambiar el estado de una cita. Regla del negocio: un nutricionista no puede tener dos citas en el mismo horario (409). Cada nutricionista ve solo sus citas y el paciente ve solo las suyas.

Reportes, categorías, servicios críticos, historial, perfil y comprobante quedan para el examen final, como indica la pauta.

## Decisiones técnicas

| Decisión | Elección | Por qué |
|---|---|---|
| Lenguaje y framework | Node.js 24 con Express 5 | El equipo ya trabaja en JavaScript en el frontend. Express 5 envía solo los errores de funciones `async` al manejador de errores |
| Ejecución | Proceso Node.js en EC2 (puerto 3000) | Un servidor que queda escuchando y atiende todas las rutas. Lambda queda como alternativa estudiada en la guía 18 |
| Base de datos | PostgreSQL | Relacional, con claves foráneas, índices únicos y restricciones. Es el motor de Amazon RDS que usa la guía 18 |
| Acceso a datos | Paquete `pg` con consultas parametrizadas | Los valores viajan separados del SQL (`$1`, `$2`), lo que evita la inyección SQL |
| Contraseñas | bcrypt (`bcryptjs`), costo 12 | Ver la sección Seguridad |
| Autenticación | JWT firmado con HS256 (`jsonwebtoken`) | Ver la sección Seguridad |
| Documentación | OpenAPI 3 con Swagger UI (`swagger-ui-express`) | La documentación se prueba desde el navegador y vive junto al código |
| Límite de intentos | `express-rate-limit` en el login | 10 intentos cada 15 minutos por IP, para frenar ataques de fuerza bruta |
| CORS | `cors` con `CORS_ORIGINS` | Solo el origen del frontend puede leer las respuestas. CORS no reemplaza la autorización |

## Diseño de datos

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "tiene"
    ROLES {
        smallint id PK
        varchar codigo UK "administrador, nutricionista, paciente"
        varchar nombre
    }
    USUARIOS {
        integer id PK
        varchar run UK "sin puntos ni guion"
        varchar nombre
        varchar apellidos
        varchar correo UK "único sin distinguir mayúsculas"
        varchar contrasena_hash "bcrypt, nunca la contraseña"
        varchar telefono
        varchar direccion
        smallint rol_id FK
        varchar nutricionista_codigo "NUT001 a NUT004, solo nutricionistas"
        boolean activo
        timestamptz creado_en
        timestamptz actualizado_en
    }
```

- Cada usuario tiene **un rol** y cada rol puede tener **muchos usuarios** (1 a N).
- El **RUN** y el **correo** no se repiten. El correo es único sin importar mayúsculas (`LOWER(correo)`).
- El rol inicial lo asigna el servidor. Solo el administrador puede cambiarlo.
- Los usuarios **no se borran: se desactivan** (`activo = false`). Así se conserva su historial de citas y la cuenta deja de poder iniciar sesión.
- Los datos simulados del frontend (`src/data/usuarios.js`) pasan a ser los **datos iniciales** de `db/usuarios-iniciales.js`, con las mismas cuentas de prueba y su contraseña guardada con hash.
- `categorias` y `servicios` guardan el catálogo. Los servicios y las categorías también se desactivan en vez de borrarse.
- `citas` guarda la reserva (paciente, nutricionista, fecha, hora, motivo, total y estado) y `cita_servicios` los servicios de cada cita con su precio y cantidad.
- **Regla de horario ocupado:** el índice único parcial `citas_horario_unico` sobre `(nutricionista_codigo, fecha, hora)` para las citas no canceladas. Así, aunque dos reservas lleguen al mismo tiempo, solo una se guarda y la otra recibe 409.

## Organización y responsabilidades

Misma división que la guía 19, con la estructura del proyecto de ejemplo de la guía 20:

| Responsabilidad | Carpeta | Qué hace |
|---|---|---|
| Rutas HTTP | `src/routes/` | Reciben la solicitud, llaman al DTO y al servicio, y responden con el estado HTTP |
| Datos de entrada y salida | `src/dto/` | Validan el cuerpo y dejan pasar solo los campos permitidos. El DTO de salida nunca incluye el hash |
| Servicios | `src/services/` | Reglas del negocio y de permisos: quién puede ver o modificar qué |
| Acceso a datos | `src/repositories/` | Consultas SQL parametrizadas a PostgreSQL |
| Seguridad | `src/security/`, `src/middlewares/` | Hash de contraseñas, emisión y verificación del JWT, y control de roles |
| Conexión | `src/db/pool.js` | Grupo de conexiones a PostgreSQL configurado por variables de entorno |
| Documentación | `src/docs/openapi.js` | Contrato OpenAPI que muestra Swagger |
| Base de datos | `db/`, `scripts/` | Esquema SQL, datos iniciales y script para crearlos |

**Reparto del equipo:**

| Integrante | Parte | Estado |
|---|---|---|
| Jairo Cid | Base del proyecto, conexión a PostgreSQL, usuarios y autenticación con JWT | Probado |
| Isidora Quinteros | README del backend, documentación con Swagger e integración del inicio de sesión y el registro en el frontend | Probado |

## API y documentación viva

Swagger UI muestra y permite probar todos los endpoints:

- **Dirección pública:** http://3.80.240.104:3000/api/docs (IP de la EC2 al momento de la entrega, 29-11-2026. Cambia cada vez que se reinicia el laboratorio de AWS Academy; con la EC2 apagada, ver Swagger con `openapi-NutriVida.json`, como se explica abajo)
- **En la misma EC2:** `http://localhost:3000/api/docs`
- **Contrato OpenAPI:** `/api/docs/openapi.json`

**Sin la EC2 encendida**, la documentación se puede ver de dos formas:

1. **Con el archivo del contrato:** abrir https://editor.swagger.io, elegir **File → Import file** y cargar `openapi-NutriVida.json` (entregado en AVA). Muestra la misma página de Swagger, sin la opción de probar.
2. **Levantando la API en otro computador:** seguir [Cómo ejecutar](#cómo-ejecutar) y abrir `http://localhost:3000/api/docs`. Permite probar todas las rutas.

Para probar una ruta protegida: ejecutar `POST /api/v1/auth/login`, copiar el `accessToken`, presionar **Authorize**, pegarlo y luego probar, por ejemplo, `GET /api/v1/usuarios`.

La IP pública de AWS Academy cambia cada vez que se reinicia el laboratorio, así que hay que revisarla antes de presentar. El puerto 3000 debe estar abierto en el grupo de seguridad de la EC2 para la IP de quien la consulta.

Todas las respuestas de error tienen la misma forma: `{ "mensaje": "...", "detalles": [] }`.

| Estado | Cuándo |
|---|---|
| 200 / 201 / 204 | Consulta o modificación correcta / usuario creado / usuario desactivado |
| 400 | JSON mal formado o datos que no cumplen las validaciones |
| 401 | Credenciales incorrectas, o token ausente, alterado o vencido |
| 403 | Rol sin permiso, o intento de ver o modificar los datos de otra persona |
| 404 | El usuario, servicio, categoría o cita no existe |
| 409 | RUN, correo o código repetido, horario ocupado, categoría con servicios activos, o cambio no permitido sobre la propia cuenta |
| 429 | Demasiados intentos de inicio de sesión |

Relación con el frontend:

| Pantalla del frontend | Endpoint |
|---|---|
| Registro | `POST /api/v1/auth/register` |
| Iniciar sesión | `POST /api/v1/auth/login` y luego `GET /api/v1/auth/me` |
| Admin · Usuarios (lista, nuevo, editar, activar) | `GET`, `POST`, `PUT` y `DELETE` en `/api/v1/usuarios` |
| Panel del paciente · datos personales | `GET` y `PUT` en `/api/v1/usuarios/{id}` con su propio id |
| Servicios, detalle y categorías | `GET` en `/api/v1/servicios` y `/api/v1/categorias` |
| Admin · Servicios y Categorías | `POST`, `PUT` y `DELETE` en `/api/v1/servicios` y `/api/v1/categorias` |
| Confirmar cita | `POST /api/v1/citas` |
| Mis citas, Mi agenda, Admin · Citas y comprobante | `GET /api/v1/citas`, `GET /api/v1/citas/{id}` y `PUT /api/v1/citas/{id}/estado` |

## Seguridad

**Contraseñas.** Se guardan con **bcrypt** y costo 12, nunca en texto plano. bcrypt es un algoritmo lento a propósito y agrega una sal aleatoria a cada contraseña: dos usuarios con la misma contraseña tienen hashes distintos, y probar millones de contraseñas es costoso. Se usa `bcryptjs`, que funciona sin compilar código nativo. La contraseña se limita a 72 caracteres porque bcrypt no considera los siguientes.

**JWT.** El login entrega un token firmado con **HS256** y una clave secreta que vive en la variable `JWT_SECRET`, fuera del repositorio y fuera de React. El token contiene:

| Campo | Valor |
|---|---|
| `sub` | Id del usuario |
| `rol` | Rol al momento del login, para que el frontend muestre sus pantallas |
| `iss` | `nutrivida-api` |
| `aud` | `nutrivida-web` |
| `exp` | Vencimiento, **1 hora** después del login |

No lleva contraseñas ni datos sensibles. La vigencia de 1 hora cubre una sesión de uso normal y limita el daño si un token se filtra. Por ahora no hay token de renovación: al vencer, se vuelve a iniciar sesión.

**Verificación.** En cada ruta protegida, el middleware `autenticar` comprueba la **firma**, el **algoritmo** permitido, el **emisor**, el **destinatario** y la **vigencia**. Decodificar el token no basta. Además vuelve a leer al usuario en la base de datos: si la cuenta fue desactivada, el token deja de servir aunque no haya vencido, y el rol que se usa es el actual.

**Permisos.** Se comprueban en el servidor, no solo en React:

- `requerirRol('administrador')` protege listar, crear y desactivar usuarios.
- Ver y modificar un usuario solo lo puede hacer el administrador o la misma persona. Cambiar el id en la URL responde 403.
- Solo el administrador puede cambiar el rol, el perfil de nutricionista o el estado de una cuenta.

**Otros controles.** El login responde el mismo mensaje si el correo no existe o si la contraseña es incorrecta, y compara un hash de relleno para no revelar por el tiempo de respuesta si la cuenta existe. Hay un límite de intentos de login, un tamaño máximo del cuerpo (16 kB), y las contraseñas y tokens no se escriben en los registros. En producción las credenciales deben viajar por HTTPS.

**Sesión en el frontend (propuesta).** Guardar el token en `sessionStorage`: sobrevive a la recarga de la página, que es lo que pide la rúbrica, y se borra al cerrar la pestaña. Su riesgo es que un script inyectado (XSS) podría leerlo, por eso React no debe insertar HTML sin escapar. Al cerrar sesión o recibir un 401, el frontend borra el token. Borrarlo no invalida una copia ya emitida, que sigue valiendo hasta su `exp`; desactivar la cuenta sí la invalida, porque el backend vuelve a leer al usuario.

```mermaid
sequenceDiagram
    participant R as React
    participant B as Backend
    participant D as PostgreSQL
    R->>B: POST /api/v1/auth/login (correo y contraseña)
    B->>D: Buscar usuario por correo
    D-->>B: Usuario y hash
    alt Credenciales correctas y cuenta activa
        B-->>R: 200 accessToken, tipo Bearer, expiraEn
    else Incorrectas o cuenta desactivada
        B-->>R: 401 Correo o contraseña incorrectos
    end
    R->>B: GET /api/v1/usuarios/6 con Authorization: Bearer token
    B->>B: Verificar firma, algoritmo, iss, aud y exp
    alt Token ausente, alterado o vencido
        B-->>R: 401
    else Token válido
        B->>D: Releer usuario del token
        alt Rol sin permiso o id de otra persona
            B-->>R: 403
        else Permitido
            B->>D: Consultar usuario 6
            D-->>B: Datos
            B-->>R: 200 usuario sin contraseña ni hash
        end
    end
```

Fuentes:

- OWASP. *Password Storage Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP. *REST Security Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP. *JSON Web Token Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html
- IETF. *RFC 7519: JSON Web Token*. https://www.rfc-editor.org/rfc/rfc7519
- Documentación de `jsonwebtoken`: https://github.com/auth0/node-jsonwebtoken

## Cómo ejecutar

Requisitos: Node.js 24, PostgreSQL 16 o superior y Git.

1. Instalar PostgreSQL en la EC2 (Ubuntu):
   ```bash
   sudo apt update
   sudo apt install -y postgresql
   ```
2. Crear el usuario y la base de datos. Reemplaza `UNA_CONTRASEÑA` por una propia:
   ```bash
   sudo -u postgres psql -c "CREATE ROLE nutrivida_app LOGIN PASSWORD 'UNA_CONTRASEÑA';"
   sudo -u postgres psql -c "CREATE DATABASE nutrivida OWNER nutrivida_app;"
   ```
3. Clonar e instalar:
   ```bash
   git clone https://github.com/JairoCidM/NutriVida-backend.git
   cd NutriVida-backend
   npm ci
   cp .env.example .env
   ```
4. Completar `.env`: `PGPASSWORD` con la contraseña del paso 2, y `JWT_SECRET` con una clave aleatoria, que se puede generar con `openssl rand -hex 32`. El archivo `.env` no se sube al repositorio.
5. Crear las tablas y los datos iniciales. Se puede repetir sin duplicar usuarios:
   ```bash
   npm run db:init
   ```
6. Iniciar la API:
   ```bash
   npm start
   ```
   La terminal muestra `API de NutriVida escuchando en el puerto 3000`. Para comprobarlo, se abre `http://localhost:3000/api/v1/health`, que responde `{"estado":"ok","baseDeDatos":"conectada"}`, y luego `http://localhost:3000/api/docs`.

Cuentas de prueba (datos ficticios, las mismas del frontend):

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@nutrivida.cl | admin1234 |
| Nutricionista | carolina.fuentes@nutrivida.cl | nutri1234 |
| Paciente | ana.perez@correo.cl | paciente123 |

## Pruebas realizadas

Pruebas manuales con `curl` contra la API y PostgreSQL en la EC2, el 18 de noviembre de 2026:

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Registro válido que además envía `rol: administrador` | 201 y rol `paciente` | 201, rol `paciente` |
| Registro con el mismo RUN o correo | 409 | 409 |
| Registro con RUN con puntos, correo y contraseña inválidos | 400 con cada error | 400 con 6 errores |
| Cuerpo JSON mal formado | 400 | 400 |
| Login con correo en mayúsculas y contraseña correcta | 200 con token | 200, token con `sub`, `rol`, `iss`, `aud` y `exp` |
| Login con contraseña incorrecta o correo inexistente | 401 con el mismo mensaje | 401 en ambos |
| `GET /auth/me` sin token / con token alterado | 401 | 401 / 401 |
| Paciente lista usuarios | 403 | 403 |
| Paciente ve su propio id / el id de otra persona | 200 / 403 | 200 / 403 |
| Paciente intenta cambiarse el rol | 403 | 403 |
| Administrador crea un nutricionista con perfil NUT004 | 201 | 201 |
| Administrador desactiva al usuario y este intenta entrar | 204 y luego 401 | 204 y 401 |
| Administrador intenta desactivarse a sí mismo | 409 | 409 |
| Usuario inexistente / id no numérico | 404 / 400 | 404 / 400 |
| Reiniciar la API y volver a listar | Los usuarios siguen | Siguen los 8 usuarios iniciales |
| Swagger: login, Authorize con el token y `GET /api/v1/usuarios` | 200 con la lista | 200 |
| Swagger: `GET /api/v1/usuarios` sin Authorize | 401 | 401 |
| Frontend: iniciar sesión como administrador y recargar la página | Entra al panel y la sesión sigue | Entra al panel y la sesión sigue |
| Frontend: contraseña incorrecta | Mensaje de error genérico | "Correo o contraseña incorrectos." |
| Frontend: crear cuenta nueva y luego entrar con ella | Aviso de éxito y entra al panel de paciente | Aviso de éxito y entra al panel de paciente |
| Frontend: crear cuenta con un correo ya registrado | Mensaje del 409 | "Ya existe un usuario con ese RUN o correo." |

Pruebas del catálogo y las citas, el 29 de noviembre de 2026:

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Listar servicios sin token / con `?categoria=consulta` / con `?q=taller` | 200 | 18 / 5 / 3 servicios |
| Crear servicio sin token / como paciente / como administrador / código repetido | 401 / 403 / 201 / 409 | 401 / 401 / 201 / 409 |
| Desactivar una categoría con servicios activos | 409 | 409 |
| Paciente reserva con dos servicios (CN001 y 2 × EV002) | 201 y total 55.400 | 201, total 55.400 |
| Otro paciente pide el mismo nutricionista, fecha y hora | 409 | 409, "El nutricionista ya tiene una cita en ese horario." |
| Reserva en un día que el nutricionista no atiende | 400 | 400, "El nutricionista no atiende ese día." |
| Ver la cita: su paciente / otro paciente / su nutricionista / otro nutricionista / administrador | 200 / 403 / 200 / 403 / 200 | 200 / 403 / 200 / 403 / 200 |
| Paciente intenta confirmar / cancela su cita | 403 / 200 | 403 / 200 |
| Otro paciente reserva la hora liberada | 201 | 201 |
| Frontend: reservar, ver el 409, agenda de la nutricionista y panel del administrador en Chromium | Pantallas con los datos de la API | Correcto |

Pendiente: pruebas automatizadas con `node:test` y `supertest`, como el proyecto de ejemplo de la guía 20.

## Próximos pasos

1. Conectar a la API las vistas que todavía usan datos locales: inicio, ofertas, reportes, servicios críticos, fichas de pacientes y reprogramación de citas.
2. Pruebas automatizadas con `node:test` y `supertest`.
3. Pasar la base de datos a Amazon RDS siguiendo la guía 18.
