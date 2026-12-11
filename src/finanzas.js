// Cálculos de finanzas personales (interés compuesto, CDT, préstamos y meta de ahorro).
// Tasas en decimal: 10 % = 0.10. Las tasas en Colombia se publican como efectiva anual (E.A.).

// Tasa mensual equivalente a una efectiva anual
export const eaAMensual = (ea) => Math.pow(1 + ea, 1 / 12) - 1
export const mensualAEA = (m) => Math.pow(1 + m, 12) - 1

// ── Interés compuesto con aportes mensuales (al final de cada mes) ──
export function interesCompuesto({ inicial = 0, aporte = 0, tasaEA = 0, anos = 1 }) {
  const r = eaAMensual(tasaEA)
  const meses = Math.max(1, Math.round(anos)) * 12
  let saldo = inicial
  let aportado = inicial
  const porAno = []
  for (let mes = 1; mes <= meses; mes++) {
    saldo = saldo * (1 + r) + aporte
    aportado += aporte
    if (mes % 12 === 0) porAno.push({ ano: mes / 12, aportado, intereses: saldo - aportado, saldo })
  }
  return { final: saldo, aportado, intereses: saldo - aportado, porAno }
}

// ── CDT: intereses con tasa E.A. y retención en la fuente sobre los rendimientos ──
export function cdt({ monto = 0, tasaEA = 0, dias = 360, retencion = 0.04 }) {
  const d = Math.max(1, Math.round(dias))
  const bruto = monto * (Math.pow(1 + tasaEA, d / 365) - 1)
  const ret = bruto * retencion
  const neto = bruto - ret
  const eaNeta = monto > 0 ? Math.pow(1 + neto / monto, 365 / d) - 1 : 0
  return { bruto, retencion: ret, neto, final: monto + neto, eaNeta, porMes: neto / (d / 30) }
}

// ── Préstamo de cuota fija (sistema francés) ──
export function prestamo({ monto = 0, tasa = 0, tipo = 'ea', meses = 12 }) {
  const n = Math.max(1, Math.round(meses))
  const r = tipo === 'mv' ? tasa : eaAMensual(tasa)
  const cuota = r === 0 ? monto / n : (monto * r) / (1 - Math.pow(1 + r, -n))
  let saldo = monto
  let intereses = 0
  const tabla = []
  for (let k = 1; k <= n; k++) {
    const interes = saldo * r
    const capital = cuota - interes
    saldo = Math.max(0, saldo - capital)
    intereses += interes
    tabla.push({ mes: k, cuota, interes, capital, saldo })
  }
  return { cuota, total: cuota * n, intereses, tasaMensual: r, tasaEA: mensualAEA(r), tabla }
}

// ── Meta de ahorro: aporte mensual necesario para llegar a una meta ──
export function metaAhorro({ meta = 0, inicial = 0, anos = 1, tasaEA = 0 }) {
  const n = Math.max(1, Math.round(anos * 12))
  const r = eaAMensual(tasaEA)
  const crece = inicial * Math.pow(1 + r, n)
  const bruto = r === 0 ? (meta - inicial) / n : ((meta - crece) * r) / (Math.pow(1 + r, n) - 1)
  const mensual = Math.max(0, bruto)
  const aportado = inicial + mensual * n
  return {
    mensual,
    meses: n,
    aportado,
    intereses: Math.max(0, meta - aportado),
    sinIntereses: Math.max(0, (meta - inicial) / n),
  }
}
