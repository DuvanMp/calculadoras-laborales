import { campoPesos, botonCompartir, hoyISO } from './comun.js'
import { horasExtras, periodoHE, PERIODOS_HE, TIPOS_HE, pesos } from './calculos.js'
import { vigente } from './datos.js'

const $ = (id) => document.getElementById(id)
let salario = vigente().smmlv
let r = null

const leerHoras = (txt) => {
  const n = Number(String(txt).replace(',', '.').replace(/[^\d.]/g, ''))
  return Number.isFinite(n) ? Math.min(n, 999) : 0
}

function calcular() {
  const horas = Object.fromEntries(TIPOS_HE.map((t) => [t.id, leerHoras($(`h-${t.id}`).value)]))
  r = horasExtras(salario, horas, $('periodo').value)
  $('valor').textContent = pesos(r.total)
  $('detalle').innerHTML =
    `<div><dt>Valor de la hora ordinaria</dt><dd>${pesos(r.valorHora)}</dd></div>` +
    r.filas.map((f) =>
      `<div><dt>${f.nombre} (+${Math.round(f.pct * 100)} %)</dt><dd>${f.horas ? `${f.horas} h · ${pesos(f.total)}` : `${pesos(f.valorHoraTipo)} por hora`}</dd></div>`
    ).join('')
  $('r-nota').textContent =
    `Divisor ${r.divisor} horas al mes y recargo dominical del ${Math.round(r.dominical * 100)} %. Sin auxilio de transporte.`
}

const set = campoPesos($('salario'), (n) => { salario = n; calcular() })
$('periodo').value = periodoHE(hoyISO())
$('periodo').addEventListener('change', calcular)
TIPOS_HE.forEach((t) => $(`h-${t.id}`).addEventListener('input', calcular))
set(vigente().smmlv)

botonCompartir($('share'), () => `Mis horas extras y recargos suman ${pesos(r.total)}. Calcula las tuyas:`)
