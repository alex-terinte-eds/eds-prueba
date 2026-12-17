# AGENTS.md — Capa de la casa para proyectos EDS

Proyecto AEM Edge Delivery Services con contenido en Experience Workspace (DA, da.live).

**Base:** las skills oficiales de Adobe (`adobe/skills`) son la referencia para todo lo genérico de EDS.
En Claude Code se activan solas al confiar en la carpeta (`.claude/settings.json`: `aem-edge-delivery-services`,
`aem-project-management` y `aem-eds-content-ops`). Si no aparecen en `/plugin`:

```
/plugin marketplace add adobe/skills
/plugin install aem-edge-delivery-services@adobe-skills
```

(En Copilot CLI: `copilot plugin marketplace add adobe/skills` y `copilot plugin install …@adobe-skills`.)
Este fichero **no repite** sus reglas: solo añade lo propio de la empresa. Si algo de aquí choca con una skill oficial más reciente, avisa al equipo de aceleradores en lugar de elegir en silencio.

## Qué skill oficial usar
| Tarea | Skill oficial (adobe/skills) |
|---|---|
| Bloque nuevo o cambio de estructura de autor | `content-driven-development` → `content-modeling` → `aem-layout-view` → `building-blocks` → `testing-blocks` |
| Cambio solo de código (CSS, JS, rendimiento) | `building-blocks` |
| Entrada en la Library de DA | `aem-block-library` |
| Buscar páginas que usan un bloque / contenido de prueba | `find-test-content`, `da-content` |
| Servidor local, `aem up`, `drafts/` | `aem-cli` |
| Colores, tipografías e identidad del cliente | `brand-setup` |
| Migrar una web existente | `page-import` (y `migrate-header` para la cabecera) |
| Revisión de PR | `code-review` |
| Auditorías SEO, accesibilidad, rendimiento, sitemap | plugin `aem-eds-content-ops` (`content-audit`, `accessibility-fix`, `cwv-optimizer`, `sitemap-audit`…) |
| Sitio nuevo | `create-site` (+ el instalador de la casa para usuarios y permisos) |
| Login / tokens | `auth` (AEM admin) y `da-auth` (DA) |
| Operaciones (preview, publicar, usuarios, caché…) | `ops` |
| Documentación de entrega al cliente | `handover` |

## Lo que añade la casa
1. **Librería corporativa primero.** Antes de crear un bloque, mira `blocks/` y la librería corporativa (repo `eds-accelerators`, `npx eds-kickstart list-blocks` si lo tienes clonado). Si un bloque de un proyecto sirve para otros, proponlo a la librería.
2. **Usuarios y permisos solo con `eds-kickstart` + `project.json`.** Nada de cambios a mano en tools.aem.live ni en la config de DA. Al crear una org con el asistente de AEM Code Sync, **el paso Users nunca se deja vacío**: una org sin admins queda bloqueada y solo Adobe puede desbloquearla.
3. **DA nunca queda como "public sandbox"**: el kickstarter configura `CONFIG` y `/ + **` desde el día 1.
4. **Breakpoints de la casa:** `600px`, `900px`, `1200px`, mobile first, con la sintaxis `@media (width >= 900px)`.
5. **Accesibilidad AA obligatoria**: interactivos según WAI-ARIA APG con teclado completo, foco visible y `prefers-reduced-motion`. Sin autoplay sin pausa.
6. **Contenido de prueba**: local en `drafts/` (ignorado por git; `npm run start:drafts`) o en DA bajo `/drafts/<usuario>/`. Nunca en páginas reales ni en el repositorio.
7. **Idioma**: código, nombres de bloque y clases en inglés; textos visibles por defecto en el idioma del proyecto.
8. **PR**: rellena la plantilla de `.github/pull_request_template.md` (URL de la rama, PageSpeed Insights y bloques corporativos usados).
9. **Comandos**: `npm start` (vista previa local), `npm run lint` (lo mismo que la CI). No añadas paso de build ni dependencias de runtime.

## Skills de la casa (`.claude/skills/`)
- `eds-house-block` — se usa *junto a* las oficiales al crear o adaptar un bloque: librería corporativa, estándares de la casa y aportación a la librería.
- `eds-house-review` — checklist de la casa que se añade a `code-review`.
- `eds-kickstart` — montar o auditar usuarios, roles, permisos de DA y Library con el CLI.

<!-- base-adobe -->
# AGENTS.md

Edge Delivery Services. Read a block first. Omissions are in the repo or known.

## Avoid
- `scripts/aem.js` is vendored. Never edit.
- Markup comes from the backend. `curl localhost:3000/x.plain.html` first.
- `buildAutoBlocks` rewrites content before your block runs.
- Authors omit and add cells. Decorate defensively.
- No build step; devDependencies only.
- Scope CSS to `.blockname`; `-wrapper`/`-container` are section classes.
- `fragment/fragment.js` is the only cross-block import. Otherwise use `/scripts/`.

## Outdated
- `fstab.yaml`, `helix-query.yaml`, `paths.json` are retired. Config lives at tools.aem.live.

## Remember
- `npx -y @adobe/aem-cli up`: local code, previewed content.
- Merging `main` ships code; content publishes separately.
- A PR without a `{branch}--eds-prueba--alex-terinte-eds.aem.page/{path}` link is rejected.
- All committed files are served. Use `.hlxignore`.
- Skills: `/plugin marketplace add adobe/skills`, then `aem-edge-delivery-services` (23 skills). For docs, search `site:www.aem.live <terms>`.
