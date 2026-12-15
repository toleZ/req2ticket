# Req2Ticket mobile (MOB-1)

Una app **básica** en React Native, solo lectura, contra el API que ya existe:

1. **Login**: `POST /api/auth/login`.
2. **Proyectos**: `GET /api/projects`. Tocar uno abre sus tickets.
3. **Tickets del proyecto**: `GET /api/projects/{id}/tickets`. El encabezado muestra el nombre del
   proyecto y la flecha para volver.

Usa un stack de React Navigation (`@react-navigation/native-stack`). La sesión vive en memoria
(`src/AuthContext.jsx`): al cerrar la app hay que volver a entrar. Fuera de alcance: detalle de
ticket, editar, persistir la sesión.

## Requisitos (Mac)

- **Xcode**, con un runtime de iOS y un simulador de iPhone (Xcode → Settings → Components).
- **CocoaPods** (`brew install cocoapods`) y Node 22.13 o más nuevo.
- La carpeta usa **npm**, no pnpm: Metro, el bundler de React Native, se lleva mal con los enlaces
  que arma pnpm.

## Correrla

La URL del API la elige `src/config.js` según el build: en **Debug** (el simulador, con Metro) usa
`http://localhost:5080`; en **Release** (el iPhone) usa el API de dev en Azure. El esquema de Xcode
compila en Release y sin depurador; `npm run ios` sigue compilando en Debug.

Para el simulador, primero el API local:

```bash
cd api && dotnet run --project src/Web
```

Después, la primera vez:

```bash
cd mobile
npm install
cd ios && bundle install && bundle exec pod install && cd ..
```

Y cada vez:

```bash
npm start          # Metro, en una terminal
npm run ios        # compila e instala en el simulador, en otra
```

## En un iPhone

1. Conectarlo por cable y confiar en la Mac.
2. Abrir `ios/Req2Ticket.xcworkspace` en Xcode. En **Signing & Capabilities**, elegir tu Apple ID en
   **Team** (Personal Team).
3. Elegir el iPhone arriba y tocar ▶. Compila en Release: el JavaScript va adentro de la app, no hace
   falta Metro y usa el API de Azure.
4. La primera vez, en el iPhone: activar el **Modo desarrollador** (Ajustes → Privacidad y
   seguridad) y confiar en el certificado (Ajustes → General → VPN y gestión de dispositivos).

Con una cuenta gratuita la app deja de abrir a los 7 días; se renueva tocando ▶ otra vez.

## Archivos

| Archivo | Qué hace |
|---|---|
| `App.jsx` | El stack: sin sesión solo Login; con sesión, Proyectos y Tickets |
| `src/config.js` | La URL del API |
| `src/api.js` | `apiGet` / `apiPost`: token, JSON y mensajes de error |
| `src/AuthContext.jsx` | La sesión en memoria: `login()` y `logout()` |
| `src/screens/` | Las tres pantallas |
| `src/labels.js` | Estados, tipos y roles en español |
| `src/styles.js` | Colores del sistema de diseño y estilos compartidos |
