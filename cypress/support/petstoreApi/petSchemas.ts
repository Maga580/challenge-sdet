import { z } from 'zod'

// All schemas are strict: an unexpected property is a contract change and must
// fail the test, not be silently stripped.

export const categorySchema = z.strictObject({
  id: z.number().int(),
  name: z.string(),
})

export const tagSchema = z.strictObject({
  id: z.number().int(),
  name: z.string(),
})

export const petSchema = z.strictObject({
  id: z.number().int(),
  category: categorySchema.optional(),
  name: z.string(),
  photoUrls: z.array(z.string()),
  tags: z.array(tagSchema).optional(),
  status: z.enum(['available', 'pending', 'sold']).optional(),
})

export type Pet = z.infer<typeof petSchema>

/**
 * Swagger `ApiResponse`, the envelope Petstore uses for errors and for DELETE.
 * Every field is required and non-empty: an error without a code, type or
 * message breaks the contract.
 */
export const apiResponseSchema = z.strictObject({
  code: z.number().int(),
  type: z.string().min(1),
  message: z.string().min(1),
})

export type ApiResponse = z.infer<typeof apiResponseSchema>

// Exact contract of each error case, as observed (see README, API findings).

/** GET /pet/{petId} for an id that does not exist. */
export const petNotFoundSchema = apiResponseSchema.extend({
  code: z.literal(1),
  type: z.literal('error'),
  message: z.literal('Pet not found'),
})

/** GET /pet/{petId} with a non-numeric id. */
export const invalidPetIdSchema = apiResponseSchema.extend({
  code: z.literal(404),
  type: z.literal('unknown'),
  message: z.string().startsWith('java.lang.NumberFormatException'),
})

/** POST /pet with a body the server cannot deserialize. */
export const invalidPetInputSchema = apiResponseSchema.extend({
  code: z.literal(500),
  type: z.literal('unknown'),
  message: z.literal('something bad happened'),
})

/** DELETE /pet/{petId} success: the message echoes the deleted id. */
export const petDeletedSchema = (id: number) =>
  apiResponseSchema.extend({
    code: z.literal(200),
    type: z.literal('unknown'),
    message: z.literal(String(id)),
  })
