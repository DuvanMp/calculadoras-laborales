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

// ── Vacaciones ──
{
  const { vacaciones } = await import('./calculos.js')
  // Un año completo: 15 días; con $3.000.000 → $1.500.000
  const a = vacaciones(3000000, '2025-01-01', '2025-12-31')
  assert.equal(a.diasTrab, 360)
  assert.equal(a.causados, 15)
  assert.equal(a.valor, 1500000)
  // Seis meses: 7,5 días
  assert.equal(vacaciones(3000000, '2026-01-01', '2026-06-30').causados, 7.5)
  // Ya disfrutó 5 de 15
  const b = vacaciones(3000000, '2025-01-01', '2025-12-31', 5)
  assert.equal(b.pendientes, 10)
  assert.equal(b.valor, 1000000)
  assert.equal(b.maxCompensable, 7.5)
  // No quedan negativos
  assert.equal(vacaciones(3000000, '2026-01-01', '2026-03-31', 10).pendientes, 0)
  console.log('✓ Vacaciones')
}

// ── Incapacidad ──
{
  const { incapacidad } = await import('./calculos.js')
  // $3.000.000, 10 días, origen común: 2 días empleador + 8 EPS al 66,67 %
  const a = incapacidad(3000000, 10, {}, v)
  assert.equal(a.filas.length, 2)
  assert.equal(a.filas[0].dias, 2)
  assert.equal(a.filas[0].valor, Math.round(100000 * (2 / 3) * 2))
  assert.equal(a.filas[1].dias, 8)
  assert.equal(a.filas[1].valor, Math.round(100000 * (2 / 3) * 8))
  // Con el mínimo, nunca baja del mínimo diario: 100 %
  const b = incapacidad(v.smmlv, 5, {}, v)
  assert.equal(b.total, Math.round((v.smmlv / 30) * 5))
  assert.ok(b.filas.every((f) => f.alMinimo))
  // 100 días: tramos 2 + 88 + 10
  const c = incapacidad(6000000, 100, {}, v)
  assert.deepEqual(c.filas.map((f) => f.dias), [2, 88, 10])
  assert.equal(c.filas[2].valor, 1000000)
  // Con $3.000.000 el 50 % queda por debajo del mínimo diario: se paga el mínimo
  const d = incapacidad(3000000, 100, {}, v)
  assert.equal(d.filas[2].alMinimo, true)
  assert.equal(d.filas[2].valor, Math.round(v.smmlv / 30 * 10))
  // Origen laboral: 100 % desde el día 1
  assert.equal(incapacidad(3000000, 4, { origen: 'laboral' }, v).total, 400000)
  // Empresa que paga 100 % los dos primeros días
  assert.equal(incapacidad(3000000, 2, { empleador100: true }, v).total, 200000)
  console.log('✓ Incapacidad')
}

// ── Intereses de cesantías y salario integral ──
{
  const { interesesCesantias, salarioIntegral } = await import('./calculos.js')
  const a = interesesCesantias(v.smmlv, 360, v)       // mínimo + auxilio = $2.000.000
  assert.equal(a.cesantias, 2000000)
  assert.equal(a.intereses, 240000)
  assert.equal(a.sancion, 240000)
  const b = interesesCesantias(4000000, 180, v)       // sin auxilio, medio año
  assert.equal(b.cesantias, 2000000)
  assert.equal(b.intereses, 120000)
  // Salario integral de 13 SMMLV
  const i = salarioIntegral(13 * v.smmlv, v)
  assert.equal(i.cumpleMinimo, true)
  assert.equal(i.minimo, 13 * v.smmlv)
  assert.equal(i.ibc, Math.round(13 * v.smmlv * 0.7))
  assert.equal(i.salud, Math.round(13 * v.smmlv * 0.7 * 0.04))
  assert.equal(salarioIntegral(10 * v.smmlv, v).cumpleMinimo, false)
  // 13 SMMLV × 70 % = 9,1 SMMLV → fondo de solidaridad 1 %
  assert.equal(i.fsp, Math.round(13 * v.smmlv * 0.7 * 0.01))
  console.log('✓ Intereses de cesantías y salario integral')
}

