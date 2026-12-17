---
name: eds-house-block
description: Capa de la casa para crear o adaptar un bloque de AEM Edge Delivery Services. Úsala junto a las skills oficiales de Adobe (content-driven-development, building-blocks…) cuando pidan un bloque nuevo, maquetar un diseño como bloque o reutilizar un bloque de la librería corporativa eds-accelerators.
---

# Bloque EDS — capa de la casa

Esta skill **no sustituye** a las oficiales de `adobe/skills`: el proceso técnico lo marcan
`content-driven-development` → `content-modeling` → `aem-layout-view` (proyectos DA) →
`building-blocks` → `testing-blocks` → `aem-block-library`. El proyecto las activa en `.claude/settings.json`;
si no están instaladas, pide al usuario `/plugin install aem-edge-delivery-services@adobe-skills` antes de seguir.

## Antes del flujo oficial: ¿ya existe?
1. `ls blocks/` del proyecto y la librería corporativa (`npx eds-kickstart list-blocks` en un clon de `eds-accelerators`).
2. Existe en la librería corporativa → instálalo desde ese clon: `eds-kickstart blocks -c project.json -p <proyecto> --only <bloque>`.
   Si necesita un cambio visual, propón una **variante** (`bloque (variante)`) en vez de bifurcar el código.
3. Encaja al 80 % con uno del proyecto → variante, no bloque nuevo.

## Durante el flujo oficial: estándares de la casa
- Breakpoints `600px`, `900px` y `1200px` con `@media (width >= …)`, mobile first.
- Patrones interactivos según WAI-ARIA APG, con teclado completo; `:focus-visible`; `prefers-reduced-motion`.
- Modelo de contenido documentado en un comentario al principio del `.js`.
- Contenido de prueba en `drafts/` (ignorado por git) y `npm run start:drafts`; nunca en el repositorio.
- Textos de interfaz generados por el bloque (aria-label, "Siguiente"…) en el idioma del proyecto.
- Referencias de implementación: `accordion`, `tabs` y `carousel` de eds-accelerators (compatibles con layout view).

## Después: ¿va a la librería corporativa?
Si el bloque es genérico (no ligado a un cliente), propón aportarlo a `eds-accelerators`:
`blocks/<bloque>/<bloque>.js|.css` + `library.html` (happy path, `<img>` absolutas, `library-metadata` con
`description`) y una fila en la tabla de bloques del README. Pasa `npm run lint` en eds-accelerators.
