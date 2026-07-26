# Bolsones QA Suite

Suite de tests E2E automatizados con **Playwright + TypeScript** para [Corazones Salesianos — Gestión de Bolsones](https://heart-bolsones-volunteers.web.app/), una app con autenticación por rol (admin, voluntario, familia).

Este proyecto nació como parte de mi portfolio para mostrar mi trabajo de QA: no solo "sé usar Playwright", sino cómo pienso los casos de prueba (positivos, negativos, de borde) y cómo estructuro una suite mantenible.

## Qué cubre

| Área | Casos |
|---|---|
| **Landing pública** | Carga de home, CTA visible, navegación a login, rutas públicas |
| **Registro (voluntario)** | 10 validaciones del formulario: campos requeridos, formato de DNI, edad mínima, longitud de contraseña, confirmación de contraseña |
| **Login** | Credenciales inválidas, campos vacíos, mostrar/ocultar contraseña, links de navegación |
| **Protección de rutas** | 10 rutas privadas verifican que un usuario sin sesión sea redirigido a `/login` |
| **Panel Admin** | Acceso, menú lateral completo, navegación entre secciones, redirección si intenta ver otro rol, logout |
| **Panel Voluntario** | Acceso, menú lateral, navegación, redirección si intenta ver el panel de admin, logout |
| **Panel Familia** | Acceso, redirección si intenta ver otros paneles |

**Decisión de diseño:** los tests de registro solo verifican validaciones (nunca completan un registro exitoso), porque eso crearía una cuenta real en el Firebase de producción del sitio. Cubrir el "happy path" completo requeriría un proyecto de Firebase de staging separado.

## Arquitectura

- Un **setup por rol** (`tests/setup/auth.setup.ts`) hace login una sola vez por rol y guarda la sesión en `playwright/.auth/*.json` (vía `storageState`). Los tests de cada rol reutilizan esa sesión en vez de loguearse en cada test — mucho más rápido y realista.
- Proyectos separados en `playwright.config.ts`: `public`, `auth-flows` (sin sesión) y `admin` / `voluntario` / `familia` (con sesión ya cargada, dependientes de `setup`).
- Credenciales fuera del código, vía variables de entorno (`.env`, nunca commiteado).

```
tests/
├── setup/auth.setup.ts       # login por rol → guarda storageState
├── public/                   # landing + registro (sin sesión)
├── auth/login.spec.ts        # login + protección de rutas
├── admin/dashboard.spec.ts
├── voluntario/dashboard.spec.ts
└── familia/dashboard.spec.ts
```

## Cómo correrlo

```bash
npm install
npx playwright install --with-deps chromium

cp .env.example .env
# completá .env con usuarios de PRUEBA (no cuentas reales de familias)

npm test                 # toda la suite
npm run test:public      # solo landing + registro
npm run test:auth        # solo login + rutas protegidas
npm run test:admin       # solo panel admin
npm run test:ui          # modo interactivo (recomendado para debuggear)
npm run report           # abre el último reporte HTML
```

Si no completás las credenciales de algún rol, los tests de ese rol se **saltean automáticamente** (no fallan) con un mensaje indicando qué falta — así el resto de la suite sigue corriendo igual.

## CI

Corre automáticamente en cada push/PR a `main` vía GitHub Actions (`.github/workflows/playwright.yml`). Las credenciales se leen desde **GitHub Secrets**, nunca desde el repo. El reporte HTML queda disponible como artifact descargable de cada corrida.

## Stack

- [Playwright](https://playwright.dev/) + TypeScript
- GitHub Actions
- dotenv para manejo de credenciales locales
