# Contraste de los ASIC de Tourdigital 0.9.5

Fuente: SimuladorDigital_095.exe (del archivo SimuladorDigital_version_095.zip aportado por el usuario) y GuiaPreliminar_095.pdf, p. 8. SHA-256 del ejecutable: 5fca6c30d9cfb741c5051883cd73fde3a9262ef990c94ec0c125dfeae713bae5.

## Método

El PE32 conserva los símbolos C++ de las funciones de inicialización y transición. Se han desensamblado con GNU objdump y emulado únicamente estas ocho rutinas, sobre un búfer booleano de 20 posiciones y una pila aislada. No se ha ejecutado el programa Windows ni se distribuye su código máquina. Chip::Reset (0x406752) inicializa salidas a 0 y estados internos mediante EstadoInicial; Chip::Calcula (0x406802) traduce las señales a booleanos y llama a Funcion. Se enumeran todas las entradas binarias en cada estado alcanzable desde la inicialización, con VCC=1 y GND=0. El registro del oráculo se conserva en asic-oracle.json; asic-original.mjs es una implementación lógica propia, comparada con el oráculo en asic-transition.test.mjs.

| ASIC | EstadoInicial | Funcion | Estados | Transiciones |
| --- | --- | --- | ---: | ---: |
| 74801 | 0x4180a8 | 0x4180c8 | 14 | 56 |
| 74802 | 0x418504 | 0x418512 | 21 | 42 |
| 74803 | 0x4189d2 | 0x418a06 | 18 | 36 |
| 74804 | 0x418d1a | 0x418d28 | 24 | 192 |
| Total | | | 77 | 326 |

## Reproducción del oráculo

Con Python 3 y GNU binutils (objdump), desde la carpeta trainer:

```sh
python3 extract-asic-oracle.py /ruta/SimuladorDigital_095.exe /tmp/asic-oracle.json
cmp asic-oracle.json /tmp/asic-oracle.json
node asic-transition.test.mjs
```

El extractor verifica la huella SHA-256 del ejecutable antes de analizarlo. No carga ni ejecuta código nativo, no llama a las API de Windows y limita las instrucciones, las direcciones de memoria y los rangos de desensamblado. El archivo regenerado tiene 9595 bytes y SHA-256 c632a663efe7a30bbb7a3f890c1119269c02c01b6f6dc4418ff92ea6a641b8ee. Se ha comprobado que su identificador de blob Git e18553c53944e645d8d0b4acfa7de8d5a02f982a coincide con el publicado.

## Diferencias recuperadas

- 74801: se inicia en verde A/rojo B. Cambia de modo solo con flanco ascendente. En modo nocturno el binario alterna rojo B y ámbar A; la guía describe rojo A y ámbar B. En transición entre modos puede aparecer rojo en ambos sentidos.
- 74802: cuenta 0–9, segmentos activos a nivel bajo y retorno comprobados. El estado de inicialización de las salidas es cero; la primera evaluación genera el patrón del dígito 0.
- 74803: cuenta 0–8 y retorno comprobados; en cada flanco se activa el siguiente pin en el orden 5,6,8,9,10,11,12,13. El ejemplo los conecta en orden inverso a LED1–8.
- 74804: arranca con todas las luces apagadas, primer flanco ambos rojos, segundo verde avenida/rojo calle. Una petición en cualquiera de los sensores pasa a ámbar; se mantiene durante cuatro ciclos (cuenta 0–3). Verde calle durante cinco ciclos (cuenta 0–4); después vuelve directamente al verde avenida. Este comportamiento histórico no es un diseño de tráfico real ni incluye un intervalo de despeje antes de volver a avenida.

## Alcance

Se han contrastado todas las transiciones binarias alcanzables de estas cuatro rutinas con alimentación lógica válida. La simulación web utiliza X/Z y desconexión a alta impedancia como extensiones propias; cuando las entradas son desconocidas se conservan todos los estados compatibles. No se ha contrastado la temporización de la aplicación Windows completa, el comportamiento eléctrico ni los gráficos de vehículos o depósito. Los escenarios conservan su modelo didáctico.
