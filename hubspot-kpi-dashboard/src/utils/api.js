import { ANTHROPIC_API, ANTHROPIC_MODEL, HUBSPOT_MCP_URL, GDRIVE_MCP_URL, SHEET_ID } from './constants.js'

function extractJSON(raw) {
  const clean = raw.replace(/```json|```/g, '').trim()
  const s = clean.indexOf('['), e = clean.lastIndexOf(']')
  if (s < 0 || e <= s) return []
  try { return JSON.parse(clean.slice(s, e + 1)) } catch { return [] }
}

async function callAnthropic(system, userContent, mcpServers) {
  const res = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 1000,
      system,
      messages: [{ role: 'user', content: userContent }],
      mcp_servers: mcpServers,
    }),
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  const data = await res.json()
  const toolResults = data.content.filter(b => b.type === 'mcp_tool_result').map(b => b.content?.[0]?.text || '').join('\n')
  const textBlocks = data.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return toolResults || textBlocks
}

export async function queryHubSpot(filterGroups) {
  if (!filterGroups.length) return []
  const props = [
    'dealname', 'pipeline', 'dealstage', 'amount_in_home_currency',
    'createdate', 'closedate', 'first_meeting_date',
    'notes_last_contacted', 'engagements_last_meeting_booked',
    'hs_is_closed_won', 'hs_is_closed', 'hubspot_owner_id',
  ]
  const raw = await callAnthropic(
    'Execute the HubSpot MCP tool and return ONLY a raw JSON array of deal records with flattened properties. No markdown, no explanation.',
    `Use HubSpot MCP search_crm_objects for deals.\nfilterGroups:${JSON.stringify(filterGroups)}\nproperties:${JSON.stringify(props)}\nlimit:200\nReturn ONLY a raw JSON array.`,
    [{ type: 'url', url: HUBSPOT_MCP_URL, name: 'hubspot' }],
  )
  return extractJSON(raw).map(normalizeDeal)
}

function normalizeDeal(d) {
  const p = d.properties || d
  return {
    id: d.id || p.hs_object_id,
    name: p.dealname || '(名称なし)',
    pipeline: p.pipeline || '',
    stage: p.dealstage || '',
    amount: parseFloat(p.amount_in_home_currency || 0) || 0,
    createdate: (p.createdate || '').slice(0, 10),
    closedate: (p.closedate || '').slice(0, 10),
    first_meeting_date: (p.first_meeting_date || '').slice(0, 10),
    lastContacted: (p.notes_last_contacted || '').slice(0, 10),
    lastMeeting: (p.engagements_last_meeting_booked || '').slice(0, 10),
    ownerId: p.hubspot_owner_id || '',
  }
}

export function getDateValue(deal, prop) {
  return ({
    createdate: deal.createdate,
    closedate: deal.closedate,
    first_meeting_date: deal.first_meeting_date,
    notes_last_contacted: deal.lastContacted,
    engagements_last_meeting_booked: deal.lastMeeting,
  })[prop] || ''
}

export function buildFilterGroups(conditions, dateProp, from, to, ownerIds) {
  const df = []
  if (from) df.push({ propertyName: dateProp, operator: 'GTE', value: new Date(from).getTime().toString() })
  if (to) df.push({ propertyName: dateProp, operator: 'LTE', value: (new Date(to).getTime() + 86399999).toString() })
  if (ownerIds.length) df.push({ propertyName: 'hubspot_owner_id', operator: 'IN', values: ownerIds })

  if (!conditions.length) return df.length ? [{ filters: df }] : []

  const byPipe = {}
  conditions.forEach(c => {
    if (!byPipe[c.pipeId]) byPipe[c.pipeId] = { pipeId: c.pipeId, stages: [] }
    if (c.stageId) byPipe[c.pipeId].stages.push(c.stageId)
  })
  return Object.values(byPipe).map(g => {
    const f = [{ propertyName: 'pipeline', operator: 'EQ', value: g.pipeId }, ...df]
    if (g.stages.length) f.push({ propertyName: 'dealstage', operator: 'IN', values: g.stages })
    return { filters: f }
  })
}

export function calcRate(num, den) {
  return den > 0 ? Math.round(num / den * 100) : null
}

// Google Sheets
export async function appendSheetRow(values) {
  const row = values.join(',')
  const raw = await callAnthropic(
    'You are a Google Drive assistant. Execute the requested operation and return only "OK" or an error message.',
    `Append a new row to Google Sheets file ID "${SHEET_ID}", sheet "シート1".\nRow (comma-separated): ${row}\nAppend after the last existing row. Return "OK".`,
    [{ type: 'url', url: GDRIVE_MCP_URL, name: 'gdrive' }],
  )
  return raw
}

export async function readSheetRows() {
  const raw = await callAnthropic(
    'You are a Google Drive assistant. Read the spreadsheet and return ONLY a raw JSON array of arrays representing rows. No markdown, no explanation.',
    `Read Google Sheets file ID "${SHEET_ID}", sheet "シート1". Return ALL rows as JSON array of arrays.`,
    [{ type: 'url', url: GDRIVE_MCP_URL, name: 'gdrive' }],
  )
  return extractJSON(raw)
}

// LocalStorage helpers for last snapshot date
export function getLastSnapDate() {
  try { return localStorage.getItem('kpi_lastSnapDate') || '' } catch { return '' }
}
export function setLastSnapDate(d) {
  try { localStorage.setItem('kpi_lastSnapDate', d) } catch {}
}
