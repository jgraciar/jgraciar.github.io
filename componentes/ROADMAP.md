# Componentes — plan acumulativo de desarrollo

Estado inicial de este registro: versión 0.8 (13/12/2026).
Última actualización: versión 0.53.

**Regla de mantenimiento:** conservar todas las tareas acordadas. Cambiar su estado cuando haya evidencia de implementación y validación. No eliminar tareas pendientes al publicar una versión. Una implementación parcial no equivale a cobertura completa ni a una validación de la interfaz.

## Funcionalidades incorporadas

- [x] Calculadora bidireccional de resistencias y condensadores: colores, códigos impresos y valores.
- [x] Resistencias IEC de 3, 4, 5 y 6 bandas y puente de 0 Ω.
- [x] Perfiles históricos iniciales y militares.
- [x] Códigos numéricos, RKM, EIA-96 y variantes seleccionadas.
- [x] Series comerciales E3 a E192.
- [x] Inductancias IEC y perfiles RF seleccionados.
- [x] Tablas filtrables de referencia.
- [x] Condensadores de seguridad X/Y.
- [x] Buscador inicial de semiconductores (36 registros en v0.7).
- [x] Calculador de resistencia para LED.
- [x] Tabla inicial de 10 tamaños SMD.
- [x] Asociaciones serie/paralelo de R, L y C, con tolerancias.
- [x] RLC serie/paralelo y filtros RC/RL ideales.
- [x] Entrenamiento con corrección inmediata.
- [x] Examen diferenciado GB/GM/GS para cinco ciclos iniciales.
- [x] Selección de 5, 10, 15 o 20 preguntas, temario, RA/CE, corrección sobre 10.
- [x] Generación inversa de marcados y ejercicios de conversión de unidades.
- [x] Impresión de examen y solucionario / PDF desde navegador y exportación CSV de resultados (validación de Chromium, CSV y revisión visual de PDF superadas en v0.35).

## Pendientes acumulativos

**Prioridad acordada (13/12/2026, última revisión):** aplazar tanto las fotografías reales (incluida la descarga de originales) como las ampliaciones de exámenes, bancos de preguntas, adaptación curricular y exportación de fotografías en exámenes hasta la fase final. Mantener intactas las funciones existentes. Priorizar: 1) ilustraciones generadas de aspecto realista, encapsulados y marcados interactivos; 2) cobertura y revisión de marcados de resistencias, condensadores e inductancias, fichas técnicas y buscador SMD; 3) ampliación de componentes; 4) fiabilidad de calculadores, navegación y validación visual y funcional; 5) fotografías reales y evaluación. Las pruebas de regresión de lo existente se mantienen.

### Marcados y componentes
- [ ] Ampliar y verificar todas las variantes de resistencias, incluidas las especiales, históricas y militares.
- [ ] Ampliar y verificar todas las variantes de condensadores (colores, puntos, códigos numéricos y alfanuméricos, tecnologías y fabricantes).
- [ ] Completar perfiles de inductancias axiales y SMD, incluyendo excepciones documentadas por fabricante.
- [ ] Ampliar el buscador SMD con datos verificables y enlaces a fichas técnicas; no presentar códigos ambiguos como identificaciones inequívocas.
- [ ] Completar diodos (incluidos Zener), LED, BJT, MOSFET, tiristores y TRIAC, con polaridades, características y patillajes documentados.
- [x] Ampliar dimensiones y variantes de encapsulados del catálogo actual (v0.40: 42 perfiles gráficos y 25 perfiles dimensionales documentados).
- [ ] Completar dimensiones y variantes adicionales conforme se amplíe el catálogo (fases 3–4), incluida revisión de cotas que falten.
- [x] Mejorar ilustraciones y realismo gráfico sin confundir dibujos con fotografías. (v0.21 sombreado interactivo; v0.22 25 perfiles; v0.24 atlas de 46 ilustraciones; v0.40 77 ilustraciones, 42 perfiles de biblioteca, 220 registros vinculados, revisión visual realizada).
- [ ] Extender las ilustraciones y verificar patillajes/polaridades de nuevos componentes en fases 3–4; conservar la distinción entre ilustración genérica y referencia comercial.
- [ ] Biblioteca de fotografías reales, con licencia y atribución verificadas, clasificadas por tecnología y encapsulado. (Fase final: iniciada en v0.21 con 15 archivos de Wikimedia Commons; ampliada a 22 en v0.22 y 30 en v0.23. Originales locales y comprobación de licencias y carga pendientes).

### Herramientas de cálculo
- [x] Diagramas fasoriales interactivos. (v0.9; motor comprobado, validación visual pendiente).
- [x] Triángulos de potencias interactivos. (v0.9; motor comprobado, validación visual pendiente).
- [x] Divisores de tensión y corriente. (v0.9; motor comprobado, validación visual pendiente).

### Docencia y evaluación (fase final)
- [ ] Ampliar ciclos de la familia de Electricidad y Electrónica.
- [ ] Completar y contrastar la adaptación curricular valenciana; verificar individualmente RA y CE con normativa vigente y distinguir evidencias parciales de contenidos complementarios.
- [ ] Ampliar banco de preguntas GB/GM/GS, especialmente los filtros de CE con insuficiente variedad.
- [ ] Ampliar los ejercicios de generación inversa, conversiones y notación científica.
- [x] Exportar examen a Word editable (.docx). (v0.10; validación en Chromium y apertura/conversión con LibreOffice Writer en v0.35).
- [x] Exportar solucionario a Word editable (.docx). (v0.10; validación en Chromium y apertura/conversión con LibreOffice Writer en v0.35).

### Interfaz, calidad y publicación
- [x] Reorganizar la navegación por familias y herramientas. (v0.10; implementado; validación en Chromium de escritorio y móvil en v0.35).
- [ ] Mejorar representaciones gráficas y accesibilidad.
- [x] Primera validación funcional y visual en Chromium de escritorio y móvil: 82 pruebas superadas en v0.35, incluida impresión, descargas DOCX y CSV. Repetir y ampliar cobertura durante la validación final de futuras versiones; no equivale a certificar todos los controles, navegadores o dispositivos físicos.
- [x] Verificar despliegue público en GitHub Pages (v0.35; 82 pruebas locales y 82 públicas sin fallos, HTML público idéntico al validado y demás proyectos preservados). Repetir tras cada publicación.
- [ ] Mantener pruebas de regresión de las funciones ya implementadas y referencias técnicas/curriculares.
- [ ] Actualizar este registro en cada versión, conservando el historial de tareas completadas.

## Fases de desarrollo

1. **Validación y corrección de errores — cerrada (13/12/2026).** Regresión numérica, Chromium de escritorio y móvil, exportación, impresión y publicación verificadas. No se certifica Microsoft Word ni todos los navegadores o dispositivos físicos; la accesibilidad exhaustiva y la validación final de futuras versiones se conservan como tareas posteriores.
2. **Ilustraciones y encapsulados — cerrada para el catálogo actual (v0.40, 13/12/2026).** Atlas de 77 ilustraciones, 42 perfiles de biblioteca, 25 perfiles dimensionales documentados y 220/220 registros asociados a una representación. Revisión visual en escritorio y móvil; corrección de terminales y segmentos confirmada. Las ampliaciones de cobertura, variantes y cotas de nuevos componentes permanecen como tareas acumulativas de las fases 3 y 4; fotografías y accesibilidad exhaustiva, para las fases posteriores.
3. **Marcados e identificación — en desarrollo.** Revisar códigos y variantes de resistencias, condensadores e inductancias, coherencia entre codificación y decodificación, y ambigüedades SMD por fabricante.
4. Ampliación del catálogo de componentes — pendiente.
5. Biblioteca de fotografías reales — aplazada.
6. Docencia, entrenamiento y exámenes — aplazada.
7. Validación final y mantenimiento — pendiente.

## Historial de desarrollo

