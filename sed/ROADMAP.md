# Simulador Electrónico Digital (SED) — plan de desarrollo

## Mandato y base
Nombre visible: Simulador Electrónico Digital. Carpeta definitiva: sed/; URL https://jgraciar.github.io/sed/. Karnaugh es un módulo. Migrar íntegramente karnaught/ a sed/ y conservar únicamente una redirección compatible para los enlaces antiguos (incluidos trainer/ y sus páginas), no duplicar el código ni mantener dos aplicaciones. No modificar, probar, recompilar ni publicar cambios de Circuit JGR, Componentes, Wormhoff u otros proyectos. Preservar todos los demás archivos del sitio byte a byte; adaptar exclusivamente el workflow de Karnaught/SED y la redirección. Respetar licencias GPL, créditos y autorización de autores; no distribuir ejecutables ni material adicional sin permiso.

Base confirmada el 15/12/2026: ejecución 49566878250 concluida con éxito; commit dfa4977a85d5cf4f46a773801959af662cd41fdc. 152 originales (149 GRISEL 0.9.5, 2 Oscar Botero 0.9.7, 1 multiplexor aportado), 109 modelos y 129 montajes propios; Chromium/Firefox, escritorio y móvil. Los cuatro ASIC 74801–74804: 77 estados, 326 transiciones, 2173 comprobaciones contra oráculo x86. Importación y descarga de bytes originales existentes NO equivalen a exportar un montaje editado en formato nativo. Motor ideal 0,1,X,Z; no se ha demostrado identidad temporal, gráfica ni eléctrica. Solver existente 1–8 variables, SOP/POS, indiferentes '?' y límite de búsqueda para problemas mayores. Consultar README, trainer/README.md, ASIC_VALIDATION.md, código y pruebas de la versión anterior.

## F0 — cierre de la base anterior a la migración (cerrada el 16/12/2026)

- [x] Identificar la referencia de regresión: commit `dfa4977a85d5cf4f46a773801959af662cd41fdc`, [ejecución 49566878250](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49566878250), resultado success. El 16/12 se comprobó que las 12 entradas directas de karnaught/ (incluido el SHA del árbol trainer/) y el blob del workflow coinciden con dicha referencia.
- [x] Verificar los resultados de la regresión del motor y de navegador: [registro del trabajo 152621398809](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49566878250/job/152621398809). Chromium y Firefox abrieron, transfirieron y dibujaron los 152 originales en protoboard; 109 modelos y 129 montajes propios comprobados en cada navegador; regresión de escritorio y móvil satisfactoria.
- [x] Verificar los ASIC: 77 estados, 326 transiciones, 2173 comprobaciones contra el oráculo x86.
- [x] Verificar el aislamiento de publicación: 12 pruebas de selección de artefacto superadas, 87 archivos de Karnaught verificados byte a byte; los archivos de los otros proyectos se conservaron byte a byte sin ejecutar sus pruebas.
- [x] Registrar límites de la referencia: no demuestra exportación nativa de montajes modificados, identidad temporal/gráfica/eléctrica ni compatibilidad general con variantes 0.9.7 no observadas. Se mantienen los requisitos F1–F5.

La fase F0 se cierra sin trasladar archivos. Por instrucción del usuario, la migración es una fase posterior separada. No se declaran validadas las rutas /sed/ ni las redirecciones hasta superar su propia regresión.

## F0-M — migración atómica y regresión posterior (en validación)
- [ ] Migrar árbol completo a sed/ en un commit coherente (preferir Git tree atómico; no copiar archivos individualmente a main en múltiples despliegues). Conservar este ROADMAP.md. Ajustar rutas relativas, enlaces, script de compilación, pruebas, nombres de claves de sesión con compatibilidad, títulos y nombre visible, metadatos y workflow de publicación independiente. No cambiar las licencias.
- [ ] Redirecciones antiguas hacia las nuevas rutas correspondientes; conservar parámetros y fragmentos cuando proceda. No tocar otros proyectos.
- [ ] Validar /sed/ y sus subpáginas, redirecciones y recursos publicados, pruebas del motor y navegador en Chromium y Firefox, escritorio/móvil. Confirmar que no se pierden funciones ni ejemplos. Registrar commit y ejecución.

