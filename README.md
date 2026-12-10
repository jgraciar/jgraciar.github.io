# Circuit JGR 1.0

Sitio web personal de [Circuit JGR](https://jgraciar.github.io/circuitjgr.html), simulador de circuitos eléctricos y electrónicos desarrollado y adaptado por Jesús Gracia Ruiz (2026).

La portada, en `https://jgraciar.github.io/`, ofrece acceso a:
- **Circuit JGR 1.0:** `/circuitjgr.html`.
- **Laboratorio de Electrotecnia:** `/electrotecnia/`, publicado desde el repositorio [jgraciar/electrotecnia](https://github.com/jgraciar/electrotecnia).

El simulador está basado en CircuitJS1, de Paul Falstad, Iain Sharp y colaboradores. Se conservan sus atribuciones y condiciones de licencia; las adaptaciones propias se distribuyen bajo GNU GPLv3.

El código fuente de **Circuit JGR 1.0** está en este mismo repositorio, dentro de `scripts/`, `tests/` e `initial-settings.js`. GitHub Actions lo compila mediante `.github/workflows/pages.yml`, utilizando CircuitJS1 como base externa. El Laboratorio de Electrotecnia permanece en su propio repositorio `jgraciar/electrotecnia`, sin dependencia de compilación ni enlace de código fuente desde Circuit JGR.

## Pestañas en la web oficial

La dirección pública `/circuitjgr.html` abre el entorno con pestañas integrado en los menús y la barra de herramientas. Cada pestaña contiene un circuito independiente, con apertura de archivos, guardado `.jgr`, cierre con confirmación si hay cambios y panel lateral ocultable. El motor compilado se conserva en `/circuitjgr-core.html`, utilizado internamente por las pestañas y las pruebas del motor. La ruta de pruebas `/tabs-experimental.html` se conserva para compatibilidad.

## Inversor fotovoltaico

En las opciones del inversor, **Origen de la alimentación CC** permite elegir entre **Datos introducidos** y **Elementos conectados**. Los archivos `.jgr` anteriores abren con **Datos introducidos**. El tipo de salida, **Conexión a red** o **Fotovoltaica aislada**, se configura por separado.

Para usar **Elementos conectados**, cablea el **Generador fotovoltaico** directamente entre **FV+** y **FV−**, el acumulador entre **BAT+** y **BAT−**, y la salida de CA en **L** y **N**, respetando la polaridad de CC. Puedes conectar una sola entrada o las dos. El inversor usa primero la potencia fotovoltaica y toma del acumulador la potencia adicional. En modo aislado, la tensión se reduce si la demanda supera la potencia disponible. El acumulador actúa como respaldo de descarga y la conversión CC/CA se modela como ideal.
