# College Library REST API

An Express.js REST API built for a college library to manage **books** and **book issues/returns**, featuring strict input validation, proper HTTP status codes, search & pagination, library statistics, automated tests, and a ready-to-import Postman collection.

- **Live API & Interactive Console (Vercel):** https://library-rest-api.vercel.app
- **Repository:** https://github.com/RitujeetSaha-2007/library-rest-api

## Features

- **Books CRUD (`/api/books`):** Create, read, update (`PUT` & `PATCH`), and delete books with ISBN uniqueness checks and copy-count safety.
- **Issues & Returns (`/api/issues`):** Issue books to students (atomically decrementing `availableCopies`), enforce a max-3 active books per student quota (`409 Conflict`), mark books returned (`PATCH /api/issues/:id/return`), calculate overdue fines (`₹10/day`), and delete issue records.
- **Book History, Reservations & Student Quota:** `GET /api/books/:id/history`, `POST /api/books/:id/reserve` (hold queue with duplicate check), `GET /api/books/:id/reservations`, and `GET /api/students/:studentId/issues`.
- **Category Analytics:** `GET /api/stats/categories` returns title counts, available copies, and utilization % per category.
- **Interactive Developer Console (`/`):** Built-in Swagger-style REST console at the root URL supporting `GET`, `POST`, `PATCH`, `DELETE`, live latency, and one-click `Copy cURL`.
- **Search & Pagination (Stretch Goal):** Filter books by `search` (title, author, ISBN, category), `category`, `available`, and `sort`, with `page` and `limit` pagination metadata.
- **Input Validation & Status Codes:** Validates payloads and returns `200`, `201`, `400`, `404`, and `409` with clear JSON error messages.
- **Library Stats (`/api/stats`):** Real-time counts of titles, total/available copies, active issues, and overdue issues.
- **Postman Collection:** Import [postman/Library-API.postman_collection.json](postman/Library-API.postman_collection.json).

## Run Locally

```bash
git clone https://github.com/RitujeetSaha-2007/library-rest-api.git
cd library-rest-api
npm install
npm start
```

Server starts at `http://localhost:4000`.

Run automated tests:
```bash
npm test
```

## API Endpoints

### Health & Stats
- `GET /api/health` — Service health check (`200`)
- `GET /api/stats` — Library summary statistics (`200`)

### Books
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/books` | List books (`?search=&category=&available=&sort=title\|year\|newest&page=1&limit=10`) |
| `GET` | `/api/books/:id` | Get a single book (`200` / `404`) |
| `POST` | `/api/books` | Add a new book (`201` / `400` / `409`) |
| `PUT` / `PATCH` | `/api/books/:id` | Update a book (`200` / `400` / `404` / `409`) |
| `DELETE` | `/api/books/:id` | Delete a book (`200` / `404` / `409` if active issues exist) |

### Issues
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/issues` | List issues (`?status=issued\|returned\|overdue&studentId=&search=&page=1&limit=10`) |
| `GET` | `/api/issues/:id` | Get a single issue (`200` / `404`) |
| `POST` | `/api/issues` | Issue a book to a student (`201` / `400` / `404` / `409`) |
| `PATCH` | `/api/issues/:id/return` | Return an issued book (`200` / `404` / `409`) |
| `DELETE` | `/api/issues/:id` | Delete an issue record (`200` / `404`) |

## Request Examples (`curl`)

**List books with search and pagination:**
```bash
curl "http://localhost:4000/api/books?search=Clean&page=1&limit=5"
```

**Create a new book (`201 Created`):**
```bash
curl -X POST http://localhost:4000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Pragmatic Programmer",
    "author": "Andrew Hunt",
    "isbn": "9780135957059",
    "category": "Software Engineering",
    "publishedYear": 2019,
    "totalCopies": 4
  }'
```

**Issue a book to a student (`201 Created`):**
```bash
curl -X POST http://localhost:4000/api/issues \
  -H "Content-Type: application/json" \
  -d '{
    "bookId": "bk-103",
    "studentName": "Riya Sen",
    "studentId": "CS2024-042",
    "dueDate": "2027-01-15"
  }'
```

**Return an issued book (`200 OK`):**
```bash
curl -X PATCH http://localhost:4000/api/issues/iss-201/return
```
