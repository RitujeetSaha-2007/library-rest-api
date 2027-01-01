import { Router } from 'express'
import { createBooksController } from '../controllers/booksController.js'

export function createBooksRouter(store) {
  const router = Router()
  const controller = createBooksController(store)

  router.get('/', controller.listBooks)
  router.get('/:id/history', controller.getBookHistory)
  router.get('/:id/reservations', controller.listBookReservations)
  router.post('/:id/reserve', controller.reserveBook)
  router.delete('/:id/reservations/:reservationId', controller.cancelReservation)
  router.get('/:id', controller.getBookById)
  router.post('/', controller.createBook)
  router.put('/:id', controller.updateBook)
  router.patch('/:id', controller.updateBook)
  router.delete('/:id', controller.deleteBook)

  return router
}
