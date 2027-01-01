import {
  parsePagination,
  validateBookPayload,
} from '../utils/validators.js'

export function createBooksController(store) {
  function listBooks(req, res) {
    const db = store.load()
    const { search = '', category = '', available, sort = 'newest' } = req.query
    const { page, limit } = parsePagination(req.query)

    let results = [...db.books]

    const searchTerm = String(search).trim().toLowerCase()
    if (searchTerm) {
      results = results.filter(
        (book) =>
          book.title.toLowerCase().includes(searchTerm) ||
          book.author.toLowerCase().includes(searchTerm) ||
          book.isbn.toLowerCase().includes(searchTerm) ||
          book.category.toLowerCase().includes(searchTerm),
      )
    }

    const categoryTerm = String(category).trim().toLowerCase()
    if (categoryTerm) {
      results = results.filter(
        (book) => book.category.toLowerCase() === categoryTerm,
      )
    }

    if (available === 'true') {
      results = results.filter((book) => book.availableCopies > 0)
    } else if (available === 'false') {
      results = results.filter((book) => book.availableCopies === 0)
    }

    if (sort === 'title') {
      results.sort((a, b) => a.title.localeCompare(b.title))
    } else if (sort === 'year') {
      results.sort((a, b) => b.publishedYear - a.publishedYear)
    } else {
      results.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }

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

  function getBookById(req, res) {
    const db = store.load()
    const book = db.books.find((item) => item.id === req.params.id)
    if (!book) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }
    return res.status(200).json({ data: book })
  }

  function createBook(req, res) {
    const { valid, errors, data } = validateBookPayload(req.body || {})
    if (!valid) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors,
      })
    }

    const db = store.load()
    const duplicate = db.books.find((item) => item.isbn === data.isbn)
    if (duplicate) {
      return res.status(409).json({
        error: 'Conflict',
        message: `A book with ISBN "${data.isbn}" already exists`,
      })
    }

    const newBook = {
      id: `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ...data,
      availableCopies: data.totalCopies,
      createdAt: new Date().toISOString(),
    }

    db.books.unshift(newBook)
    store.save(db)

    return res.status(201).json({
      message: 'Book created successfully',
      data: newBook,
    })
  }

  function updateBook(req, res) {
    const isPartial = req.method === 'PATCH'
    const { valid, errors, data } = validateBookPayload(req.body || {}, {
      partial: isPartial,
    })
    if (!valid) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors,
      })
    }

    const db = store.load()
    const index = db.books.findIndex((item) => item.id === req.params.id)
    if (index === -1) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }

    const existing = db.books[index]

    if (data.isbn && data.isbn !== existing.isbn) {
      const duplicate = db.books.find(
        (item) => item.isbn === data.isbn && item.id !== existing.id,
      )
      if (duplicate) {
        return res.status(409).json({
          error: 'Conflict',
          message: `Another book with ISBN "${data.isbn}" already exists`,
        })
      }
    }

    const activeIssuedCount = existing.totalCopies - existing.availableCopies
    if (data.totalCopies !== undefined && data.totalCopies < activeIssuedCount) {
      return res.status(400).json({
        error: 'Validation Error',
        details: [
          `totalCopies (${data.totalCopies}) cannot be less than currently issued copies (${activeIssuedCount})`,
        ],
      })
    }

    const nextTotalCopies =
      data.totalCopies !== undefined ? data.totalCopies : existing.totalCopies
    const updated = {
      ...existing,
      ...data,
      availableCopies: nextTotalCopies - activeIssuedCount,
      updatedAt: new Date().toISOString(),
    }

    db.books[index] = updated
    store.save(db)

    return res.status(200).json({
      message: 'Book updated successfully',
      data: updated,
    })
  }

  function deleteBook(req, res) {
    const db = store.load()
    const index = db.books.findIndex((item) => item.id === req.params.id)
    if (index === -1) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }

    const hasActiveIssues = db.issues.some(
      (issue) => issue.bookId === req.params.id && issue.status === 'issued',
    )
    if (hasActiveIssues) {
      return res.status(409).json({
        error: 'Conflict',
        message:
          'Cannot delete a book that currently has active issued copies',
      })
    }

    const [removed] = db.books.splice(index, 1)
    store.save(db)

    return res.status(200).json({
      message: 'Book deleted successfully',
      data: removed,
    })
  }

  function getBookHistory(req, res) {
    const db = store.load()
    const book = db.books.find((item) => item.id === req.params.id)
    if (!book) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }

    const history = db.issues
      .filter((issue) => issue.bookId === book.id)
      .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))

    return res.status(200).json({
      data: {
        book,
        totalIssues: history.length,
        activeIssues: history.filter((i) => i.status === 'issued').length,
        history,
      },
    })
  }

  function listBookReservations(req, res) {
    const db = store.load()
    const book = db.books.find((item) => item.id === req.params.id)
    if (!book) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }

    const reservations = Array.isArray(db.reservations)
      ? db.reservations.filter((r) => r.bookId === book.id)
      : []

    return res.status(200).json({
      data: {
        bookId: book.id,
        bookTitle: book.title,
        queueLength: reservations.length,
        reservations,
      },
    })
  }

  function reserveBook(req, res) {
    const { studentName, studentId } = req.body || {}
    const errors = []
    if (typeof studentName !== 'string' || studentName.trim().length < 2) {
      errors.push('studentName must be at least 2 characters')
    }
    if (typeof studentId !== 'string' || studentId.trim().length < 3) {
      errors.push('studentId must be at least 3 characters')
    }
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation Error',
        details: errors,
      })
    }

    const db = store.load()
    const book = db.books.find((item) => item.id === req.params.id)
    if (!book) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Book with id "${req.params.id}" was not found`,
      })
    }

    if (!Array.isArray(db.reservations)) {
      db.reservations = []
    }

    const normalizedStudentId = studentId.trim().toUpperCase()
    const alreadyReserved = db.reservations.some(
      (r) => r.bookId === book.id && r.studentId === normalizedStudentId,
    )
    if (alreadyReserved) {
      return res.status(409).json({
        error: 'Conflict',
        message: `Student "${normalizedStudentId}" already has an active reservation for "${book.title}"`,
      })
    }

    const reservation = {
      id: `res-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: book.id,
      bookTitle: book.title,
      studentName: studentName.trim(),
      studentId: normalizedStudentId,
      reservedAt: new Date().toISOString(),
    }

    db.reservations.push(reservation)
    store.save(db)

    return res.status(201).json({
      message: 'Book reserved successfully',
      data: reservation,
    })
  }

  function cancelReservation(req, res) {
    const db = store.load()
    if (!Array.isArray(db.reservations)) {
      db.reservations = []
    }

    const index = db.reservations.findIndex(
      (r) =>
        r.bookId === req.params.id && r.id === req.params.reservationId,
    )
    if (index === -1) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Reservation not found for this book',
      })
    }

    const [removed] = db.reservations.splice(index, 1)
    store.save(db)

    return res.status(200).json({
      message: 'Reservation cancelled successfully',
      data: removed,
    })
  }

  return {
    listBooks,
    getBookById,
    getBookHistory,
    listBookReservations,
    reserveBook,
    cancelReservation,
    createBook,
    updateBook,
    deleteBook,
  }
}
