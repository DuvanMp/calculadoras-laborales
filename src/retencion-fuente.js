import { campoPesos, botonCompartir } from './comun.js'
import { retencionSalarios, pesos } from './calculos.js'
import { vigente } from './datos.js'

const v = vigente()
const $ = (id) => document.getElementById(id)
const est = { salario: 8000000, vivienda: 0, prepagada: 0, voluntarios: 0 }
let r = null

function calcular() {
  r = retencionSalarios(est.salario, { dependientes: $('dep').value === '1', vivienda: est.vivienda, prepagada: est.prepagada, voluntarios: est.voluntarios }, v)
  $('valor').textContent = pesos(r.retencion)
  const filas = [
    ['Salud, pensión y fondo de solidaridad', r.salud + r.pension + r.fsp],
    ['Ingreso después de aportes', r.subtotal],
    ['Deducciones (dependientes, vivienda, prepagada)', r.deducciones],
    ['Aportes voluntarios', r.afc],
    ['Renta exenta del 25 %', r.rentaExenta25],
    ['Beneficios aplicados (límite 40 %)', r.aplicado],
    ['Base gravable', r.base],
  ]
  $('detalle').innerHTML = filas.map(([k, val]) => `<div><dt>${k}</dt><dd>${pesos(val)}</dd></div>`).join('') +
    `<div><dt>Base en UVT</dt><dd>${String(r.baseUVT).replace('.', ',')}</dd></div>`
  $('r-nota').textContent = r.retencion === 0
    ? `Tu base gravable no supera las 95 UVT (${pesos(95 * v.uvt)}), por eso no hay retención.`
    : `UVT 2026: ${pesos(v.uvt)}. Valor aproximado, redondeado a miles.`
}

campoPesos($('salario'), (n) => { est.salario = n; calcular() })(est.salario)
campoPesos($('vivienda'), (n) => { est.vivienda = n; calcular() })
campoPesos($('prepagada'), (n) => { est.prepagada = n; calcular() })
campoPesos($('voluntarios'), (n) => { est.voluntarios = n; calcular() })
$('dep').addEventListener('change', calcular)
calcular()

botonCompartir($('share'), () => `Mi retención en la fuente estimada es ${pesos(r.retencion)} al mes. Calcula la tuya:`)
