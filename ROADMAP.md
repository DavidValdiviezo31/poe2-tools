# Roadmap de PoE2 Tools

La calculadora de DPS bilingüe y su historial sirven de punto de partida. La primera entrega incorpora las pestañas y el lector de objetos. La segunda permite comparar la referencia A con una alternativa B.

## Orden de entrega

| Entrega | Herramienta | Qué podrá hacer el jugador |
| --- | --- | --- |
| 1 | Pestañas y lector común | Abrir cada herramienta desde una URL propia y reutilizar los objetos entre pestañas. |
| 2 | Comparador de objetos | Ver qué gana y qué pierde al cambiar una pieza. En armas, comparar también el DPS. |
| 3 | Comparador de sets | Probar varios cambios de equipo a la vez y ver la contribución de cada pieza. |
| 4 | Conversor de monedas | Calcular el equivalente de una cantidad de moneda en otra dentro de la misma liga. |
| 5 | Tasador de objetos | Consultar un precio orientativo cuando existan datos de PoE2 para el objeto y su variante. |

**Fuente principal de economía** · [POE 2 Economy](https://poe2economy.com/developers/) para las entregas 4 y 5. El comparador de sets se desarrollará primero para aprovechar el lector y el comparador de objetos. Las tres primeras entregas funcionan con datos pegados del juego.

## 1. Navegación y lectura de objetos

**Primera entrega** · DPS y Objetos tienen rutas propias, borradores por sesión y una acción para enviar el arma a la referencia A. La comparación con B queda para la entrega 2.

**Pestañas** · DPS · Objetos · Sets · Precios · Monedas. En inglés, DPS · Items · Sets · Price Check · Currency. Se mostrarán las herramientas a medida que estén disponibles.

- La raíz `/poe2-tools/` presenta las herramientas disponibles. Las rutas estáticas de Astro son `dps-calc/` e `items/`. Se añadirán `sets/`, `prices/` y `currency/` en sus entregas. La navegación admite enlaces directos, recarga, atrás y adelante. En móvil, la fila de pestañas se puede desplazar horizontalmente.
- Compartir la cabecera, el selector de idioma y el diseño. Conservar el borrador de cada herramienta durante la sesión para que cambiar de pestaña no borre el trabajo.
- Separar el lector general de la validación de armas de `src/lib/dps.ts`. Extraer clase, rareza, nombre, base, propiedades, requisitos y modificadores. Conservar el texto original de cada campo y asignar un identificador común a las propiedades equivalentes en inglés y español.
- Conservar líneas desconocidas y distinguir un dato ausente de un valor cero. El cálculo de DPS seguirá exigiendo una clase de arma válida, daño y velocidad de ataque.

**Prueba de aceptación** · Pegar un arco en español con la interfaz en inglés, calcular su DPS y enviarlo a la ficha de referencia A en Objetos. Volver a DPS debe recuperar el resultado y conservar el historial de 25 entradas. Un anillo debe abrirse en Objetos y mostrar un error claro en DPS.

## 2. Comparador de objetos

**Versión 0.2.0** · A es el objeto de referencia y B el candidato. Se pueden pegar ambos, intercambiar sus posiciones o fijar A para probar más candidatos cambiando solo B. El precio manual de B permite calcular el coste por 10 DPS o por punto de resistencia ganado.

| Tipo | Comparación |
| --- | --- |
| Armas | DPS total, físico, elemental, fuego, hielo, rayo y caos. Mostrar también ataques por segundo, crítico y rangos de daño. |
| Armaduras y escudos | Armadura, evasión, escudo de energía, bloqueo, vida, resistencias, requisitos y modificadores. |
| Amuletos, anillos, cinturones y charms | Atributos, vida, maná, espíritu, resistencias, cargas, ranuras y efectos de activación cuando correspondan. |
| Frascos | Recuperación de vida o maná, duración, cargas actuales, capacidad, consumo y modificadores. |
| Gemas, joyas, mapas, monedas y otros objetos | Propiedades disponibles y texto de los efectos. Los efectos sin identificador se alinean por texto, unidades, condiciones y alcance dentro de cada idioma. |

Cada ficha permite **abrir cualquier objeto**. Desde la versión 0.2.3, la comparación requiere la misma clase en A y B, aunque el texto esté en idiomas distintos. Si las clases difieren, se conservan ambas fichas y se muestra un aviso. Para clases desconocidas, se compara el nombre de clase normalizado.

- Mostrar `B − A` y el cambio porcentual cuando A sea distinto de cero. Si A es cero, indicar el valor nuevo. Si falta un dato, mostrar «Sin dato».
- Alinear propiedades por significado aunque cambien el orden o el idioma. Distinguir modificadores locales, globales y condicionales. El daño que ya figura en el rango del arma se cuenta una sola vez.
- Permitir filtrar por «Solo cambios». Usar signos, texto y color para mostrar diferencias. Un requisito más alto o una resistencia menor pueden afectar a la decisión aunque suba el DPS.

**Prueba de aceptación** · Un arma de 200 DPS frente a otra de 230 debe mostrar +30 y +15 %. Un anillo con +35 % de resistencia al fuego frente a otro con +22 % debe mostrar −13 puntos porcentuales. Un efecto exclusivo de B debe seguir visible aunque el lector no pueda calcularlo.

## 3. Comparador de sets y simulación de equipo

**Avance 3.1 · Simulador de equipo (0.3.0)**. Crea un set con dos parejas de armas I y II, equipo compartido, frascos y viales. Cada ranura acepta texto pegado o una pieza enviada desde Objetos. El simulador guarda el equipo actual, permite guardar copias con nombre e importar y exportar JSON.

**Importación de personajes · Investigación**. La opción compatible con GitHub Pages es leer localmente el código de Path of Building 2. En Path of Building, seleccionar el personaje, importar con **Items and Skills** y generar el código de la build. El código contiene XML comprimido. Para incorporarlo a Sets, leer el conjunto de objetos seleccionado, resolver las referencias de cada ranura y mostrar una vista previa de ambos pares de armas y las piezas compartidas. Indicar las piezas que no se puedan interpretar, incluidas las ranuras adicionales. Validar el tamaño, los identificadores y los datos antes de sustituir el set. Conservar el JSON de PoE2 Tools para guardar y recuperar el equipo.

La alternativa directa usa el permiso `account:characters` y los endpoints `GET /character/poe2` y `GET /character/poe2/<nombre>`. El segundo devuelve `character.equipment`. Para una web se requiere registrar la aplicación y gestionar OAuth en un servidor que proteja las credenciales. GGG indica que actualmente no procesa solicitudes nuevas. [API de personajes](https://www.pathofexile.com/developer/docs/reference) · [Registro de aplicaciones](https://www.pathofexile.com/developer/docs) · [OAuth](https://www.pathofexile.com/developer/docs/authorization) · [Importación y exportación de Path of Building 2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/dev/src/Classes/ImportTab.lua)

**Avance 3.2 · Comparación de sets**. Duplicar A en B, sustituir piezas o cargar dos sets independientes. Mostrar los cambios por estadística y la contribución de cada pieza.

| Zona | Ranuras |
| --- | --- |
| Manos | Mano principal y secundaria. Admitir armas, escudo, foco o carcaj según la combinación. |
| Armadura | Casco, armadura corporal, guantes y botas. |
| Accesorios | Amuleto, anillo izquierdo, anillo derecho y cinturón. |
| Charms | Ranuras según la capacidad disponible. Mostrar los efectos de activación por separado. |

El simulador muestra **aportes del equipo** y las piezas que contribuyen a cada total. La comparación A/B añadirá la diferencia entre los dos equipos.

- Validar la compatibilidad de ambas manos, el carcaj con arco y la capacidad de charms. Si una sustitución deja una pieza incompatible, marcarla y excluirla del cálculo hasta resolver el conflicto.
- Sumar valores compatibles, como vida plana o resistencia al mismo elemento. Mostrar por separado porcentajes, efectos condicionales y propiedades locales. Identificar los valores que requieren información del personaje.
- Mostrar el DPS de cada arma por separado. Las habilidades pueden alternar manos y usar conjuntos de armas distintos. El DPS de una habilidad requiere conocer su mecánica, el árbol y los efectos activos.
- Los conjuntos de armas I y II pertenecen a un mismo equipo. El selector de pareja activa determina qué armas aportan estadísticas.

**Prueba de aceptación** · Duplicar A en B debe producir diferencias cero. Cambiar un anillo de +60 de vida por otro de +90 y unas botas de +40 por otras de +25 debe mostrar +15 de vida con ambas contribuciones visibles. Cambiar un arco por una maza de dos manos debe marcar el carcaj incompatible.

[Conjuntos de armas](https://poe2db.tw/us/Weapon_Sets) · [Arcos y carcajes](https://poe2db.tw/us/Bows) · [Charms](https://poe2db.tw/us/Charms) · [Uso de dos armas](https://poe2db.tw/us/Martial_Weapons)

## 4. Conversor de monedas

**Flujo** · Elegir liga, moneda de origen, cantidad y moneda de destino. Invertir el par con un botón y mostrar el resultado, la tasa por unidad y la antigüedad de la cotización. El jugador realiza el intercambio en el juego.

Consultar [leagues.json](https://poe2economy.com/data/v1/leagues.json) para conocer las ligas, su frecuencia de actualización y la ubicación de cada `prices.json`. Usar la liga activa por defecto y marcar las ligas cerradas como históricas.

**Distribución prevista** · Mantener Astro en GitHub Pages y servir una copia compartida de los datos desde un servicio de caché. Actualizar los archivos activos cada 15 minutos y los diarios según su calendario. Respetar el mínimo de cinco minutos entre descargas de un mismo archivo y acreditar al proveedor con el enlace [Price data from POE 2 Economy](https://poe2economy.com/). Mostrar la fecha de la observación `updatedAt`, ya que los intercambios se publican por hora. [Reglas de uso](https://poe2economy.com/developers/#rules)

- Empezar por Chaos, Exalted y Divine. Dividir el valor en Divine de la moneda de origen por el de la moneda de destino en la misma liga. Mostrar la tasa y la cantidad final. [Metodología](https://poe2economy.com/methodology/)
- Mostrar volumen, fecha y la señal de baja actividad `thinMarket` cuando estén disponibles. Una tasa cero, sin operaciones o sin fecha válida debe aparecer como «Sin cotización».
- Respetar la caché del proveedor. Si falla la consulta, indicar la fecha del último dato disponible. Mantener operativos los cálculos locales y los comparadores.
- Permitir introducir una tasa manual identificada como tal si la liga o el par no tienen cobertura.

**Prueba de aceptación** · Con una tasa de prueba de 1 Divine por 50 Exalted, convertir 2 Divine debe dar 100 Exalted. Al invertir el par, 100 Exalted deben dar 2 Divine con la misma tasa. Cambiar de liga debe invalidar el resultado anterior.

## 5. Tasador de objetos

**Flujo** · Pegar el objeto, elegir liga y confirmar la coincidencia. Mostrar el precio orientativo por unidad y por cantidad, moneda de referencia, fuente y fecha. Cuando haya datos suficientes, incluir un intervalo y una indicación de confianza.

**Cobertura inicial** · Usar `prices.json` para monedas y materiales y `uniques.json` para únicos y tablillas. Vincular cada objeto al identificador estable del proveedor, con confirmación manual en caso de ambigüedad. Distinguir operaciones completadas de anuncios de venta y mostrar el número de anuncios cuando esté disponible. [Campos](https://poe2economy.com/developers/#fields) · [Metodología](https://poe2economy.com/methodology/)

| Cobertura | Comportamiento propuesto |
| --- | --- |
| Monedas y objetos apilables | Usar cotizaciones de PoE2 verificadas. Distinguir precio unitario y valor del lote. |
| Únicos y tablillas | Mostrar la referencia del catálogo y advertir cuando los valores, el nivel o la corrupción puedan alterar el precio. Pedir confirmación si hay varias opciones. |
| Objetos raros | Mostrar comparables solo si se dispone de datos de mercado para sus modificadores y valores. Permitir introducir un precio manual. |
| Sin coincidencia fiable | Mostrar «Sin estimación» y permitir abrir la búsqueda de comercio de PoE2. |

**Prueba de aceptación** · Dos variantes de un único deben poder tener precios distintos. Un objeto raro sin comparables debe quedar sin tasación automática. Rechazar precios de otra liga o de PoE1. El precio de referencia debe presentarse como orientación para publicar una oferta, sin prometer una venta.

## Funciones adicionales aprobadas

| Prioridad | Función | Utilidad y momento |
| --- | --- | --- |
| Alta | Enviar a otra herramienta | Pasar un arma de DPS a Objetos, una pieza de Objetos a Sets o un candidato a Precios con un clic. Incorporarlo con cada entrega. |
| Alta | Exportar e importar sets | Guardar una copia en JSON y restaurarla en otro navegador. Validar el formato y la versión antes de importar. Incorporarlo con Sets. |
| Alta | Coste de la mejora | Disponible en Objetos con precio manual desde la versión 0.2.0. |
| Media | Biblioteca personal | Fijar objetos y etiquetarlos por liga, personaje o proyecto. Mantenerla separada del historial de 25 cálculos. |
| Media | Simulador de cambios | Probar una runa, un modificador o un cambio de calidad sobre una copia. Explicar los supuestos y evitar volver a aplicar efectos ya incluidos en los valores del juego. |
| Media | Compartir una comparación | Generar un enlace o archivo con los objetos elegidos y una vista previa de los datos que se compartirán. |
| Posterior | DPS de habilidades | Modelar una habilidad concreta con multiplicadores, críticos, resistencias del objetivo, pasivas y efectos activos. Validar cada habilidad antes de ampliar la cobertura. |

## Decisiones de producto

- **Objetos** · Comparar dos piezas a la vez. Fijar la referencia A para probar candidatos B sucesivos. Mostrar los cambios primero y permitir consultar el detalle completo. Incluir el coste de la mejora con precio manual.
- **Sets** · Empezar con los aportes del equipo. Ofrecer un panel opcional para nivel, atributos base y objetivos de resistencia, con el que se podrán evaluar requisitos y déficits. Incluir exportación e importación.
- **Economía** · Desarrollar el conversor después de Sets. Los objetos sin cobertura de POE 2 Economy tendrán precio manual hasta validar una fuente de comparables.
- **Ampliaciones** · Incorporar las acciones entre herramientas en cada entrega. Añadir biblioteca, simulación y enlaces compartibles una vez consolidados los comparadores. El DPS de habilidades se abordará por habilidad.

## Criterios comunes

Las entregas deben funcionar en inglés y español, con independencia del idioma del objeto. Mantener la navegación por teclado, la vista móvil y la compatibilidad con GitHub Pages. Para cada familia nueva, añadir ejemplos de ambos idiomas, casos incompletos y pruebas de regresión. Antes de publicar, ejecutar `pnpm check`, `pnpm test` y `pnpm build`, y probar las rutas bajo `/poe2-tools/`.
