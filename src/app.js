import express from 'express'
import cors from 'cors'
import { libraryStore } from './store/libraryStore.js'
import { requestLogger } from './middleware/requestLogger.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { createBooksRouter } from './routes/booksRoutes.js'
import { createIssuesRouter } from './routes/issuesRoutes.js'
import { createIssuesController } from './controllers/issuesController.js'
import { getApiExplorerHtml } from './views/apiExplorer.js'

export function createApp(store = libraryStore) {
  const app = express()

  app.use(cors())
  app.use(express.json())
  app.use(requestLogger)

  app.get('/', (req, res) => {
    if (req.accepts(['html', 'json']) === 'html') {
      return res.status(200).type('html').send(getApiExplorerHtml())
    }
    return res.status(200).json({
      name: 'College Library REST API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        stats: '/api/stats',
        books: '/api/books',
        issues: '/api/issues',
      },
    })
  })

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    })
  })

  app.get('/api/stats', (_req, res) => {
    const db = store.load()
    const today = new Date().toISOString().slice(0, 10)
    const totalCopies = db.books.reduce((sum, b) => sum + b.totalCopies, 0)
    const availableCopies = db.books.reduce(
      (sum, b) => sum + b.availableCopies,
      0,
    )
    const activeIssues = db.issues.filter((i) => i.status === 'issued')
    const overdueIssues = activeIssues.filter((i) => i.dueDate < today)

    res.status(200).json({
      data: {
        totalTitles: db.books.length,
        totalCopies,
        availableCopies,
        issuedCopies: totalCopies - availableCopies,
        activeIssuesCount: activeIssues.length,
        overdueIssuesCount: overdueIssues.length,
        returnedIssuesCount: db.issues.length - activeIssues.length,
      },
    })
  })

  app.get('/api/stats/categories', (_req, res) => {
    const db = store.load()
    const map = new Map()

    for (const book of db.books) {
      const current = map.get(book.category) || {
        category: book.category,
        titlesCount: 0,
        totalCopies: 0,
        availableCopies: 0,
      }
      current.titlesCount += 1
      current.totalCopies += book.totalCopies
      current.availableCopies += book.availableCopies
      map.set(book.category, current)
    }

    const categories = Array.from(map.values()).map((entry) => {
      const issued = entry.totalCopies - entry.availableCopies
      const utilizationPercent =
        entry.totalCopies > 0
          ? Math.round((issued / entry.totalCopies) * 100)
          : 0
      return { ...entry, utilizationPercent }
    })

    res.status(200).json({ data: categories })
  })

  app.use('/api/books', createBooksRouter(store))
  app.use('/api/issues', createIssuesRouter(store))

  const issuesController = createIssuesController(store)
  app.get('/api/students/:studentId/issues', issuesController.getStudentIssues)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp()
