# Consultora PWA

Monorepo que contiene dos aplicaciones independientes:

- `app/`: frontend Angular.
- `api/`: backend NestJS.

Cada proyecto mantiene su propio `package.json`, dependencias, comandos y directorio de instalación. No se comparten dependencias entre ellos.

## Requisitos

- Node.js y npm.

## Instalación

Desde la raíz, instala ambos proyectos:

```bash
npm run install:all
```

O instala solo uno:

```bash
npm run install:app
npm run install:api
```

También puedes entrar a `app/` o `api/` y ejecutar `npm install` allí.

## Desarrollo

Ejecuta cada aplicación en una terminal independiente:

```bash
npm run start:app
npm run start:api:dev
```

El frontend Angular estará disponible normalmente en `http://localhost:4200`. La API usa la configuración de puerto de NestJS.

## Build, pruebas y lint

Los comandos de la raíz delegan en los scripts de cada proyecto:

```bash
npm run build:app
npm run test:app

npm run build:api
npm run test:api
npm run test:e2e:api
npm run lint:api
```

También puedes usar los comandos definidos en el `package.json` de cada proyecto directamente.
