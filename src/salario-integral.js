import { campoPesos, botonCompartir } from './comun.js'
import { salarioIntegral, pesos } from './calculos.js'
import { vigente } from './datos.js'

const v = vigente()
const $ = (id) => document.getElementById(id)
let salario = 13 * v.smmlv
let r = null

function calcular() {
  r = salarioIntegral(salario, v)
  $('valor').textContent = pesos(r.neto)
  $('r-min').textContent = pesos(r.minimo)
  $('r-ibc').textContent = pesos(r.ibc)
  $('r-salud').textContent = pesos(r.salud)
  $('r-pension').textContent = pesos(r.pension)
  $('r-fsp').textContent = pesos(r.fsp)
  $('r-base').textContent = pesos(r.salarioBase)
  $('r-nota').textContent = r.cumpleMinimo
    ? 'Cumple el mínimo legal para pactar salario integral.'
    : `Atención: está por debajo del mínimo legal. Le faltan ${pesos(r.minimo - salario)} para poder pactarse como integral.`
}

const set = campoPesos($('salario'), (n) => { salario = n; calcular() })
set(13 * v.smmlv)

botonCompartir($('share'), () => `Con salario integral de ${pesos(salario)} me llegarían ${pesos(r.neto)} al mes. Calcula el tuyo:`)
