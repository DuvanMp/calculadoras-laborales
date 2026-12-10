import { campoPesos, botonCompartir, hoyISO } from './comun.js'
import { vacaciones, pesos } from './calculos.js'
import { vigente } from './datos.js'

const $ = (id) => document.getElementById(id)
let salario = vigente().smmlv
let r = null
const fmt = (n) => String(n).replace('.', ',')

function calcular() {
  const ing = $('ingreso').value
  const cor = $('corte').value
  const disf = Number($('disfrutados').value.replace(',', '.').replace(/[^\d.]/g, '')) || 0
  if (!ing || !cor || cor < ing) {
    r = vacaciones(salario, '2000-01-01', '2000-01-01', 0)
    r.diasTrab = 0; r.causados = 0; r.pendientes = 0; r.valor = 0; r.maxCompensable = 0
  } else {
    r = vacaciones(salario, ing, cor, disf)
  }
  $('valor').textContent = pesos(r.valor)
  $('r-trab').textContent = r.diasTrab
  $('r-caus').textContent = fmt(r.causados)
  $('r-pend').textContent = fmt(r.pendientes)
  $('r-dia').textContent = pesos(r.valorDia)
  $('r-comp').textContent = `${fmt(r.maxCompensable)} días`
  $('r-nota').textContent = cor && ing && cor < ing ? 'La fecha final debe ser posterior a la de ingreso.' : 'Sin auxilio de transporte. Días contados en base 360.'
}

const set = campoPesos($('salario'), (n) => { salario = n; calcular() })
const hoy = hoyISO()
$('ingreso').value = `${hoy.slice(0, 4)}-01-01`
$('corte').value = hoy
;['ingreso', 'corte'].forEach((id) => $(id).addEventListener('change', calcular))
$('disfrutados').addEventListener('input', calcular)
set(vigente().smmlv)

botonCompartir($('share'), () => `Tengo ${fmt(r.pendientes)} días de vacaciones pendientes, equivalentes a ${pesos(r.valor)}. Calcula los tuyos:`)
