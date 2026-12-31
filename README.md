# Calculadora de DPS de armas para Path of Exile 2

La calculadora muestra el daño por segundo del arma y guarda hasta 25 entradas distintas en el navegador. La interfaz y el lector de armas admiten inglés y español de forma independiente.

[Calculadora en GitHub Pages](https://davidvaldiviezo31.github.io/poe2_dps-calc/) · [Calculadora original](https://marantle.github.io/poe2-item-dps/) · [Código original](https://github.com/Marantle/poe2-item-dps)

## Desarrollo local

El proyecto usa Astro 7, TypeScript en modo estricto y Tailwind CSS 4 con el plugin de Vite. Requiere Node.js 22.23.4 o posterior y pnpm 12.31.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

El servidor se inicia en segundo plano. Abre [la página local](http://localhost:4321/poe2_dps-calc/) en el navegador. Si Astro elige otro puerto, consulta la dirección con `pnpm astro dev status`.

| Comando | Función |
| --- | --- |
| `pnpm astro dev status` | Consultar el estado del servidor |
| `pnpm astro dev logs` | Leer los registros |
| `pnpm astro dev stop` | Detener el servidor |
| `pnpm check` | Comprobar los archivos Astro y TypeScript |
| `pnpm test` | Ejecutar las pruebas de cálculo y validación de armas |
| `pnpm build` | Generar el sitio estático en `dist/` |
| `pnpm preview` | Revisar la compilación localmente |

La portada vive en `src/pages/index.astro` y el documento común en `src/layouts/Layout.astro`. La paleta y la tipografía se definen en `src/styles/global.css`. El diseño usa fondo oscuro, texto claro, títulos con serifa y acentos dorados inspirados en PoE2.

## Uso

1. Elige **English** o **Español** en la cabecera. La página empieza en inglés y recuerda tu elección en el navegador.
2. Coloca el cursor sobre un arma en Path of Exile 2 y pulsa Ctrl+C. Usa **Pegar** o Ctrl+V para introducir el texto completo en **Datos del arma**. También puedes usar **Ejemplo**.
3. Pulsa **Calcular DPS** o usa Ctrl+Enter (⌘+Enter en Mac). Selecciona una entrada del **Historial** para recuperar el texto y el desglose.

**Limpiar** vacía el formulario y el resultado. La **×** junto a cada arma elimina esa entrada. **Deshacer** permite recuperarla hasta el siguiente cambio del historial. **Borrar historial** elimina todos los cálculos guardados después de confirmar.

Si vuelves a calcular la misma arma, verás el resultado y un aviso de que ya está en el historial. La comparación usa el texto completo del objeto e ignora las diferencias de mayúsculas, espacios y líneas vacías. Dos armas con el mismo nombre y estadísticas distintas se guardan por separado.

## Cálculo e historial

Para cada tipo de daño, el DPS del arma es `(mínimo + máximo) / 2 × ataques por segundo`. Por ejemplo, un arma con 20–40 de daño físico y 1,5 ataques por segundo tiene 45 de DPS físico. El subtotal elemental suma fuego, frío y rayo. El total suma físico, elemental y caos.

El módulo `src/lib/dps.ts` identifica el idioma del objeto mediante `Item Class` o `Clase de objeto` y valida la clase de arma. Aplica el mismo filtro al recuperar el historial. El arma debe tener al menos un rango de daño y la estadística `Attacks per Second` o `Ataques por segundo`. Para entradas antiguas sin velocidad de ataque, se conserva la estimación original de un ataque por segundo.

El lector admite rangos decimales y las etiquetas `(fire)`, `(cold)` y `(lightning)` o `(fuego)`, `(hielo)` y `(rayo)`. En español admite punto o coma decimal. Cuando faltan las etiquetas, busca modificadores con los mismos valores. Los rangos sin identificar se incluyen en el subtotal elemental.

El componente `src/components/Calculator.astro` contiene el formulario y los resultados. El script `src/scripts/calculator.ts` lee la clave `poe2_dps_calculations` de la versión original y recalcula cada entrada a partir del texto del arma. El historial se comparte entre páginas del mismo origen en el mismo navegador. El servidor local y GitHub Pages tienen historiales independientes.

## Añadir un idioma

1. Crea un catálogo en `src/i18n/` con la estructura de `en.ts` y regístralo en `src/i18n/index.ts`. El selector usa los idiomas registrados y `browser.ts` guarda la preferencia en `poe2_language`.
2. Para reconocer armas del cliente en ese idioma, crea un archivo en `src/lib/weapon-text/` con las clases, etiquetas, modificadores y formato decimal. Regístralo en `src/lib/weapon-text/index.ts`.
3. Añade un ejemplo de arma a las pruebas de `tests/dps.test.mjs` y ejecuta `pnpm test` y `pnpm check`.

## Ideas para futuras versiones

| Función | Qué permitiría hacer |
| --- | --- |
| Comparador de armas | Fijar el arma equipada y comparar varias candidatas por DPS total y por tipo, con diferencias absolutas y porcentuales. |
| Simulador de mejoras | Editar una copia del arma para ver cuánto aporta una runa, un modificador de daño o un cambio de velocidad. |
| Biblioteca personal | Etiquetar armas por personaje o liga, ordenar por DPS y exportar o importar la colección. |
| Comparación de precios | Introducir precios en la misma moneda y calcular el coste por punto de DPS ganado. |
| Enlaces compartibles | Compartir una comparación mediante una URL que contenga solo los datos elegidos. |
| DPS de habilidades | Estimar el daño de una habilidad con sus multiplicadores, críticos y resistencias del objetivo. Mostrar los supuestos junto al resultado. |

## GitHub Pages

`astro.config.mjs` apunta a `https://davidvaldiviezo31.github.io` con la ruta base `/poe2_dps-calc`. Para enlaces internos y recursos de `public/`, usa `import.meta.env.BASE_URL` como prefijo.

El [flujo de publicación](.github/workflows/pages.yml) comprueba el proyecto, ejecuta las pruebas, compila y publica en cada envío a `main` o al ejecutarlo manualmente desde **Actions**. Para habilitarlo, selecciona **GitHub Actions** en **Settings → Pages → Build and deployment → Source**.

Si cambias de repositorio, ajusta `site` al dominio de GitHub Pages y `base` al nombre del repositorio precedido por `/` antes de publicar.
