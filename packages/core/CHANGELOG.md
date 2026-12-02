# CHANGELOG

## npm-v2.1.0 - 2026-12-02

- 🔐 Using OIDC for releasing with CI
- 🧩 Feat #126 binding diagram (#229)
- 📚 Help updated (#226)
- ⚡ Feat #74 performance checks (#225)

## npm-v2.0.1 - 2026-11-30

- 🐛 Fix the npm release: publish `vite-plugin-pelelajs` with pnpm so `workspace:*` is rewritten, and declare CLI `bin` paths in the format npm 11 accepts.

## npm-v2.0.0 - 2026-11-30

### 🚀 Release Summary — Pelela

- ✨ Features
 - 🍞 Toast service for user notifications (#218).
 - 🐞 Integrated debugging support in the extension (#217).
 - 🧭 Routing: currentPath and currentRoute methods (#209) plus view model fixes under routing (#207).
 - 🔁 For-each: iteration variable autocomplete (#164), method and scope support (#203), method calls and additional fixes (#206).
 - 🧠 Typechecker and const-*: valid and invalid union validation, setters, aliases, uninitialized variables, kind-based suggestions (excluding lists/sets), and clearer error messages.
 - ⚡ Reactive runtime: properties as methods, raw values in proxies, increment support, getter event handlers, functions returning functions, prop- vs link- propagation, and independent raw values per view model.
 - 🖼️ SVG tag support (#205) and textarea no longer suggesting bind-content (#202).
 - 📄 Every .pelela now gets its own .ts file (#204), configuration and typecheck for new projects (#219, #220), and a Code of Conduct / Contributing page (#223).
- 🐛 Fixes
 - 🧩 Expressions and bindings: parentheses, arrow functions, nested parentheses and functions; fixes for #168, #172, #196, #156, and #174/#175 (bindings with parentheses and functions).
 - 🔍 Analysis: analysis timeout, case-sensitive messages, unnamed view model suggestions, and hardened editor diagnostics for unreadable view models.
 - 🎯 The view-model attribute now points to the correct .ts file.
 - 🧾 Documented .pelela / .ts contract and view model naming.
 - 🎨 font-style quote handling.
 - 🧹 CodeRabbit and Nico Viotti review fixes, grouped together.
- 📝 Docs and CLI
 - 🛠️ CLI enhancements (#211).
 - 📦 Extracted shared functions into a common package (#216).
 - 📁 Kebab case for example files.
- ⚙️ Infra and CI
 - 🔐 Node.js updated due to security vulnerabilities (#213).
 - 📌 TypeScript declared as an explicit runtime dependency (#210).
 - 🧹 Biome 2.5.5 with pinned version, English code migration, and local exclusion of floating/misused promise checks.
 - 📊 Coverage added.
 - 🏎️ #74 performance work consolidated: Playwright + CDP harness, inline limits, bench suite dropped, reflected in CI/package.json, and partial revert of earlier work.
- 🧪 Tests and performance
 - ✅ New tests for cross-file inheritance, hot reload, checker, type integration, and coverage.
 - ⏱️ Test runtime improvements in two passes plus typecheck program caching.

## npm-v1.2.2 - 2026-09-11
- 🐛 Fix dynamic import issue

## npm-v1.2.1 - 2026-09-11
- 🔀 Merge view-model-analysis into core

## npm-v1.2.0 - 2026-09-11
- 🐛 Fix view model better errors (#187)
- 🐛 Fix #188
- 📝 Ignore plans from now
- 🐛 fix: mostrar la página de error ante fallos en handlers de click y enter (#183)
- 🐛 fix(router): render error page for invalid layouts (#180)
- 🐛 fix(cli): generar <pelela> como raíz del template inicial (#181)
- 🐛 Fix #165 - routing errors are rendered as undefined (#167)
- 🐛 Fix typescript dependency
- 🐛 Fix publish scripts

## npm-v1.1.0 - 2026-07-28
- 🔀 Routing with layout
- 🤖 Deploy in CI
- 📚 Add dynamic cheatsheet
- 🐛 Fix forbidden attribute message for internal HTML tags
- 🧹 Improve kebab-case validation for component tags

## npm-v1.0.2 - 2026-06-25
- 🎨 Child components CSS manipulation fixed

## npm-v1.0.1 - 2026-06-22
* **📦 Deployment:** The deployment of `vite-plugin-pelela` does not bump the version number.
*(#134 - bumping vite-plugin-pelela when releasing to npm)*
* **🎨 Style & 🔄 Performance:** Bugs found in examples: child components' CSS are not loaded + `options` in `for-each` recreates proxies over and over.
*(#135 - child components css are not loaded + options for-each recreates proxies over and over)*
* **🖼️ Image Binding:** Add a `bind-alt` attribute for `img` tags.
*(#125 - bind-alt for images)*
* **🎛️ Form Controls:** Add a `bind-enabled` attribute for data input controls.
*(#137 - bind-enabled for input, selects, etc.)*
* **⌨️ Keyboard Event:** Add an `enter` event handler for inputs.
*(#129 - an enter event is added for inputs)*

## npm-v1.0.0 - 2026-06-19
- ❌ **`bind-src` in loops:** Fixed an issue where `bind-src` does not work within a `for-each` context. ([#131](https://github.com/your-repo/issues/131))
- 🎨 **Dynamic CSS loading:** Resolved unexpected side effects caused by CSS files appending dynamically every time a Pelela page loads. ([#130](https://github.com/your-repo/issues/130))
- 🐦 **Self-closing tags layout break:** Fixed a bug where using a self-closing `<textarea ... />` (similar to the Twitter example) silently breaks the page layout. ([#132](https://github.com/your-repo/issues/132))
- 🚨 **Error screen:** Created a dedicated error screen for when PelelaJS fails to initialize or start up properly. ([#123](https://github.com/your-repo/issues/123))
- 🛡️ **Component validation:** Added validation to ensure components are not invoked outside the main `pelela` tag. ([#124](https://github.com/your-repo/issues/124))
- 📦 **Select option serialization:** Fixed serialization/deserialization limits so that `select` options are no longer strictly restricted to plain Java objects (POJOs). ([#128](https://github.com/your-repo/issues/128))

## npm-v0.7.1 - 2026-06-12
- 🐛 Fix vite-plugin-pelelajs not publishing with pelelajs

## npm-v0.7.0 - 2026-06-12
- 🪆 Component properties (props) are not reactive when nested #114
- 📍 Allow passing constants between components #115
- 🔗 for-each does not support nested attributes #113
- 🚀 Improvements to the CLI base example #110
- 🔀 Renaming a component must include the routes.ts file #112
- 🗺️ Allow navigating to a child component #117
- 🧱 Add an option so 'pelela new Component' can be added as <component> #119
- 🖼️ Add bind-src for img tags #121
- ⚙️ Add an initialize() mechanism for the view model #122
- 🚀 Task add changelog to release (#107)

## npm-v0.6.8 - 2026-05-28
- 🐛 Fix release-it configuration

## npm-v0.6.7 - 2026-05-28
- 🚀 Remove deprecated script and add check prior to start deploying

## npm-v0.6.6 - 2026-05-27
- 🚀 Add CHANGELOG to npm published folder

## npm-v0.6.5 - 2026-05-27
- 📝 Force npm publish interactively

## npm-v0.6.4 - 2026-05-27
- ⚙️ publish outside release-it

## npm-v0.6.3 - 2026-05-27
- 📝 Publish via npm instead of pnpm

## npm-v0.6.2 - 2026-05-27
- 🚀 Additional fix for npm publishing script

## npm-v0.6.1 - 2026-05-27
- 🚀 Fix npm publishing script

## npm-v0.6.0 - 2026-05-27
- 🆕 Add commands new & rename for CLI (#104)
- 👉 Task for each index (#109)
- 📖 Fix #73 - enhance doc (#103)
- 📏 Task migrate agent to linter rules (#99)
- 🐛 Fixes for npm & CLI (#96)
- 🎬 Create script and instructions for publishing to npm registry (#92)

## v0.5.13
- 🚀 Support for CSS file generation in the CLI `new` command (`--no-css` to skip)
- 🛠 Component name normalization in `new` and `rename` for better consistency
- 🔒 Improved security in component renaming using escaped RegExp
- 🌍 Enhancements in internationalization (i18n) for CLI commands
- 🧪 Test refactor to use exact comparisons and path constants
