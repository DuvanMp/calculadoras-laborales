import { campoPesos, botonCompartir } from './comun.js'
import { interesesCesantias, dias360, pesos } from './calculos.js'
import { vigente, ANIO_VIGENTE } from './datos.js'

const v = vigente()
const $ = (id) => document.getElementById(id)
let salario = v.smmlv
let r = null

function calcular() {
  const dias = $('desde').value && $('hasta').value ? dias360($('desde').value, $('hasta').value) : 0
  r = interesesCesantias(salario, dias, v)
  $('valor').textContent = pesos(r.intereses)
  $('r-ces').textContent = pesos(r.cesantias)
  $('r-base').textContent = pesos(r.base)
  $('r-dias').textContent = `${r.dias} de 360`
  $('r-san').textContent = pesos(r.sancion)
}

$('desde').value = `${ANIO_VIGENTE}-01-01`
$('hasta').value = `${ANIO_VIGENTE}-12-31`
$('desde').addEventListener('change', calcular)
$('hasta').addEventListener('change', calcular)
const set = campoPesos($('salario'), (n) => { salario = n; calcular() })
set(v.smmlv)

botonCompartir($('share'), () => `Mis intereses de cesantías son ${pesos(r.intereses)}. Calcula los tuyos:`)
