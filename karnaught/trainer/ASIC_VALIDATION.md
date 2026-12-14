# Validación de los ASIC de Tourdigital

Fuente primaria: GuiaPreliminar_095.pdf, p. 8, y ejemplos de la versión 0.9.5. No se ha ejecutado el programa Windows para comparar las salidas.

| ASIC | Función documentada | Qué no se ha contrastado |
| --- | --- | --- |
| 74801 | Modos diurno y nocturno, secuencias y flanco ascendente | Arranque y transición entre modos |
| 74802 | Contador BCD, salida de cuatro bits y siete segmentos, flanco ascendente | Arranque, polaridad de segmentos y retorno al llegar a 9 |
| 74803 | Contador acumulativo de ocho salidas, reloj pin 1 | Flanco exacto, estado inicial, retorno al llegar a 8 |
| 74804 | Reloj ascendente, dos sensores, cinco luces, cuatro bits de cuenta interna | Algoritmo y duración de cada fase, tratamiento original de sensores |

El archivo 74803.txt conecta LED1–8 a pines 13,12,11,10,9,8,6,5. La guía repite el patillaje del 74802, que no coincide con esta conexión de ocho salidas. Reloj original: segundo generador (10 Hz).

El archivo 74804conEscenario.txt conecta el pin 8 al expansor EXP7 y el pin 9 a EXP6, el pin 1 al primer generador (1 Hz), los pines 5/6 a EXP8/9 y 2/3/4 a EXP12/13/14. En nuestro escenario se interpreta EXP6 como espera y EXP7 como ocupación. Los cuatro bits de cuenta se simulan conforme al orden de pines documentado; su significado temporal exacto sigue sin contrastar.

## Modelo didáctico actual del 74804

Avenida en verde al iniciar; solicitud de espera retenida hasta conceder el paso. Duraciones en flancos ascendentes: avenida verde al menos 4, ámbar 2, rojo en ambas vías 1, verde de calle al menos 3 y como máximo 8, y despeje en rojo hasta comprobar ocupación 0. No se crea una nueva solicitud por un vehículo ya atendido. No utilizar como controlador de tráfico físico.

## Contraste con el ejecutable original

Registrar, con reloj manual y estado inicial reproducible, las salidas de cada pin después de cada flanco de subida y bajada. En 74803 observar al menos tres ciclos completos; en 74804 registrar peticiones breves, continuas, simultáneas y durante cada fase, incluidas las cuatro salidas de cuenta. Conservar también el estado durante cambio de modo del 74801 y polaridad del 74802. Comparar las trazas con el analizador de Karnaught (exportación CSV). No cerrar la discrepancia documental sin una traza original verificable o código fuente.