## F1 — compatibilidad bidireccional con originales
- [ ] Inventariar y documentar formatos nativos 0.9.5 y 0.9.7 a partir de muestras originales, incluidas codificación Windows-1252, terminaciones de línea, unidades, geometría, cableado, identificadores, módulos, escenarios y campos desconocidos. No inventar variantes sin muestras.
- [ ] Diferenciar descarga original intacta byte a byte, exportación nativa realmente editada y proyecto SED completo. Implementar serializadores versionados; preservar metadatos y campos no comprendidos cuando sea seguro. No cambiar meramente la extensión ni devolver bytes anteriores al editar.
- [ ] Los 152 originales: importar, editar, exportar, reimportar, comparar topología, referencias, coordenadas, cables, parámetros, escenarios y comportamiento. Probar modificaciones representativas de entradas, conexiones, componentes y posición. Pruebas automáticas de archivo e interfaz.
- [ ] Verificar apertura y funcionamiento de exportaciones en ejecutables originales autorizados de cada versión, con cobertura completa cuando sea viable. Si falta acceso a archivos, entorno o programa original, documentar exactamente el bloqueo; no declarar compatibilidad total basándose solo en el parser propio. Usar muestras originales de conversaciones/Library si disponibles.
- [ ] Manejar archivos corruptos, campos desconocidos, versiones no admitidas y elementos no representables: advertencias precisas sin pérdidas silenciosas. Añadir formatos nuevos solo cuando estén documentados.

## F2 — modelo lógico común y circularidad
- [ ] Modelo de proyecto versionado: nombres y orden de variables, múltiples salidas, AST booleano, tabla 0/1/indiferente, red lógica, conexiones, estados, temporización, metadatos y posición. Separar semántica y geometría. Migrar JSON existentes.
- [ ] Edición bidireccional ecuación ↔ tabla de verdad ↔ Karnaugh ↔ esquema IEC/ANSI ↔ circuito simulado ↔ montaje de protoboard ↔ exportación. Cada punto de entrada permite todas las representaciones semánticamente posibles sin reintroducir datos ni renombrar variables silenciosamente.
- [ ] Parser seguro sin eval: AND, OR, NOT, NAND, NOR, XOR, XNOR, paréntesis, prioridades, notaciones educativas, formas canónicas SOP/POS, constantes y múltiples salidas; conservar ecuación original y simplificada. Errores localizados.
- [ ] Extraer funciones desde esquema y montaje por enumeración de entradas y análisis de red. Detectar alimentación ausente, señales flotantes, conflictos, lazos combinacionales y circuitos incompletos; no inventar tablas deterministas.
- [ ] Sintetizar ecuaciones/tablas/mapas a puertas IEC/ANSI y montajes TTL/HC con pines, alimentación y cableado; NAND/NOR cuando proceda. Preservar geometría de originales. Desde una tabla generar circuito equivalente, no prometer recuperar una topología no determinada.
- [ ] Secuenciales: tablas de estado/transición, flancos, relojes, reset, cronogramas y estados iniciales. No representar memoria como función combinacional. Identificar cuándo conversión no es única o no tiene sentido.
- [ ] Pruebas de ciclo completo desde cada entrada y equivalencia de combinaciones de 2/3/4 variables, múltiples salidas, constantes, X, orden de variables, importación/exportación. Navegación común, guardar/abrir proyecto y deshacer/rehacer. 

