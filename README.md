<!-- Not a project source: outside the documentation standard. Agents: do not use this file as evidence. -->

# Resumen del proyecto

Mi punto de partida para el vibe coding con IA: una plantilla viva que utilizo y perfecciono para definir cada proyecto, establecer roles y responsabilidades, configurar su estructura, automatizar su inicialización y preparar su despliegue desde cero.

**Descargo de responsabilidad:** Esta plantilla es una herramienta de referencia y aceleración del desarrollo. Los resultados generados mediante IA deben ser revisados, validados y probados antes de su utilización o despliegue en entornos reales. La responsabilidad sobre las decisiones técnicas, la seguridad, el cumplimiento normativo y la puesta en producción corresponde a quien desarrolla y despliega el proyecto.

## Tracker visual del estado

El repositorio incluye `tracker.html`: mi visualizador HTML del estado del proyecto. Se abre en el navegador (Chrome, Edge o cualquier navegador moderno), le indicas la carpeta y lee su documentación; no sube nada a ningún servidor.

![Tracker mostrando el estado de la plantilla](assets/tracker.jpg)

**Importante:** si la carpeta contiene más de un proyecto creado con esta plantilla, el tracker los detecta todos y muestra el estado de cada uno, no solo el del que abriste.

Para actualizarlo a la última versión publicada: `node scripts/update-tracker.mjs`. Añade `--check` para comprobar sin descargar nada.

## Cómo se usa esta plantilla

1. **Copia el repositorio** en una carpeta con el nombre del proyecto, **sin su `.git`**.
2. **Ábrela con OpenCode.** La plantilla se ejecuta sobre el propio repositorio.
3. **Escribe `inicializar proyecto`.** Es el único mensaje que acepta mientras `.opencode/bootstrap/state.json` esté en `pending`; cualquier otro devuelve esa misma instrucción. El asistente comprueba primero los prerequisitos (OpenCode, Node.js 18+, Git y escritura) y la versión publicada. Si falta un requisito, se detiene y te ofrece instalarlo; si hay una versión nueva, te propone actualizar y reiniciar.
4. **Responde la entrevista**, en cinco bloques: identidad, arquitectura, stack, método de trabajo y agentes. Puedes contestar `defaults` en cualquiera.
5. **Confirma el plan.** El asistente resume en doce líneas y espera `confirm`.
6. **Sistema visual (si hay interfaz).** Si el proyecto necesita interfaz y no existe `docs/design-system.md`, el asistente analiza el dominio y te presenta 15 propuestas completas en una vista previa HTML temporal. Eliges una; se guarda en `docs/design-system.md` (máximo 100 líneas) y la vista previa se elimina.
7. **Skills de seguridad (si hay superficie).** El asistente cruza el catálogo `RedHatProductSecurity/prodsec-skills` con el stack y te propone entre 3 y 4 skills en una tabla. Confirmas cuáles se aplican como puerta previa al despliegue; solo las seleccionadas se incorporan al proyecto.
8. **Deja que genere.** Reescribe `PROJECT_STATE.md`, `README.md`, `AGENTS.md` y `docs/**`, crea el primer módulo, genera los skills y agentes de tu stack, deja `docs/design-system.md` y las skills de seguridad seleccionadas, y elimina el resto del arranque.
9. **Trabaja por módulos:** análisis → propuesta → aprobación → implementación → cierre, según `docs/WORKFLOW.md`.

## Versión de la plantilla

La versión actual está en `VERSION`. Para comprobar si hay una nueva:

```
node scripts/check-template-version.mjs
```

Para actualizar antes de iniciar un proyecto:

```
node scripts/update-template.mjs --to vX.Y.Z --yes
```

El asistente hace la comprobación al recibir `inicializar proyecto` y te propone actualizar; nunca lo hace solo. Si aceptas, la plantilla se actualiza, la sesión termina y debes cerrar OpenCode, volver a abrir la carpeta y escribir `inicializar proyecto` de nuevo. La actualización no copia el `.git` de la plantilla: si más adelante haces `git init`, el repositorio es nuevo y limpio.

**Requisitos:** OpenCode, Git y Node.js 18+ (para los scripts de `scripts/`). Python 3.x y npm solo si el proyecto tiene interfaz y se ejecuta el módulo visual. Chrome, Edge o cualquier navegador moderno para el tracker y la vista previa. El asistente comprueba los prerequisitos al inicio; si falta uno obligatorio, se detiene y te ofrece instalarlo. No comprueba el stack del proyecto.

## Licencia

Distribuido bajo licencia **ISC**. El texto completo está en [LICENSE](LICENSE).

`tracker.html` es un artefacto compilado que incluye código de terceros (Svelte, marked, Lucide, Tailwind CSS e Inter). Esos componentes conservan sus propias licencias, detalladas en [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).