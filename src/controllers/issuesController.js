import {
  parsePagination,
  validateIssuePayload,
} from '../utils/validators.js'

const DAILY_FINE_INR = 10
const MAX_ACTIVE_ISSUES_PER_STUDENT = 3

function getDaysOverdue(issue) {
  const referenceDate =
    issue.status === 'returned' && issue.returnedAt
      ? issue.returnedAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10)

  if (referenceDate <= issue.dueDate) return 0
  const diffMs = Date.parse(referenceDate) - Date.parse(issue.dueDate)
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
}

function enrichIssue(issue) {
  const daysOverdue = getDaysOverdue(issue)
  return {
    ...issue,
    overdue: issue.status === 'issued' && daysOverdue > 0,
    daysOverdue,
    fineAmount: daysOverdue * DAILY_FINE_INR,
  }
}

export function createIssuesController(store) {
  function listIssues(req, res) {
    const db = store.load()
    const { status = '', studentId = '', search = '' } = req.query
    const { page, limit } = parsePagination(req.query)

    let results = db.issues.map(enrichIssue)

    const statusTerm = String(status).trim().toLowerCase()
    if (statusTerm === 'overdue') {
      results = results.filter((issue) => issue.overdue)
    } else if (statusTerm === 'issued' || statusTerm === 'returned') {
      results = results.filter((issue) => issue.status === statusTerm)
    }

    const studentTerm = String(studentId).trim().toLowerCase()
    if (studentTerm) {
      results = results.filter(
        (issue) => issue.studentId.toLowerCase() === studentTerm,
      )
    }

    const searchTerm = String(search).trim().toLowerCase()
    if (searchTerm) {
      results = results.filter(
        (issue) =>
          issue.bookTitle.toLowerCase().includes(searchTerm) ||
          issue.studentName.toLowerCase().includes(searchTerm) ||
          issue.studentId.toLowerCase().includes(searchTerm),
      )
    }

    results.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))

    const total = results.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const offset = (page - 1) * limit
    const paginated = results.slice(offset, offset + limit)

    res.status(200).json({
      data: paginated,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    })
  }

  function getIssueById(req, res) {
    const db = store.load()
    const issue = db.issues.find((item) => item.id === req.params.id)
    if (!issue) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Issue with id "${req.params.id}" was not found`,
      })
    }
    return res.status(200).json({ data: enrichIssue(issue) })
  }

  function createIssue(req, res) {
    const { valid, errors, data } = validateIssuePayload(req.body || {})
    if (!valid) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors,
      })
    }

    const db = store.load()
    const book = db.books.find((item) => item.id === data.bookId)
    if (!book) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${data.bookId}" was not found`,
      })
    }

    if (book.availableCopies < 1) {
      return res.status(409).json({
        error: 'Conflict',
        message: `No available copies left for "${book.title}"`,
      })
    }

    const activeForStudent = db.issues.filter(
      (item) =>
        item.studentId === data.studentId && item.status === 'issued',
    ).length
    if (activeForStudent >= MAX_ACTIVE_ISSUES_PER_STUDENT) {
      return res.status(409).json({
        error: 'Conflict',
        message: `Student "${data.studentId}" has reached the maximum limit of ${MAX_ACTIVE_ISSUES_PER_STUDENT} active borrowed books`,
      })
    }

    book.availableCopies -= 1

    const newIssue = {
      id: `iss-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: book.id,
      bookTitle: book.title,
      studentName: data.studentName,
      studentId: data.studentId,
      issuedAt: new Date().toISOString(),
      dueDate: data.dueDate,
      returnedAt: null,
      status: 'issued',
    }

    db.issues.unshift(newIssue)
    store.save(db)

    return res.status(201).json({
      message: 'Book issued successfully',
      data: enrichIssue(newIssue),
    })
  }

  function returnIssue(req, res) {
    const db = store.load()
    const issue = db.issues.find((item) => item.id === req.params.id)
    if (!issue) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Issue with id "${req.params.id}" was not found`,
      })
    }

    if (issue.status === 'returned') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'This book issue has already been marked as returned',
      })
    }

    issue.status = 'returned'
    issue.returnedAt = new Date().toISOString()

    const book = db.books.find((item) => item.id === issue.bookId)
    if (book && book.availableCopies < book.totalCopies) {
      book.availableCopies += 1
    }

    store.save(db)

    return res.status(200).json({
      message: 'Book returned successfully',
      data: enrichIssue(issue),
    })
  }

  function deleteIssue(req, res) {
    const db = store.load()
    const index = db.issues.findIndex((item) => item.id === req.params.id)
    if (index === -1) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Issue with id "${req.params.id}" was not found`,
      })
    }

    const [removed] = db.issues.splice(index, 1)
    if (removed.status === 'issued') {
      const book = db.books.find((item) => item.id === removed.bookId)
      if (book && book.availableCopies < book.totalCopies) {
        book.availableCopies += 1
      }
    }

    store.save(db)

    return res.status(200).json({
      message: 'Issue record deleted successfully',
      data: removed,
    })
  }

  function getStudentIssues(req, res) {
    const db = store.load()
    const studentId = String(req.params.studentId || '').trim().toUpperCase()
    const studentIssues = db.issues
      .filter((item) => item.studentId.toUpperCase() === studentId)
      .map(enrichIssue)
      .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))

    const activeCount = studentIssues.filter((i) => i.status === 'issued').length
    const totalPendingFine = studentIssues
      .filter((i) => i.status === 'issued')
      .reduce((sum, i) => sum + i.fineAmount, 0)

    return res.status(200).json({
      data: {
        studentId,
        activeCount,
        remainingQuota: Math.max(0, MAX_ACTIVE_ISSUES_PER_STUDENT - activeCount),
        totalPendingFine,
        issues: studentIssues,
      },
    })
  }

  function renewIssue(req, res) {
    const db = store.load()
    const issue = db.issues.find((item) => item.id === req.params.id)
    if (!issue) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Issue with id "${req.params.id}" was not found`,
      })
    }

    if (issue.status === 'returned') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'Cannot renew a book that has already been returned',
      })
    }

    const enriched = enrichIssue(issue)
    if (enriched.overdue) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'Cannot renew an overdue book; please return and pay fine first',
      })
    }

    const nextDue = new Date(Date.parse(issue.dueDate) + 7 * 86400000)
    issue.dueDate = nextDue.toISOString().slice(0, 10)
    issue.renewedCount = (issue.renewedCount || 0) + 1
    store.save(db)

    return res.status(200).json({
      message: 'Due date extended by 7 days',
      data: enrichIssue(issue),
    })
  }

  return {
    listIssues,
    getIssueById,
    createIssue,
    returnIssue,
    renewIssue,
    deleteIssue,
    getStudentIssues,
  }
}
