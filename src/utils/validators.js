const CURRENT_YEAR = new Date().getFullYear() + 1

export function validateBookPayload(body, { partial = false } = {}) {
  const errors = []
  const data = {}

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 2) {
      errors.push('title must be a string with at least 2 characters')
    } else {
      data.title = body.title.trim()
    }
  }

  if (!partial || body.author !== undefined) {
    if (typeof body.author !== 'string' || body.author.trim().length < 2) {
      errors.push('author must be a string with at least 2 characters')
    } else {
      data.author = body.author.trim()
    }
  }

  if (!partial || body.isbn !== undefined) {
    const rawIsbn =
      typeof body.isbn === 'string' ? body.isbn.replace(/[-\s]/g, '') : ''
    if (!/^\d{10}(\d{3})?$/.test(rawIsbn)) {
      errors.push('isbn must be a valid 10- or 13-digit ISBN')
    } else {
      data.isbn = rawIsbn
    }
  }

  if (!partial || body.category !== undefined) {
    if (typeof body.category !== 'string' || body.category.trim().length < 2) {
      errors.push('category must be a non-empty string')
    } else {
      data.category = body.category.trim()
    }
  }

  if (!partial || body.publishedYear !== undefined) {
    const year = Number(body.publishedYear)
    if (!Number.isInteger(year) || year < 1450 || year > CURRENT_YEAR) {
      errors.push(`publishedYear must be an integer between 1450 and ${CURRENT_YEAR}`)
    } else {
      data.publishedYear = year
    }
  }

  if (!partial || body.totalCopies !== undefined) {
    const copies = Number(body.totalCopies)
    if (!Number.isInteger(copies) || copies < 1 || copies > 500) {
      errors.push('totalCopies must be an integer between 1 and 500')
    } else {
      data.totalCopies = copies
    }
  }

  if (partial && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('At least one updatable field must be provided')
  }

  return { valid: errors.length === 0, errors, data }
}

export function validateIssuePayload(body) {
  const errors = []
  const data = {}

  if (typeof body.bookId !== 'string' || !body.bookId.trim()) {
    errors.push('bookId is required')
  } else {
    data.bookId = body.bookId.trim()
  }

  if (
    typeof body.studentName !== 'string' ||
    body.studentName.trim().length < 2
  ) {
    errors.push('studentName must be at least 2 characters')
  } else {
    data.studentName = body.studentName.trim()
  }

  if (typeof body.studentId !== 'string' || body.studentId.trim().length < 3) {
    errors.push('studentId must be at least 3 characters')
  } else {
    data.studentId = body.studentId.trim().toUpperCase()
  }

  if (body.dueDate !== undefined) {
    if (
      typeof body.dueDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ||
      Number.isNaN(Date.parse(body.dueDate))
    ) {
      errors.push('dueDate must be a valid YYYY-MM-DD date')
    } else {
      data.dueDate = body.dueDate
    }
  } else {
    const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    data.dueDate = defaultDue.toISOString().slice(0, 10)
  }

  return { valid: errors.length === 0, errors, data }
}

export function parsePagination(query) {
  const rawPage = query.page !== undefined ? Number(query.page) : 1
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 10

  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const limit =
    Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10

  return { page, limit }
}
