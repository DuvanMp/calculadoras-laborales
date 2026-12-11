import { campoPesos, botonCompartir } from './comun.js'
import { pesos } from './calculos.js'
import { prestamo } from './finanzas.js'

const $ = (id) => document.getElementById(id)
const dec = (id) => parseFloat(String($(id).value).replace(',', '.')) || 0
const pct = (x, d = 2) => `${(x * 100).toLocaleString('es-CO', { maximumFractionDigits: d })} %`
let monto = 20000000
let r = null

function calcular() {
  r = prestamo({ monto, tasa: dec('tasa') / 100, tipo: $('tipo').value, meses: dec('meses') })
  $('total').textContent = pesos(r.cuota)
  $('r-total').textContent = pesos(r.total)
  $('r-int').textContent = pesos(r.intereses)
  $('r-mv').textContent = pct(r.tasaMensual, 3)
  $('r-ea').textContent = pct(r.tasaEA)
  $('tabla').innerHTML = r.tabla.map((f) =>
    `<tr><td>${f.mes}</td><td>${pesos(f.cuota)}</td><td>${pesos(f.interes)}</td><td>${pesos(f.capital)}</td><td>${pesos(f.saldo)}</td></tr>`).join('')
}

campoPesos($('monto'), (n) => { monto = n; if (r) calcular() })(20000000)
for (const id of ['tasa', 'meses']) $(id).addEventListener('input', calcular)
$('tipo').addEventListener('change', calcular)
document.querySelectorAll('[data-meses]').forEach((b) => b.addEventListener('click', () => { $('meses').value = b.dataset.meses; calcular() }))
calcular()

botonCompartir($('share'), () =>
  `Un préstamo de ${pesos(monto)} me queda en cuotas de ${pesos(r.cuota)}. Calcula el tuyo:`
)
