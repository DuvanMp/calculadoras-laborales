// Pruebas rápidas: npm test
import assert from 'node:assert/strict'
import { festivos, dias360, salarioNeto, prima, cesantias, fondoSolidaridad } from './calculos.js'
import { VALORES } from './datos.js'

const v = VALORES[2026]

// Festivos 2026 según calendario oficial (Ley Emiliani, Pascua 5 de abril)
const esperado2026 = ['2026-01-01','2026-01-12','2026-03-23','2026-04-02','2026-04-03','2026-05-01','2026-05-18','2026-06-08','2026-06-15','2026-06-29','2026-07-20','2026-08-07','2026-08-17','2026-10-12','2026-11-02','2026-11-16','2026-12-08','2026-12-25']
assert.deepEqual(festivos(2026).map((f) => f.fecha), esperado2026)

// Festivos 2025 (Pascua 20 de abril) — referencia conocida
const esperado2025 = ['2025-01-01','2025-01-06','2025-03-24','2025-04-17','2025-04-18','2025-05-01','2025-06-02','2025-06-23','2025-06-30','2025-07-20','2025-08-07','2025-08-18','2025-10-13','2025-11-03','2025-11-17','2025-12-08','2025-12-25']
assert.deepEqual(festivos(2025).map((f) => f.fecha), esperado2025)

// Días 360
assert.equal(dias360('2026-01-01', '2026-06-30'), 180)
assert.equal(dias360('2026-01-01', '2026-12-31'), 360)
assert.equal(dias360('2026-03-15', '2026-06-30'), 106)
assert.equal(dias360('2026-02-01', '2026-02-28'), 30)

// Salario neto con mínimo: 1.750.905 + 249.095 - 8 % de 1.750.905
const n = salarioNeto(v.smmlv, v)
assert.equal(n.aux, 249095)
assert.equal(n.neto, Math.round(1750905 + 249095 - 1750905 * 0.08))

// Sin auxilio por encima de 2 SMMLV
assert.equal(salarioNeto(4000000, v).aux, 0)
// Fondo de solidaridad desde 4 SMMLV
assert.equal(fondoSolidaridad(4 * v.smmlv, v.smmlv), 0.01)
assert.equal(fondoSolidaridad(4 * v.smmlv - 1, v.smmlv), 0)

// Prima semestre completo con mínimo = medio salario + medio auxilio
assert.equal(prima(v.smmlv, 180, v).valor, Math.round((1750905 + 249095) / 2))
// Cesantías año completo = un salario + auxilio; intereses 12 %
const c = cesantias(v.smmlv, 360, v)
assert.equal(c.cesantias, 2000000)
assert.equal(c.intereses, 240000)

console.log('✓ Todas las pruebas pasaron')

// ── Liquidación ──
{
  const { liquidacion, indemnizacion } = await import('./calculos.js')
  // Indefinido, 3 años y 6 meses, $3.000.000 → 80 días = $8.000.000 (ejemplo conocido)
  const i = indemnizacion({ salario: 3000000, ingreso: '2022-01-01', retiro: '2025-06-30', contrato: 'indefinido' }, v)
  assert.equal(i.dias, 80)
  assert.equal(i.valor, 8000000)
  // Menos de un año: 30 días completos
  assert.equal(indemnizacion({ salario: 3000000, ingreso: '2026-03-01', retiro: '2026-08-31', contrato: 'indefinido' }, v).dias, 30)
  // 10 SMMLV o más: 20 + 15
  assert.equal(indemnizacion({ salario: 10 * v.smmlv, ingreso: '2024-01-01', retiro: '2025-12-30', contrato: 'indefinido' }, v).dias, 35)
  // Fijo: días que faltaban (1 oct a 31 dic = 90)
  assert.equal(indemnizacion({ salario: 3000000, ingreso: '2026-01-01', retiro: '2026-09-30', contrato: 'fijo', finPactado: '2026-12-31' }, v).dias, 90)

  // Renuncia con mínimo, 1 ene a 30 jun 2026, sin vacaciones disfrutadas
  const L = liquidacion({ salario: v.smmlv, ingreso: '2026-01-01', retiro: '2026-06-30', motivo: 'renuncia' }, v)
  assert.equal(L.partes.salario, 2000000)          // mes completo con auxilio
  assert.equal(L.partes.cesantias, 1000000)        // 180 días
  assert.equal(L.partes.intereses, 60000)          // 12 % × 180/360
  assert.equal(L.partes.prima, 1000000)            // semestre completo
  assert.equal(L.partes.vacaciones, Math.round(v.smmlv / 30 * 7.5))
  assert.equal(L.partes.indemnizacion, 0)
  // Retiro en segundo semestre: prima solo desde el 1 de julio
  const L2 = liquidacion({ salario: v.smmlv, ingreso: '2025-03-10', retiro: '2026-08-15', motivo: 'renuncia' }, v)
  assert.equal(L2.dias.prima, 45)
  assert.equal(L2.dias.cesantias, 225)
  assert.equal(L2.dias.mes, 15)
  console.log('✓ Liquidación')
}

// ── Horas extras y recargos ──
{
  const { horasExtras, periodoHE } = await import('./calculos.js')
  assert.equal(periodoHE('2026-03-01'), 'p1')
  assert.equal(periodoHE('2026-07-10'), 'p2')
  assert.equal(periodoHE('2026-12-10'), 'p3')
  assert.equal(periodoHE('2027-07-01'), 'p4')
  const h = (o, p) => horasExtras(v.smmlv, o, p)
  const near = (a, b) => assert.ok(Math.abs(a - b) <= 1, `${a} vs ${b}`)
  // Mínimo 2026 con divisor 210: hora ordinaria ≈ $8.338
  near(h({}, 'p3').valorHora, 8337.64)
  const f = (o, p, id) => h(o, p).filas.find((x) => x.id === id).valorHoraTipo
  // Valores por hora publicados (actualícese): 15 jul – 31 dic 2026
  near(f({}, 'p3', 'extraDiurna'), 10422)
  near(f({}, 'p3', 'extraNocturna'), 14591)
  near(f({}, 'p3', 'nocturno'), 2918)       // solo el recargo
  near(f({}, 'p3', 'domDiurno'), 15841)
  near(f({}, 'p3', 'domNocturno'), 18759)
  near(f({}, 'p3', 'extraDiurnaDom'), 17926)
  near(f({}, 'p3', 'extraNocturnaDom'), 22095)
  // Antes del 1 de julio: dominical 80 %, divisor 220
  near(f({}, 'p1', 'extraDiurnaDom'), 16315)  // 1,05 × 1.750.905/220 ... = 8.368,6... → 105 %
  assert.equal(h({}, 'p1').filas.find((x) => x.id === 'extraNocturnaDom').pct, 1.55)
  assert.equal(h({}, 'p4').filas.find((x) => x.id === 'domDiurno').pct, 1)
  // Total: 2 extras diurnas + 3 recargos nocturnos
  const r = h({ extraDiurna: 2, nocturno: 3 }, 'p3')
  assert.equal(r.total, Math.round(8337.642857 * 1.25 * 2) + Math.round(8337.642857 * 0.35 * 3))
  console.log('✓ Horas extras')
}
