import React from 'react'
import styles from './StatusBar.module.css'

export function StatusBar({ message, type = 'idle' }) {
  const icon = { idle: '○', loading: '◌', success: '●', error: '✕' }[type] || '○'
  return (
    <div className={`${styles.bar} ${styles[type]}`}>
      <span className={styles.icon}>{icon}</span>
      <span>{message}</span>
    </div>
  )
}
