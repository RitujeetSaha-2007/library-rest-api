import { Router } from 'express'
import { createIssuesController } from '../controllers/issuesController.js'

export function createIssuesRouter(store) {
  const router = Router()
  const controller = createIssuesController(store)

  router.get('/', controller.listIssues)
  router.get('/:id', controller.getIssueById)
  router.post('/', controller.createIssue)
  router.patch('/:id/return', controller.returnIssue)
  router.patch('/:id/renew', controller.renewIssue)
  router.delete('/:id', controller.deleteIssue)

  return router
}
