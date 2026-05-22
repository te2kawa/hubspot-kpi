import React, { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'
import styles from './CompareChart.module.css'

export function CompareChart({ title, curValue, prevValue, curLabel, prevLabel, color, dimColor }) {
  const ref = useRef(null)
  const inst = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    if (inst.current) inst.current.destroy()
    inst.current = new Chart(ref.current, {
      type: 'bar',
      data: {
        labels: [curLabel, prevLabel],
        datasets: [{ data: [curValue || 0, prevValue || 0], backgroundColor: [color, dimColor], borderRadius: 6 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#555b6a' } },
          y: { min: 0, max: 100, ticks: { callback: v => v + '%', font: { size: 11 }, color: '#555b6a' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        },
      },
    })
    return () => inst.current?.destroy()
  }, [curValue, prevValue, curLabel, prevLabel, color, dimColor])

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>{title}</div>
      <div className={styles.legend}>
        <span><span style={{ background: color }} className={styles.dot} />{curLabel}: {curValue !== null ? curValue + '%' : '―'}</span>
        <span><span style={{ background: dimColor }} className={styles.dot} />{prevLabel}: {prevValue !== null ? prevValue + '%' : '―'}</span>
      </div>
      <div style={{ position: 'relative', height: 180 }}>
        <canvas ref={ref} role='img' aria-label={`${title}の当期vs前期間比較`} />
      </div>
    </div>
  )
}
