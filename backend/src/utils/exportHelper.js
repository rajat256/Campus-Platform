/**
 * Utility to generate CSV text from records and field definitions.
 */
export function generateCSV(data = [], fields = []) {
  if (!fields.length) return ''

  const headerRow = fields.map(f => `"${String(f.label).replace(/"/g, '""')}"`).join(',')

  const getNestedVal = (obj, path) => {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : ''), obj)
  }

  const rows = data.map(item => {
    return fields.map(f => {
      let val = typeof f.getValue === 'function' ? f.getValue(item) : getNestedVal(item, f.key)
      if (val === null || val === undefined) val = ''
      if (val instanceof Date) val = val.toISOString().split('T')[0]
      return `"${String(val).replace(/"/g, '""')}"`
    }).join(',')
  })

  return [headerRow, ...rows].join('\r\n')
}

export function sendCSVResponse(res, csvString, filename = 'export.csv') {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  return res.status(200).send(csvString)
}

export default { generateCSV, sendCSVResponse }
