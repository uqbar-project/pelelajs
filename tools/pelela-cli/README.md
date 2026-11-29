# Pelela CLI

Herramienta de línea de comandos para trabajar con proyectos PelelaJS de forma rápida y sencilla.

## Instalación

### Instalación global (recomendada)

```bash
pnpm add -g @pelelajs/cli
```

Después de la instalación, el comando `pelela` estará disponible globalmente.

### Modo desarrollo (dentro de este workspace)

```bash
pnpm -C tools/pelela-cli build
pnpm -C tools/pelela-cli dev
```

## Uso

### Inicializar un nuevo proyecto

Crear un nuevo proyecto con el nombre por defecto "example":

```bash
pelela init
```

> **Nota:** El comando `init` normaliza automáticamente el nombre del proyecto a minúsculas y formato de paquete npm (sin espacios ni caracteres especiales).

Crear un nuevo proyecto con un nombre personalizado:

```bash
pelela init MiProyecto
```

Esto creará un directorio llamado `miproyecto` (nombre normalizado).

Este comando realizará:
1. Crear un nuevo directorio con el nombre de tu proyecto
2. Copiar una plantilla mínima de PelelaJS (basada en `basic-converter`)
3. Actualizar el `package.json` del proyecto con el nombre de tu proyecto
4. Mostrar los siguientes pasos para el desarrollo

### Comandos disponibles

```bash
# Inicializar un nuevo proyecto
pelela init [projectName]

# Crear un nuevo componente
pelela new [path/componentName]

# Renombrar un componente sin moverlo
pelela rename [path/componentName] [newComponentName]

# Mover un componente a otra ruta
pelela move [path/sourceComponentName] [path/destinationComponentName]

# Agregar una configuración compatible (por ahora, testing)
pelela add testing

# Mostrar versión
pelela --version

# Mostrar ayuda
pelela --help
```

### Agregar testing

Configura Vitest en el proyecto actual (dependencias, script, `vitest.config.ts` y extensiones recomendadas de VS Code):

```bash
pelela add testing
```

Si el proyecto ya tiene Vitest configurado, el comando no vuelve a aplicar el preset y termina sin error, para que se pueda ejecutar de forma segura más de una vez.

Con el preset aplicado, `pelela new` también genera un `.spec.ts` para el componente nuevo. Este comando no crea specs retroactivos para componentes que ya existían.

### Variables de entorno

- `PELELA_SKIP_UPDATE_CHECK=1` desactiva la verificación de nuevas versiones contra el registro de NPM. La extensión de VS Code la usa para ejecutar los comandos sin llamadas de red.

### Crear componentes

Crear un nuevo componente en el directorio `src`:

```bash
pelela new MyComponent
```

Esto creará los siguientes archivos:
- `src/my-component.ts` - Archivo TypeScript con la clase del componente
- `src/my-component.pelela` - Archivo de template Pelela
- `src/my-component.css` - Archivo de estilos CSS
- `src/my-component.spec.ts` - Archivo de test (sólo si el proyecto tiene testing configurado con `pelela add testing` o `pelela init -T`)

El nombre del archivo se convierte automáticamente a **kebab-case** (`my-component.ts`), mientras que la clase se crea en **PascalCase** (`MyComponent`).

El spec generado incluye un `describe` con el nombre del componente y un `expect(1).toBe(1)` provisorio para que lo reemplaces por una aserción real.

Crear un componente en un subdirectorio:

```bash
pelela new carpeta/MyComponent
```

Esto creará los archivos en `src/carpeta/my-component.*`.

### Renombrar componentes

Renombrar un componente conserva su ubicación. Se puede indicar el path del componente desde `src`:

```bash
pelela rename components/Home Dashboard
```

Este comando:
- Renombra la clase/view-model y los archivos `.ts`, `.pelela`, `.css` y `.spec.ts` (si existen), actualizando el `describe` del spec
- Mantiene el componente en su carpeta actual
- Actualiza sus imports en el proyecto

