import { campoPesos, botonCompartir } from './comun.js'
import { pesos } from './calculos.js'
import { cdt } from './finanzas.js'

const $ = (id) => document.getElementById(id)
const dec = (id) => parseFloat(String($(id).value).replace(',', '.')) || 0
let monto = 10000000
let r = null

function calcular() {
  r = cdt({ monto, tasaEA: dec('tasa') / 100, dias: dec('dias'), retencion: dec('retencion') / 100 })
  $('total').textContent = pesos(r.final)
  $('r-neto').textContent = pesos(r.neto)
  $('r-bruto').textContent = pesos(r.bruto)
  $('r-ret').textContent = `− ${pesos(r.retencion)}`
  $('r-ea').textContent = `${(r.eaNeta * 100).toLocaleString('es-CO', { maximumFractionDigits: 2 })} %`
  $('r-mes').textContent = pesos(r.porMes)
}

campoPesos($('monto'), (n) => { monto = n; if (r) calcular() })(10000000)
for (const id of ['tasa', 'dias', 'retencion']) $(id).addEventListener('input', calcular)
document.querySelectorAll('[data-dias]').forEach((b) => b.addEventListener('click', () => { $('dias').value = b.dataset.dias; calcular() }))
calcular()

botonCompartir($('share'), () =>
  `Mi CDT de ${pesos(monto)} me deja ${pesos(r.neto)} de intereses netos. Calcula el tuyo:`
)
