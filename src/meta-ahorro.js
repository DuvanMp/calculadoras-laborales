import { campoPesos, botonCompartir } from './comun.js'
import { pesos } from './calculos.js'
import { metaAhorro } from './finanzas.js'

const $ = (id) => document.getElementById(id)
const dec = (id) => parseFloat(String($(id).value).replace(',', '.')) || 0
let meta = 30000000
let inicial = 2000000
let r = null

function calcular() {
  r = metaAhorro({ meta, inicial, anos: dec('anos'), tasaEA: dec('tasa') / 100 })
  $('total').textContent = pesos(r.mensual)
  $('r-aportado').textContent = pesos(r.aportado)
  $('r-int').textContent = pesos(r.intereses)
  $('r-sin').textContent = pesos(r.sinIntereses)
  $('r-meses').textContent = `${r.meses}`
  $('r-nota').textContent = r.mensual === 0
    ? 'Con lo que ya tienes ahorrado y los intereses alcanzas la meta sin aportar más.'
    : `Ahorrando ${pesos(r.mensual)} cada mes durante ${r.meses} meses llegarías a ${pesos(meta)}.`
}

campoPesos($('meta'), (n) => { meta = n; if (r) calcular() })(30000000)
campoPesos($('inicial'), (n) => { inicial = n; if (r) calcular() })(2000000)
for (const id of ['anos', 'tasa']) $(id).addEventListener('input', calcular)
calcular()

botonCompartir($('share'), () =>
  `Para reunir ${pesos(meta)} necesito ahorrar ${pesos(r.mensual)} al mes. Calcula tu meta:`
)
