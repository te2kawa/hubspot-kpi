import React from 'react'
import styles from './TagInput.module.css'

export function TagInput({ tags, onRemove, placeholder = '条件なし（全案件）' }) {
  return (
    <div className={styles.area}>
      {tags.length === 0
        ? <span className={styles.placeholder}>{placeholder}</span>
        : tags.map(t => (
          <span key={t.key} className={styles.tag}>
            {t.label}
            <button className={styles.rm} onClick={() => onRemove(t.key)} aria-label={`${t.label}を削除`}>×</button>
          </span>
        ))
      }
    </div>
  )
}
