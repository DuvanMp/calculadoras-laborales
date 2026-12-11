import { campoPesos, botonCompartir } from './comun.js'
import { pesos } from './calculos.js'
import { interesCompuesto } from './finanzas.js'

const $ = (id) => document.getElementById(id)
const dec = (id) => parseFloat(String($(id).value).replace(',', '.')) || 0
let inicial = 1000000
let aporte = 200000
let r = null

const corto = (v) => {
  if (v >= 1e9) return `${(v / 1e9).toLocaleString('es-CO', { maximumFractionDigits: 1 })} mil M`
  if (v >= 1e6) return `${(v / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
  if (v >= 1e3) return `${Math.round(v / 1e3).toLocaleString('es-CO')} k`
  return String(Math.round(v))
}
const paso = (raw) => {
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)))
  const n = raw / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

// Barras apiladas por año: aportes (abajo) e intereses (arriba)
function grafico(filas) {
  const W = 720, H = 300, m = { t: 12, r: 8, b: 28, l: 64 }
  const iw = W - m.l - m.r, ih = H - m.t - m.b
  const max = Math.max(...filas.map((f) => f.saldo), 1)
  const s = paso(max / 4), tope = Math.ceil(max / s) * s
  const y = (v) => m.t + ih - (v / tope) * ih
  const col = iw / filas.length
  const bw = Math.max(2, Math.min(34, col * 0.62))
  const cada = Math.ceil(filas.length / 12)
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Crecimiento año por año: aportes e intereses">`
  for (let v = 0; v <= tope + 1e-9; v += s) {
    svg += `<line class="eje" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${corto(v)}</text>`
  }
  filas.forEach((f, i) => {
    const cx = m.l + col * (i + 0.5), x0 = cx - bw / 2
    const ya = y(f.aportado), yt = y(f.saldo), rad = Math.min(4, bw / 2)
    svg += `<rect x="${x0}" y="${ya}" width="${bw}" height="${Math.max(0, y(0) - ya)}" class="s1"/>`
    const h = ya - yt - 2
    if (h > 0.5) {
      const rr = Math.min(rad, h)
      svg += `<path class="s2" d="M${x0},${ya - 2} V${yt + rr} Q${x0},${yt} ${x0 + rr},${yt} H${x0 + bw - rr} Q${x0 + bw},${yt} ${x0 + bw},${yt + rr} V${ya - 2} Z"/>`
    }
    if (i % cada === 0 || i === filas.length - 1) svg += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${f.ano}</text>`
    svg += `<rect class="hit" data-i="${i}" x="${cx - col / 2}" y="${m.t}" width="${col}" height="${ih}" fill="transparent"/>`
  })
  svg += '</svg>'
  const box = $('grafico'), tip = $('tip')
  box.querySelector('.plot').innerHTML = svg
  box.querySelectorAll('.hit').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const f = filas[+el.dataset.i]
      tip.innerHTML = `<b>Año ${f.ano}</b>Aportes: ${pesos(f.aportado)}<br>Intereses: ${pesos(f.intereses)}<br><b>Total: ${pesos(f.saldo)}</b>`
      const b = box.getBoundingClientRect()
      let left = e.clientX - b.left + 14
      if (left + 210 > b.width) left = e.clientX - b.left - 220
      tip.style.left = `${left}px`
      tip.style.top = `${e.clientY - b.top - 10}px`
      tip.hidden = false
    })
    el.addEventListener('mouseleave', () => { tip.hidden = true })
  })
}

function calcular() {
  r = interesCompuesto({ inicial, aporte, tasaEA: dec('tasa') / 100, anos: Math.min(60, dec('anos')) })
  $('total').textContent = pesos(r.final)
  $('r-aportado').textContent = pesos(r.aportado)
  $('r-intereses').textContent = pesos(r.intereses)
  $('r-veces').textContent = r.aportado > 0 ? `${(r.final / r.aportado).toLocaleString('es-CO', { maximumFractionDigits: 2 })} veces` : '—'
  grafico(r.porAno)
  $('tabla').innerHTML = r.porAno.map((f) =>
    `<tr><td>${f.ano}</td><td>${pesos(f.aportado)}</td><td>${pesos(f.intereses)}</td><td>${pesos(f.saldo)}</td></tr>`).join('')
}

campoPesos($('inicial'), (n) => { inicial = n; if (r) calcular() })(1000000)
campoPesos($('aporte'), (n) => { aporte = n; if (r) calcular() })(200000)
$('tasa').addEventListener('input', calcular)
$('anos').addEventListener('input', calcular)
calcular()

botonCompartir($('share'), () =>
  `Si invierto ${pesos(aporte)} al mes durante ${dec('anos')} años, tendría ${pesos(r.final)}. Calcula el tuyo:`
)
