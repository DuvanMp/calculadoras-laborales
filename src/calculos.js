// Lógica de cálculo, sin dependencias del navegador (se puede probar con Node).

// ── Festivos (Ley 51 de 1983, "Ley Emiliani") ─────────────────
const d = (y, m, day) => new Date(Date.UTC(y, m - 1, day))
const addDays = (date, n) => new Date(date.getTime() + n * 86400000)
const nextMonday = (date) => {
  const dow = date.getUTCDay() // 0 domingo … 1 lunes
  return dow === 1 ? date : addDays(date, (8 - dow) % 7)
}

// Domingo de Pascua (algoritmo de Meeus/Jones/Butcher)
export function pascua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100
  const dd = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - dd - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return d(y, month, day)
}

export function festivos(y) {
  const p = pascua(y)
  const list = [
    [d(y, 1, 1), 'Año Nuevo'],
    [nextMonday(d(y, 1, 6)), 'Día de los Reyes Magos'],
    [nextMonday(d(y, 3, 19)), 'Día de San José'],
    [addDays(p, -3), 'Jueves Santo'],
    [addDays(p, -2), 'Viernes Santo'],
    [d(y, 5, 1), 'Día del Trabajo'],
    [addDays(p, 43), 'Ascensión del Señor'],
    [addDays(p, 64), 'Corpus Christi'],
    [addDays(p, 71), 'Sagrado Corazón de Jesús'],
    [nextMonday(d(y, 6, 29)), 'San Pedro y San Pablo'],
    [d(y, 7, 20), 'Día de la Independencia'],
    [d(y, 8, 7), 'Batalla de Boyacá'],
    [nextMonday(d(y, 8, 15)), 'La Asunción de la Virgen'],
    [nextMonday(d(y, 10, 12)), 'Día de la Raza'],
    [nextMonday(d(y, 11, 1)), 'Día de Todos los Santos'],
    [nextMonday(d(y, 11, 11)), 'Independencia de Cartagena'],
    [d(y, 12, 8), 'Día de la Inmaculada Concepción'],
    [d(y, 12, 25), 'Navidad'],
  ]
  // Si dos festivos caen el mismo día (pasó en 2025), se unen en uno solo
  const porFecha = new Map()
  for (const [date, nombre] of list) {
    const fecha = date.toISOString().slice(0, 10)
    porFecha.set(fecha, porFecha.has(fecha) ? `${porFecha.get(fecha)} y ${nombre}` : nombre)
  }
  return [...porFecha]
    .map(([fecha, nombre]) => ({ fecha, nombre }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
}

// ── Días laborales en base 360 (cada mes cuenta 30 días) ──────
// Se usa en Colombia para prima, cesantías y vacaciones. Incluye ambos extremos.
export function dias360(inicio, fin) {
  const [y1, m1, d1raw] = inicio.split('-').map(Number)
  const [y2, m2, d2raw] = fin.split('-').map(Number)
  const ultimo = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate()
  const d1 = Math.min(d1raw === ultimo(y1, m1) ? 30 : d1raw, 30)
  const d2 = Math.min(d2raw === ultimo(y2, m2) ? 30 : d2raw, 30)
  const dias = (y2 - y1) * 360 + (m2 - m1) * 30 + (d2 - d1) + 1
  return Math.max(0, dias)
}

// ── Salario neto mensual ───────────────────────────────────────
export function fondoSolidaridad(salario, smmlv) {
  const veces = salario / smmlv
  if (veces < 4) return 0
  if (veces < 16) return 0.01
  if (veces < 17) return 0.012
  if (veces < 18) return 0.014
  if (veces < 19) return 0.016
  if (veces < 20) return 0.018
  return 0.02
}

export function salarioNeto(salario, { smmlv, auxilio }) {
  const tieneAuxilio = salario <= 2 * smmlv
  const aux = tieneAuxilio ? auxilio : 0
  const salud = salario * 0.04
  const pension = salario * 0.04
  const fsp = salario * fondoSolidaridad(salario, smmlv)
  const neto = salario + aux - salud - pension - fsp
  return { salario, aux, salud, pension, fsp, neto: Math.round(neto) }
}

// ── Prima de servicios ────────────────────────────────────────
// (salario + auxilio) × días trabajados en el semestre / 360
export function prima(salario, dias, { smmlv, auxilio }) {
  const aux = salario <= 2 * smmlv ? auxilio : 0
  const base = salario + aux
  const d = Math.min(dias, 180)
  return { base, aux, dias: d, valor: Math.round((base * d) / 360) }
}

// ── Cesantías e intereses ─────────────────────────────────────
// Cesantías: (salario + auxilio) × días / 360
// Intereses: cesantías × 12 % × días / 360
export function cesantias(salario, dias, { smmlv, auxilio }) {
  const aux = salario <= 2 * smmlv ? auxilio : 0
  const base = salario + aux
  const d = Math.min(dias, 360)
  const ces = (base * d) / 360
  const intereses = (ces * 0.12 * d) / 360
  return { base, aux, dias: d, cesantias: Math.round(ces), intereses: Math.round(intereses) }
}


// ── Horas extras y recargos (CST arts. 159-168, 179; Ley 2466 de 2025) ──
// Periodos con el divisor de la hora ordinaria y el recargo dominical/festivo vigentes.
export const PERIODOS_HE = {
  p1: { divisor: 220, dominical: 0.8, texto: '1 de enero a 30 de junio de 2026' },
  p2: { divisor: 220, dominical: 0.9, texto: '1 a 14 de julio de 2026' },
  p3: { divisor: 210, dominical: 0.9, texto: '15 de julio de 2026 a 30 de junio de 2027' },
  p4: { divisor: 210, dominical: 1.0, texto: 'desde el 1 de julio de 2027' },
}

export const periodoHE = (iso) =>
  iso >= '2027-07-01' ? 'p4' : iso >= '2026-07-15' ? 'p3' : iso >= '2026-07-01' ? 'p2' : 'p1'

// Tipos de hora: porcentaje sobre la hora ordinaria. El recargo nocturno dentro de la
// jornada solo suma el 35 %, porque la hora ordinaria ya está pagada en el salario.
export const TIPOS_HE = [
  { id: 'nocturno', nombre: 'Recargo nocturno (jornada ordinaria)', pct: () => 0.35, soloRecargo: true },
  { id: 'extraDiurna', nombre: 'Hora extra diurna', pct: () => 0.25 },
  { id: 'extraNocturna', nombre: 'Hora extra nocturna', pct: () => 0.75 },
  { id: 'domDiurno', nombre: 'Dominical o festivo diurno', pct: (dom) => dom },
  { id: 'domNocturno', nombre: 'Dominical o festivo nocturno', pct: (dom) => dom + 0.35 },
  { id: 'extraDiurnaDom', nombre: 'Extra diurna dominical o festiva', pct: (dom) => dom + 0.25 },
  { id: 'extraNocturnaDom', nombre: 'Extra nocturna dominical o festiva', pct: (dom) => dom + 0.75 },
]

export function horasExtras(salario, horas, periodo) {
  const { divisor, dominical } = PERIODOS_HE[periodo]
  const valorHora = salario / divisor
  const filas = TIPOS_HE.map((t) => {
    const pct = Math.round(t.pct(dominical) * 100) / 100
    const factor = t.soloRecargo ? pct : 1 + pct
    const cant = Number(horas[t.id]) || 0
    return { id: t.id, nombre: t.nombre, pct, valorHoraTipo: valorHora * factor, horas: cant, total: Math.round(valorHora * factor * cant) }
  })
  return { divisor, dominical, valorHora, filas, total: filas.reduce((a, f) => a + f.total, 0) }
}


// ── Vacaciones (CST arts. 186 y 192) ──────────────────────────
// 15 días hábiles por año trabajado (base 360). Se pagan con el salario ordinario,
// sin auxilio de transporte. Valor de cada día de vacaciones = salario ÷ 30.
export function vacaciones(salario, ingreso, corte, disfrutados = 0) {
  const diasTrab = dias360(ingreso, corte)
  const causados = Math.round(((diasTrab * 15) / 360) * 100) / 100
  const pendientes = Math.max(0, Math.round((causados - disfrutados) * 100) / 100)
  const valorDia = salario / 30
  return {
    diasTrab, causados, pendientes, valorDia,
    valor: Math.round(valorDia * pendientes),
    valorAnio: Math.round(valorDia * 15),
    maxCompensable: Math.round(Math.min(pendientes, 7.5) * 100) / 100, // art. 189: hasta la mitad
  }
}


// ── Incapacidad médica (Decreto 780 de 2016 art. 3.2.1.10; Ley 100 de 1993) ──
// Origen común: días 1-2 empleador (2/3, o 100 % si la empresa lo reconoce),
// 3-90 EPS al 66,67 %, 91-180 EPS al 50 %, 181-540 fondo de pensiones al 50 %.
// Origen laboral: ARL al 100 % desde el día 1. Ningún día baja del mínimo diario.
export function incapacidad(salario, dias, { origen = 'comun', empleador100 = false } = {}, { smmlv }) {
  const piso = smmlv / 30
  const diario = salario / 30
  const tramos = origen === 'laboral'
    ? [{ desde: 1, hasta: 540, quien: 'ARL', pct: 1 }]
    : [
        { desde: 1, hasta: 2, quien: 'Empleador', pct: empleador100 ? 1 : 2 / 3 },
        { desde: 3, hasta: 90, quien: 'EPS', pct: 2 / 3 },
        { desde: 91, hasta: 180, quien: 'EPS', pct: 0.5 },
        { desde: 181, hasta: 540, quien: 'Fondo de pensiones', pct: 0.5 },
      ]
  const filas = []
  for (const t of tramos) {
    const n = Math.max(0, Math.min(dias, t.hasta) - t.desde + 1)
    if (!n) continue
    const bruto = diario * t.pct
    const porDia = Math.max(bruto, piso)
    filas.push({ ...t, dias: n, porDia, alMinimo: bruto < piso, valor: Math.round(porDia * n) })
  }
  const total = filas.reduce((a, f) => a + f.valor, 0)
  const salarioSinIncap = Math.round(diario * dias)
  return { filas, total, diferencia: salarioSinIncap - total, excede: dias > 540 }
}


// ── Intereses de cesantías (Ley 52 de 1975) ────────────────────
// Intereses = cesantías × 12 % × días / 360. Se pagan al trabajador antes del 31 de enero.
// Si no se pagan a tiempo, el empleador debe pagar una sanción igual al valor de los intereses.
export function interesesCesantias(salario, dias, valores) {
  const r = cesantias(salario, dias, valores)
  return { ...r, sancion: r.intereses }
}

// ── Salario integral (CST art. 132) ────────────────────────────
// Mínimo 13 SMMLV (10 de salario + 30 % de factor prestacional).
// Aportes a seguridad social sobre el 70 % del salario integral.
export function salarioIntegral(integral, { smmlv }) {
  const minimo = 13 * smmlv
  const ibc = integral * 0.7
  const salud = ibc * 0.04
  const pension = ibc * 0.04
  const fsp = ibc * fondoSolidaridad(ibc, smmlv)
  const neto = integral - salud - pension - fsp
  return {
    minimo, cumpleMinimo: integral >= minimo,
    salarioBase: Math.round(integral / 1.3), // parte salarial equivalente (sin el 30 %)
    factorPrestacional: Math.round(integral - integral / 1.3),
    ibc: Math.round(ibc), salud: Math.round(salud), pension: Math.round(pension), fsp: Math.round(fsp),
    neto: Math.round(neto),
  }
}


// ── Retención en la fuente por salarios, procedimiento 1 (ET arts. 383, 387, 388, 206) ──
const TABLA_383 = [
  [0, 95, 0, 0],
  [95, 150, 0.19, 0],
  [150, 360, 0.28, 10],
  [360, 640, 0.33, 69],
  [640, 945, 0.35, 162],
  [945, 2300, 0.37, 268],
  [2300, Infinity, 0.39, 770],
]
export function impuesto383(baseUVT) {
  const t = TABLA_383.find(([d, h]) => baseUVT > d && baseUVT <= h)
  return t ? (baseUVT - t[0]) * t[2] + t[3] : 0
}

export function retencionSalarios(ingreso, { dependientes = false, vivienda = 0, prepagada = 0, voluntarios = 0 } = {}, { smmlv, uvt }) {
  const salud = ingreso * 0.04
  const pension = ingreso * 0.04
  const fsp = ingreso * fondoSolidaridad(ingreso, smmlv)
  const subtotal = ingreso - salud - pension - fsp
  const dedDep = dependientes ? Math.min(ingreso * 0.1, 32 * uvt) : 0
  const dedViv = Math.min(vivienda, 100 * uvt)
  const dedPre = Math.min(prepagada, 16 * uvt)
  const deducciones = dedDep + dedViv + dedPre
  const afc = Math.min(voluntarios, ingreso * 0.3, (3800 / 12) * uvt)
  const rentaExenta25 = Math.min(0.25 * Math.max(0, subtotal - deducciones - afc), (790 / 12) * uvt)
  const beneficios = deducciones + afc + rentaExenta25
  const limite = Math.min(0.4 * subtotal, (1340 / 12) * uvt)
  const aplicado = Math.min(beneficios, limite)
  const base = Math.max(0, subtotal - aplicado)
  const baseUVT = base / uvt
  const retencion = Math.round((impuesto383(baseUVT) * uvt) / 1000) * 1000
  return {
    salud: Math.round(salud), pension: Math.round(pension), fsp: Math.round(fsp), subtotal: Math.round(subtotal),
    deducciones: Math.round(deducciones), afc: Math.round(afc), rentaExenta25: Math.round(rentaExenta25),
    limite: Math.round(limite), aplicado: Math.round(aplicado), base: Math.round(base),
    baseUVT: Math.round(baseUVT * 100) / 100, retencion,
  }
}

export const pesos = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

// ── Liquidación de contrato ───────────────────────────────────
const isoMas1 = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)
const mayor = (a, b) => (a > b ? a : b)

// Indemnización por despido sin justa causa (art. 64 CST)
// Indefinido: < 10 SMMLV → 30 días el primer año + 20 por cada año adicional (proporcional)
//             ≥ 10 SMMLV → 20 días el primer año + 15 por cada año adicional (proporcional)
// Fijo: salarios del tiempo que faltaba para terminar el contrato.
export function indemnizacion({ salario, ingreso, retiro, contrato, finPactado }, { smmlv }) {
  const diario = salario / 30
  if (contrato === 'fijo') {
    const faltan = finPactado && finPactado > retiro ? dias360(isoMas1(retiro), finPactado) : 0
    return { dias: faltan, valor: Math.round(diario * faltan) }
  }
  const anios = dias360(ingreso, retiro) / 360
  const [primero, siguientes] = salario < 10 * smmlv ? [30, 20] : [20, 15]
  const dias = anios <= 1 ? primero : primero + siguientes * (anios - 1)
  return { dias: Math.round(dias * 100) / 100, valor: Math.round(diario * dias) }
}

// Liquidación completa al terminar el contrato.
// Supone que ya te pagaron las primas de semestres anteriores y que las
// cesantías de años anteriores ya están en el fondo.
export function liquidacion(p, valores) {
  const { salario, ingreso, retiro, motivo, vacDisfrutadas = 0, incluirSalario = true } = p
  const { smmlv, auxilio } = valores
  const aux = salario <= 2 * smmlv ? auxilio : 0
  const base = salario + aux
  const [y, m] = retiro.split('-').map(Number)

  // Salario de los días trabajados en el último mes
  const diasMes = dias360(mayor(ingreso, `${retiro.slice(0, 7)}-01`), retiro)
  const salarioPend = incluirSalario ? Math.round((base * diasMes) / 30) : 0

  // Cesantías e intereses del año en curso
  const diasCes = dias360(mayor(ingreso, `${y}-01-01`), retiro)
  const ces = (base * diasCes) / 360
  const intCes = (ces * 0.12 * diasCes) / 360

  // Prima del semestre en curso
  const inicioSem = m <= 6 ? `${y}-01-01` : `${y}-07-01`
  const diasPrima = dias360(mayor(ingreso, inicioSem), retiro)
  const primaV = (base * diasPrima) / 360

  // Vacaciones no disfrutadas: 15 días hábiles por año trabajado (sin auxilio)
  const diasTotales = dias360(ingreso, retiro)
  const vacPend = Math.max(0, (diasTotales * 15) / 360 - vacDisfrutadas)
  const vac = (salario / 30) * vacPend

  const ind = motivo === 'sin-justa-causa' ? indemnizacion(p, valores) : { dias: 0, valor: 0 }

  const partes = {
    salario: salarioPend,
    cesantias: Math.round(ces),
    intereses: Math.round(intCes),
    prima: Math.round(primaV),
    vacaciones: Math.round(vac),
    indemnizacion: ind.valor,
  }
  const total = Object.values(partes).reduce((a, b) => a + b, 0)
  return {
    aux, base, partes, total,
    dias: { mes: incluirSalario ? diasMes : 0, cesantias: diasCes, prima: diasPrima, totales: diasTotales, vacaciones: Math.round(vacPend * 100) / 100, indemnizacion: ind.dias },
  }
}
