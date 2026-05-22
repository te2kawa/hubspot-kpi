import React from 'react'
import { PIPE_MAP, DATE_LABEL } from '../utils/constants.js'
import { getDateValue } from '../utils/api.js'
import styles from './DealTable.module.css'

export function DealTable({ deals, title, color, dateProp }) {
  if (!deals.length) return null
  const shown = deals.slice(0, 50)
  return (
    <div className={styles.wrap}>
      <div className={styles.title} style={{ color }}>
        {title}
        <span className={styles.count}>{deals.length}件{deals.length > 50 ? ' / 上位50件' : ''}</span>
        <span className={styles.dpLabel}>日付軸: {DATE_LABEL[dateProp]}</span>
      </div>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>案件名</th>
              <th>パイプライン</th>
              <th className={styles.right}>金額</th>
              <th>{DATE_LABEL[dateProp]}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(d => (
              <tr key={d.id}>
                <td className={styles.name}>{d.name}</td>
                <td className={styles.muted}>{PIPE_MAP[d.pipeline] || d.pipeline || '-'}</td>
                <td className={styles.right}>{d.amount > 0 ? `¥${(d.amount / 10000).toFixed(1)}万` : '-'}</td>
                <td className={styles.muted}>{getDateValue(d, dateProp) || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
