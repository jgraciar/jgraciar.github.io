# Entrenador digital Karnaught

Biblioteca de 152 montajes Tourdigital (149 de GRISEL 0.9.5, 2 de Oscar Botero 0.9.7 y 1 multiplexor aportado). Los archivos originales se conservan; el motor JavaScript es una reimplementación, no el código fuente C++ del simulador.

## Funciones

- Visor geométrico, búsqueda por tipología, importación y descarga del archivo original.
- Conversión a protoboard de los montajes compatibles, edición, guardado JSON y simulación lógica.
- Modelos TTL, HC, CMOS 4000 y ASIC de Tourdigital; pulsadores, relojes, resistencias de polarización, tres visualizadores, expansor de 18 terminales y analizador lógico con CSV.
- Escenarios de depósito y cruce controlados por las señales del circuito.
- Editor de esquemas IEC/ANSI y traducción verificada a integrados 74HC.

## Alcance de las pruebas

La clasificación «Editable» comprueba disponibilidad del modelo y conversión, no certifica el funcionamiento eléctrico ni la identidad temporal con Tourdigital. En el catálogo actual hay 149 editables y 3 parciales (74803, 74804 y 74804conEscenario); los tres admiten edición, pero conservan la advertencia de secuencia provisional. La guía 0.9.5, p. 8, y el cableado de 74803.txt confirman la función acumulativa y las conexiones de salida, no todos los flancos, el arranque ni el retorno de fin de cuenta. Véase ASIC_VALIDATION.md. Los escenarios usan tiempos y caudales didácticos. El formato 0.9.7 admite los patrones de módulo y terminal observados en los tres archivos disponibles, no cualquier variante futura.

Modelo digital ideal 0, 1, X, Z. No calcula voltaje, corriente, propagación, fan-out ni umbrales; las resistencias solo propagan niveles débiles. Los modelos 74LS47/74LS247 incluyen BI/RBO con colector abierto y supresión de ceros en cascada. Una conexión directa de RBO activo a +5 V se diagnostica como conflicto; utiliza una resistencia de polarización. El identificador histórico 7455 representa el 74LS55, sin expansión (pines 5, 6 y 9 NC); el 74H55 ampliable es una variante distinta y no está modelada. Referencia: TI, The TTL Data Book (1976), p. 5-19. Las ocho salidas de la ALU 74LS181 se contrastan con SDLS136, tabla 2 y diagrama lógico de la p. 5. Las pruebas de equivalencia de archivos no sustituyen una comparación con el ejecutable original.

## Validación

Desde la carpeta karnaught, ejecutar node test.js, node trainer/test.mjs y todos los trainer/*.test.mjs. El flujo independiente de GitHub ejecuta esas pruebas y browser.test.mjs en Chromium y Firefox (escritorio y móvil). En escritorio abre individualmente los 152 originales, comprueba los 109 modelos y 129 montajes propios y verifica la descarga/reimportación del archivo original. El despliegue sustituye únicamente la carpeta karnaught y contrasta todos sus archivos públicos byte a byte.
