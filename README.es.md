# PoE2 Tools

[English](README.md) · **Español**

PoE2 Tools incluye la calculadora de DPS, un comparador de objetos y un simulador de equipo con comparación de sets y un conversor de monedas. La interfaz y el texto copiado del juego admiten inglés y español de forma independiente.

[PoE2 Tools](https://davidvaldiviezo31.github.io/poe2-tools/) · [DPS](https://davidvaldiviezo31.github.io/poe2-tools/dps-calc/) · [Objetos](https://davidvaldiviezo31.github.io/poe2-tools/items/) · [Sets](https://davidvaldiviezo31.github.io/poe2-tools/sets/) · [Monedas](https://davidvaldiviezo31.github.io/poe2-tools/currency/) · [Calculadora original](https://marantle.github.io/poe2-item-dps/) · [Código original](https://github.com/Marantle/poe2-item-dps)

## Changelog

### 0.5.2 · 2027-01-01 · Revisión del conversor y del diseño

- Se conserva la configuración del intercambio en la pestaña del navegador. Se muestran las diferencias pequeñas entre tasas y se ajustan los valores largos a pantallas estrechas.
- Los controles de cantidad mantienen su posición al recibir el foco. Se mejoró el contraste sobre el fondo y se recupera el foco de navegación al cambiar el tamaño de la ventana.

### 0.5.1 · 2027-01-01 · Navegación y diseño del conversor

- Accede a las herramientas desde el menú lateral en móvil y abre la guía junto al título. El pie muestra la versión del paquete y el enlace al repositorio.
- Elige una cantidad rápida, invierte el intercambio y copia el resultado. El conversor presenta el volumen de cada moneda por separado.
- Se redujo la altura de los encabezados y se añadieron paneles translúcidos y transiciones de foco. Las animaciones respetan la preferencia de movimiento reducido del navegador.

### 0.5.0 · 2027-01-01 · Conversor de monedas

- Convierte monedas por liga, invierte el intercambio y consulta la fecha, el volumen y los avisos de baja actividad.
- Conserva la última cotización válida ante errores de red y permite introducir una tasa manual.
- Mantiene visibles los avisos de DPS incompleto en Sets y detecta cambios en la biblioteca desde otra pestaña.

### 0.4.1 · 2027-01-01 · Revisión del comparador de sets

- Despliega una estadística para comparar los aportes por ranura, incluso cuando se compensan entre sí. **Solo cambios** filtra los efectos y aportes individuales.
- Compara efectos de las armas activas y valores de frascos en ambos idiomas. Edita piezas desde la comparación y conserva el set seleccionado al recargar.

### 0.4.0 · 2027-01-01 · Comparación de sets

- Copia A en B o carga dos sets guardados. Cada set conserva sus armas, la pareja activa y los datos del personaje.
- Compara aportes, DPS por mano, requisitos, capacidad de viales, efectos y equipo por ranura. Despliega una estadística para ver sus fuentes.

### 0.3.4 · 2027-01-01 · Revisión del simulador de equipo

- Se suman los atributos y resistencias dobles, se revisa la compatibilidad de armas y se cuentan las ranuras de viales adicionales del equipo activo.
- Puedes pegar sobre una ranura enfocada, abrir el editor desde un conflicto y consultar los valores disponibles junto a sus objetivos.
- Se validan los datos del personaje y los sets guardados. Las importaciones pendientes se descartan al cerrar la ventana.

### 0.3.3 · 2027-01-01 · Cambio de pareja de armas

- Los indicadores cambian al mismo tiempo que las armas. Seleccionar la pareja activa evita actualizaciones innecesarias.

### 0.3.2 · 2027-01-01 · Detalles del equipo

- Los bordes del equipo indican la rareza de cada objeto. Pasa el cursor sobre un objeto equipado o selecciónalo con el teclado para ver sus estadísticas, requisitos, modificadores y DPS de arma.

### 0.3.1 · 2027-01-01 · Distribución de las armas

- La pareja activa ocupa las ranuras grandes interiores. Al cambiar de pareja, las armas alternativas pasan al interior y las anteriores a las ranuras pequeñas de los extremos.

### 0.3.0 · 2027-01-01 · Simulador de equipo

- Crea un equipo con 17 ranuras, dos parejas de armas seleccionables y un tablero común.
- Consulta los aportes del equipo, el DPS por arma, los requisitos y los efectos condicionales. Revisa objetivos de atributos y resistencias.
- Envía piezas desde Objetos, guarda sets con nombre e importa o exporta archivos JSON.

### 0.2.4 · 2026-12-31 · Comparación de modificadores

- Se comparan la recuperación, duración, cargas actuales, capacidad y consumo por uso de los frascos en inglés y español.
- Los efectos con el mismo texto, unidades, condiciones y alcance se alinean aunque cambien los valores. Las diferencias siguen el orden de los números en cada línea.
- La copia avanzada usa el valor de la tirada y conserva la línea original para consultarla.

### 0.2.3 · 2026-12-31 · Comparación por clase

- Se comparan objetos de la misma clase en ambos idiomas. Si las clases difieren, se conservan las dos fichas.

### 0.2.2 · 2026-12-31 · Fichas estables y resultados de DPS

- Las fichas y los resultados de DPS reservan espacio para la imagen y muestran un esqueleto de carga hasta que está lista. Si falla o tarda más de cuatro segundos, se usa un icono de categoría.
- Se añadieron insignias de rareza traducidas, nivel y calidad del objeto, y una animación de entrada que respeta la preferencia de movimiento reducido.
- Se reorganizó el resumen de DPS y se ajustaron las imágenes de armas largas a su marco.

### 0.2.1 · 2026-12-31 · Fichas de objetos y filtros de comparación

- Se añadieron imágenes de las bases, colores de rareza y fichas compactas. Pulsa **Editar** para volver al texto.
- Se añadieron filtros por mejoras, pérdidas y otros cambios, con colores por tipo de daño y resistencia.
- Los rangos elementales inferidos se comparan con sus equivalentes etiquetados. Los modificadores globales quedan fuera de la identificación del daño elemental.

### 0.2.0 · 2026-12-31 · Comparación de objetos

- Compara los objetos A y B en ambos idiomas, fija A, intercambia los objetos y filtra solo los cambios.
- Compara el DPS total y por tipo de daño de las armas, junto con sus rangos de daño, velocidad de ataque y probabilidad de crítico.
- Introduce un precio para B y calcula el coste por cada 10 DPS o por cada punto de resistencia ganado.

### 0.1.0 · 2026-12-31 · Navegación y lectura de objetos

- **Navegación.** Nueva portada en `/poe2-tools/` y rutas independientes para DPS y Objetos. Cada herramienta conserva su borrador durante la sesión.
- **Lector de objetos.** Agrupa propiedades, requisitos y modificadores en inglés y español. Conserva el texto original y distingue los valores ausentes de los que valen cero. Desde DPS se puede enviar un arma a la ficha de referencia A.
- **DPS e historial.** Mejora la identificación del daño elemental y la lectura de rangos decimales. El historial admite hasta 25 armas, evita duplicados y permite deshacer la eliminación de una entrada.
- **Interfaz.** La barra de desplazamiento ya no cambia el ancho de la página. Al cambiar el idioma se reutilizan las filas del historial y las barras de daño.
- **Rendimiento.** Se agrupan las escrituras de borradores y se sirven imágenes adaptadas a la pantalla. GitHub Actions ejecuta las pruebas y la comprobación de tipos en paralelo antes de compilar.

### 0.0.1 · 2026-12-30 · Calculadora de DPS

- Migración a Astro y Tailwind CSS con cálculo de DPS físico, elemental y de caos, validación de armas e historial local.
- Selector de idioma y lectura de estadísticas en inglés y español. El idioma de la interfaz se puede elegir de forma independiente.
- Publicación en GitHub Pages con rutas de recursos adaptadas al subdirectorio del repositorio.

## Desarrollo local

El proyecto usa Astro 7, TypeScript en modo estricto y Tailwind CSS 4 con el plugin de Vite. Requiere Node.js 22.23.4 o posterior y pnpm 12.31.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

El servidor se inicia en segundo plano. Abre [la página local](http://localhost:4321/poe2-tools/) en el navegador. Si Astro elige otro puerto, consulta la dirección con `pnpm astro dev status`.

| Comando | Función |
| --- | --- |
| `pnpm astro dev status` | Consultar el estado del servidor |
| `pnpm astro dev logs` | Leer los registros |
| `pnpm astro dev stop` | Detener el servidor |
| `pnpm check` | Comprobar los archivos Astro y TypeScript |
| `pnpm lint` | Revisar JavaScript, TypeScript y Astro con ESLint y Neostandard |
| `pnpm lint:fix` | Aplicar las correcciones automáticas de ESLint |
| `pnpm update:bases` | Actualizar el catálogo bilingüe de bases desde PoE2DB |
| `pnpm test` | Ejecutar las pruebas de lectura, comparación de objetos y cálculo de DPS |
| `pnpm build` | Generar el sitio estático en `dist/` |
| `pnpm preview` | Revisar la compilación localmente |

El índice de herramientas vive en `src/pages/index.astro`, la calculadora en `src/pages/dps-calc/index.astro` y el comparador en `src/pages/items/index.astro`. Las rutas se definen en `src/lib/routes.ts`. La cabecera, la navegación y la ayuda de cada herramienta se comparten en `src/layouts/Layout.astro`. La paleta y la tipografía se definen en `src/styles/global.css`.

## Uso de DPS

1. Elige **English** o **Español** en la cabecera. La página empieza en inglés y recuerda tu elección en el navegador.
2. Coloca el cursor sobre un arma en Path of Exile 2 y pulsa Ctrl+C. Usa **Pegar** o Ctrl+V para introducir el texto completo en **Datos del arma**. También puedes usar **Ejemplo**.
3. Pulsa **Calcular DPS** o usa Ctrl+Enter (⌘+Enter en Mac). Selecciona una entrada del **Historial** para recuperar el texto y el desglose.

**Limpiar** vacía el formulario y el resultado. La **×** junto a cada arma elimina esa entrada. **Deshacer** permite recuperarla hasta el siguiente cambio del historial. **Borrar historial** elimina todos los cálculos guardados después de confirmar.

Si vuelves a calcular la misma arma, verás el resultado y un aviso de que ya está en el historial. La comparación usa el texto completo del objeto e ignora las diferencias de mayúsculas, espacios y líneas vacías. Dos armas con el mismo nombre y estadísticas distintas se guardan por separado.

## Comparación de objetos

1. En [Objetos](http://localhost:4321/poe2-tools/items/), pega el objeto de referencia en A y pulsa **Analizar A**. También puedes enviar un arma desde DPS con **Abrir en Objetos**. La aplicación pide confirmación para sustituir A y conserva B.
2. Pega un objeto de la misma clase en B y pulsa **Analizar B**. Puedes combinar inglés y español o usar Ctrl+Enter (⌘+Enter en Mac) en cualquiera de los campos.
3. Pulsa **Fijar A** para probar otros candidatos. Suelta A para intercambiar los objetos. Desmarca **Solo cambios** para ver todas las estadísticas.

El módulo `src/lib/comparison.ts` calcula B menos A. Muestra puntos porcentuales para los porcentajes y omite el cambio relativo si A vale cero. Un valor ausente aparece como **Sin dato**. Para dos armas, usa `calculateItem` para comparar el DPS. Si falta daño o velocidad de ataque, las demás estadísticas siguen disponibles.

Si B mejora el DPS total o una resistencia comparable, abre **Coste de la mejora** e introduce el precio y la moneda. La estimación usa el precio de B y la ganancia respecto a A. El precio se borra al cambiar B.

Para efectos sin un identificador conocido, el comparador busca el mismo texto dentro de un idioma y compara los números en orden. Un cambio como `+5 pp / +1 / +2` corresponde a tres valores de la misma línea. Las condiciones, unidades y alcances distintos se mantienen separados.

Cada ficha conserva su texto y estado de análisis en `sessionStorage` durante la sesión del navegador. Al recuperar un cálculo, la aplicación vuelve a calcular el DPS sin añadir una entrada al historial.

El lector `src/lib/item.ts` detecta el idioma mediante `Item Class` o `Clase de objeto`. Conserva las líneas originales y asigna identificadores comunes a los campos reconocidos. Las clases desconocidas se pueden inspeccionar. Las propiedades ausentes se distinguen de las que valen cero.

El [catálogo de objetos de PoE2DB](https://poe2db.tw/es/Items) proporciona los nombres e imágenes de las bases. La aplicación busca el nombre localmente en `src/data/item-bases.json` y solicita solo la imagen correspondiente al CDN de PoE2DB. Las bases desconocidas y las imágenes que no se pueden cargar muestran un icono de categoría. El catálogo se carga bajo demanda y se puede actualizar por separado de la compilación.

El módulo `src/lib/item-text/fields.ts` interpreta campos individuales, incluidos requisitos en una línea y modificadores con intervalos de tirada. Los campos desconocidos conservan su texto para que se puedan mostrar y comparar.

## Simulador de equipo y comparación de sets

Abre [Sets](https://davidvaldiviezo31.github.io/poe2-tools/sets/) y selecciona una ranura. Pega un objeto y pulsa **Equipar** o Ctrl+Enter. También puedes pegar sobre una ranura enfocada para abrir el editor o usar **Abrir en Sets** desde Objetos y elegir el destino. **Set de ejemplo** rellena un tablero vacío.

Pulsa I o II sobre cualquiera de las manos para cambiar de pareja. Las ranuras grandes interiores muestran las armas activas y las pequeñas de los extremos contienen la pareja alternativa. El carcaj requiere un arco y el cinturón determina las ranuras de viales disponibles. Las piezas incompatibles siguen visibles y quedan fuera de los totales. Pulsa cualquier total para consultar los aportes de cada pieza.

**Datos del personaje** comprueba el nivel y los atributos base frente a los requisitos más altos del equipo. Los objetivos de resistencia se calculan sobre los aportes del equipo. Los modificadores locales y los efectos de activación aparecen por separado. El simulador calcula el DPS de cada mano.

Elige **Set A** o **Set B** para editar un equipo. **Copiar A en B** duplica el equipo y el perfil y selecciona B. En **Sets guardados**, pulsa **Cargar A** o **Cargar B** junto al nombre de cada copia. El navegador conserva los dos borradores de forma independiente. Las acciones de importar, exportar y vaciar se aplican al set seleccionado.

**Comparar sets** muestra B menos A. Las diferencias de resistencias se expresan en puntos porcentuales. Si faltan datos de DPS de un arma, la diferencia aparece con un guion. Despliega una estadística para ver los aportes individuales y usa **Solo cambios** para ocultar las filas coincidentes. En **Equipo por ranura**, selecciona una pieza para editarla en A o B. El comparador de `src/lib/gear-comparison.ts` utiliza los resultados del simulador de `src/lib/gear.ts`.

## Conversor de monedas

En [Monedas](https://davidvaldiviezo31.github.io/poe2-tools/currency/), selecciona la liga y el par. Introduce una cantidad con punto o coma decimal. Al invertir el par, el resultado se convierte en la nueva cantidad. La tasa divide el precio de origen en orbes divinos por el del destino. Si falta una cotización, activa **Tasa manual** e indica cuántas unidades de destino recibes por una de origen.

Las peticiones y la caché se gestionan en `src/lib/economy/client.ts`. Las validaciones y los cálculos están en `src/lib/economy/data.ts`. El navegador comparte los datos entre pestañas, espera cinco minutos como mínimo entre peticiones del mismo archivo y muestra la fecha de la última cotización válida si falla la actualización. Los precios son estimaciones basadas en operaciones completadas. [Price data from POE 2 Economy](https://poe2economy.com/) · [Documentación](https://poe2economy.com/developers/)

Para usar una caché compartida entre visitantes, configura `PUBLIC_ECONOMY_BASE_URL` al compilar. El servicio debe exponer `leagues.json` y `<liga>/prices.json` con el formato v1 y permitir el acceso desde el sitio. Por defecto se usa la API pública.

## Cálculo e historial

Para cada tipo de daño, el DPS del arma es `(mínimo + máximo) / 2 × ataques por segundo`. Por ejemplo, un arma con 20–40 de daño físico y 1,5 ataques por segundo tiene 45 de DPS físico. El subtotal elemental suma fuego, frío y rayo. El total suma físico, elemental y caos.

El módulo `src/lib/dps.ts` ofrece `calculate(data)` para texto copiado y `calculateItem(item)` para objetos ya interpretados por `readItem`. Ambos validan la clase de arma, al menos un rango de daño y la estadística `Attacks per Second` o `Ataques por segundo`. Para entradas antiguas sin velocidad de ataque, se conserva la estimación original de un ataque por segundo.

El lector admite rangos decimales, espacios como separadores de miles y las etiquetas `(fire)`, `(cold)` y `(lightning)` o `(fuego)`, `(hielo)` y `(rayo)`. En español admite punto o coma decimal. Cuando faltan las etiquetas, busca modificadores con los mismos valores. Si varios elementos coinciden, el rango se conserva como elemental.

El componente `src/components/Calculator.astro` contiene los resultados y el historial. El módulo `src/lib/history.ts` gestiona la deduplicación, la recuperación y el límite de 25 entradas. El script `src/scripts/calculator.ts` usa la clave `poe2_dps_calculations` de la versión original. El servidor local y GitHub Pages tienen historiales independientes.

## Añadir una herramienta

1. Registra su ruta, icono, textos y ayuda en `src/lib/routes.ts`. La portada y las pestañas se generan a partir de ese registro.
2. Crea la página bajo `src/pages/` con `Layout` y el identificador de la herramienta. Añade sus textos a los catálogos de idiomas.
3. Si acepta objetos, reutiliza `ItemInput.astro` y `bindItemForm` de `src/scripts/item-form.ts` para gestionar el formulario, el portapapeles y el borrador de la sesión.

## Añadir un idioma

1. Crea un catálogo en `src/i18n/` con la estructura de `en.ts` y regístralo en `src/i18n/index.ts`. El selector usa los idiomas registrados y `browser.ts` guarda la preferencia en `poe2_language`.
2. Para reconocer objetos del cliente en ese idioma, crea un archivo en `src/lib/item-text/` con las clases, etiquetas, modificadores y formato decimal. Regístralo en `src/lib/item-text/index.ts`.
3. Añade ejemplos de objeto y arma a `tests/item.test.mjs` y `tests/dps.test.mjs` y ejecuta `pnpm test` y `pnpm check`.

## Roadmap

El [roadmap de PoE2 Tools](ROADMAP.md) recoge las entregas y sus pruebas de aceptación. Las siguientes etapas incluyen un tasador de objetos con POE 2 Economy como fuente principal. La importación de personajes queda pendiente del registro con GGG.

## GitHub Pages

`astro.config.mjs` apunta a `https://davidvaldiviezo31.github.io` con la ruta base `/poe2-tools`. Para enlaces internos y recursos de `public/`, usa `import.meta.env.BASE_URL` como prefijo.

El [flujo de publicación](.github/workflows/pages.yml) ejecuta ESLint, la comprobación de tipos y las pruebas en paralelo. Las tres validaciones deben pasar antes de compilar y publicar. Se ejecuta en cada envío a `main` o al iniciarlo manualmente desde **Actions**. Para habilitarlo, selecciona **GitHub Actions** en **Settings → Pages → Build and deployment → Source**.

Si cambias de repositorio, ajusta `site` al dominio de GitHub Pages y `base` al nombre del repositorio precedido por `/` antes de publicar.
