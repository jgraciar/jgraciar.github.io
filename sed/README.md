# Simulador Electrónico Digital (SED) — módulo Karnaugh

Adaptación web de Karnaugh Map Minimizer 0.4 (Robert Kovacevic, 2005). Fuente original: https://sourceforge.net/projects/k-map/. Licencia GNU GPL v2 o posterior; véase LICENSE.txt. Interfaz y motor web reimplementados; se conserva la distribución de celdas del original y se usa una nomenclatura coherente A–H de mayor a menor peso binario.

## Uso

Abre `index.html` con un navegador moderno (Chromium, Firefox, Edge). Es autónomo: incorpora CSS y JavaScript, no depende de red, servidor ni bibliotecas externas. La aplicación se publica en https://jgraciar.github.io/sed/; las rutas históricas de Karnaught redirigen al SED. Conserva los archivos fuente y la licencia en el repositorio.

- Pulsa una celda de salida para alternar 0, 1, ?. También se pueden introducir estos valores mediante el teclado.
- Selección múltiple: botón Seleccionar, Ctrl/clic o Mayús/clic; Todas selecciona o deselecciona toda la función. Los botones 0, 1, ? y Aleatorio actúan sobre la selección. Clic derecho abre el menú contextual.
- Elige SOP o POS y pulsa Resolver. Selecciona un término para identificar sus celdas. La raíz de la expresión vuelve a mostrar todos los grupos.
- Configuración permite mostrar ceros y números de celda o cambiar el idioma. Nueva función reinicia las salidas; cambiar el número de variables también.

## Código y pruebas

`solver.js`: generación de implicantes primos mediante cubos booleanos y búsqueda de cobertura. Prioriza el menor número de términos y después el menor número de literales. Si la búsqueda combinatoria supera su presupuesto temporal (aprox. 1,5 s), se muestra una cobertura válida con aviso de que la optimalidad no está demostrada. Los estados indiferentes no se enumeran como funciones completas.

`ui.js`: interfaz y sincronización. `index.template`: HTML y CSS. `build.js`: genera el HTML autónomo (`node build.js`). `test.js`: pruebas automáticas (`node test.js`). Se han comprobado 770 casos SOP/POS, la numeración del mapa de 1 a 8 variables y la optimalidad mediante un procedimiento independiente en funciones de hasta 3 variables. Se ha probado la interacción en Chromium con el HTML cargado directamente en el navegador (la política del entorno de pruebas bloquea las URL file://). No se ha comparado visualmente con el ejecutable wxWidgets original; no es una réplica píxel a píxel.

El editor lógico IEC/ANSI, el entrenador digital y la protoboard se encuentran en trainer/. Se accede a ellos desde la página principal. El editor permite comparar formas canónicas y simplificadas, enviar la tabla de verdad a Karnaugh y trasladar esquemas a montajes 74HC. Consulta trainer/README.md para las funciones y limitaciones de simulación. No requiere instalación ni acceso a una cuenta.
