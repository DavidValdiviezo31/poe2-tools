# Calculadora de DPS de armas para Path of Exile 2

El objetivo es que puedas copiar un arma del juego, pegar sus estadísticas y decidir si merece la pena cambiar la que llevas equipada. La primera versión ofrece el cálculo por tipo de daño y un historial local. Esta nueva versión parte de una portada en español y un entorno de desarrollo listo para migrar esas funciones.

[Calculadora original](https://marantle.github.io/poe2-item-dps/) · [Código original](https://github.com/Marantle/poe2-item-dps)

## Desarrollo local

El proyecto usa Astro 7, TypeScript en modo estricto y Tailwind CSS 4 con el plugin de Vite. Requiere Node.js 22.23.4 o posterior y pnpm 12.31.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

El servidor se inicia en segundo plano. Abre [la página local](http://localhost:4321/poe2-item-dps/) en el navegador. Si Astro elige otro puerto, consulta la dirección con `pnpm astro dev status`.

| Comando | Función |
| --- | --- |
| `pnpm astro dev status` | Consultar el estado del servidor |
| `pnpm astro dev logs` | Leer los registros |
| `pnpm astro dev stop` | Detener el servidor |
| `pnpm check` | Comprobar los archivos Astro y TypeScript |
| `pnpm build` | Generar el sitio estático en `dist/` |
| `pnpm preview` | Revisar la compilación localmente |

La portada vive en `src/pages/index.astro` y el documento común en `src/layouts/Layout.astro`. La paleta y la tipografía se definen en `src/styles/global.css`. El diseño usa fondo oscuro, texto claro, títulos con serifa y acentos dorados inspirados en PoE2.

## Primera etapa de la migración

- [ ] Recuperar el flujo de copiar el arma con Ctrl+C, pegar el texto, calcular y limpiar la entrada.
- [ ] Extraer los rangos de daño y los ataques por segundo. Mostrar qué dato falta cuando el texto está incompleto.
- [ ] Calcular el DPS físico, de fuego, frío, rayo y caos. Mostrar el subtotal elemental y el total.
- [ ] Recuperar el historial del navegador, permitir volver a cargar un arma y borrar el historial. Revisar la compatibilidad con la clave `poe2_dps_calculations` de la versión original.
- [ ] Verificar los cálculos con ejemplos de armas reales y probar el flujo en móvil y con teclado.

Para cada tipo de daño, el DPS del arma es `(mínimo + máximo) / 2 × ataques por segundo`. Por ejemplo, un arma con 20–40 de daño físico y 1,5 ataques por segundo tiene 45 de DPS físico. El subtotal elemental suma fuego, frío y rayo. El total suma físico, elemental y caos.

## Ideas para futuras versiones

| Función | Qué permitiría hacer |
| --- | --- |
| Comparador de armas | Fijar el arma equipada y comparar varias candidatas por DPS total y por tipo, con diferencias absolutas y porcentuales. |
| Simulador de mejoras | Editar una copia del arma para ver cuánto aporta una runa, un modificador de daño o un cambio de velocidad. |
| Biblioteca personal | Etiquetar armas por personaje o liga, ordenar por DPS y exportar o importar la colección. |
| Comparación de precios | Introducir precios en la misma moneda y calcular el coste por punto de DPS ganado. |
| Enlaces compartibles | Compartir una comparación mediante una URL que contenga solo los datos elegidos. |
| Idiomas | Reconocer el texto de objetos en inglés y español con independencia del idioma de la interfaz. |
| DPS de habilidades | Estimar el daño de una habilidad con sus multiplicadores, críticos y resistencias del objetivo. Mostrar los supuestos junto al resultado. |

Para facilitar la comparación y la simulación, conviene mantener la lectura del texto, las fórmulas y el almacenamiento en módulos TypeScript independientes de la interfaz. El navegador puede ejecutar los cálculos y guardar el historial en un sitio estático.

## GitHub Pages

`astro.config.mjs` apunta a `https://marantle.github.io` con la ruta base `/poe2-item-dps`. Para enlaces internos y recursos de `public/`, usa `import.meta.env.BASE_URL` como prefijo.

El [flujo de publicación](.github/workflows/pages.yml) comprueba el proyecto, compila y publica en cada envío a `main` o al ejecutarlo manualmente desde **Actions**. Para habilitarlo, selecciona **GitHub Actions** en **Settings → Pages → Build and deployment → Source**.

**La primera publicación en el repositorio original sustituirá la calculadora pública por el contenido de esta versión.** Para probar la portada en otro repositorio, ajusta `site` y `base` antes de publicar.
