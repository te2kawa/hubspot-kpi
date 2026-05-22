const TODAY = '2026-05-22'

export function getToday() {
  return TODAY
}

export function calcPeriod(preset) {
  const now = new Date(TODAY)
  const y = now.getFullYear()
  const m = now.getMonth()
  let from, to
  if (preset === 'thisMonth') {
    from = new Date(y, m, 1); to = new Date(y, m + 1, 0)
  } else if (preset === 'lastMonth') {
    from = new Date(y, m - 1, 1); to = new Date(y, m, 0)
  } else if (preset === 'thisQuarter') {
    const q = Math.floor(m / 3)
    from = new Date(y, q * 3, 1); to = new Date(y, (q + 1) * 3, 0)
  } else if (preset === 'lastQuarter') {
    const q = Math.floor(m / 3) - 1
    const aq = q < 0 ? 3 : q; const ay = q < 0 ? y - 1 : y
    from = new Date(ay, aq * 3, 1); to = new Date(ay, (aq + 1) * 3, 0)
  } else if (preset === 'thisYear') {
    from = new Date(y, 0, 1); to = new Date(y, 11, 31)
  }
  return { from: fmt(from), to: fmt(to) }
}

export function calcPrevPeriod(from, to, preset) {
  if (!from || !to) return null
  const f = new Date(from), t = new Date(to)
  if (preset === 'thisMonth' || preset === 'lastMonth') {
    const pf = new Date(f); pf.setMonth(pf.getMonth() - 1)
    const pt = new Date(t); pt.setMonth(pt.getMonth() - 1)
    return { from: fmt(pf), to: fmt(pt) }
  }
  if (preset === 'thisQuarter' || preset === 'lastQuarter') {
    const pf = new Date(f); pf.setMonth(pf.getMonth() - 3)
    const pt = new Date(t); pt.setMonth(pt.getMonth() - 3)
    return { from: fmt(pf), to: fmt(pt) }
  }
  if (preset === 'thisYear') {
    const pf = new Date(f); pf.setFullYear(pf.getFullYear() - 1)
    const pt = new Date(t); pt.setFullYear(pt.getFullYear() - 1)
    return { from: fmt(pf), to: fmt(pt) }
  }
  // custom: same duration shifted back
  const diffMs = t - f + 86400000
  const pf = new Date(f.getTime() - diffMs)
  const pt = new Date(f.getTime() - 1)
  return { from: fmt(pf), to: fmt(pt) }
}

function fmt(d) {
  return d.toISOString().slice(0, 10)
}
