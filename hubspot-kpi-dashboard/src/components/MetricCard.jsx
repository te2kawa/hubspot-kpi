import React from 'react'
import styles from './MetricCard.module.css'

export function MetricCard({ label, value, sub, diff, color }) {
  const diffEl = diff !== null && diff !== undefined ? (
    <span className={`${styles.badge} ${diff > 0 ? styles.up : diff < 0 ? styles.down : styles.flat}`}>
      {diff > 0 ? `▲ +${diff}pt` : diff < 0 ? `▼ ${diff}pt` : '→ 変化なし'}
    </span>
  ) : null

  return (
    <div className={styles.card}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value} style={color ? { color } : {}}>
        {value}
        {diffEl}
      </div>
      {sub && <div className={styles.sub}>{sub}</div>}
    </div>
  )
}
