import { defineEventHandler, setResponseStatus, type H3Event } from 'h3'
import { ZodError } from 'zod'
import { ApiError } from './api-error'

/**
 * Wraps a route handler so any thrown ApiError/ZodError (or unexpected error)
 * is turned into the project-wide `{ statusCode, message }` JSON error shape,
 * instead of h3's default error page format.
 */
export function defineApiHandler(handler: (event: H3Event) => Promise<unknown> | unknown) {
  return defineEventHandler(async (event) => {
    try {
      return await handler(event)
    } catch (error) {
      if (error instanceof ApiError) {
        setResponseStatus(event, error.statusCode)
        return { statusCode: error.statusCode, message: error.message }
      }
      if (error instanceof ZodError) {
        setResponseStatus(event, 400)
        return { statusCode: 400, message: error.issues[0]?.message ?? 'Invalid request' }
      }
      console.error(error)
      setResponseStatus(event, 500)
      return { statusCode: 500, message: 'Internal server error' }
    }
  })
}
