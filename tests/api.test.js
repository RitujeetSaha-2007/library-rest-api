import { after, before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createApp } from '../src/app.js'
import { createLibraryStore } from '../src/store/libraryStore.js'

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'library-api-test-'))
const testDataPath = path.join(tempDir, 'library.json')
const store = createLibraryStore(testDataPath)
const app = createApp(store)

let server
let baseUrl

before(async () => {
  process.env.NODE_ENV = 'test'
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address()
      baseUrl = `http://127.0.0.1:${port}`
      resolve()
    })
  })
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
  fs.rmSync(tempDir, { recursive: true, force: true })
})

describe('College Library REST API', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'ok')
  })

  it('GET /api/books supports search and pagination', async () => {
    const res = await fetch(`${baseUrl}/api/books?search=Clean&page=1&limit=2`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.data.length, 1)
    assert.equal(body.data[0].title, 'Clean Code')
    assert.equal(body.pagination.limit, 2)
    assert.equal(body.pagination.total, 1)
  })

  it('POST /api/books validates input and returns 400 on invalid payload', async () => {
    const res = await fetch(`${baseUrl}/api/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'A', isbn: 'bad' }),
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.error, 'Validation Error')
    assert.ok(body.details.length >= 2)
  })

  it('POST, PATCH, and DELETE /api/books full lifecycle', async () => {
    const createRes = await fetch(`${baseUrl}/api/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'The Pragmatic Programmer',
        author: 'Andrew Hunt',
        isbn: '9780135957059',
        category: 'Software Engineering',
        publishedYear: 2019,
        totalCopies: 3,
      }),
    })
    assert.equal(createRes.status, 201)
    const created = await createRes.json()
    const bookId = created.data.id
    assert.equal(created.data.availableCopies, 3)

    const patchRes = await fetch(`${baseUrl}/api/books/${bookId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalCopies: 5 }),
    })
    assert.equal(patchRes.status, 200)
    const patched = await patchRes.json()
    assert.equal(patched.data.availableCopies, 5)

    const delRes = await fetch(`${baseUrl}/api/books/${bookId}`, {
      method: 'DELETE',
    })
    assert.equal(delRes.status, 200)

    const getMissing = await fetch(`${baseUrl}/api/books/${bookId}`)
    assert.equal(getMissing.status, 404)
  })

  it('POST /api/issues decrements copies and PATCH /return restores them', async () => {
    const issueRes = await fetch(`${baseUrl}/api/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookId: 'bk-103',
        studentName: 'Sam Verma',
        studentId: 'CS2024-099',
        dueDate: '2027-01-15',
      }),
    })
    assert.equal(issueRes.status, 201)
    const issued = await issueRes.json()
    const issueId = issued.data.id

    const bookAfterIssue = await (
      await fetch(`${baseUrl}/api/books/bk-103`)
    ).json()
    assert.equal(bookAfterIssue.data.availableCopies, 3)

    const returnRes = await fetch(`${baseUrl}/api/issues/${issueId}/return`, {
      method: 'PATCH',
    })
    assert.equal(returnRes.status, 200)
    const returned = await returnRes.json()
    assert.equal(returned.data.status, 'returned')

    const doubleReturn = await fetch(
      `${baseUrl}/api/issues/${issueId}/return`,
      { method: 'PATCH' },
    )
    assert.equal(doubleReturn.status, 409)

    const bookAfterReturn = await (
      await fetch(`${baseUrl}/api/books/bk-103`)
    ).json()
    assert.equal(bookAfterReturn.data.availableCopies, 4)
  })

  it('Returns 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`)
    assert.equal(res.status, 404)
  })

  it('GET /api/books/:id/history and /api/students/:studentId/issues return borrowing records and fines', async () => {
    const historyRes = await fetch(`${baseUrl}/api/books/bk-102/history`)
    assert.equal(historyRes.status, 200)
    const historyBody = await historyRes.json()
    assert.equal(historyBody.data.book.id, 'bk-102')
    assert.ok(historyBody.data.totalIssues >= 1)

    const studentRes = await fetch(`${baseUrl}/api/students/CS2024-027/issues`)
    assert.equal(studentRes.status, 200)
    const studentBody = await studentRes.json()
    assert.equal(studentBody.data.studentId, 'CS2024-027')
    assert.equal(studentBody.data.activeCount, 1)
    assert.equal(studentBody.data.remainingQuota, 2)
    assert.ok(studentBody.data.totalPendingFine > 0)
  })

  it('Enforces max 3 active borrowed books per student with 409 Conflict', async () => {
    const student = { studentName: 'Limit Tester', studentId: 'CS2024-LIMIT' }
    for (const bookId of ['bk-101', 'bk-103', 'bk-105']) {
      const r = await fetch(`${baseUrl}/api/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...student, bookId }),
      })
      assert.equal(r.status, 201)
    }

    const fourth = await fetch(`${baseUrl}/api/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...student, bookId: 'bk-106' }),
    })
    assert.equal(fourth.status, 409)
  })

  it('GET /api/stats/categories returns category utilization breakdown', async () => {
    const res = await fetch(`${baseUrl}/api/stats/categories`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.ok(Array.isArray(body.data))
    assert.ok(body.data.length >= 4)
    assert.ok(typeof body.data[0].utilizationPercent === 'number')
  })

  it('POST /api/books/:id/reserve creates a hold and blocks duplicate reservations', async () => {
    const reserveRes = await fetch(`${baseUrl}/api/books/bk-101/reserve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Kabir Mehta',
        studentId: 'CS2024-088',
      }),
    })
    assert.equal(reserveRes.status, 201)

    const dupRes = await fetch(`${baseUrl}/api/books/bk-101/reserve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Kabir Mehta',
        studentId: 'CS2024-088',
      }),
    })
    assert.equal(dupRes.status, 409)

    const listRes = await fetch(`${baseUrl}/api/books/bk-101/reservations`)
    assert.equal(listRes.status, 200)
    const listBody = await listRes.json()
    assert.equal(listBody.data.queueLength, 1)

    const resId = listBody.data.reservations[0].id
    const cancelRes = await fetch(
      `${baseUrl}/api/books/bk-101/reservations/${resId}`,
      { method: 'DELETE' },
    )
    assert.equal(cancelRes.status, 200)
  })

  it('PATCH /api/issues/:id/renew extends due date by 7 days', async () => {
    const renewRes = await fetch(`${baseUrl}/api/issues/iss-201/renew`, {
      method: 'PATCH',
    })
    assert.equal(renewRes.status, 200)
    const body = await renewRes.json()
    assert.equal(body.data.renewedCount, 1)
  })
})
