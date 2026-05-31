<h1 align="center">SOLicitud · Especificación funcional</h1>
<p align="center">Sistema de gestión de incidentes de <strong>BancoSol</strong> — flujos y vistas de los tres actores</p>

<p align="center">
  <img alt="Versión" src="https://img.shields.io/badge/versión-2.0-51009F">
  <img alt="Tipo" src="https://img.shields.io/badge/tipo-spec%20funcional-7F0FFF">
  <img alt="Estado" src="https://img.shields.io/badge/estado-consolidado-FF9F32">
</p>

> **Qué es este documento.** Fuente única de verdad de los flujos de **SOLicitud**: qué ve cada actor, cómo se relacionan entre sí y cómo viaja un caso de punta a punta. Sintetiza las tres especificaciones originales (Cliente, Call Center, Equipo de Desarrollo), unifica los nombres de estados y resuelve las ambigüedades. Nada del contenido funcional original se omite; sólo se elimina la repetición.

---

## Tabla de contenidos

1. [Glosario y actores](#g1)
2. [Flujo end-to-end](#g2)  ⭐ *cómo se relacionan los actores*
3. [Modelo de estados unificado](#g3)  ⭐ *el mismo caso, visto por cada actor*
4. [Actor 1 · Cliente](#g4) — 5 vistas
5. [Actor 2 · Call Center](#g5) — 10 vistas
6. [Actor 3 · Equipo de Desarrollo](#g6) — 12 vistas
7. [Playbooks (módulo transversal)](#g7)
8. [Catálogo de estados y acciones](#g8)
9. [Decisiones funcionales y ambigüedades resueltas](#g9)

---

<a id="g1"></a>

## 1 · Glosario y actores

| Término | Definición |
|---|---|
| **SOLicitud** | La plataforma completa: páginas públicas del cliente + paneles internos de Call Center y Desarrollo. |
| **SOLicitud** | El asistente de IA que atiende el chat del cliente en primera línea. Es un componente de SOLicitud, no un actor humano. |
| **Servicios monitoreados** | Los 4 productos de BancoSol cubiertos: **Appsol**, **Al toque**, **Solnet Empresas**, **Página Institucional**. |
| **Caso** | Cualquier incidencia reportada por un cliente, desde que abre el chat hasta su cierre. |
| **Reporte** | Un caso que requiere seguimiento asíncrono del Equipo de Desarrollo. Es la forma estructurada de un caso no resuelto en vivo. |
| **Playbook** | Solución documentada y versionada en la base de conocimiento. Lo usan SOLicitud y el Call Center; lo mantiene Desarrollo. |

### Los tres actores + la IA

| # | Actor | Rol en el sistema | Vistas |
|:---:|---|---|:---:|
| — | **SOLicitud (IA)** | Primera línea automática dentro del chat del cliente. | (embebido) |
| 1 | **Cliente** | Reporta el problema y consulta el estado/solución. Nunca ve quién lo atiende internamente. | 5 |
| 2 | **Call Center** | Atiende en vivo los chats que la IA no resolvió y registra llamadas telefónicas. | 10 |
| 3 | **Equipo de Desarrollo** | Resuelve de forma asíncrona los reportes estructurados y mantiene los playbooks. | 12 |

> **Principio de abstracción del cliente.** El cliente sólo percibe **tres experiencias**: (1) su problema se resuelve en el chat, (2) su atención continúa en el mismo chat, o (3) su caso queda como reporte consultable. **Nunca se le revela** qué actor interno atiende, escala o resuelve.

[↑ Contenido](#toc)

---

<a id="g2"></a>

## 2 · Flujo end-to-end ⭐

Un caso siempre nace en el cliente y escala por niveles sólo cuando el nivel anterior no pudo resolver. Existe además una entrada paralela por teléfono.

```mermaid
flowchart TD
    Start([Cliente tiene un problema]) --> V1[Página de incidentes<br/>elige servicio]
    V1 --> Q0{¿Servicio activo?}
    Q0 -->|No: caído / degradado / inactivo| EST[Ver estado del servicio<br/>solo informativo]
    Q0 -->|Sí| ID[Identificación<br/>nombre + teléfono]
    ID --> IA[Chat con SOLicitud · IA]

    IA --> Q1{¿La IA resuelve?}
    Q1 -->|Sí| FIN1[Chat cerrado + Encuesta 1-5]:::ok
    Q1 -->|No| CC[Escala a Call Center<br/>Chat en vivo: Pendiente]

    CC --> TOMA[Operador toma el chat<br/>En revisión]
    TOMA --> Q2{¿Call Center resuelve en vivo?}
    Q2 -->|Sí| FIN2[Chat Completado<br/>Resuelto por Call Center]:::ok
    Q2 -->|No| REP[Genera reporte]

    TEL([Cliente llama por teléfono]) --> MAN[Operador registra reporte manual]
    MAN --> Q3{¿Resuelto en la llamada?}
    Q3 -->|Sí| FIN3[Resuelto por Call Center]:::ok
    Q3 -->|No| REP

    REP --> DEV[Reporte: Pendiente<br/>Tablero de Desarrollo]
    DEV --> TOMA2[Integrante toma el reporte<br/>En revisión]
    TOMA2 --> SOL[Diagnóstico + Solución + Respuesta al cliente]
    SOL --> FIN4[Reporte Completado / Resuelto]:::ok
    FIN4 --> VER[Cliente consulta la solución<br/>en sección Reportes]

    SOL -.->|¿crear / actualizar?| PB[(Playbooks<br/>base de conocimiento)]
    PB -.->|alimentan a la IA| IA
    PB -.->|los consulta| TOMA

    classDef ok fill:#FF9F32,stroke:#51009F,color:#51009F,font-weight:bold;
```

### Cómo leer el flujo

- **Nivel 1 — SOLicitud (IA).** Atiende cada chat primero. Si resuelve, cierra y encuesta.
- **Nivel 2 — Call Center.** Si la IA no pudo, el chat entra al tablero **Chats en vivo → Pendientes**. El operador lo toma (el cliente ve la experiencia "tu atención continúa"). Resuelve en vivo **o** genera un reporte.
- **Nivel 3 — Equipo de Desarrollo.** El reporte generado entra al tablero **Reportes → Pendientes**. El integrante lo toma, lo resuelve y la respuesta queda visible para el cliente.
- **Entrada paralela (teléfono).** El operador registra el caso manualmente. Si lo resuelve, cierra como *Resuelto por Call Center*; si no, genera reporte hacia Desarrollo.
- **Ciclo de conocimiento.** Al resolver, Desarrollo puede marcar *crear/actualizar playbook*. Esos playbooks vuelven a alimentar a la IA y al Call Center → cada caso mejora la atención futura.

> **Regla de oro del escalamiento.** Un reporte sólo llega a Desarrollo cuando **ni la IA ni el Call Center** pudieron resolverlo. El origen de todo reporte es siempre **Chat en vivo** o **Llamada telefónica**.

[↑ Contenido](#toc)

---

<a id="g3"></a>

## 3 · Modelo de estados unificado ⭐

El mismo caso recibe nombres distintos según quién lo mira. Esta es la causa de ambigüedad más frecuente; la tabla la elimina. **Un único ciclo de vida**, tres lecturas.

| Etapa real del caso | El **Cliente** ve | El **Call Center** ve | **Desarrollo** ve |
|---|---|---|---|
| SOLicitud (IA) atendiendo | Chat · *En atención* | — | — |
| Escalado, esperando operador | Chat · *En atención* | Chat · **Pendiente** | — |
| Operador atendiendo en vivo | Chat · *En atención* | Chat · **En revisión** | — |
| Resuelto por Call Center | Chat · *Cerrado* (resuelto) | Chat · **Completado** → *Resuelto por Call Center* | — |
| Reporte creado (no resuelto en vivo) | Reporte · **En revisión** | *Reporte generado* | Reporte · **Pendiente** |
| Desarrollo revisando el reporte | Reporte · **En revisión** | *Reporte generado* | Reporte · **En revisión** |
| Reporte resuelto | Reporte · **Resuelto** | *Resuelto* | Reporte · **Completado** → *Resuelto* |

```mermaid
stateDiagram-v2
    [*] --> EnAtencion: cliente abre chat (IA)
    EnAtencion --> Cerrado_IA: IA resuelve
    EnAtencion --> CC_Pendiente: IA no resuelve (escala)
    CC_Pendiente --> CC_EnRevision: operador toma
    CC_EnRevision --> Cerrado_CC: resuelto en vivo
    CC_EnRevision --> Rep_Pendiente: genera reporte
    Llamada --> Rep_Pendiente: manual, no resuelto
    Llamada --> Cerrado_CC: manual, resuelto
    Rep_Pendiente --> Rep_EnRevision: integrante toma
    Rep_EnRevision --> Rep_Completado: resuelve + responde
    Cerrado_IA --> [*]
    Cerrado_CC --> [*]
    Rep_Completado --> [*]
```

> **Lectura clave.** Para el cliente, el reporte permanece en **"En revisión"** durante *todo* el recorrido interno (generado por Call Center → pendiente → en revisión por Desarrollo) y sólo cambia a **"Resuelto"** cuando Desarrollo lo completa. El cliente nunca ve los estados internos intermedios.

[↑ Contenido](#toc)

---

<a id="g4"></a>

## 4 · Actor 1 · Cliente

> **Alcance.** Sólo lo que el cliente ve, selecciona, escribe, recibe o consulta. Sin acciones internas.

### V1 · Página pública de incidentes
*Permitir elegir el servicio con problema o consultar su estado si no está disponible.*

- **Mensaje inicial:** "Estás en la página de incidentes de BancoSol. Selecciona el servicio donde tienes un problema para reportar tu incidente o revisar el estado actual del servicio."
- **Estructura:** grid 2×2 con los 4 servicios (Appsol · Al toque · Solnet Empresas · Página Institucional).
- **Cada tarjeta (clickeable) muestra:** nombre · estado actual · breve descripción · última actualización · botón según disponibilidad.

| Estado del servicio | Botón habilitado | Acción |
|---|---|---|
| **Activo** | "Reportar problema" | Abre el **modal de identificación (V3)**. |
| **Inactivo / Caído / Degradado** | "Ver estado del servicio" *(("Reportar problema" deshabilitado))* | Lleva al **resumen de estado (V2)**. |

### V2 · Resumen del estado del servicio
*Informar con claridad cuando el servicio elegido no está activo.* **Aparece** al seleccionar un servicio no activo.

- **Visible:** nombre del servicio · estado actual · resumen del incidente · hora aproximada de inicio · última actualización · mensaje informativo de BancoSol · recomendación temporal *(si existe)*.
- **Acción:** volver a la página de incidentes.
- **Mensaje sugerido:** "El servicio seleccionado presenta una incidencia general. BancoSol ya se encuentra revisando la situación. Puedes consultar aquí el estado actualizado del servicio."

### V3 · Modal de identificación
*Pedir datos mínimos antes de iniciar la atención.* **Aparece** tras "Reportar problema" en un servicio activo.

- **Campos:** nombre completo · número de teléfono.
- **Validaciones:** ambos obligatorios; el teléfono debe tener **formato válido de Bolivia (8 dígitos)**.
- **Botones:** Cancelar · Continuar → si los datos son correctos, pasa a la atención del incidente (V4).

### V4 · Atención del incidente
*Conversar con SOLicitud y, si corresponde, ver los reportes del caso.* Se organiza en dos secciones conmutables (sólo una activa): **Chat de atención** y **Reportes**.

**Sección Chat de atención** — título "Atención con SOLicitud".
- **Primer mensaje:** "Hola, soy SOLicitud. Estoy aquí para ayudarte a resolver el problema que tienes con [Servicio seleccionado]. Cuéntame qué está ocurriendo y te guiaré paso a paso."
- **Elementos:** mensajes de SOLicitud y del cliente · campo para escribir · botón enviar · adjuntar evidencia *(si se habilita)* · estado del chat (*En atención* / *Cerrado*).

Los **tres desenlaces** del chat (las tres experiencias del cliente):

| Caso | Mensaje al cliente | Resultado visible |
|---|---|---|
| **1 · Resuelto en el chat** | "Gracias por tu tiempo. Me alegra haber podido ayudarte. Estoy aquí para apoyarte cuando tengas cualquier problema con nuestros servicios." | Chat → *Cerrado*. Aparece **encuesta** (calificación 1–5 + comentario opcional). |
| **2 · Atención asistida** | "Tu caso continuará siendo atendido por un operario del call center para ayudarte con la resolución de tu problema." | El cliente **permanece en el mismo chat**, sigue enviando/recibiendo mensajes, no cambia de pantalla; el historial se mantiene. |
| **3 · Registrado como reporte** | "Tu caso fue registrado y está siendo atendido con máxima prioridad por el equipo del banco. Podrás consultar el estado de tu reporte y las actualizaciones de tu caso en la sección de reportes." | Chat → *Cerrado*. Aparece un **nuevo reporte** en la sección Reportes con estado *En revisión*. |

**Sección Reportes** — título "Reportes". Muestra los reportes del cliente cuando su caso requiere seguimiento.
- **Cada reporte:** código · servicio afectado · fecha y hora de creación · estado · nivel de prioridad · resumen del problema · última actualización.
- **Estados:** *En revisión* → "Tu reporte está en revisión. Te mostraremos la solución cuando esté disponible." · *Resuelto* → "Tu reporte fue resuelto. Puedes ingresar para ver la solución."
- **Acciones:** ver detalle del reporte · consultar solución cuando esté resuelto.

### V5 · Detalle del reporte
*Consultar el estado o la solución de un reporte.* **Aparece** al seleccionar un reporte.

| Si está **En revisión** | Si está **Resuelto** |
|---|---|
| Mensaje: "Tu reporte está en revisión. La solución estará disponible cuando el caso sea finalizado." | Mensaje: "Tu reporte fue resuelto." |
| Estado · resumen del problema · fecha de creación · última actualización. | Estado · **solución entregada** · fecha de resolución · recomendación final. |

- **Acciones:** volver a la atención · calificar la solución *(opcional)*.

[↑ Contenido](#toc)

---

<a id="g5"></a>

## 5 · Actor 2 · Call Center

> **Alcance.** Lo que el operador ve, toma, registra, consulta o cierra. Su flujo **termina** cuando: resuelve el chat · genera un reporte · registra un reporte por llamada · consulta reportes o playbooks.

### V1 · Login interno
Campos: usuario o correo institucional · contraseña. Acciones: iniciar sesión · recuperar contraseña *(si se habilita)*. *(Vista de login compartida con el Equipo de Desarrollo; el rol determina el panel.)*

### V2 · Panel principal
Sidebar izquierdo + área de contenido. **Sidebar:** Chats en vivo · Reportes · Playbooks. Al seleccionar una opción, el contenido se abre a la derecha.

### V3 · Chats en vivo — tablero Kanban
*Visualizar y tomar los chats que SOLicitud no resolvió.* Tres columnas:

| Columna | Tarjeta muestra | Acción / regla |
|---|---|---|
| **Pendientes** | código del chat · cliente · servicio · teléfono · resumen breve · hora de creación · tiempo de espera · estado *Pendiente*. | **Tomar chat** → pasa a *En revisión*, queda **asignado y bloqueado** para otros, y abre el detalle (V4). |
| **En revisión** | código · cliente · servicio · operador asignado · tiempo en atención · estado. | Continuar atención · Ver chat. Un chat *En revisión* no puede ser tomado por otro operador. |
| **Completados** | código · cliente · servicio · resultado · fecha/hora de cierre · estado. | Resultados: *Resuelto por Call Center* · *Reporte generado* · *Cerrado por abandono* (opcional). |

### V4 · Detalle del chat en vivo
*Atender al cliente dentro del chat ya iniciado.* **Aparece** al tomar un pendiente o continuar uno en revisión. Tres zonas:

1. **Panel del chat** — nombre, teléfono, servicio, estado · **historial completo** (mensajes de SOLicitud, del cliente y del operador). Acciones: escribir · enviar · adjuntar evidencia *(si se habilita)* · marcar como resuelto · generar reporte.
2. **Recursos usados por SOLicitud** — playbooks consultados · artículos citados · pasos sugeridos al cliente · respuestas recibidas · resultado del intento. *Evita que el operador repita lo que la IA ya intentó.*
3. **Barra de acciones** — Marcar como resuelto · Generar reporte.

### V5 · Cierre de chat resuelto por Call Center
*Cerrar cuando el operador resolvió el problema.* Antes de cerrar completa: resumen de la solución aplicada · playbook usado *(si corresponde)* · comentario interno *(opcional)*.
- **Mensaje al cliente:** "Tu problema fue resuelto correctamente. Gracias por comunicarte con BancoSol."
- **Resultado:** chat → *Completado* · resultado *Resuelto por Call Center* · ya no editable.

### V6 · Generar reporte desde chat
*Crear un reporte cuando el operador no pudo resolver.* **Aparece** con el botón "Generar reporte".
- **Precargado** (para no reescribir): código del chat · cliente · teléfono · servicio · resumen de la conversación · playbooks usados por SOLicitud · mensajes relevantes · evidencias *(si existen)*.
- **A completar por el operador:** resumen final del problema · nivel de prioridad · motivo por el cual no se resolvió · observación adicional · evidencia adicional *(si corresponde)*.
- **Botones:** Cancelar · Generar reporte.
- **Mensaje al cliente:** "Tu caso fue registrado y está siendo atendido con máxima prioridad por el equipo del BancoSol. Podrás consultar el estado de tu reporte y las actualizaciones de tu caso en la sección de reportes."
- **Resultado:** chat → *Completados* · resultado *Reporte generado* · se crea el registro en **Reportes** · termina el dominio del Call Center sobre ese chat.

### V7 · Reportes
*Historial operativo de casos atendidos* (no sólo "técnicos"): resueltos por Call Center · reportes generados desde chat · registrados por llamada · enviados a atención posterior.
- **Estructura:** filtros superiores · tabla de reportes · botón "Registrar nuevo reporte".
- **Filtros:** código · cliente · teléfono · servicio · estado · origen · fecha.
- **Cada reporte:** código · cliente · teléfono · servicio · **origen** · estado · resultado · fecha de creación · última actualización.
- **Orígenes:** Chat en vivo · Llamada telefónica. **Resultados:** Resuelto por Call Center · Reporte generado · En revisión · Resuelto.
- **Acciones:** ver detalle · registrar nuevo · consultar solución *(si está resuelto)*.

### V8 · Registrar reporte manual
*Registrar un caso recibido por llamada telefónica.* Se abre desde Reportes → "Registrar nuevo reporte".
- **Campos base:** nombre · teléfono · servicio afectado · descripción del problema · playbook consultado · resultado de la atención · prioridad · observaciones.
- **El operador elige un resultado:**

| Resultado | Completa además | Queda como |
|---|---|---|
| **Resuelto por Call Center** | solución aplicada · playbook usado *(si)* · comentario interno *(opcional)*. | *Resuelto por Call Center*. |
| **No resuelto → generar reporte** | motivo de no resolución · prioridad · observación final · evidencia *(si)*. | Reporte en **Reportes** con resultado *Reporte generado*. |

### V9 · Detalle del reporte
*Revisar la información completa de un caso.*
- **Visible:** código · cliente · teléfono · servicio · origen · estado · resultado · fecha de creación · última actualización · resumen del problema · solución aplicada *(si existe)* · observaciones del operador · playbooks consultados · evidencias *(si existen)*.
- **Según el origen:** *Chat en vivo* → código del chat relacionado, historial del chat, playbooks de SOLicitud, mensajes relevantes · *Llamada* → datos registrados manualmente, playbook consultado, resultado de la atención telefónica.
- **Acciones:** volver a reportes · consultar solución · descargar resumen *(opcional)*.

### V10 · Playbooks *(consulta)*
*Consultar playbooks para dar respuestas consistentes.* Estructura: buscador · filtros · listado · detalle. Filtros: servicio · tipo de problema · prioridad · estado. Acciones: buscar · ver detalle · **copiar respuesta sugerida** · usar playbook en una atención. → Detalle del contenido del playbook en la [§7](#g7).

[↑ Contenido](#toc)

---

<a id="g6"></a>

## 6 · Actor 3 · Equipo de Desarrollo

> **Alcance.** Lo que el equipo ve, consulta, toma, edita o resuelve. Para este actor, el sistema **inicia cuando existe un reporte pendiente**. No trabaja con chats en vivo, sino con **reportes estructurados**.

### V1 · Login interno
Campos: usuario o correo institucional · contraseña. Acciones: iniciar sesión · recuperar contraseña *(si se habilita)*. *(Misma vista de login que el Call Center; el rol abre el panel de Desarrollo.)*

### V2 · Panel principal
Sidebar + área de contenido. **Sidebar:** Reportes · Historial de reportes · Playbooks.

### V3 · Reportes — tablero Kanban
*Visualizar, tomar y resolver los reportes pendientes.* Tres columnas:

| Columna | Tarjeta muestra | Acción / regla |
|---|---|---|
| **Pendientes** | código · servicio · prioridad · **resumen sintetizado por IA** · fecha/hora de creación · última actualización · recursos del cliente *(si)* · playbooks referenciados · estado *Pendiente*. | **Tomar reporte** → pasa a *En revisión*, queda **asignado y bloqueado**, y abre el detalle (V4). |
| **En revisión** | código · servicio · prioridad · integrante asignado · tiempo en revisión · estado. | Continuar revisión · Ver detalle. Un reporte *En revisión* no puede ser tomado por otro integrante. |
| **Completados** | código · servicio · fecha de resolución · integrante que resolvió · estado *Completado* · resultado *Resuelto*. | Ver detalle del reporte resuelto. |

### V4 · Detalle del reporte
*Reunir todo lo necesario para resolver.* **Aparece** al tomar un pendiente o abrir uno en revisión. Encabezado: código · servicio · estado · prioridad · fecha de creación · última actualización · integrante asignado · resumen IA · descripción · acciones previas del cliente · recursos · evidencias *(si)* · playbooks consultados · datos relevantes. Cuatro secciones internas:

1. **Resumen del reporte** — problema principal · servicio · contexto · intentos previos · datos relevantes · prioridad.
2. **Evidencias y recursos** — capturas · archivos · descripciones · fecha de envío · origen *(si se muestra)*. Acciones: ver · descargar *(si se habilita)*.
3. **Playbooks referenciados** — código · nombre · servicio · pasos sugeridos previamente · resultado de uso · última actualización. Acciones: ver detalle · abrir.
4. **Respuesta de solución** — diagnóstico · solución aplicada · recomendación para el cliente · observación técnica interna *(si se habilita)* · playbook relacionado · **¿requiere actualizar playbook? ¿crear uno nuevo?**. Botones: guardar avance · marcar como resuelto · enviar respuesta final.

### V5 · Resolver reporte
*Finalizar con una respuesta clara y detallada.* **Aparece** al pulsar "Marcar como resuelto" / "Enviar respuesta final".
- **Campos obligatorios:** diagnóstico · solución aplicada · **respuesta visible para el cliente** · recomendación final · playbook relacionado *o* justificación si no aplica.
- **Validaciones:** no se resuelve sin solución; no se resuelve sin respuesta visible para el cliente; si el caso no está cubierto por un playbook, debe marcarse si corresponde **crear o actualizar** uno.
- **Botones:** Cancelar · Confirmar resolución.
- **Resultado:** reporte → *Completado* · resultado *Resuelto* · la respuesta final se agrega al reporte · aparece en el historial.

### V6 · Reporte completado
*Ver el reporte resuelto con todo consolidado.* Visible: código · servicio · estado *Completado* · resultado *Resuelto* · fecha de creación · fecha de resolución · integrante que resolvió · resumen IA · recursos enviados · playbooks referenciados · diagnóstico · solución aplicada · respuesta final · recomendación final. Acciones: volver al tablero · ver playbook relacionado · ir al historial · editar playbook relacionado *(si corresponde)*.

### V7 · Historial de reportes
*Consultar todos los reportes resueltos por el equipo.* Contenido: reportes resueltos · métricas · filtros · listado.

| Métricas | Filtros | Cada registro |
|---|---|---|
| Total de resueltos · por servicio · por integrante · tiempo promedio de resolución · por prioridad · más recurrentes · playbooks más usados · reportes que generaron actualización de playbook. | código · servicio · integrante · prioridad · fecha · playbook relacionado. | código · servicio · prioridad · integrante · fecha de resolución · tiempo de resolución · playbook relacionado · resultado *Resuelto*. |

Acciones: ver detalle · consultar solución · ver playbook relacionado.

### V8 · Detalle de reporte histórico
*Revisar un reporte ya resuelto desde el historial.* Visible: código · servicio · prioridad · estado final · fecha de creación · fecha de resolución · integrante · **tiempo total** · resumen del problema · recursos enviados · playbooks referenciados · diagnóstico · solución aplicada · respuesta final · recomendación final. Acciones: volver al historial · abrir playbook relacionado · **usar como referencia** para otro caso.

### V9–V12 · Playbooks *(gestión completa)*
Desarrollo es el **único actor que crea, edita, versiona y publica** playbooks. Estas cuatro vistas (lista, crear, editar, detalle) se documentan de forma unificada en la [§7](#g7).

[↑ Contenido](#toc)

---

<a id="g7"></a>

## 7 · Playbooks — módulo transversal

Los playbooks son **una sola base de conocimiento centralizada**. Aparecen para tres roles con **permisos distintos**; consolidarlos aquí elimina la duplicación entre actores.

| Quién | Acceso | Para qué |
|---|---|---|
| **SOLicitud (IA)** | Lectura (referencia automática) | Resolver en primera línea; los playbooks consultados quedan registrados en el caso. |
| **Call Center** | Lectura + uso | Dar respuestas consistentes; *copiar respuesta sugerida* y *usar en una atención*. |
| **Equipo de Desarrollo** | Lectura + escritura + versionado | Crear, editar, versionar y publicar. |

### Contenido de un playbook

Código · servicio relacionado · nombre del problema · descripción · **causa probable** · **pasos de solución** · mensaje sugerido para la atención · casos donde aplica · casos donde **no** aplica · nivel de prioridad · estado · versión · última actualización · responsable de la última edición.

### Vistas de gestión (Desarrollo)

- **Lista (V9 Dev / V10 CC):** buscador · filtros (servicio · tipo de problema · estado · última actualización · responsable) · listado · botón "Crear nuevo" *(solo Dev)* · detalle del seleccionado.
- **Crear nuevo (V10 Dev):** captura todos los campos de contenido + versión inicial. Botones: Cancelar · Guardar como borrador · Publicar. Al publicar: queda disponible · se registra fecha de creación e integrante creador.
- **Editar (V11 Dev):** **editables** → nombre, descripción, causa probable, pasos, mensaje sugerido, casos aplica/no aplica, prioridad, estado. **No editables** → código, historial de versiones, fecha de creación, última actualización, usuario que actualizó. Botones: Cancelar · Guardar cambios · Publicar nueva versión. Al guardar: sube la versión · registra quién y cuándo.
- **Detalle (V12 Dev):** todo el contenido + versión + responsable de última edición. Acciones: editar · crear nueva versión · volver a la lista.

### Ciclo de mejora continua

Cuando Desarrollo resuelve un reporte (V4/V5), el flag **¿crear/actualizar playbook?** alimenta la base. El playbook actualizado mejora de inmediato las respuestas de la IA y del Call Center → menos casos escalan en el futuro. **Este ciclo es el objetivo central del sistema.**

[↑ Contenido](#toc)

---

<a id="g8"></a>

## 8 · Catálogo de estados y acciones

### Estados por actor

| Concepto | Cliente | Call Center | Desarrollo |
|---|---|---|---|
| **Servicio** | Activo · Degradado · Inactivo · Caído | — | — |
| **Chat** | En atención · Cerrado | Pendiente · En revisión · Completado | — |
| **Resultado del chat** | — | Resuelto por Call Center · Reporte generado | — |
| **Reporte** | En revisión · Resuelto | Registrado · En revisión · Resuelto | Pendiente · En revisión · Completado |
| **Resultado del reporte** | — | — | Resuelto |
| **Origen del caso** | — | Chat en vivo · Llamada telefónica | (hereda el origen del reporte) |
| **Playbook** | — | (consulta) | Borrador · Publicado · Actualizado · Inactivo *(opcional)* |

### Acciones por actor

| Cliente | Call Center | Desarrollo |
|---|---|---|
| Seleccionar servicio · ver estado · reportar problema (si activo) · ingresar nombre y teléfono · conversar en el chat · enviar descripción · adjuntar evidencia *(si se habilita)* · ver sus reportes · consultar detalle · ver la solución · calificar la atención. | Iniciar sesión · ver chats pendientes · tomar un chat · atender desde el chat · revisar el historial · revisar recursos de SOLicitud · marcar el chat como resuelto · generar reporte desde el chat · ver todos los reportes · registrar reporte manual por llamada · consultar playbooks · ver detalle de reporte. | Iniciar sesión · ver reportes pendientes · tomar un reporte · revisar el resumen IA · revisar recursos y evidencias · revisar playbooks referenciados · guardar avance · registrar diagnóstico · escribir solución final · marcar como resuelto · consultar historial y métricas · consultar/crear/editar playbooks · publicar nuevas versiones. |

[↑ Contenido](#toc)

---

<a id="g9"></a>

## 9 · Decisiones funcionales y ambigüedades resueltas

Resumen de las reglas firmes del sistema y de cómo se resolvió cada punto ambiguo del material original.

### Reglas firmes

1. **Exclusión mutua en los tableros.** En *Chats en vivo* (Call Center) y *Reportes* (Desarrollo), **dos personas no pueden tomar el mismo ítem**: al tomarlo pasa a *En revisión*, queda asignado y se bloquea para los demás.
2. **El Call Center no resuelve de forma asíncrona; Desarrollo no atiende chats en vivo.** Cada actor cierra su flujo en *Completado*.
3. **Origen de un reporte:** siempre **Chat en vivo** o **Llamada telefónica**. No existe otro origen.
4. **Resolver exige respuesta al cliente.** Desarrollo no puede cerrar un reporte sin solución **y** sin una respuesta visible para el cliente; si no hay playbook que lo cubra, debe decidir si crear/actualizar uno.

### Ambigüedades resueltas

| Punto ambiguo en el original | Resolución adoptada |
|---|---|
| **Nombres "SOLicitud" vs "SOLicitud"** usados indistintamente. | **SOLicitud** = plataforma; **SOLicitud** = asistente de IA dentro del chat. Ver [§1](#g1). |
| **El mismo reporte tenía estados distintos** según el actor (En revisión / Pendiente / Registrado / Completado…). | Un **único ciclo de vida** con tabla de mapeo por actor. El cliente sólo ve *En revisión* → *Resuelto*. Ver [§3](#g3). |
| **No estaba claro el orden de escalamiento** ni cómo se conectaban los tres flujos (estaban descritos por separado). | Cadena explícita **IA → Call Center → Desarrollo** + entrada paralela por teléfono. Ver [§2](#g2). |
| **Las tres "experiencias" del cliente** no se mapeaban a actores. | Experiencia 1 = resuelto en chat (IA *o* Call Center) · Experiencia 2 = Call Center atendiendo en vivo · Experiencia 3 = reporte hacia Desarrollo. |
| **Playbooks repetidos** en Call Center y Desarrollo. | Un solo módulo transversal con permisos por rol y ciclo de mejora continua. Ver [§7](#g7). |
| **Vista de login duplicada** en Call Center y Desarrollo. | Es **la misma vista**; el rol del usuario determina qué panel se abre. |
| **Muchos elementos "si se habilita / si se decide incluir"** dispersos. | Se conservan, marcados explícitamente como **(opcional)** o **(si se habilita)**, para distinguirlos de lo comprometido. |

### Opcionales pendientes de decisión

Recuperar contraseña · adjuntar evidencia en los chats · "Cerrado por abandono" como resultado de chat · calificar la solución del reporte (cliente) · descargar resumen del reporte (Call Center) · descargar evidencias (Desarrollo) · mostrar el origen de cada recurso · estado *Inactivo* para playbooks.

[↑ Contenido](#toc)

---

<p align="center"><sub>SOLicitud · Especificación funcional consolidada para <strong>BancoSol</strong>. Síntesis de los flujos de Cliente, Call Center y Equipo de Desarrollo.</sub></p>
