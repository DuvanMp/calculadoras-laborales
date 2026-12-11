import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'

// Nombre del sitio y páginas. Al agregar una calculadora, súmala aquí.
const SITE = 'Calculadoras Colombia'
const PAGES = [
  { path: '/', file: 'index.html', label: 'Inicio' },
  { path: '/festivos/', file: 'festivos/index.html', group: 'laboral', label: 'Festivos' },
  { path: '/salario-neto/', file: 'salario-neto/index.html', group: 'laboral', label: 'Salario neto' },
  { path: '/horas-extras/', file: 'horas-extras/index.html', group: 'laboral', label: 'Horas extras' },
  { path: '/prima/', file: 'prima/index.html', group: 'laboral', label: 'Prima' },
  { path: '/vacaciones/', file: 'vacaciones/index.html', group: 'laboral', label: 'Vacaciones' },
  { path: '/incapacidad/', file: 'incapacidad/index.html', group: 'laboral', label: 'Incapacidad' },
  { path: '/cesantias/', file: 'cesantias/index.html', group: 'laboral', label: 'Cesantías' },
  { path: '/intereses-cesantias/', file: 'intereses-cesantias/index.html', group: 'laboral', label: 'Intereses de cesantías' },
  { path: '/salario-integral/', file: 'salario-integral/index.html', group: 'laboral', label: 'Salario integral' },
  { path: '/retencion-fuente/', file: 'retencion-fuente/index.html', group: 'laboral', label: 'Retención en la fuente' },
  { path: '/liquidacion/', file: 'liquidacion/index.html', group: 'laboral', label: 'Liquidación' },
  { path: '/interes-compuesto/', file: 'interes-compuesto/index.html', group: 'finanzas', label: 'Interés compuesto' },
  { path: '/cdt/', file: 'cdt/index.html', group: 'finanzas', label: 'CDT' },
  { path: '/prestamo/', file: 'prestamo/index.html', group: 'finanzas', label: 'Préstamos' },
  { path: '/meta-de-ahorro/', file: 'meta-de-ahorro/index.html', group: 'finanzas', label: 'Meta de ahorro' },
  { path: '/privacidad/', file: 'privacidad/index.html', label: 'Privacidad', legal: true },
  { path: '/terminos/', file: 'terminos/index.html', label: 'Términos', legal: true },
  { path: '/contacto/', file: 'contacto/index.html', label: 'Contacto', legal: true },
]

// Dominio público: en Vercel se toma solo; con dominio propio, cámbialo aquí.
const SITE_URL = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://example.com')

const GROUPS = [
  { id: 'laboral', label: 'Laborales' },
  { id: 'finanzas', label: 'Finanzas' },
]

const header = (current) => `
<header class="top">
  <div class="wrap top-inner">
    <a class="logo" href="/"><b>$</b>${SITE}</a>
    <nav class="menu" aria-label="Calculadoras">
      ${GROUPS.map((g) => {
        const items = PAGES.filter((p) => p.group === g.id)
        const active = items.some((p) => p.path === current)
        return `<details class="dd${active ? ' has-current' : ''}"><summary>${g.label}</summary><div class="dd-list">${items.map((p) => `<a href="${p.path}"${p.path === current ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}</div></details>`
      }).join('')}
    </nav>
  </div>
  <script>
    (function () {
      var all = document.querySelectorAll('.dd');
      all.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; }); }); });
      if (window.matchMedia('(hover: hover) and (min-width: 721px)').matches) { all.forEach(function (d) { d.addEventListener('mouseenter', function () { all.forEach(function (o) { o.open = (o === d); }); }); d.addEventListener('mouseleave', function () { d.open = false; }); }); }
      document.addEventListener('click', function (e) { all.forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
    })();
  </script>
</header>`

const footer = `
<footer class="wrap foot">
  <p><strong>Importante:</strong> los resultados son una estimación de referencia según la legislación laboral colombiana vigente. No reemplazan la asesoría de un contador o abogado laboral.</p>
  <p>Valores 2026: salario mínimo $1.750.905 (Decreto 1469 de 2025) y auxilio de transporte $249.095 (Decreto 1470 de 2025).</p>
  <p class="legal-links">${PAGES.filter((p) => p.legal).map((p) => `<a href="${p.path}">${p.label}</a>`).join(' · ')}</p>
  <p>Hecho por <a href="https://www.digitalmasters.online" target="_blank" rel="noopener">Duvan Martínez</a></p>
</footer>`

// Nombre del sitio para Google (en vez de "Vercel") y vista previa al compartir
const SITE_NAME = 'Calculadoras Colombia'
const seo = (page) => {
  const og = `<meta property="og:site_name" content="${SITE_NAME}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="es_CO" />
<meta property="og:url" content="${SITE_URL}${page.path}" />`
  if (page.path !== '/') return og
  const data = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: SITE, url: `${SITE_URL}/` }
  return `${og}\n<script type="application/ld+json">${JSON.stringify(data)}</script>`
}

// Cloudflare Web Analytics (sin cookies). El token es público: identifica el sitio, no da acceso.
const analytics = `
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a974def770d04b6a95dc883e6ae26cc0"}'></script>`

export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(PAGES.map((p) => [p.file.replace('/index.html', '') || 'index', resolve(__dirname, p.file)])),
    },
  },
  plugins: [
    {
      name: 'layout-y-seo',
      transformIndexHtml(html, ctx) {
        const page = PAGES.find((p) => ctx.path === `/${p.file}` || ctx.path === p.path) || PAGES[0]
        return html
          .replace('<!--HEADER-->', header(page.path))
          .replace('<!--FOOTER-->', footer)
          .replace('</head>', `<link rel="canonical" href="${SITE_URL}${page.path}" />\n${seo(page)}\n${analytics}\n</head>`)
      },
      closeBundle() {
        const today = new Date().toISOString().slice(0, 10)
        const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')
        writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
        writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
      },
    },
  ],
})