El nombre nuevo debe ser **PascalCase** y no puede incluir una ruta. Para cambiar de carpeta, usá `move`.

### Mover componentes

`move` recibe paths completos de origen y destino, relativos a `src`. El último segmento del destino determina el nuevo nombre:

```bash
pelela move components/home/Home components/dashboard/Dashboard
pelela move components/dashboard/Dashboard components/dashboard/reports/Reports
pelela move components/dashboard/Dashboard pages/reports/Reports
```

El comando mueve el conjunto `.ts` y `.pelela`, mueve el `.css` y el `.spec.ts` si existen, actualiza el nombre del view-model (incluido el `describe` del spec) y las referencias/imports. No sobrescribe archivos existentes ni mueve otros recursos de las carpetas.

### Generar un diagrama

`diagram` genera un diagrama Mermaid en Markdown al lado del `.pelela`:

```bash
pelela diagram base
pelela diagram components/cart/Cart --types
pelela diagram base --output docs/base.md
```

Por defecto el archivo se llama como el componente en kebab-case (por ejemplo `src/base.md`). Con `--types` se muestran los tipos de las propiedades y el retorno de los métodos. `--output` permite elegir otra ruta.

El diagrama muestra los bindings entre la vista y el view model, sin `bind-class` ni `bind-style`. Los captions son el texto propio del elemento o, si no lo tiene, la ruta del binding; nunca se toman de `class`, `style`, `placeholder` ni `label`.

## Inicio rápido después de la inicialización

Después de ejecutar `pelela init MiProyecto` (que crea el directorio `miproyecto` e instala las dependencias):

```bash
cd miproyecto
pnpm dev
```

Luego abre `http://localhost:5173` en tu navegador.

## Desarrollo

### Compilar el CLI

```bash
pnpm -C tools/pelela-cli build
```

### Modo watch

```bash
pnpm -C tools/pelela-cli dev
```

### Ejecutar tests

```bash
pnpm -C tools/pelela-cli test:run
```

### Lint y format

```bash
pnpm -C tools/pelela-cli biome:check:fix
```

## Características

- **Scaffolding de proyectos** - Crear rápidamente nuevos proyectos PelelaJS desde una plantilla
- **Gestión de componentes** - Crear y renombrar componentes con convenciones de nombres consistentes
- **Diagramas** - Generar un diagrama Mermaid de los bindings entre la vista y el view model
- **Normalización de nombres** - Los nombres de componentes se normalizan automáticamente a PascalCase
- **Convención kebab-case** - Los archivos de componentes se crean en kebab-case (`my-component.ts`)
- **Búsqueda recursiva** - El comando `rename` busca componentes recursivamente en el proyecto
- **Actualización de imports** - Al renombrar componentes, los imports se actualizan automáticamente
- **Configuración automática** - El nombre del proyecto se establece automáticamente en `package.json`
- **Gestión de versiones** - Verifica actualizaciones disponibles desde el registro NPM
- **Retroalimentación clara** - Mensajes útiles te guían a través del proceso

## Arquitectura

El CLI está organizado en módulos lógicos:

- **`commands/init.ts`** - Lógica de inicialización de proyectos
- **`commands/new.ts`** - Lógica de creación de componentes
- **`commands/rename.ts`** - Lógica de renombramiento de componentes
- **`commands/move.ts`** - Lógica de movimiento de componentes
- **`commands/diagram.ts`** - Lógica de generación del diagrama
- **`diagram/renderers/`** - Renderers por formato (Mermaid) y registro extensible
- **`utils/componentFiles.ts`** - Utilidades para gestión de archivos de componentes (creación, renombramiento, normalización de nombres)
- **`utils/version.ts`** - Verificación de versiones contra el registro NPM
- **`utils/shell.ts`** - Utilidades de shell (operaciones de archivos, gestión de directorios)
- **`utils/templates.ts`** - Copia de plantillas y configuración de proyectos

Cada módulo tiene una única responsabilidad y es independientemente testeable.
