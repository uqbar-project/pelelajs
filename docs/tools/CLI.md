# CLI Architecture

The PelelaJS Command Line Interface (`pelela-cli`) is a tool designed to scaffold projects and components seamlessly. It is developed as its own package inside the monorepo, bundled with `pelelajs`, and exposed through the `pelela` binary (e.g., `pnpm add -g pelelajs` and then `pelela init MyApp`).

## Design Philosophy

The CLI is built with **localization (i18n)** and **robustness** in mind. It uses strict typing, semantic exit codes, and provides clear, localized feedback to the user depending on their environment.

## Execution Flow

When a developer invokes the CLI, the execution follows this structured path:

```mermaid
graph TD
    A[User executes CLI command] --> B["Argument Parsing (Commander.js)"]
    B --> C{Action Router}
    C -->|Project Generation| D[Template Copier]
    C -->|Component Scaffold| E[Component Generator]
    D --> F[Dependency Installer]
    F --> G[Success / Error Output via i18n]
    E --> G
```

### Key Modules

1. **Parser & Commander:** We rely on standard CLI arg parsing to define strict inputs.

2. **Template Utilities:** The system dynamically copies files from an internal `templates/` directory to the target workspace. It handles token replacement (e.g., replacing `{{projectName}}` in configuration files).

3. **i18n Engine:** All user-facing strings, errors, and success messages are retrieved via the `t()` function, mapped to dictionaries (currently `es.json` and `en.json`), preventing hardcoded language strings.

4. **Version Detectors:** Validates the Node.js environment to ensure compatibility with PelelaJS requirements before executing heavy disk operations.

5. **Diagram Pipeline:** `pelela diagram` delegates to `buildComponentDiagram()` from `pelelajs/analysis` and renders the resulting IR through a format registry. Mermaid is the first renderer; additional formats can be registered without changing the command.

## Diagrams

The diagram command reads a component's `.pelela` file and its view model `.ts` file, builds a renderer-independent model in the core package, and writes a Markdown file with an embedded Mermaid `classDiagram`. The `--types` flag is a renderer option, so the IR always keeps type information. A `--output <file>` path overrides the default `<component-kebab>.md` next to the template.

```bash
pelela diagram base --types
pelela diagram components/cart/Cart --output docs/cart.md
```

Renderers live under `src/diagram/renderers/` and implement the `DiagramRenderer` interface. The registry in `src/diagram/renderers/index.ts` maps each supported format to its renderer, keeping the CLI action thin and leaving room for PlantUML or Excalidraw exporters.

## Extending the CLI

When contributing to the CLI:

- **Always update the localization files.** Never add hardcoded strings to `console.log`.

- Ensure robust error handling (fail fast) if file system operations (like writing a template) encounter permission issues.

- Provide comprehensive tests mimicking filesystem behavior via virtual mocking, ensuring cross-platform stability.