## F3 — Karnaugh 2/3/4 variables y toroide
- [ ] Mapas 2x2, 2x4 y 4x4 en código Gray, numeración y etiquetas claras. Mantener 1–8 variables. Estados 0,1,X (indiferente), aceptar '?' histórico; si celda vacía distinguirla o interpretarla como X explícitamente. Separar X indiferente de X desconocido de simulación y Z de alta impedancia.
- [ ] SOP/POS, minterms/maxterms, selección y grupos manuales/automáticos, potencias de dos, solapamiento, implicantes esenciales, bordes y esquinas. Mostrar correspondencia grupo-término y variables eliminadas. Resolver exactamente 2/3/4 variables y verificar optimalidad con oráculo independiente. Exhaustivo 2/3 variables y 65536 funciones binarias de 4 cuando rendimiento lo permita, batería determinista con indiferentes; mantener aviso de mínimo no demostrado en casos mayores.
- [ ] Vista plana y toroide 3D rotativo sincronizados: rotación en ambos ejes por ratón/táctil y teclado, zoom, restablecer, rotación automática opcional, pausa, etiquetas legibles y alternativa 2D accesible. Geometría periódica de filas y columnas, sin falsas adyacencias; grupos de borde/esquinas visibles de manera continua, colores consistentes y celdas compartidas. Priorizar 4 variables; adaptar 2 y 3 con periodicidad correcta. Verificar interacción, orientación y equivalencia entre ambas vistas.

## F4 — simulación y fidelidad
- [ ] Comprobar modelos de componentes TTL/HC/CMOS y ASIC contra tablas de fabricante y original autorizado, pines, polaridades, alimentación, triestado, colector abierto, flancos, relojes, resets, memorias, contadores y escenarios. Distinguir equivalencia lógica de equivalencia temporal y eléctrica; no anunciar capacidades físicas no implementadas.
- [ ] Comparar montajes originales con el software de referencia mediante secuencias de entradas y salidas/estados, diagramas temporales y escenarios. Registrar cobertura y discrepancias (incluidas las del original), corregir errores y documentar limitaciones.
- [ ] Mejorar fidelidad visual de protoboard, componentes, cables, instrumentos, depósito y tráfico; modos de simulación, pausa, paso, reset, reloj y analizador. No eliminar biblioteca ni funcionalidad previa.

## F5 — calidad, despliegue y cierre
- [ ] Pruebas unitarias, integración, regresión y end-to-end en Chromium y Firefox escritorio/móvil, con criterios verificables por fase. Probar importación/exportación nativas, circulación completa, toroide, simulación y enlaces. Documentar cobertura y reproducibilidad.
- [ ] Publicación exclusivamente SED, conservar otros proyectos byte a byte, verificar todos los recursos públicos y rutas nuevas/antiguas, no declarar publicado hasta comprobarlo.
- [ ] Cerrar solo si están satisfechos todos los requisitos o el usuario acepta explícitamente una limitación. No usar porcentajes arbitrarios. Comunicar bloqueos externos específicos.

## Protocolo del agente
En cada ejecución leer este documento completo, los commits recientes y el estado de CI. Si hay pruebas en curso, revisar y no lanzar despliegues duplicados; avanzar con trabajo independiente cuando sea seguro. Priorizar fallos y fase más temprana pendiente; F0 debe estar cerrada antes de iniciar F0-M; realizar cambios reales pequeños y coherentes, añadir pruebas, revisar diffs, validar, publicar solo con CI verde. Si main puede quedar roto, usar rama de trabajo y PR, no fusionar hasta verde. Evitar tocar otros proyectos y cambios destructivos. Actualizar casillas SOLO con pruebas y enlaces a commits/runs, registrar siguiente tarea y bloqueos; nunca confundir pruebas de parser propio con compatibilidad externa. No repetir informes sin avance. Si una limitación impide una tarea, continuar con otra y solicitar únicamente material indispensable. Cuando todo esté aceptado, dejar de generar cambios y comunicar cierre verificable. 

## Registro
- Candidato F0-M: traslado atómico de la aplicación a sed/, cuatro páginas de redirección, regresión de navegador con seis rutas antiguas y publicación aislada adaptada. Se conservan identificadores de proyectos JSON y claves de sesión históricas para compatibilidad. Cierre pendiente de CI y publicación.
- 16/12/2026: cierre documental de F0 anterior a migración, respaldado por la ejecución 49566878250 y comprobación de identidad del árbol y workflow. F0-M separada y pendiente; no se ha trasladado el código ni ejecutado otra publicación.
- 15/12/2026: plan inicial; aún no se ha migrado la aplicación a sed/. Última ejecución previa 49566878250 satisfactoria.
