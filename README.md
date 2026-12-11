# Calculadoras Laborales Colombia

Sitio estático con herramientas gratuitas para trabajadores en Colombia:

- `/salario-neto/` — salario neto mensual (salud, pensión, fondo de solidaridad, auxilio de transporte)
- `/prima/` — prima de servicios por semestre
- `/cesantias/` — cesantías e intereses del 12 %
- `/liquidacion/` — liquidación de contrato (cesantías, intereses, prima, vacaciones e indemnización art. 64 CST)
- `/interes-compuesto/` — interés compuesto con aportes mensuales (gráfico y tabla por año)
- `/cdt/` — simulador de CDT con retención en la fuente
- `/prestamo/` — cuota fija y tabla de amortización (tasa E.A. o M.V.)
- `/meta-de-ahorro/` — aporte mensual para llegar a una meta
- `/festivos/` — próximo festivo, puentes y calendario (calculado con la Ley Emiliani, sirve para cualquier año)

Cada herramienta es una página HTML independiente, con su propio título y descripción, lo que ayuda a que Google la encuentre.

## Actualizar cada año

En enero, cuando salgan los decretos, cambia `src/datos.js` (salario mínimo y auxilio de transporte) y `ANIO_VIGENTE`. Revisa también los textos con valores en los `.html` y en `vite.config.js` (pie de página).

## Desarrollo

```bash
npm install
npm run dev     # servidor local
npm test        # pruebas de las fórmulas
npm run build   # genera dist/ con sitemap.xml y robots.txt
```

## Publicar y medir visitas

1. Sube el repositorio a GitHub e impórtalo en Vercel (detecta Vite solo).
2. En Vercel: proyecto → **Analytics** → **Enable**. El script ya está incluido en todas las páginas.
3. Registra el sitio en Google Search Console y envía `/sitemap.xml`.

Mientras esté en el plan gratis de Vercel, **no agregues publicidad** (es solo para uso no comercial).

Con dominio propio: define la variable `SITE_URL` (por ejemplo `https://tudominio.com`) para que el sitemap y las URL canónicas usen ese dominio.

### Subdominio `herramientas.digitalmasters.online`

1. En Vercel: este proyecto → **Settings → Domains → Add** → `herramientas.digitalmasters.online`.
2. En GoDaddy (DNS de `digitalmasters.online`): crear el registro **CNAME** `herramientas` con el valor que muestre Vercel.
3. Cuando el dominio esté en "Valid Configuration", definir en Vercel la variable `SITE_URL=https://herramientas.digitalmasters.online` y redesplegar. No definirla antes: las URL canónicas apuntarían a un dominio que todavía no responde.
4. Agregar el sitio como propiedad en Google Search Console y enviar `/sitemap.xml`.

## Agregar una calculadora

1. Crea la carpeta con su `index.html` (copia una existente).
2. Agrega su lógica en `src/calculos.js` y una prueba en `src/test.mjs`.
3. Súmala a la lista `PAGES` en `vite.config.js` (menú, sitemap y build).


## Publicar en Cloudflare Pages (hosting actual)

- Proyecto `calculadoras-laborales` en Cloudflare Pages, conectado a este repositorio (rama `main`). Cada `git push` compila y publica solo.
- Build: `npm run build`. Salida: `dist`.
- Variable `SITE_URL` (Settings → Variables and secrets): ahora `https://calculadoras-laborales.pages.dev`; cuando el subdominio esté activo, cambiarla a `https://herramientas.digitalmasters.online` y volver a desplegar.
- Dominio: CNAME `herramientas` → `calculadoras-laborales.pages.dev` en el DNS de GoDaddy.
- Visitas: Cloudflare Web Analytics (panel de Cloudflare → Observability → Analytics → Web analytics, sitio `herramientas.digitalmasters.online`). El script está en `vite.config.js`. Ya no se usa Vercel Analytics.