### v0.53 — inductancias de potencia TDK B82477P2
- Añadidas 19 referencias (1–1000 µH, ±20 %) con campo comercial en nH, interpretación de inscripción en µH según convención TDK y fecha opcional YWWD sin deducir década. DCR máxima, corriente térmica Ith (40 K), Isat (descenso aproximado de L del 10 %), dimensiones máximas 12,5 × 12,5 × 6,5 mm y condiciones de medida. Fuente: ficha TDK de junio de 2026, pp. 2–5, tabla y plano contrastados visualmente: https://product.tdk.com/system/files/dam/doc/product/inductor/inductor/smd/data_sheet/30/ds/b82477p2.pdf y convención general https://product.tdk.com/en/contact/faq/inductors-0032.html. No se garantiza el marcado real exacto sin cotejo físico; no se atribuyen DCR típica ni SRF no tabuladas.
- Pruebas nuevas de catálogo, codificación inversa, sintaxis, ambigüedad y navegador. Candidato pendiente de CI; sin afirmar pruebas superadas todavía. v0.52: 15348 comprobaciones y 114 pruebas locales de navegador, publicación y pruebas públicas confirmadas en https://github.com/jgraciar/jgraciar.github.io/actions/runs/49567576114. Fase 3 abierta; no se cambian fotos, exámenes ni otros proyectos.

### v0.52 — datos eléctricos Sumida CDRH74
- Completadas 25 referencias CDRH74NP-…MC-B, 10–1000 µH, ±20 %, DCR típica y máxima a 20 °C, corriente nominal conjunta, dimensiones máximas 7,5 × 7,5 × 4,5 mm, ferrita blindada y temperatura −40 a +100 °C incluido autocalentamiento. Fuente: ficha oficial https://products.sumida.com/products/pdf/CDRH74%20%28en%29.pdf, revisión 20/09/2021, pp. 1–3, cotejadas visualmente. Diferenciación entre marcado de cuerpo y referencia completa; se rechazan combinaciones parciales o no documentadas. La tabla de resultados muestra únicamente magnitudes disponibles (sin inventar SRF, Isat o Irms). Se mantiene la codificación inversa y advertencia de ambigüedad.
- Regresión: 15348 comprobaciones superadas; nueva prueba Chromium local y pública pendiente de CI. v0.51 validada y publicada en ejecución 49227455967. No se modifican fotografías, evaluación ni otros proyectos; fase 3 abierta.

### v0.51 — datos eléctricos XAL50xx y XAL60xx
- Incorporadas las 32 referencias de los documentos Coilcraft 908 (26/02/2026) y 887 (25/02/2026), páginas 1 y 4 contrastadas visualmente: DCR típica/máxima, SRF, Isat, Irms para 20/40 °C, dimensiones y altura máxima por referencia. Marcado 472 de XAL50xx: dos candidatos (XAL5030 y XAL5050) con datos separados; no se asigna una referencia arbitrariamente. Referencia completa permite seleccionar una sola. Se endurece la sintaxis XAL50xx para separar código de cuerpo y referencia comercial. No se deducen propiedades de otros fabricantes ni límites simultáneos de operación.
- Regresión: 15089 comprobaciones superadas; nueva prueba Chromium de doble candidato y datos eléctricos, pendiente de CI. v0.50 validada y publicada en ejecución 49174834848. Fase 3 abierta. No se cambian fotos, exámenes ni otros proyectos.

### v0.50 — inductancias de potencia Coilcraft XAL40xx
- 13 referencias XAL4020/4030/4040, 0,22–15 µH, alturas máximas 2,1/3,1/4,1 mm, identificación por inscripción y referencia comercial, codificación inversa y ambigüedad. Tabla completa de DCR típica/máxima, frecuencia de autorresonancia, corriente de saturación e Irms para incrementos de temperatura de 20/40 °C. Datos y condiciones contrastados con documento 806 de 25/02/2026, pp. 1 y 4: https://www.coilcraft.com/getmedia/6adcb47d-8b55-416c-976e-1e22e0d2848c/xal4000.pdf. Los parámetros eléctricos solo son datos de catálogo, no límites simultáneos ni propiedades identificables de un marcado aislado.
- Regresión: 14762 comprobaciones superadas. Añadida prueba Chromium local y pública; pendiente de CI. v0.49 y v0.48 verificadas mediante ejecuciones 49172851735 y 49172446432 respectivamente. Fase 3 sigue abierta; no se modifican fotografías, evaluación ni otros proyectos.

### v0.49 — inductancias de potencia Coilcraft XAL60xx
- 16 referencias XAL6030 y XAL6060 (0,18–33 µH), tabla cotejada visualmente con el documento 887 de 25/02/2026, páginas 1 y 4: https://www.coilcraft.com/getmedia/ea51f14b-7f32-4dc6-8dfe-d4b70549040f/xal60xx.pdf. Diferencia entre inscripción física y referencia comercial, alturas máximas con terminación estándar (3,1/6,1 mm), tolerancia ±20 % con condiciones de ensayo, terminación/embalaje y variantes bajo pedido. Rechazo de combinaciones de modelo y valor ausentes de la ficha. Generación inversa y comparación de interpretaciones; no identifica inequívocamente una serie por sus tres cifras.
- Regresión: 14582 comprobaciones superadas. Añadida prueba Chromium local y pública; pendiente de CI. v0.48: navegador local y publicación correctos, última verificación pública en ejecución 49172446432. Se conservan las tareas abiertas de fase 3; no se modifican fotografías, evaluación ni otros proyectos.

### v0.48 — continuidad de lectura y unidades
- El cambio entre bandas, código y valor conserva las entradas, perfiles, colores y representaciones; resistencias y condensadores guardan estados independientes durante la sesión. No se usa almacenamiento persistente. El cambio de perfil de código sigue cargando un ejemplo, como antes.
- Entrada de decimales sin cero inicial, notación científica y unidades TΩ, µΩ (también μΩ/uΩ), nΩ y pΩ; representación de resistencias con prefijo adecuado. Rechazo de unidades incompatibles, desbordamiento y subdesbordamiento a cero de un valor positivo. No se amplía por ello la disponibilidad comercial ni se añade un perfil de fabricante.
- v0.47: publicación y verificación pública correctas ([ejecución 49171178640](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49171178640), 104 pruebas de navegador públicas). v0.48: 14459 comprobaciones de regresión superadas; añadida prueba de navegador de conservación de estado y unidades, pendiente de CI. Solo se modifican archivos de Componentes, sin fotografías ni exámenes.

