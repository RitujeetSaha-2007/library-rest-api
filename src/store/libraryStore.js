import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SEED_DATA } from '../data/seedData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_DATA_PATH = path.resolve(__dirname, '../../data/library.json')

function cloneSeed() {
  return JSON.parse(JSON.stringify(SEED_DATA))
}

export function createLibraryStore(dataFilePath = DEFAULT_DATA_PATH) {
  let memoryCache = null

  function load() {
    if (memoryCache) return memoryCache

    try {
      if (fs.existsSync(dataFilePath)) {
        const raw = fs.readFileSync(dataFilePath, 'utf8')
        const parsed = JSON.parse(raw)
        if (
          parsed &&
          Array.isArray(parsed.books) &&
          Array.isArray(parsed.issues)
        ) {
          memoryCache = parsed
          return memoryCache
        }
      }
    } catch {
      // Fall back to seed data if file read fails
    }

    memoryCache = cloneSeed()
    save(memoryCache)
    return memoryCache
  }

  function save(data) {
    memoryCache = data
    try {
      fs.mkdirSync(path.dirname(dataFilePath), { recursive: true })
      fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf8')
    } catch {
      // Read-only serverless environments keep state in memoryCache
    }
  }

  function reset() {
    const fresh = cloneSeed()
    save(fresh)
    return fresh
  }

  return {
    load,
    save,
    reset,
  }
}

export const libraryStore = createLibraryStore()
