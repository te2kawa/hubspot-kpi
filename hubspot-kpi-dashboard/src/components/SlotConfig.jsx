import React, { useState } from 'react'
import { PIPELINES, DATE_PROPS } from '../utils/constants.js'
import { TagInput } from './TagInput.jsx'
import styles from './SlotConfig.module.css'

export function SlotConfig({ label, accent, conditions, onConditionsChange, dateProp, onDatePropChange }) {
  const [pipeId, setPipeId] = useState('')
  const [stageId, setStageId] = useState('')

  const pipe = PIPELINES.find(p => p.id === pipeId)

  function add() {
    if (!pipeId) return
    const sid = stageId || '__any__'
    const key = `${pipeId}:${sid}`
    if (conditions.find(c => c.key === key)) return
    const pL = pipe?.label || pipeId
    const sL = sid === '__any__' ? '全' : (pipe?.stages.find(s => s.id === sid)?.label || sid)
    onConditionsChange([...conditions, { key, pipeId, stageId: sid === '__any__' ? null : sid, label: `${pL} / ${sL}` }])
    setStageId('')
  }

  function remove(key) {
    onConditionsChange(conditions.filter(c => c.key !== key))
  }

  return (
    <div className={styles.slot}>
      <div className={styles.head} style={{ color: accent }}>{label}</div>
      <TagInput tags={conditions} onRemove={remove} />
      <div className={styles.pickerRow}>
        <select value={pipeId} onChange={e => { setPipeId(e.target.value); setStageId('') }}>
          <option value=''>パイプライン</option>
          {PIPELINES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select value={stageId} onChange={e => setStageId(e.target.value)} disabled={!pipe}>
          <option value=''>ステージ（全）</option>
          {pipe?.stages.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <button className={styles.addBtn} onClick={add}>追加</button>
      </div>
      <div className={styles.dpRow}>
        <label>日付軸</label>
        <select value={dateProp} onChange={e => onDatePropChange(e.target.value)}>
          {DATE_PROPS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
        </select>
      </div>
    </div>
  )
}
