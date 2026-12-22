# Colección de Postman

La fuente de verdad de la colección son **estos archivos**, no lo que cada uno tenga cargado en su
Postman. Si tocás la colección en la app, el cambio no existe para el resto hasta que lo exportes
acá y lo mandes en un PR.

| Archivo | Qué es |
|---|---|
| `req2ticket.postman_collection.json` | La colección: 178 requests en 13 carpetas, con tests en todas |
| `req2ticket.local.postman_environment.json` | El environment `req2ticket - Local`: solo `baseUrl` |

## Importar

1. Postman → **Import** → arrastrá los dos archivos.
2. Arriba a la derecha, seleccioná el environment **req2ticket - Local**.
3. Levantá la API con el seed demo (`Seed:Demo = true` en `appsettings.Development.json`):
   `dotnet run --project src/Web` (queda en `http://localhost:5080`).
4. Corré **1. Auth → Login como Admin** antes que nada. Sin eso, el resto da 401.

## Correrla entera

Está pensada para el **Runner**, de arriba a abajo, y se puede correr muchas veces seguidas:

- crea **su propio proyecto**, con una clave al azar (`P` + 4 letras), y trabaja solo adentro de él;
- registra un usuario con un email distinto en cada corrida (`postman+<timestamp>@req2ticket.com`);
- al final borra el proyecto y los usuarios que creó. Los proyectos del seed (R2T, DEMO, RRHH) no
  se tocan.

Desde la terminal, sin abrir Postman:

```bash
npx newman run api/postman/req2ticket.postman_collection.json -e api/postman/req2ticket.local.postman_environment.json
```

Las carpetas, en el orden en que corren:

| Carpeta | Qué prueba |
|---|---|
| 1. Auth | Login con cada rol, registro, credenciales mal, 401 sin token |
| 2. Mi cuenta | `/api/me`, cambio de contraseña |
| 3. Proyectos | Crear, listar, editar; 404 para quien no es miembro; el SuperAdmin entra a todos |
| 4. Miembros y roles | Los roles del proyecto, agregar y cambiar de rol, crear, editar y borrar roles, nadie da permisos que no tiene, siempre queda alguien que gestiona |
| 5. Workflow | Estados sin salida, sin camino a Terminado, la plantilla |
| 6. Épicas | Crear (nace abierta), validaciones, permisos, editar |
| 7. Sprints | Crear, fechas, capacidad, no se inicia vacío |
| 8. Tickets | Los cuatro tipos, la herencia de épica y sprint, la lista liviana, editar |
| 9. Validaciones de tickets | Campos obligatorios por tipo, propiedades desconocidas, padres inválidos, tipo fijo |
| 10. Estados y ciclo del sprint | PATCH de estado con workflow, hijos abiertos, iniciar y completar sprint, sprint completado congelado |
| 11. IA | Sugerencias de la IA: la feliz acepta 200 o 503 (sin clave, o con OpenRouter caído); pedidos inválidos y el Viewer sin permiso. Solo la primera gasta un pedido del cupo diario |
| 12. Borrar y archivar | Borrados con permisos y en cascada, salir del proyecto, archivar y restaurar |
| 13. Usuarios (SuperAdmin) | ABM de usuarios, nadie se borra a sí mismo, no queda un proyecto sin quien lo gestione |

No hay subcarpetas a propósito: la API de Postman pierde la URL de un request de tercer nivel y
pone las subcarpetas primero, lo que rompería el orden del Runner.

## Los tokens

La API pide JWT en todos los endpoints salvo `/api/auth/login` y `/api/auth/register`.

La colección tiene auth **Bearer** con `{{token}}` a nivel colección: es el Admin del seed, y lo
heredan todas las requests. Las que actúan como otra persona declaran su propio token:

| Variable | Quién | La escribe |
|---|---|---|
| `token` | `admin@req2ticket.com` | Login como Admin |
| `superToken` | `superadmin@req2ticket.com` | Login como SuperAdmin |
| `devToken` | `developer@req2ticket.com` | Login como Developer |
| `viewerToken` | `viewer@req2ticket.com` | Login como Viewer |
| `newUserToken` | el usuario que registra la colección | Registro nuevo |

Los logins y registros llevan `noauth`. Si empezás a ver 401 en todos lados, el token venció
(`Jwt:ExpiresHours`, 8 por defecto): volvé a correr los logins.

## Cómo están armadas las variables

Todas viven adentro de la colección, así que funciona aunque no elijas ningún environment. El
environment define **solo** `baseUrl` y pisa la de la colección.

- **Fijas:** `baseUrl`, `seedPassword` y `invalidToken`.
- **Las escriben los tests durante la corrida:** los ids (`projectId`, `epicId`, `sprintId`,
  `storyId`, `taskId`, `bugId`…), la clave del proyecto (`projectKey`) y las fechas de los sprints
  (`today`, `in13`…, relativas al día en que corrés).

Por eso una request suelta del medio de la colección solo anda si ya corriste las anteriores en
esa sesión: depende de los ids que dejaron.

Los ids van como número en los bodies (`"epicId": {{epicId}}`, sin comillas): la API no acepta un
número escrito como texto.

## Actualizar la colección (cuando agregás o cambiás un endpoint)

1. Editá la request en Postman.
2. Click derecho sobre la colección → **Export** → formato **Collection v2.1** → guardá pisando
   `req2ticket.postman_collection.json`.
3. Lo mismo con el environment si lo tocaste (los tres puntitos del environment → **Export**).
4. Corré la colección entera (Runner o `newman`) contra una base con el seed y fijate que pase.
5. Commiteá y abrí el PR junto con el cambio del back que lo motivó.

## Volver a importar sin duplicar

Los dos archivos tienen un `id` fijo (`_postman_id` en la colección, `id` en el environment). Si ya
los tenés importados y traés una versión actualizada, Postman detecta que es la misma y te ofrece
**Replace**. Elegí siempre esa opción: si le das a importar como nueva, terminás con dos colecciones
iguales en el sidebar.

**No cambies esos `id` al exportar.** Si tu export los pisa con otros valores, restauralos a mano
antes de commitear: si no, el resto del equipo va a empezar a ver duplicados.

## Ojo con las contraseñas

`seedPassword` está en texto plano porque es la credencial del seed de una base PostgreSQL local
(`Seed:DemoPassword`). En la base las contraseñas van hasheadas con BCrypt; lo que queda acá es solo
el texto que hay que mandarle al login.

El día que la colección apunte a un entorno que no sea local, esa variable no va más acá: va al
environment marcada como `secret`, y el environment con el valor real no se commitea.