// ── Retención en la fuente ──
{
  const { retencionSalarios, impuesto383 } = await import('./calculos.js')
  // Tabla: puntos de control
  assert.equal(impuesto383(95), 0)
  assert.equal(Math.round(impuesto383(150) * 100) / 100, 10.45)
  assert.equal(Math.round(impuesto383(360) * 100) / 100, 68.8)
  assert.ok(Math.abs(impuesto383(2400) - (100 * 0.39 + 770)) < 1e-9)
  // $8.000.000 sin deducciones: base ≈ 104 UVT → ≈ $92.000
  const a = retencionSalarios(8000000, {}, v)
  assert.equal(a.fsp, 80000)
  assert.equal(a.subtotal, 7280000)
  assert.equal(a.rentaExenta25, 1820000)
  assert.equal(a.base, 5460000)
  assert.equal(a.retencion, 92000)
  // Salario bajo: sin retención
  assert.equal(retencionSalarios(4000000, {}, v).retencion, 0)
  // Dependientes reducen la retención
  assert.ok(retencionSalarios(8000000, { dependientes: true }, v).retencion < 92000)
  // Límite global del 40 %: nunca más del 40 % del subtotal
  const b = retencionSalarios(20000000, { dependientes: true, vivienda: 5000000, prepagada: 800000, voluntarios: 5000000 }, v)
  assert.ok(b.aplicado <= b.limite)
  console.log('✓ Retención en la fuente')
}

// ── Finanzas personales ──
{
  const { interesCompuesto, cdt, prestamo, metaAhorro, eaAMensual } = await import('./finanzas.js')
  assert.ok(Math.abs(eaAMensual(0.1) - 0.007974) < 1e-6)
  const ic = interesCompuesto({ inicial: 1000000, aporte: 200000, tasaEA: 0.1, anos: 20 })
  assert.equal(Math.round(ic.final), 150379346)
  assert.equal(ic.aportado, 49000000)
  assert.equal(ic.porAno.length, 20)
  // Sin tasa: el saldo es lo aportado
  assert.equal(interesCompuesto({ inicial: 100, aporte: 10, tasaEA: 0, anos: 1 }).final, 220)
  // CDT a 1 año exacto: intereses = monto × tasa
  assert.equal(Math.round(cdt({ monto: 10000000, tasaEA: 0.1, dias: 365 }).bruto), 1000000)
  const c = cdt({ monto: 10000000, tasaEA: 0.09, dias: 360, retencion: 0.04 })
  assert.equal(Math.round(c.bruto), 887140)
  assert.equal(Math.round(c.neto), 851654)
  // Préstamo
  const p = prestamo({ monto: 20000000, tasa: 0.24, tipo: 'ea', meses: 36 })
  assert.equal(Math.round(p.cuota), 760761)
  assert.ok(p.tabla.at(-1).saldo < 1)
  assert.equal(prestamo({ monto: 1200, tasa: 0, meses: 12 }).cuota, 100)
  assert.ok(Math.abs(prestamo({ monto: 1, tasa: 0.02, tipo: 'mv', meses: 1 }).tasaEA - 0.26824) < 1e-5)
  // Meta de ahorro
  assert.equal(Math.round(metaAhorro({ meta: 30000000, inicial: 2000000, anos: 3, tasaEA: 0.09 }).mensual), 669603)
  assert.equal(metaAhorro({ meta: 1200, inicial: 0, anos: 1, tasaEA: 0 }).mensual, 100)
  assert.equal(metaAhorro({ meta: 100, inicial: 1000, anos: 1, tasaEA: 0.1 }).mensual, 0)
  console.log('✓ Finanzas personales')
}
