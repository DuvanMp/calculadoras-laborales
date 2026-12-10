import { campoPesos, botonCompartir } from './comun.js'
import { incapacidad, pesos } from './calculos.js'
import { vigente } from './datos.js'

const v = vigente()
const $ = (id) => document.getElementById(id)
let salario = v.smmlv
let r = null

function calcular() {
  const dias = Math.min(Number($('dias').value.replace(/[^\d]/g, '')) || 0, 540)
  const origen = $('origen').value
  $('f-emp').style.display = origen === 'comun' ? '' : 'none'
  r = incapacidad(salario, dias, { origen, empleador100: $('emp').value === '1' }, v)
  $('valor').textContent = pesos(r.total)
  $('detalle').innerHTML = r.filas.map((f) =>
    `<div><dt>${f.quien} · ${f.dias} ${f.dias === 1 ? 'día' : 'días'} (${f.desde === f.hasta ? 'día ' + f.desde : `días ${f.desde} a ${Math.min(f.hasta, f.desde + f.dias - 1)}`})</dt><dd>${pesos(f.valor)}</dd></div>`
  ).join('') +
    (r.diferencia > 0 ? `<div><dt>Diferencia frente a tu salario normal</dt><dd>−${pesos(r.diferencia)}</dd></div>` : '')
  $('r-nota').textContent = r.filas.some((f) => f.alMinimo)
    ? 'Algunos días se pagan al salario mínimo diario, que es el piso legal.'
    : `Cada día se calcula sobre ${pesos(salario / 30)} de salario diario.`
}

const set = campoPesos($('salario'), (n) => { salario = n; calcular() })
$('dias').addEventListener('input', calcular)
$('origen').addEventListener('change', calcular)
$('emp').addEventListener('change', calcular)
set(v.smmlv)

botonCompartir($('share'), () => `Mi incapacidad me pagaría ${pesos(r.total)}. Calcula la tuya:`)
