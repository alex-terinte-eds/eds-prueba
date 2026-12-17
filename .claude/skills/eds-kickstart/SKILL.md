---
name: eds-kickstart
description: Monta o audita la configuración de un proyecto AEM Edge Delivery + Experience Workspace (DA) con el CLI eds-kickstart del repo eds-accelerators — usuarios y roles de AEM, permisos de DA, Library de bloques. Úsala al arrancar un proyecto EDS, al dar acceso a alguien, o ante 403 "[admin] not authorized", Sidekick "Cuenta no autorizada" o el aviso "public sandbox" de da.live.
---

# Kickstart / auditoría de proyecto EDS

Complementa a las skills oficiales `create-site`, `auth`, `da-auth` y `ops` (plugins
`aem-edge-delivery-services` y `aem-project-management` de `adobe/skills`).
`create-site` crea el repo y el sitio; **no** gestiona usuarios ni permisos de DA. Eso lo hace este CLI,
de forma declarativa (`project.json`), idempotente y aditiva.

## Flujo
1. `project.json` a partir de `kickstarter/project.example.json`. Roles válidos: `admin`, `author`, `publish`,
   `develop`, `basic_author`, `basic_publish`, `config` y `config_admin`. Se admiten comodines (`*@empresa.com`).
2. `eds-kickstart login -c project.json`: login en el navegador, con el mismo flujo y la misma caché (`~/.aem/`)
   que las skills oficiales `auth` y `da-auth`. Nunca pidas tokens de DevTools ni los pegues en el chat.
3. `eds-kickstart plan -c project.json`: solo lectura. Enseña el resultado al usuario.
4. **Org nueva** (el plan lo marca como manual): instalar AEM Code Sync en el repo y, en el paso **Users** del
   asistente, añadir los admins de `project.json`. **Nunca vacío**: una org sin admins solo la desbloquea Adobe.
5. Con la confirmación del usuario: `eds-kickstart apply -c project.json`.
6. `eds-kickstart blocks -c project.json -p <repo> [--only a,b] [--dry-run]` y luego commit y push de `blocks/`.
7. `eds-kickstart agents -p <repo>`: instala `AGENTS.md` (conserva debajo el de Adobe) y estas skills.
8. Vuelve a ejecutar `plan`: todo con ✔.

## Diagnóstico
| Síntoma | Causa y arreglo |
|---|---|
| 403 `[admin] not authorized` en tools.aem.live o la API de config | El usuario no está en los roles del sitio o de la org → añadirlo en `project.json` y `apply` |
| 403 en `admin.da.live/config` con el token de da-auth-helper | Ese token puede no llevar email y no casa con reglas por email → MCP de DA de Adobe (`https://mcp.adobeaemcloud.com/adobe/mcp/da`) o "Secure my organization" en da.live |
| Aviso "public sandbox" en da.live | Faltan permisos de DA → sección `da.permissions` y `apply` |
| Sidekick "Cuenta no autorizada" | Igual que el 403; además, "Añadir este proyecto" en Sidekick |
| Org sin ningún admin | No se arregla por API: pedir a Adobe (Discord de aem.live o canal de partner) que añada un admin |