### v0.47 — referencias de resistencias de detección de corriente Panasonic
- Cuatro perfiles: campo de resistencia y referencia comercial de ERJ de doble capa y ERJL de bajo TCR, 9 + 6 modelos de la ficha AOA0000C313 de 29/09/2023 (pp. 1–4, https://industrial.panasonic.com/cdbs/www-data/pdf/RDN0000/AOA0000C313.pdf). Interpretación de resistencia, tolerancia, tamaño EIA, potencia nominal a 70 °C, TCR y embalaje; comprobación de límites, tolerancias y valores estándar. Se distinguen rangos de catálogo de disponibilidad efectiva. ERJL admite 20M–99M y 10C para 100 mΩ; el código 10C puede ser EIA-96 de 12,4 kΩ. Codificación inversa de campos, no generación indiscriminada de referencias comerciales. Los modelos 0402 y ERJ*BW no llevan inscripción según p. 4. La ilustración de las referencias/campos comerciales no imprime el código completo sobre el cuerpo. No se modifican las fotografías.
- v0.46 publicada y validada (49168542656). v0.47: 14429 comprobaciones superadas, pendientes navegador y despliegue. Fase 3 abierta; no se cambian fotos, exámenes ni otros proyectos.


### v0.46 — MELF con marca térmica discontinua
- Tres perfiles de colores MELF para lectura de cuatro y cinco bandas completas y cinco bandas con marca térmica intercalada. Orden específico del documento Vishay 28963, revisión 02/06/2026, p. 13: tres cifras, multiplicador, marca interrumpida (naranja ±15 ppm/K, amarilla ±25 ppm/K), tolerancia final más ancha. Ilustración interactiva sin patillas, marca discontinua y enlace al plano; conservación de tolerancia/TCR en generación inversa. No se certifica disponibilidad de toda combinación de valores/auxiliares ni se deduce TCR de ausencia de banda. Fuente contrastada: https://www.vishay.com/docs/28963/mmu0102_mma0204_mmb0207.pdf#page=13. Corregido también el trazo de terminales de la vista de colores para evitar degradados relativos al objeto sobre caminos sin área.
- v0.45 publicada y validada (49167704165). v0.46: 13929 comprobaciones de regresión superadas, pruebas Chromium pendientes. No se cambian fotos, exámenes ni otros proyectos.


### v0.45 — cerámicos monocapa y RF
- Nuevo perfil térmico Vishay Draloric: 13 materiales de clase 1 y 6 de clase 2, por designación, letra y uno o dos puntos de color. Conserva el signo del coeficiente; no atribuye capacidad ni tensión. Ambigüedades explícitas (L, rojo, amarillo, azul). Tabla cotejada con imagen de página 70, documento 22019, rev. 09/11/2000: https://www.vishay.com/docs/22019/cergenin.pdf#page=15.
- ATC 600S: comprobado el catálogo de 56 marcados estándar (0,1–100 pF); perfil separado de código de capacidad de referencia, codificación inversa, opciones de tolerancia disponibles y 250 V CC. No deduce la tolerancia concreta. Fuente: https://rfs.kyocera-avx.com/product/30/600s-series-ultra-low-esr-high-q-npo-rf-and-microwave-capacitors-mlcs (tabla de capacidades y especificaciones).
- v0.44 publicada y validada (49164432633). v0.45: 13209 comprobaciones de regresión superadas, pendientes navegador y publicación. Fase 3 abierta. No se modifican fotos, exámenes ni otros proyectos.


### v0.44 — condensadores de tántalo TAJ
- Perfiles separados de inscripción física y referencia comercial KYOCERA AVX TAJ. Tabla capacidad/tensión/encapsulado de TDS-PTNO-0024 rev. 3, pp. 5–6 (https://datasheets.kyocera-avx.com/TAJ.pdf), con diferenciación de combinaciones solo M y codificación inversa. Segunda revisión de la tabla y contraste de tres celdas mediante las referencias de las pp. 9–15; corregidas antes del cierre de la versión. La banda identifica el ánodo; tensión nominal CC hasta 85 °C. Se evita deducir tolerancia de la inscripción física. Corregido exponente 8/9 en perfil genérico de tántalo: código de pF de tres cifras con exponente positivo (108 = 1000 µF). No confundir con códigos cerámicos para valores inferiores a 10 pF.
- v0.43 publicación y validación correctas tras reintento 49159517780. v0.44: 13032 comprobaciones de regresión superadas; navegador y despliegue pendientes. Sin modificaciones de fotos, exámenes ni otros proyectos.


### v0.43 — marcados de inductancias
- Perfiles TDK (µH) y Coilcraft XAL50xx (nH): 15 códigos distintos y 16 combinaciones código/encapsulado, según documento 908, revisión 26/02/2026, pp. 1 y 4. Referencias completas comprobadas contra XAL5030/5050; interpretación de tolerancia del catálogo, sin atribuir polaridad eléctrica a la línea del devanado. Referencias https://product.tdk.com/en/contact/faq/inductors-0032.html y https://www.coilcraft.com/getmedia/49bc46c8-4b2c-45b9-9b6c-2eaa235ea698/xal50xx.pdf. Comparación de unidades entre perfiles y codificación inversa por fabricante. No se generaliza a series no documentadas.
- v0.42 publicada y validada (49157725251), correcciones de artefactos y selección del último despliegue. Regresión v0.43: 12822 comprobaciones superadas, pendiente navegador y publicación. Fase 3 abierta.


### v0.42 — shunts y ambigüedades
- Cuatro perfiles Vishay Dale: WFM (formato histórico de cinco caracteres, R en Ω y L en mΩ; 5–500 mΩ según documentación histórica, ficha vigente 10–500 mΩ), WSR, WSC y WSHM/WSHP (valor explícito, tolerancia, fecha/lote separados). Lectura y codificación inversa WFM y ejemplos WSL/WSK; las tolerancias no impresas no se deducen. Fuentes: https://www.vishay.com/docs/30327/pms-pmpmarking.pdf (22/05/2023, pp. 1–3) y https://www.vishay.com/en/product/30387/.
- Advertencia visible cuando distintos perfiles interpretan una inscripción como valores distintos (015 ordinario frente a histórico WSL). No se afirma identificación inequívoca. Regresión 12763 comprobaciones superadas. v0.41 publicada y validada (49147762062); v0.42 pendiente navegador/publicación. Fase 3 abierta.


### v0.41 — inicio de fase 3, perfiles Vitramon
- Corregida la interpretación de la cifra 9 del marcado compacto (÷10, no ×10⁹) y exclusión de combinaciones no incluidas en la tabla de Vitramon. Cuatro perfiles específicos M (capacidad), B (fecha sin década), S (dieléctrico/clase/terminación sin capacidad ni tensión), Q (capacidad y tolerancia HiFreq). Codificación inversa M y tabla compacta, comparación de interpretaciones incluso sin valor numérico; enlace a https://www.vishay.com/docs/45028/markingmlcc.pdf, revisión 09/11/2020, pp. 1–2. No se generaliza a otros fabricantes.
- Rechazo de puentes numéricos en perfiles EIA-96/RKM y comprobación de bandas auxiliares al codificar. Regresión ampliada a 12690 comprobaciones superadas, pruebas de tabla, fecha, seguridad, tolerancia y codificación inversa de colores. Pendiente navegador y publicación. No se cambian fotos, exámenes ni otros proyectos.


### v0.40 — cierre de la fase 2 y corrección visual de terminales
- Revisadas las capturas de escritorio de las cinco familias del atlas v0.39 (77 ilustraciones). Detectado fallo de Chromium al pintar degradados de coordenadas relativas al objeto en trazos horizontales o verticales sin área: desaparecían terminales y los siete segmentos del display. Sustituidos por trazos sólidos superpuestos con reflejo; segmentos rojos explícitos. Retirada la inscripción genérica 1A del SOT-23 para evitar confusión con referencias no confirmadas.
- Regresión 9128 comprobaciones superadas. Añadida prueba de renderizado por píxel de patillas y segmentos en Chromium, además de capturas por familia. Validación local y pública confirmada en [ejecución 49145423023](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49145423023): 90/90 pruebas Chromium locales y 90/90 públicas, incluidas las comprobaciones por píxel. HTML público idéntico al original; demás proyectos conservados byte a byte. Revisadas las diez capturas públicas correspondientes a cinco familias y dos tamaños de pantalla (1366×768 y 394×853); terminales y segmentos recuperados. En pantallas estrechas los nombres largos pueden partirse por la regla de ajuste de palabras; mejora de maquetación reservada a la fase de accesibilidad. Fase 2 cerrada para el catálogo actual, sin afirmar exhaustividad industrial ni cotas universales de todos los encapsulados.


### v0.39 — conexión del atlas y buscador
- Vinculación de los 220 registros de semiconductores a sus ilustraciones de encapsulado, con desplegable por candidato y carga bajo demanda. Casos especiales para TVS bidireccional, LED bicolor de dos patillas y Zener axial. Se diferencia explícitamente la ilustración genérica de la ficha eléctrica individual; no se infiere patillaje ni dimensiones exactas de cada referencia.
- 25 perfiles dimensionales, cinco nuevos: SOT54/TO-92 (NXP PDTA114T fig. 6, máximos), DO-35 y DO-41 (Vishay 81857 p. 3 y 88503 p. 4, máximos de cuerpo), SOT186A/TO-220F (Nexperia 30/01/2017, nominales) y PDIP N de 16 terminales (Texas Instruments catálogo de encapsulados, altura máxima de catálogo). Enlaces específicos y distinción entre máximos y nominales; no se presentan cotas universales.
- Regresión 9085 comprobaciones superadas, incluidas las correspondencias de todos los registros y sus fuentes dimensionales. Nuevas pruebas de ilustración contextual pendientes de Chromium. La revisión visual completa sigue pendiente de las capturas de v0.38.


### v0.38 — potencia, encapsulados y revisión visual
- Atlas ampliado de 72 a 77 ilustraciones: DPAK, TO-247, SMB, SMC y SO16. Ocho perfiles dimensionales adicionales (20 en total), conforme a las fichas Nexperia SOT78, SOT404, SOD1001-1, SOT428, SOT429, SOD1002-1, SOD1003-1 y SOT109-1. Dimensiones de esos perfiles concretos, no universales. Fuentes: https://www.nexperia.com/packages/ (enlaces individuales en cada ficha).
- v0.37 validada y publicada en ejecución 49143642648. Regresión v0.38: 8820 comprobaciones superadas. Nueva prueba Chromium de las 77 ilustraciones por familia, con capturas en ambos tamaños de pantalla; pendiente ejecutar y examinar resultados. Fase 2 abierta. No se modifican fotografías ni evaluación.


### v0.37 — dimensiones y vistas inferiores
- Doce perfiles de encapsulados con dimensiones de cuerpo y número de contactos contrastados en páginas de Nexperia. Las vistas inferiores DFN1006-2 (SOD882) y DFN1006-3 (SOT883) reproducen la disposición relativa de dos y tres contactos a partir de sus planos de 20/05/2022, p. 2; no asignan funciones eléctricas ni sustituyen la huella de montaje. Dimensiones no a escala en el dibujo. Fuentes: https://assets.nexperia.com/documents/package-information/SOD882.pdf y https://assets.nexperia.com/documents/package-information/SOT883.pdf y enlaces individuales a las páginas de encapsulados.
- v0.36 validada y publicada en ejecución 49142818411. Regresión v0.37: 8773 comprobaciones superadas; añadidas pruebas de navegador del atlas, filtros, vistas y dimensiones, pendientes de ejecución. Fase 2 abierta.


### v0.36 — atlas y encapsulados
- Atlas ampliado de 62 a 72 ilustraciones originales; biblioteca de encapsulados ampliada, SOD-123F y SOD-323 separados, nuevas variantes SOT, SOD, SMA, DFN y LED bicolor de dos patillas. La biblioteca utiliza el mismo motor gráfico del atlas, con vistas realista y esquemática; no se introducen fotografías. Fuentes dimensionales y planos: páginas de encapsulados Nexperia SOT416, SOD123F y SOD323; otras variantes se presentan como ilustraciones no a escala sin dimensiones inventadas. No se asigna patillaje por la forma.
- Regresión ampliada a 8719 comprobaciones superadas (incluye las dos vistas y unicidad de identificadores del atlas); pendiente ejecución de navegador y publicación. Fase 2 abierta. Se conservan las tareas de cobertura, dimensiones y accesibilidad.


### v0.35 — fase 1 cerrada
- Cierre confirmado en [ejecución independiente 49141374018](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49141374018): 8.564 comprobaciones de regresión, 82 pruebas locales y 82 pruebas públicas en Chromium sin fallos. HTML público idéntico al código validado. Todos los archivos de los demás proyectos conservados byte a byte; únicamente se sustituyó Componentes y se comprobó su enlace en portada. Las modificaciones de Componentes ya no activan la compilación ni las pruebas de Circuit JGR. Las fotografías externas se excluyen deliberadamente de esta validación por estar aplazadas. Las tareas restantes no se eliminan.
- Primera ejecución Chromium: 77 pruebas superadas y cuatro fallidas. Dos fallos de LED por repetir el valor inicial de 12 V en la prueba; un desbordamiento de 645 px para pantalla de 394 px; una carga fallida del sitio público. Se corrigió el ensayo LED (24 V y validación de entrada inválida), se ajustaron las restricciones de ancho y se añadió diagnóstico de elementos desbordados. Corrección comprobada mediante Chromium.
- Causa de publicación identificada: el flujo de Pages construye un artefacto independiente que no incluía la carpeta componentes. Nuevo script de empaquetado con comprobación byte a byte del HTML y enlace en portada, integrado en pages.yml. Separadas las pruebas del archivo local de las pruebas posteriores al despliegue. Despliegue y pruebas confirmados posteriormente en la ejecución independiente indicada.
- Validación local superada: [82 pruebas Chromium, escritorio 1366×768 y móvil 394×853](https://github.com/jgraciar/jgraciar.github.io/actions/runs/49140001375), cero fallos. Incluye descargas DOCX, CSV, apertura efectiva de los cuatro DOCX de prueba con LibreOffice Writer, conversión e impresión en A4 de examen y solucionario. Revisión visual de las 16 páginas PDF de las ocho exportaciones y capturas de ambos tamaños: sin recortes evidentes. No se ha comprobado Microsoft Word directamente ni se declara una certificación exhaustiva de accesibilidad. La maquetación de examen y los ajustes de densidad de impresión se mantienen para la fase docente final.
- 8.564 comprobaciones de regresión repetidas sobre v0.35 sin fallos. Fase 1: validación local y pública superadas. Mantener sin cambios todas las tareas de ampliación.
- 27.214 comprobaciones numéricas y estructurales superadas previamente; incluidas 80 exportaciones DOCX verificadas como paquetes ZIP (imágenes de prueba, no apertura real). No se añaden funcionalidades de catálogo, fotografías o exámenes ni se retiran tareas pendientes.


### v0.34
- Se han tratado los 49 registros de semiconductores que estaban pendientes: 48 contrastados al menos en referencia, patillaje o polaridad y los parámetros publicados que se han podido comprobar, y uno restringido por falta de confirmación (MMBT3904 / 1A, no se confunde con MMBT3904L / 1AM). Base de 220 registros: 181 revisados en v0.32–0.34, 38 con revisión previa anotada, 1 restringido. No se declaran verificados los campos omitidos, ni se afirma revisión exhaustiva de todas las fichas de pasivos. Se conservan las tareas de cobertura y revisión de fuentes.
- Fuentes: ST DocID7475 rev. 11 y DS2114 rev. 11; onsemi 2N3904/D y MMBT3904LT1/D; Vishay 81857 y 88503; Infineon IRLZ44NPbF; fichas Kingbright individuales, Worldsemi WS2812B-V5/W y TI SDLS111/SCHS072B. Se señalan las discrepancias internas de IGT del sufijo C de ST. Corregido marcado Vishay V4148 y condiciones de RDS(on) del IRLZ44N; retirados valores no revalidados en las fichas ópticas. 627 comprobaciones de integridad y búsqueda, motores de evaluación intactos.
- Inicio de la fase siguiente: fichero reproducible componentes/regression.cjs (Node.js, sin dependencias), ejecutado sobre el código del repositorio en un motor JS con 8.564 comprobaciones superadas: 631 marcados, 1.964 alterna y fasores, 270 divisores/LED, 282 transitorios y magnéticos, 5.131 redes/sensores y 286 integridad/catálogo/atlas. Las pruebas son numéricas y estructurales, no verifican fichas de catálogo ni simulan el DOM o un navegador. Se mantiene la comprobación en escritorio/móvil y despliegue; acceso público no disponible desde el entorno de revisión. Próxima prioridad: funcionalidad, errores de interfaz, navegación y validación visual, manteniendo las tareas de fuentes técnicas y marcados abiertas. Fotografías y exámenes aplazados.

### v0.33
- Auditoría de 24 referencias existentes y dos nuevas, contrastadas con fichas oficiales Nexperia. BAV99 y BAV99W: fichas de 01-07-2022, tablas 1–5, patillajes, marcados y límites diferenciados de corriente según número de diodos cargados. BAS16: documento BAS16_SER rev. 6 de 24-09-2014, tablas 1–5, ocho referencias revisadas y BAS16VV/BAS16VY añadidas, con seis terminales y tres diodos aislados. Diagramas internos de dos diodos en serie y tres independientes.
- Revisadas las doce referencias BC847, BC856/857/858: documentos BC847X_SER rev. 13 y BC856_BC857_BC858 rev. 9 de 01-07-2022, tablas 2–6. Marcado, patillaje, hFE bajo las condiciones de ensayo indicadas, VCEO, IC y disipación. MOSFET 2N7002BK (17-10-2024) y BSS84AK (23-05-2011): tablas 1–4, patillaje, marcado y condiciones de RDS(on), sin confundir tensión de umbral con tensión de excitación.
- Filtro acumulativo de auditoría v0.32–0.33, con 133 registros revisados desde v0.32, 38 con revisión anterior anotada y 49 pendientes. Base de 220 registros. Atlas de 62 ilustraciones, añadidos SOT-363 y SOT-666. 276 comprobaciones automatizadas y sintaxis válida; no se ha probado la interfaz en navegador real. Motores de examen, Word y entrenamiento fotográfico intactos. Se mantienen las 17 tareas anteriores; fotos y exámenes aplazados. Siguiente prioridad: tiristores, TRIAC, MOSFET de potencia y demás registros pendientes.

### v0.32
- Revisión de las 40 entradas BZX84-Q existentes y ampliación a las 107 referencias A/B/C de la tabla de marcado de Nexperia BZX84-Q_SER, rev. 1, 29-09-2021 (33 A, 37 B, 37 C). Contrastados patillaje, códigos con posición del carácter variable, intervalos garantizados de VZ a 5 mA hasta 24 V y a 2 mA desde 27 V, a 25 °C, y límites comunes Ptot y Tj. Se sustituyen los antiguos datos de esta familia por los campos comprobados; la revisión de otros parámetros específicos sigue pendiente. Fuente oficial: tablas 2, 4, 5, 8 y 9.
- Buscador SMD: filtro de estado de revisión (107 revisados en esta versión, 38 con revisión anterior anotada, 73 pendientes), modo exacto o candidatos, orden por calidad de coincidencia, rechazo de caracteres variables no alfanuméricos. Se preservan las referencias de otras familias; no se revalidan automáticamente por tener una ficha enlazada.
- Base ampliada de 151 a 218 registros. 651 comprobaciones automatizadas de integridad, búsqueda y conservación de motores de evaluación; sintaxis JavaScript válida. Atlas de 60 ilustraciones sin cambios. No se ha comprobado el funcionamiento en navegador real. Próxima prioridad: continuar auditoría de las familias BAV99/BAS16, BJT, MOSFET y rectificadores; revisar patillajes y gráficos internos. Fotografías y exámenes aplazados; se mantienen todas las tareas previas.

### v0.31
- Siete rectificadores ultrarrápidos Vishay US1A/B/D/G/J/K/M, marcados UA/UB/UD/UG/UJ/UK/UM, encapsulado SMA (DO-214AC), límites y condiciones de recuperación inversa según documento 88768 de 12-08-2022, páginas 1–2.
- Dieciséis TVS axiales Vishay 1.5KE: ocho tensiones seleccionadas, versiones A y CA. Datos de VWM, VBR, VC, corriente de impulso y fuga (incluida la duplicación del límite para bidireccionales con VWM ≤10 V). Documento 88301 de 09-08-2022, páginas 1–2. Sin banda de polaridad en las versiones CA; numeración de terminales orientativa. No se extrapolan límites de impulso a régimen permanente.
- Nuevo calculador de condensadores militares M39003/03 CSR23. Selección de 16 filas de la tabla (6, 10 y 15 V a 85 °C) con ocho niveles de fiabilidad: 128 referencias base, tolerancia, tensiones a 85/125 °C, sobretensión de ensayo, dimensiones, fuga y factor de pérdidas. Documento Vishay 40157 de 30-10-2025, páginas 1–3. No se presume disponibilidad comercial de las opciones ni se decodifican números no incluidos.
- Atlas ampliado de 56 a 60 ilustraciones vectoriales, con SMA, TVS axial unidireccional y bidireccional y tántalo militar. Base de 151 registros de semiconductores. 229 comprobaciones automatizadas de búsqueda, referencias, atlas y conservación de motores de evaluación; sintaxis JavaScript válida. Sin pruebas visuales ni de despliegue. Fotografías y exámenes aplazados; se mantienen las 17 tareas previas. Siguiente prioridad: revisión de registros existentes, ampliación de marcados históricos y encapsulados, y validación funcional de la interfaz.

### v0.30
- Ocho transistores digitales RET Nexperia PDTC114E y PDTA114E con R1 y R2 de 10 kΩ nominales, códigos de marcado, patillajes, límites y esquemas internos NPN/PNP. Fuentes: fichas de familia de 21-12-2011, tablas 1–5. Se diferencia entrada a través de R1 de base directa.
- Dos protectores ESD bidireccionales PESD5V0S1BA y PESD5V0S1BL, con marcados E6 y F1, encapsulados SOD-323 y SOD-882, tensiones de trabajo, ruptura y limitación y condiciones de impulso. Fuentes: fichas Nexperia de 26 y 29-04-2024. No se confunden límites de impulso con potencia continua.
- Nuevos filtros RET NPN, RET PNP y TVS/ESD; diagramas de vista superior transparente para encapsulados SOT-883 y SOD-882. Atlas ampliado de 53 a 56 ilustraciones generadas. Base de 128 registros de semiconductores.
- 149 comprobaciones automatizadas de búsqueda, esquemas, patillajes, atlas y conservación de los motores de evaluación. Sintaxis válida; validación en navegador real pendiente. Fotografías y exámenes siguen aplazados. La ampliación no revalida los registros antiguos ni completa los marcados históricos. Próximas líneas: diodos rápidos, rectificadores, TVS de potencia y condensadores militares.

### v0.29
- Perfiles de referencias militares Vishay CMF RN50/55/60/65/70 (MIL-R-10509) y RL07/20 (MIL-PRF-22684), incluidos formatos históricos sin sufijo de embalaje. Interpretación de resistencia, tolerancia, característica térmica RN, potencia a 70 y 125 °C y tensión máxima. Comprobación de intervalos por estilo y característica; no se certifica disponibilidad de toda combinación. Fuente contrastada: Vishay documento 31027, revisión 02-02-2022, páginas 1–2.
- Cinco entradas Schottky Nexperia BAT54, BAT54/DG, BAT54A, BAT54C y BAT54S; códigos con carácter variable de fábrica, patillajes y condiciones de límites eléctricos según fichas individuales de 01-07-2022. Filtro Schottky, prioridad a coincidencias exactas y aceptación del patrón literal de marcado. La coincidencia con un carácter variable no demuestra fábrica ni identidad. Base de 118 registros; los registros históricos previos no se consideran revalidados por esta ampliación.
- Atlas ampliado de 52 a 53 ilustraciones generadas, con Schottky SOT-23 sin inscripción inventada y representación de patillajes existente por referencia. 98 comprobaciones automatizadas y sintaxis válida. Motores de examen, Word y entrenamiento fotográfico sin modificaciones. Validación visual/funcional en navegador pendiente. Fotografías y evaluación aplazadas. Se conservan las 17 tareas previas. Siguientes líneas: ampliar diodos y transistores SMD con fichas verificadas, condensadores militares e históricos y revisión de registros existentes.

### v0.28
- Nuevo catálogo de 21 condensadores de tántalo de polímero KEMET KO-CAP (T520, T521, T527, T528, T529 y T530), datos contrastados con tablas TAN ENG KIT 30 y 37, incluyendo código de encapsulado, capacidad, tensión, ESR a 100 kHz/25 °C, fuga a 25 °C/5 min y factor de pérdidas a 120 Hz/25 °C. Temperatura y duración solo cuando constan en la tabla. No se inventa corriente de rizado admisible.
- Ocho condensadores híbridos Panasonic ZK/ZK(U), con referencias exactas, parámetros y dimensiones de catálogo, y comparación de referencias por familia. Decodificación diferenciada: KEMET usa tres cifras en pF y Panasonic en µF. Cálculo de reactancia y pérdidas estimadas a 100 kHz con ESR máxima de catálogo, sin extrapolación a otras frecuencias ni certificación térmica.
- Atlas ampliado de 50 a 52 ilustraciones generadas, con tántalo de polímero e híbrido de aluminio y distinción ilustrativa de bandas positiva y negativa. Vistas contextuales vinculadas al nuevo catálogo.
- 1.241 comprobaciones automatizadas: coherencia de los 29 códigos comerciales con sus datos de catálogo, cálculo y controles, ilustraciones y conservación de motores de evaluación. Corregido factor de conversión de Panasonic antes del commit. Sintaxis válida; validación en navegador real pendiente. Fotografías y exámenes aplazados. Las 17 tareas previas permanecen abiertas. Próxima prioridad: revisión de marcados militares e históricos y buscador SMD/patillajes.

### v0.27
- Redes de resistencias SMD Bourns CAT16/CAY16: cuatro elementos aislados, interpretación de referencia de cuatro resistencias y códigos numéricos abreviados, esquema interno, numeración didáctica de contactos, resistencia equivalente, potencia nominal y por tolerancia, límite de tensión por elemento. Fuente: ficha CAT16.pdf del fabricante (62 mW a 70 °C). No se certifica disponibilidad de toda combinación de códigos ni disipación simultánea del encapsulado.
- Condensadores electrolíticos SMD Nichicon UWG: 54 referencias de la tabla CAT.8100M, capacidad, tensión, dimensiones, tolerancia, fuga, factor de pérdidas, impedancia a 100 kHz y rizado con factores de frecuencia tabulados. Reconocimiento del marcado directo en µF, incluido 6V para 6,3 V. No se convierte impedancia en ESR ni se extrapolan factores no documentados.
- Condensadores de polímero sólido Panasonic OS-CON: 6SVPC100M, 6SVPC220MV y 25SVPF100M, contrastados con fichas oficiales individuales; ESR y rizado a 100 kHz, fuga, factor de pérdidas, dimensiones y ensayo de duración. Cálculo de pérdidas resistivas a 100 kHz. No se infiere serie de un marcado abreviado ni se extrapolan parámetros a otras frecuencias.
- Atlas ampliado de 48 a 50 ilustraciones, con electrolítico SMD y polímero de aluminio SMD; red SMD vinculada al nuevo calculador. 2.856 comprobaciones automatizadas y sintaxis válida. Motores de examen, Word y entrenamiento fotográfico sin modificaciones. No se ha realizado validación visual o funcional en navegador real. Fotografías y evaluación continúan aplazadas. Siguientes líneas: polímero de tántalo, híbridos, revisión de códigos históricos/militares y semiconductores.

### v0.26
- Redes de resistencias Bourns 4600X SIP: interpretación de referencias y marcados abreviados, configuraciones 101 (bus), 102 (aisladas) y 104 (terminación doble). Patillaje, esquema IEC, tolerancias cuando pueden deducirse, potencia nominal por elemento y conjunto a 70 °C y matriz de resistencias equivalentes con el resto de terminales desconectados. No certifica disponibilidad de referencias ni condiciones térmicas reales. Fuente: ficha Bourns 4600X, rev. 10/1/20.
- Nuevos perfiles de inductancia Coilcraft CPS (código de referencia en nH, FAQ oficial) y Sumida CDRH74 (25 marcados de la tabla de la serie en µH y tolerancia ±20 %). El código de referencia no se equipara a un marcado físico universal.
- Atlas ampliado de 46 a 48 ilustraciones generadas, con redes SIP y SMD y vista contextual en calculador. La red SMD es ilustrativa; aún no se ha incorporado su catálogo específico. Ajuste de conexiones y puntos de unión del esquema de terminación doble.
- 7.685 comprobaciones automatizadas, incluidas comparaciones entre fórmulas analíticas y un segundo cálculo por análisis nodal para todas las parejas de patillas de los modelos ensayados. Sintaxis válida. Motores de evaluación conservados; fotos y exámenes siguen aplazados. Validación visual en navegador pendiente.

### v0.25
- Nuevos perfiles explícitos para resistencias numéricas de tres y cuatro cifras, RKM y ejemplos históricos Vishay WSL/WSK y WSLS2512, documento 30327, revisión 22-05-2023. Se distingue el significado de 015 en ambos sistemas y el código de estabilidad G/H de la tolerancia inicial. No se presupone que los componentes actuales lleven esos marcados.
- Perfil de marcado láser de condensadores RF Kyocera AVX ATC 600S, con tabla de valores estándar y distinción de mayúsculas/minúsculas. Se distingue A9=0,1 pF de la interpretación del perfil compacto genérico.
- Comparador de interpretaciones de códigos, con selección de perfil y enlaces a fuentes de los nuevos perfiles específicos. Lectura directa de condensadores con distinción explícita CA/CC si la inscripción la incluye. Se evita deducir el tipo de tensión si no está indicado.
- Acceso contextual desde el atlas al modo de código y forma del encapsulado correspondiente; acceso al perfil de mica en modo bandas.
- 102 comprobaciones automatizadas de marcados y conservación de motores de evaluación; sintaxis válida, no se ha comprobado la interfaz en navegador. Fotografías y exámenes siguen aplazados; todas las tareas pendientes se conservan.

### v0.24
- Atlas local de 46 ilustraciones vectoriales generadas de componentes, con formas específicas, terminales, materiales, sombreado, perspectiva y reflejos. Sin recursos fotográficos externos en el atlas; se declara que las imágenes son ilustraciones, no fotografías ni dibujos a escala. Filtros de familia y búsqueda, acceso directo al calculador correspondiente y vistas contextuales en 19 secciones.
- Navegación: acceso prioritario al atlas; galería fotográfica provisional y entrenamiento fotográfico conservados en el grupo de consulta/docencia. No se eliminan recursos anteriores.
- Se comprobaron sintaxis JavaScript, 46 SVG, referencias a degradados y filtros, 782 identificadores únicos y destinos de navegación. Motores de examen, Word y entrenamiento fotográfico no modificados. Sin validación visual real en navegador.
- Por indicación expresa del usuario, fotografías y exámenes pasan a la fase final. La mejora gráfica vectorial y la revisión técnica de marcados y componentes tienen prioridad.

### v0.23
- Antes del cambio de prioridad, se amplió la galería a 30 registros de fotografías, se añadieron filtro por montaje, carga local opcional mediante manifiesto y selector de forma para la ilustración de códigos impresos. Se corrigieron identificadores repetidos en los SVG de encapsulados.
- Añadida utilidad sync_photos.py para descarga y comprobación de originales; no se han descargado ni incorporado archivos binarios. Su ejecución y la validación de fuentes se aplazan a la fase final. Motores de evaluación conservados sin cambios.

### v0.22
- Galería ampliada de 15 a 22 fotografías de Wikimedia Commons: RGB radial, interior RGB, WS2812B, fusible rearmable desmontado, trimmers cerámicos y SMD, shunts SMD. Fichas originales de los 15 archivos anteriores accesibles en Wikimedia y metadatos de los siete nuevos contrastados. Añadido soporte para CC BY 2.0, CC0 y CC BY-SA 4.0, además de licencias previas.
- Biblioteca de encapsulados ampliada de 20 a 25 perfiles; selector de vista plana o sombreada. Nuevos DIP-16, display DIP-10, LED 5050 direccionable, LED bicolor y trimmer capacitivo. Ilustraciones SVG con degradados y sombras, no fotografías.
- Entrenamiento visual complementario con 18 preguntas (seis por nivel GB/GM/GS), aleatorización, corrección inmediata, descripción alternativa, omisión sin puntuación y atribución de cada imagen. La exportación de fotografías en exámenes impresos y DOCX permanece pendiente.
- 2.081 comprobaciones automatizadas de perfiles de ilustración, integridad de registros, destinos, preguntas visuales y regresión (75 exámenes y 750 preguntas previas); sintaxis JavaScript válida. No se ha comprobado la visualización real de las imágenes ni las interacciones DOM en navegador. El acceso a GitHub Pages desde las herramientas de prueba ha fallado; no implica que la web esté caída para otros usuarios.
- Se conservan las 17 tareas previas. Fotografías locales, cobertura gráfica completa, pruebas visuales, integración de fotos en examen formal y verificación de despliegue siguen pendientes.

### v0.21
- Primera galería de 15 fotografías reales de Wikimedia Commons, con autor, licencia de dominio público o CC BY-SA según ficha, atribución, enlace original y sin modificación. Filtros por familia y texto; enlaces al calculador correspondiente y accesos contextuales desde las secciones.
- Vista seleccionable en el calculador de bandas: ilustración sombreada interactiva, dibujo plano y fotografía de referencia. Los colores seleccionados se conservan; las fotografías no representan necesariamente el valor elegido. Ilustración de inscripción impresa con texto escapado y formas genéricas; no equivale a fotografía ni certifica encapsulado.
- Recursos gráficos cargados externamente; no hay copias locales y no se ha comprobado su carga en navegador real. La galería conserva un enlace de respaldo a la ficha de Wikimedia. No se declaran completos el realismo gráfico ni la biblioteca.
- Sintaxis JavaScript válida, 75 exámenes y 750 preguntas de regresión verificados; destinos de las 15 fotografías y unicidad comprobados. Se conservan las 17 tareas abiertas. Prioridad siguiente: ampliar la cobertura de fotografías (SMD, LED RGB, protecciones, bobinas y otras familias), ilustraciones realistas y comprobación visual antes de seguir añadiendo calculadores.

### v0.20
- Transformadores monofásicos y autotransformadores ideales: relación de espiras, tensiones, corrientes, potencia aparente y activa, inducción senoidal y flujo; corriente y espiras de tramos común y serie y potencia transferida inductivamente. Sin inferir aislamiento certificado, saturación ni capacidad térmica.
- Inductancias acopladas: M, conexiones aditiva y sustractiva y autoinductancias con el otro devanado idealmente cortocircuitado. Convención de puntos y modelo lineal.
- Diez referencias de ferrita TDK N87 E 13/7/4 y E 25/13/7, con A_L, entrehierro y tolerancias cuando están especificadas; cálculo de L y espiras nominales. Dos referencias Coilcraft de choques de modo común, con datos de catálogo y modelo aproximado CM/DM para k supuesto.
- Transitorio RLC serie de segundo orden: soluciones analíticas subamortiguada, crítica y sobreamortiguada, escalón de tensión, condiciones iniciales de Uc e i, curvas y energías. Pruebas de continuidad de estados, relaciones constitutivas y disminución de energía en descarga libre.
- Modalidad de examen de magnéticos y RLC en GB/GM/GS, pendiente de verificar CE individual. 18.474 comprobaciones automatizadas, incluidas 3.750 preguntas en 300 exámenes; sintaxis válida. Corrección adicional de la conexión gráfica del extremo común del autotransformador.
- 12 perfiles de catálogo nuevos en la sección magnética. Se conservan las 17 tareas previas. Continúan pendientes la validación visual y funcional, despliegue, ampliaciones de marcados y fabricantes, fotografías y currículo. Priorizar en adelante la comprobación de navegador y la consolidación de datos antes de aumentar el número de familias.

### v0.19
- Electrolíticos de aluminio: lectura directa de capacidad, tensión CC y temperatura marcada; nueve referencias Panasonic FR-A de catálogo de 01-09-2025. Datos de tolerancia, fuga a tensión nominal, tan delta a 120 Hz, impedancia a 100 kHz, rizado y duración del ensayo. Cálculo de ESR y pérdidas a partir de magnitudes medidas a la misma frecuencia, no de la inscripción. Se distingue impedancia de ESR.
- Condensadores de arranque KEMET MS/MD: seis referencias configuradas a partir de las tablas A4041 de 08-08-2023, tensión y tolerancia, cálculo de porcentaje de conexión y corriente capacitiva ideal; reducción de ciclo a 60 Hz limitada a los perfiles MD documentados. No certifica arranque ni sustituye un condensador permanente.
- Transitorio RL ideal: intensidad inicial y final, constante de tiempo, curvas i y UL, tensión en R, energía magnética, potencia y tiempo hasta objetivo. Extinción con camino cerrado, no apertura brusca de una bobina.
- Modalidad de examen de electrolíticos, arranque y RL para GB/GM/GS, pendiente de verificar CE individual. 4.107 comprobaciones automatizadas, incluidas 3.500 preguntas en 280 exámenes; sintaxis válida.
- Se conservan las 17 tareas previas. Continúan pendientes las pruebas de navegador real, validación de despliegue, ampliaciones de marcados y fabricantes, fotografías y currículo. Los 15 perfiles nuevos son catálogos específicos; no se considera completa la cobertura.

### v0.18
- Condensadores variables y ajustables: nueve perfiles Vishay BFC2 808, documento 28527, con código comercial, color de base, dieléctrico y límites de cobertura garantizada de ajuste. Modelo lineal genérico y cálculo de resonancia LC; no se confunde el modelo con una curva real de ajuste.
- Supercondensadores KEMET FYD: ocho referencias de 5,5 V CC, capacidades de carga y descarga diferenciadas, ESR a 1 kHz y corriente máxima a los 30 min según tabla de catálogo. Cálculo de asociación ideal de unidades idénticas y energía, sin validar reparto de tensión real ni extrapolar ESR a continua.
- Condensadores permanentes de motor TDK B32332: diez referencias de 450 V CA, tolerancia ±5 %, clase S2, cálculo de reactancia, intensidad y potencia reactiva. No dimensiona el condensador para un motor concreto ni modela arranque intermitente.
- Simulador RC de primer orden con escalón de tensión, condiciones iniciales, curvas Uc e intensidad, constante de tiempo, carga, energía, potencia en R y tiempo hasta tensión objetivo. Ejercicios de carga y descarga alternados.
- Nueva modalidad de examen GB/GM/GS de condensadores especiales y RC, como contenido complementario pendiente de contrastar CE individual. 3.781 comprobaciones iniciales con 260 exámenes y 3.250 preguntas; 20 exámenes y 250 preguntas adicionales tras corregir alternancia de carga/descarga. Sintaxis válida; pruebas en navegador real pendientes.
- 27 perfiles adicionales en catálogos específicos, sin modificar los 113 registros del buscador de semiconductores. Se conservan las 17 tareas anteriores; no se considera completa la cobertura de marcados, fabricantes o condensadores de arranque. Continúan pendientes las fotografías, validación visual y despliegue.

### v0.17
- Potenciómetros, trimmers y reóstatos: perfiles Bourns 3296 (19 códigos estándar) y PTV09 (10 códigos estándar), perfil genérico RKM, ley lineal y aproximaciones logarítmica e inversa con fracción configurable a mitad de recorrido, divisor cargado, tensiones y disipación. Los modelos ideales no representan curvas exactas ni límites de cursor.
- Resistencias fusibles Vishay NFR25/NFR25H: tolerancia del 5 %, potencia P70 y tensión de trabajo, cálculo de corriente y disipación nominales, sin predecir fusión ni identificar tecnología solo por colores.
- PPTC Littelfuse RXEF de 72 V: siete referencias, tablas de I_H en función de temperatura, I_T y tiempo de disparo bajo condiciones de ensayo, resistencia inicial y posterior al disparo. Interpolación de I_H identificada; no se extrapola tiempo de disparo ni se garantiza protección de la instalación.
- Exámenes de potenciómetros y protecciones para GB, GM y GS como actividad complementaria pendiente de contrastar CE individual. 3.592 comprobaciones automatizadas, incluidas 3.000 preguntas en 240 exámenes. Sintaxis válida; no se ha probado la interfaz en navegador real.
- Se conservan las 17 tareas previas. Continúan pendientes la ampliación de marcados pasivos e históricos, documentación de fabricantes, fotografías, currículo, pruebas visuales y despliegue. Los perfiles de estas nuevas familias no se consideran exhaustivos.

### v0.16
- Nueva sección de resistencias dependientes de temperatura, iluminancia y tensión. NTC Vishay NTCLE100E3: siete valores R25, código comercial, B25/85 y tolerancias; curva aproximada por modelo beta de 0–85 °C y divisor resistivo.
- PTC TDK B59801R1180B010: curva típica aproximada a partir de la gráfica de pequeña señal, interpolada entre −40 y 200 °C; no es una simulación térmica de funcionamiento bajo carga.
- LDR Advanced Photonix PDV-P8103: modelo de potencia entre 10 y 100 lx, resistencia R10 configurable, divisor y ficha de referencia. No se extrapola a oscuridad.
- VDR TDK AdvanceD compact S14K…E2K11: siete referencias con código de pedido, tensión permanente CA/CC, tensión nominal a 1 mA, tolerancia y tensión máxima de limitación a 50 A. Se muestran puntos de ensayo separados, no una curva I–V interpolada.
- Exámenes NTC/PTC/LDR/VDR para GB, GM y GS; identificación, divisores, tolerancias y modelos matemáticos. Actividades complementarias hasta contrastar CE individual. Se ha revisado el banco de GB para diversificar los enunciados.
- Primera prueba: 3.054 comprobaciones, 220 exámenes y 2.750 preguntas. Segunda prueba tras ajustes: 100 exámenes de sensores y 1.250 preguntas. Sintaxis válida; sin pruebas visuales en navegador real.
- Los perfiles nuevos se incorporan a un catálogo específico de resistencias dependientes, sin alterar los 113 registros del buscador anterior. Continúan abiertas todas las tareas generales del plan; cobertura de marcados y fabricantes, fotografías, ampliación curricular y validación visual no están completas.

### v0.15
- Decodificadores BCD SN7447A, SN7448, SN74LS47, SN74LS48 y CD4511B: tablas de verdad y patillajes DIP-16 de Texas Instruments; controles LT, BI, RBI/RBO y LE según dispositivo. Diferenciación de salidas activas bajas de colector abierto y salidas activas altas, códigos no válidos y fuentes de dígitos 6/9.
- Multiplexado ideal de 1–4 dígitos con barrido manual, frecuencia de refresco y selección, intervalos, ciclo de trabajo y corrientes de pico/media.
- Calculador shunt con marcados RKM de baja resistencia, caída de tensión, tolerancia y potencia; sin inferir potencia o tecnología a partir del marcado.
- Perfil Vishay Draloric de condensadores cerámicos monocapa, documento 22019, revisión 09-11-2000: formatos directos/abreviados p/n y tolerancias absolutas o porcentuales según capacidad, con códigos asimétricos.
- Modalidad BCD/multiplexado en exámenes de los tres niveles, como contenido complementario pendiente de verificar CE individual.
- 113 referencias de componentes; 3.886 comprobaciones automatizadas, incluidas 2.500 preguntas en 200 exámenes. Sintaxis JavaScript válida. Sin validación visual ni del despliegue en navegador real.
- Se conservan las 17 tareas abiertas. La ampliación de marcados pasivos y fabricantes, fotografías, currículo y validación visual siguen pendientes. No se da por completa la cobertura de componentes especiales.

### v0.14
- Simulador WS2812B-V5/W: 1–64 píxeles individuales, selección de color, secuencias, trama GRB de 24 bits MSB primero y duración nominal con reset de diseño de 300 µs. Estimación de corriente y potencia configurable (no especificación universal del dispositivo).
- LED bicolor: dos terminales en antiparalelo, tres terminales con ánodo/cátodo común, selección de color y cálculo de resistencias E24 ±5 % para peor caso.
- Displays de siete segmentos: SC56-11EWA y SA56-11EWA, caracteres 0–9 y hexadecimales convencionales, activación manual, punto decimal, niveles lógicos y cálculo de resistencia por segmento.
- Cuatro referencias adicionales (108 en total); patillajes contrastados con las fichas de Worldsemi y Kingbright. Los perfiles bicolor de dos patillas y ánodo común se presentan como genéricos.
- Generación inversa EIA-96: sufijos alternativos R/S/H explícitamente dependientes del fabricante, con comprobación de ida y vuelta.
- Nueva modalidad de examen optoelectrónica, diferenciada GB/GM/GS. 2.605 comprobaciones automatizadas, incluidas 2.250 preguntas en 180 exámenes. Sin comprobación visual en navegador real.
- Quedan abiertas las 17 tareas previas. Continúan pendientes la ampliación de marcados pasivos, fabricantes, fotografías y validación del despliegue. Los siguientes perfiles de LED direccionables y controladores BCD se consideran ampliaciones de las tareas existentes.

### v0.13
- Calculador y simulador de LED RGB analógicos de cuatro terminales, ánodo y cátodo común, mezcla aditiva idealizada, hexadecimal, PWM de 8 bits por canal, inversión de señales para ánodo común y ocho colores predefinidos.
- Resistencias independientes por canal, selección E12/E24/E96 con tolerancia, corriente de pico, media y estimación de potencia; distinción expresa entre Vf típica de catálogo y Vf mínima de diseño. Se advierte sobre límites individuales, conjuntos y térmicos.
- Dos referencias RGB Kingbright con fichas contrastadas (WP154A4SUREQBFZGC y WP154A4SEJ3VBDZGC/CA), 104 registros en total, 100 con asignación de terminales, 20 ilustraciones de encapsulados.
- Modalidad de examen LED RGB/PWM: GB identificación, polaridad y mezcla; GM resistencia limitadora; GS corriente media y tolerancia. Referencias curriculares como contenido complementario hasta contrastar los CE concretos.
- 3.028 comprobaciones automatizadas (incluidas 2.000 preguntas en 160 exámenes y pruebas del calculador RGB), sintaxis JavaScript válida. Sin validación visual en navegador real.
- Se conservan las 17 tareas abiertas. LED RGB forma parte de la ampliación de semiconductores; todavía no se considera exhaustiva la cobertura de LED ni de los demás componentes.

### v0.12
- Base de semiconductores ampliada de 68 a 102 referencias (+22 Zener, +4 BJT, +5 diodos de conmutación, +3 LED). 98 registros con asignaciones de terminales; los LED se identifican por referencia comercial y los valores Vf mínimos y patillajes quedan pendientes de ficha exacta.
- Revisión de patillajes y marcados BAS16/BAV99, BC847/BC856/BC857/BC858, BZX84-Q y 2N3904. Diferenciación entre códigos parciales y caracteres de planta. Marcado histórico MMBT3904 1A mantenido como referencia no confirmada, no como identificación automática.
- Generación inversa de marcados: códigos compactos de condensadores y alternativas de baja resistencia; solo se devuelven códigos que reproducen el valor al decodificarlos con su perfil. Corrección de validación de cifras en la generación de bandas.
- 880 comprobaciones automatizadas, incluidas 711 verificaciones de ida y vuelta de marcados; sintaxis JavaScript válida.
- Se mantienen todas las tareas pendientes, en particular ampliaciones por fabricante, cobertura histórica y validación visual y despliegue. Los registros nuevos de LED no acreditan todavía la cobertura completa de esta familia.

### v0.11
- Buscador de semiconductores ampliado de 36 a 68 referencias: 3 MOSFET, 6 SCR y 23 TRIAC adicionales. Marcados y referencias comerciales diferenciados cuando corresponde; fuentes Nexperia, Infineon y STMicroelectronics.
- Patillajes documentados para los 32 registros nuevos, vistas superiores/frontal, conexión o aislamiento de la aleta y características eléctricas con condiciones de referencia. Los límites no se presentan como simultáneamente admisibles.
- Biblioteca gráfica ampliada de 16 a 19 encapsulados con TO-220AB, TO-220AB aislado y D²PAK.
- 201 comprobaciones automatizadas de búsqueda, filtrado, patrones, datos y generación de diagramas, más comprobación de sintaxis JavaScript.
- Las tareas generales de semiconductores, marcados y encapsulados siguen abiertas: faltan más familias, patillajes de registros anteriores, LED y ampliaciones por fabricante. La validación visual y despliegue no están comprobados.

### v0.10
- Exportación local de exámenes y solucionarios a DOCX OOXML, con texto editable, referencias curriculares, opciones de respuesta e imágenes PNG generadas a partir de los SVG del examen.
- Navegación agrupada por identificación, calculadores y docencia; se conservan todos los accesos previos.
- 70 paquetes DOCX de prueba con 350 preguntas de origen y 564 entradas ZIP verificadas mediante CRC32. Se utilizaron datos simulados para las imágenes; no se ha probado la rasterización en navegador ni la apertura de los documentos con Word o LibreOffice.
- Se mantiene la comprobación visual, funcional y del despliegue como pendiente; no se ha eliminado ninguna tarea.

### v0.9
- Divisor de tensión con carga opcional y divisor de corriente para dos resistencias, incluyendo potencias y magnitudes de rama.
- Diagramas fasoriales del calculador RLC con referencia angular seleccionable y triángulo P-Q-S actualizado con los parámetros del circuito.
- 2.952 comprobaciones automatizadas de relaciones eléctricas, suma vectorial y potencias; sintaxis JavaScript válida.
- No se han retirado tareas pendientes. La comprobación de la interfaz y del despliegue público sigue pendiente.

## Límites
Las funciones incorporadas se han comprobado principalmente mediante pruebas automatizadas del motor de cálculo y generación. El despliegue y la interfaz real siguen pendientes de verificación. La lista de perfiles de marcados y la base de semiconductores no son exhaustivas. 
