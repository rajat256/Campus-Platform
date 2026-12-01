import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

// Keep environment loading independent of the process working directory.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })
