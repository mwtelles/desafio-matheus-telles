import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'

const pexec = promisify(exec)

module.exports = async () => {
  const cwd = path.resolve(__dirname, '../../')
  const env = { ...process.env, DATABASE_URL: 'file:./test.db' }
  await pexec('npx prisma migrate deploy', { cwd, env })
}
