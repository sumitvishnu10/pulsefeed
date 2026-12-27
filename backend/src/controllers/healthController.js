import { getDatabaseStatus } from '../config/db.js'

export function getHealth(_req, res) {
  res.json({
    status: 'ok',
    db: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  })
}
