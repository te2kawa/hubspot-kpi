import React, { useState, useCallback } from 'react'
import { OWNERS, DATE_LABEL } from './utils/constants.js'
import {
  queryHubSpot, buildFilterGroups, calcRate,
  appendSheetRow, readSheetRows,
  getLastSnapDate, setLastSnapDate,
} from './utils/api.js'
import { calcPeriod, calcPrevPeriod, getToday } from './utils/dates.js'
import { TagInput } from './components/TagInput.jsx'
import { SlotConfig } from './components/SlotConfig.jsx'
import { MetricCard } from './components/MetricCard.jsx'
import { StatusBar } from './components/StatusBar.jsx'
import { CompareChart } from './components/CompareChart.jsx'
import { TrendChart } from './components/TrendChart.jsx'
import { DealTable } from './components/DealTable.jsx'
import styles from './App.module.css'

const PRESETS = [
  { id: 'thisMonth', label: '今月' },
  { id: 'lastMonth', label: '先月' },
  { id: 'thisQuarter', label: '今四半期' },
  { id: 'lastQuarter', label: '前四半期' },
  { id: 'thisYear', label: '今年' },
]

const DEFAULT_SLOT = { conditions: [], dateProp: 'closedate' }

export default function App() {
  const [tab, setTab] = useState('kpi')

  // Common settings
  const [owners, setOwners] = useState([])
  const [ownerSel, setOwnerSel] = useState('')
  const [periodFrom, setPeriodFrom] = useState('')
  const [periodTo, setPeriodTo] = useState(getToday())
  const [preset, setPreset] = useState(null)
  const [compare, setCompare] = useState(false)

  // Slot configs: wn=受注率分子, wd=受注率分母, cn=案件化率分子, cd=案件化率分母
  const [wn, setWn] = useState({ conditions: [], dateProp: 'closedate' })
  const [wd, setWd] = useState({ conditions: [], dateProp: 'createdate' })
  const [cn, setCn] = useState({ conditions: [], dateProp: 'first_meeting_date' })
  const [cd, setCd] = useState({ conditions: [], dateProp: 'first_meeting_date' })

  // Results
  const [results, setResults] = useState(null)
  const [prevResults, setPrevResults] = useState(null)
  const [kpiStatus, setKpiStatus] = useState({ msg: '条件・期間を設定して「データ取得」を押してください', type: 'idle' })

  // Snapshot
  const [snapMemo, setSnapMemo] = useState('')
  const [saveStatus, setSaveStatus] = useState('')

  // Trend
  const [trendRows, setTrendRows] = useState(null)
  const [trendStatus, setTrendStatus] = useState({ msg: '「読み込む」を押してスプレッドシートからデータ取得', type: 'idle' })

  const ownerIds = owners.map(o => o.id)

  function applyPreset(p) {
    const { from, to } = calcPeriod(p)
    setPeriodFrom(from); setPeriodTo(to); setPreset(p)
  }

  function addOwner() {
    const o = OWNERS.find(x => x.id === ownerSel)
    if (!o || owners.find(x => x.id === o.id)) return
    setOwners([...owners, o]); setOwnerSel('')
  }

  function prevPeriod() {
    return compare ? calcPrevPeriod(periodFrom, periodTo, preset) : null
  }

  async function fetchSlot(slot, from, to) {
    const fgs = buildFilterGroups(slot.conditions, slot.dateProp, from, to, ownerIds)
    if (!fgs.length) return []
    return queryHubSpot(fgs)
  }

  async function handleFetch() {
    setKpiStatus({ msg: 'HubSpotに接続中...', type: 'loading' })
    try {
      const labels = { wn: '受注率 分子', wd: '受注率 分母', cn: '案件化率 分子', cd: '案件化率 分母' }
      const slots = { wn, wd, cn, cd }
      const r = {}
      for (const [key, slot] of Object.entries(slots)) {
        setKpiStatus({ msg: `${labels[key]} を取得中...`, type: 'loading' })
        r[key] = await fetchSlot(slot, periodFrom, periodTo)
      }
      setResults(r)

      const prev = prevPeriod()
      if (prev) {
        const pr = {}
        for (const [key, slot] of Object.entries(slots)) {
          setKpiStatus({ msg: `前期間 ${labels[key]} を取得中...`, type: 'loading' })
          pr[key] = await fetchSlot(slot, prev.from, prev.to)
        }
        setPrevResults(pr)
      } else {
        setPrevResults(null)
      }

      const total = Object.values(r).reduce((a, b) => a + b.length, 0)
      setKpiStatus({ msg: `取得完了 — 計${total}件（受注率 ${r.wn.length}/${r.wd.length}件　案件化率 ${r.cn.length}/${r.cd.length}件）`, type: 'success' })
    } catch (e) {
      setKpiStatus({ msg: `エラー: ${e.message}`, type: 'error' })
    }
  }

  async function handleSave() {
    if (!results) return
    setSaveStatus('保存中...')
    const today = getToday()
    const snapFrom = getLastSnapDate() || periodFrom || ''
    const winRate = calcRate(results.wn.length, results.wd.length)
    const convRate = calcRate(results.cn.length, results.cd.length)
    const winAmt = (results.wn.reduce((a, b) => a + b.amount, 0) / 10000).toFixed(0)
    const ownerLabel = owners.length ? owners.map(o => o.name).join('|') : '全担当者'
    const now = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })
    const row = [
      now, snapFrom, today,
      winRate !== null ? winRate : '', results.wn.length, results.wd.length, winAmt,
      convRate !== null ? convRate : '', results.cn.length, results.cd.length,
      DATE_LABEL[wn.dateProp], DATE_LABEL[wd.dateProp],
      DATE_LABEL[cn.dateProp], DATE_LABEL[cd.dateProp],
      ownerLabel, snapMemo,
    ]
    try {
      await appendSheetRow(row)
      setLastSnapDate(today)
      setSaveStatus(`✓ 保存しました（スナップ期間: ${snapFrom} 〜 ${today}）`)
      setSnapMemo('')
    } catch (e) {
      setSaveStatus(`エラー: ${e.message}`)
    }
  }

  async function handleLoadTrend() {
    setTrendStatus({ msg: 'スプレッドシートを読み込み中...', type: 'loading' })
    try {
      const rows = await readSheetRows()
      const data = rows.slice(1).filter(r => r[0] && r[0] !== '保存日時')
      if (!data.length) {
        setTrendStatus({ msg: 'スナップショットがまだありません', type: 'idle' })
        return
      }
      setTrendRows(data)
      setTrendStatus({ msg: `${data.length}件のスナップショットを読み込みました`, type: 'success' })
    } catch (e) {
      setTrendStatus({ msg: `エラー: ${e.message}`, type: 'error' })
    }
  }

  const winRate = results ? calcRate(results.wn.length, results.wd.length) : null
  const convRate = results ? calcRate(results.cn.length, results.cd.length) : null
  const pWinRate = prevResults ? calcRate(prevResults.wn.length, prevResults.wd.length) : null
  const pConvRate = prevResults ? calcRate(prevResults.cn.length, prevResults.cd.length) : null
  const winAmt = results ? results.wn.reduce((a, b) => a + b.amount, 0) : 0
  const prev = prevPeriod()

  const lastSnap = getLastSnapDate()
  const snapPeriodInfo = lastSnap
    ? `スナップ期間: ${lastSnap} 〜 ${getToday()}（前回保存日から自動設定）`
    : `スナップ期間: ${periodFrom || '?'} 〜 ${getToday()}（初回保存）`

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logoArea}>
            <span className={styles.logo}>KPI</span>
            <span className={styles.logoSub}>商談ダッシュボード</span>
          </div>
          <nav className={styles.tabs}>
            <button className={`${styles.tab} ${tab === 'kpi' ? styles.active : ''}`} onClick={() => setTab('kpi')}>KPI取得</button>
            <button className={`${styles.tab} ${tab === 'trend' ? styles.active : ''}`} onClick={() => setTab('trend')}>週次推移</button>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        {tab === 'kpi' && (
          <div className={styles.kpiTab}>

            {/* Common settings */}
            <section className={styles.section}>
              <div className={styles.sectionTitle}>共通設定</div>

              <div className={styles.ownerRow}>
                <span className={styles.fieldLabel}>担当者（複数可）</span>
                <TagInput tags={owners} onRemove={id => setOwners(owners.filter(o => o.key !== id && o.id !== id))} placeholder='全担当者' />
                <div className={styles.ownerPicker}>
                  <select value={ownerSel} onChange={e => setOwnerSel(e.target.value)}>
                    <option value=''>担当者を選択</option>
                    {OWNERS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                  <button className={styles.addBtn} onClick={addOwner}>追加</button>
                </div>
              </div>

              <div className={styles.periodRow}>
                <span className={styles.fieldLabel}>集計期間</span>
                <div className={styles.presets}>
                  {PRESETS.map(p => (
                    <button key={p.id} className={`${styles.presetBtn} ${preset === p.id ? styles.presetActive : ''}`} onClick={() => applyPreset(p.id)}>{p.label}</button>
                  ))}
                  <label className={styles.compareChk}>
                    <input type='checkbox' checked={compare} onChange={e => setCompare(e.target.checked)} />
                    前期間と比較
                  </label>
                </div>
                <div className={styles.dateInputs}>
                  <div className={styles.dateField}>
                    <label>From</label>
                    <input type='date' value={periodFrom} onChange={e => { setPeriodFrom(e.target.value); setPreset(null) }} />
                  </div>
                  <div className={styles.dateField}>
                    <label>To</label>
                    <input type='date' value={periodTo} onChange={e => { setPeriodTo(e.target.value); setPreset(null) }} />
                  </div>
                  {compare && prev && (
                    <div className={styles.prevInfo}>比較期間: {prev.from} 〜 {prev.to}</div>
                  )}
                </div>
              </div>
            </section>

            {/* Metric definitions */}
            <div className={styles.metrics}>
              <div className={styles.metricBlock}>
                <div className={styles.metricBlockTitle} style={{ color: 'var(--blue)' }}>受注率 = 分子 ÷ 分母</div>
                <SlotConfig label='▲ 分子（受注）' accent='var(--blue)' conditions={wn.conditions} onConditionsChange={c => setWn(s => ({ ...s, conditions: c }))} dateProp={wn.dateProp} onDatePropChange={d => setWn(s => ({ ...s, dateProp: d }))} />
                <SlotConfig label='▼ 分母（全商談）' accent='var(--text-2)' conditions={wd.conditions} onConditionsChange={c => setWd(s => ({ ...s, conditions: c }))} dateProp={wd.dateProp} onDatePropChange={d => setWd(s => ({ ...s, dateProp: d }))} />
              </div>
              <div className={styles.metricBlock}>
                <div className={styles.metricBlockTitle} style={{ color: 'var(--green)' }}>案件化率 = 分子 ÷ 分母</div>
                <SlotConfig label='▲ 分子（案件化済み）' accent='var(--green)' conditions={cn.conditions} onConditionsChange={c => setCn(s => ({ ...s, conditions: c }))} dateProp={cn.dateProp} onDatePropChange={d => setCn(s => ({ ...s, dateProp: d }))} />
                <SlotConfig label='▼ 分母（全リード）' accent='var(--text-2)' conditions={cd.conditions} onConditionsChange={c => setCd(s => ({ ...s, conditions: c }))} dateProp={cd.dateProp} onDatePropChange={d => setCd(s => ({ ...s, dateProp: d }))} />
              </div>
            </div>

            <div className={styles.fetchRow}>
              <button className={styles.fetchBtn} onClick={handleFetch}>データ取得 →</button>
            </div>

            <StatusBar message={kpiStatus.msg} type={kpiStatus.type} />

            {results && (
              <>
                <div className={styles.cardGrid}>
                  {(results.wn.length > 0 || results.wd.length > 0) && (
                    <MetricCard
                      label='受注率'
                      value={winRate !== null ? `${winRate}%` : '―'}
                      color='var(--blue)'
                      diff={pWinRate !== null ? winRate - pWinRate : undefined}
                      sub={`分子 ${results.wn.length}件 ÷ 分母 ${results.wd.length}件\n分子: ${DATE_LABEL[wn.dateProp]} / 分母: ${DATE_LABEL[wd.dateProp]}${prevResults ? `\n前期: ${pWinRate !== null ? pWinRate + '%' : '―'} (${prevResults.wn.length}/${prevResults.wd.length}件)` : ''}`}
                    />
                  )}
                  {(results.cn.length > 0 || results.cd.length > 0) && (
                    <MetricCard
                      label='案件化率'
                      value={convRate !== null ? `${convRate}%` : '―'}
                      color='var(--green)'
                      diff={pConvRate !== null ? convRate - pConvRate : undefined}
                      sub={`分子 ${results.cn.length}件 ÷ 分母 ${results.cd.length}件\n分子: ${DATE_LABEL[cn.dateProp]} / 分母: ${DATE_LABEL[cd.dateProp]}${prevResults ? `\n前期: ${pConvRate !== null ? pConvRate + '%' : '―'} (${prevResults.cn.length}/${prevResults.cd.length}件)` : ''}`}
                    />
                  )}
                  {results.wn.length > 0 && (
                    <MetricCard label='受注合計金額' value={`¥${(winAmt / 10000).toFixed(0)}万`} sub={`${results.wn.length}件合計`} />
                  )}
                </div>

                {compare && prev && prevResults && (
                  <div className={styles.compareRow}>
                    <CompareChart title='受注率 比較' curValue={winRate} prevValue={pWinRate} curLabel={`当期`} prevLabel={`前期 (${prev.from}〜)`} color='#4f8ef7' dimColor='rgba(79,142,247,0.25)' />
                    <CompareChart title='案件化率 比較' curValue={convRate} prevValue={pConvRate} curLabel={`当期`} prevLabel={`前期 (${prev.from}〜)`} color='#3ecf8e' dimColor='rgba(62,207,142,0.25)' />
                  </div>
                )}

                {/* Snapshot */}
                <div className={styles.snapBox}>
                  <div className={styles.snapTitle}>スナップショット保存</div>
                  <div className={styles.snapPeriod}>{snapPeriodInfo}</div>
                  <div className={styles.snapRow}>
                    <input type='text' value={snapMemo} onChange={e => setSnapMemo(e.target.value)} placeholder='メモ（任意）例: 5月第3週' className={styles.snapInput} />
                    <button className={styles.saveBtn} onClick={handleSave}>スプレッドシートに保存 →</button>
                  </div>
                  {saveStatus && <div className={styles.saveStatus}>{saveStatus}</div>}
                </div>

                <DealTable deals={results.wn} title='受注率 — 分子（受注）' color='var(--blue)' dateProp={wn.dateProp} />
                <DealTable deals={results.wd} title='受注率 — 分母（全商談）' color='var(--text-2)' dateProp={wd.dateProp} />
                <DealTable deals={results.cn} title='案件化率 — 分子（案件化済み）' color='var(--green)' dateProp={cn.dateProp} />
                <DealTable deals={results.cd} title='案件化率 — 分母（全リード）' color='var(--text-2)' dateProp={cd.dateProp} />
              </>
            )}
          </div>
        )}

        {tab === 'trend' && (
          <div className={styles.trendTab}>
            <div className={styles.trendHeader}>
              <button className={styles.fetchBtn} onClick={handleLoadTrend}>読み込む →</button>
              <a href={`https://docs.google.com/spreadsheets/d/1qIYzqMrmQ6Fxtkeef2bOJ12VQAbptGB5gypjQgW62wY`} target='_blank' rel='noreferrer' className={styles.sheetLink}>スプレッドシートを開く ↗</a>
            </div>
            <StatusBar message={trendStatus.msg} type={trendStatus.type} />

            {trendRows && (() => {
              const labels = trendRows.map(r => (r[2] || r[0] || '').slice(0, 10))
              const winRates = trendRows.map(r => parseFloat(r[3]) || 0)
              const convRates = trendRows.map(r => parseFloat(r[7]) || 0)
              const wnC = trendRows.map(r => parseInt(r[4]) || 0)
              const cnC = trendRows.map(r => parseInt(r[8]) || 0)
              return (
                <>
                  <TrendChart title='受注率 推移' labels={labels} datasets={[{ label: '受注率', data: winRates, borderColor: '#4f8ef7', backgroundColor: 'rgba(79,142,247,0.07)', borderWidth: 2, pointRadius: 4, fill: true, tension: 0.3 }]} />
                  <TrendChart title='案件化率 推移' labels={labels} datasets={[{ label: '案件化率', data: convRates, borderColor: '#3ecf8e', backgroundColor: 'rgba(62,207,142,0.07)', borderWidth: 2, pointRadius: 4, fill: true, tension: 0.3 }]} />
                  <TrendChart title='件数 推移' labels={labels} yUnit='' maxY={null} datasets={[
                    { type: 'bar', label: '受注', data: wnC, backgroundColor: '#4f8ef7', borderRadius: 4 },
                    { type: 'bar', label: '案件化', data: cnC, backgroundColor: '#3ecf8e', borderRadius: 4 },
                  ]} />

                  <div className={styles.sectionTitle} style={{ marginTop: 16 }}>スナップショット一覧</div>
                  <div className={styles.scroll}>
                    <table className={styles.snapTable}>
                      <thead>
                        <tr>
                          <th>保存日時</th><th>スナップ期間</th>
                          <th>受注率</th><th>受注 分子/分母</th>
                          <th>案件化率</th><th>案件化 分子/分母</th>
                          <th>受注金額</th><th>担当者</th><th>メモ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trendRows.map((r, i) => (
                          <tr key={i}>
                            <td>{(r[0] || '').slice(0, 16)}</td>
                            <td>{r[1] || ''}〜{r[2] || ''}</td>
                            <td>{r[3] !== undefined && r[3] !== '' ? r[3] + '%' : '-'}</td>
                            <td>{r[4] || '-'}/{r[5] || '-'}</td>
                            <td>{r[7] !== undefined && r[7] !== '' ? r[7] + '%' : '-'}</td>
                            <td>{r[8] || '-'}/{r[9] || '-'}</td>
                            <td>{r[6] ? `¥${r[6]}万` : '-'}</td>
                            <td>{r[14] || ''}</td>
                            <td>{r[15] || ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )
            })()}
          </div>
        )}
      </main>
    </div>
  )
}
