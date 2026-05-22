import React, { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'
import styles from './TrendChart.module.css'

export function TrendChart({ title, labels, datasets, yUnit = '%', maxY = 100 }) {
  const ref = useRef(null)
  const inst = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    if (inst.current) inst.current.destroy()
    inst.current = new Chart(ref.current, {
      type: datasets[0]?.type || 'line',
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#555b6a' } },
          y: {
            min: 0, max: maxY || undefined,
            ticks: { callback: v => yUnit ? v + yUnit : v, font: { size: 11 }, color: '#555b6a' },
            grid: { color: 'rgba(255,255,255,0.04)' },
          },
        },
      },
    })
    return () => inst.current?.destroy()
  }, [labels, datasets])

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>{title}</div>
      <div style={{ position: 'relative', height: 180 }}>
        <canvas ref={ref} role='img' aria-label={title} />
      </div>
    </div>
  )
}
