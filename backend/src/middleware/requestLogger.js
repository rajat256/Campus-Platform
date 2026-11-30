import { randomUUID } from 'node:crypto'

export function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint()
  const path = req.originalUrl.split('?')[0]
  req.requestId = randomUUID()
  res.setHeader('X-Request-Id', req.requestId)

  res.once('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6
    console.info(JSON.stringify({
      requestId: req.requestId,
      method: req.method,
      path,
      status: res.statusCode,
      durationMs: Math.round(durationMs)
    }))
  })

  next()
}

export default requestLogger
