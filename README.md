# eds-prueba

Web de AEM Edge Delivery Services. El contenido se edita en [da.live](https://da.live/#/alex-terinte-eds/eds-prueba); el código vive en este repositorio y se publica solo al hacer merge en `main`.

## Entornos

| | URL |
|---|---|
| Vista previa | https://main--eds-prueba--alex-terinte-eds.aem.page/ |
| Publicada | https://main--eds-prueba--alex-terinte-eds.aem.live/ |
| Editor de contenido | https://da.live/#/alex-terinte-eds/eds-prueba |
| Una rama | `https://<rama>--eds-prueba--alex-terinte-eds.aem.page/` |

## Empezar

```sh
npm install        # herramientas de lint
npm start          # vista previa local en http://localhost:3000 (código local + contenido de da.live)
npm run lint       # lo mismo que comprueba GitHub en cada push
```

Para probar contenido que aún no está en da.live, crea HTML en `drafts/` (no se sube a git) y usa `npm run start:drafts`.

## Estructura

| Carpeta | Qué hay |
|---|---|
| `blocks/` | Un bloque por carpeta (`nombre.js` + `nombre.css`). Los corporativos (`accordion`, `carousel`, `tabs`) vienen de la librería de la empresa |
| `scripts/` | `scripts.js` (arranque de la página), `aem.js` (de Adobe, **no se edita**), `consented.js` (analítica y martech, tras el consentimiento) |
| `styles/` | `styles.css` (lo crítico, incluidos colores y tipografías), `lazy-styles.css`, `fonts.css` |
| `drafts/` | Contenido local de prueba. Ignorado por git |

## Trabajar con IA

`AGENTS.md` explica las reglas del proyecto a cualquier asistente. En Claude Code, al abrir esta carpeta y confiar en ella se activan las skills oficiales de Adobe (`.claude/settings.json`) y las de la casa (`.claude/skills/`). Empieza pidiendo, por ejemplo: «crea un bloque de testimonios».

## Flujo de trabajo

1. Rama nueva desde `main`.
2. Cambios + `npm run lint`.
3. PR con la plantilla rellena (URL de la rama y PageSpeed). Sin URL de prueba no se revisa.
4. Merge en `main` → el código se publica. El contenido se publica aparte, desde da.live.

## Documentación

- [Tutorial para desarrolladores](https://www.aem.live/developer/tutorial)
- [Anatomía de un proyecto](https://www.aem.live/developer/anatomy-of-a-project)
- [Rendimiento: mantener el 100](https://www.aem.live/developer/keeping-it-100)
- [Markup, secciones y bloques](https://www.aem.live/developer/markup-sections-blocks)
