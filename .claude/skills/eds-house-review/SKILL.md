---
name: eds-house-review
description: Checklist de la casa que se añade a la revisión oficial (skill code-review de adobe/skills) en proyectos AEM Edge Delivery Services. Úsala al revisar una PR, rama o diff EDS antes de abrir la PR.
---

# Revisión EDS — capa de la casa

1. Ejecuta primero la skill oficial **`code-review`** (rendimiento, carga, CSS con ámbito, seguridad…).
   Si no está instalada: `/plugin install aem-edge-delivery-services@adobe-skills`.
2. En proyectos DA, comprueba también las reglas de **`aem-layout-view`**: elementos del autor movidos (no copiados),
   sin clases ni spans en el texto del autor y sin selectores `>`, `+`, `~`, `:first-child` o `:nth-child` sobre ese texto.
3. Añade estos puntos de la casa (✔ / ✖ con fichero:línea / —):

| # | Punto de la casa |
|---|---|
| H1 | ¿Reinventa un bloque que ya existe en la librería corporativa (`eds-kickstart list-blocks`)? |
| H2 | Breakpoints de la casa (`600/900/1200`, `@media (width >= …)`), mobile first |
| H3 | Accesibilidad AA: patrón WAI-ARIA APG con teclado completo, `:focus-visible`, `prefers-reduced-motion`, sin autoplay sin pausa |
| H4 | Modelo de contenido documentado al inicio del `.js` |
| H5 | Textos de interfaz en el idioma del proyecto |
| H6 | ¿Cambia usuarios, roles o permisos fuera de `project.json` / `eds-kickstart`? → bloqueante |
| H7 | La PR indica qué bloques corporativos usa o modifica |
| H8 | ¿Es genérico y debería aportarse a la librería corporativa? (sugerencia, no bloqueante) |

Entrega: una tabla única con los hallazgos de `code-review` y de la casa, ordenada por severidad.
