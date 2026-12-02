import {
  createPetWithInvalidPayload,
  deletePet,
  getPetById,
  getPetByInvalidStatus,
  type InvalidPetPayload,
} from '../../support/petstoreApi/petApi'
import { createPetData } from '../../support/petstoreApi/petData'
import {
  invalidPetIdSchema,
  invalidPetInputSchema,
  petNotFoundSchema,
} from '../../support/petstoreApi/petSchemas'

// A fresh id that was never created (timestamp-based, see createPetData).
const nonExistentId = () => createPetData('available').id

describe('Petstore negative pet cases', () => {
  describe('GET /pet/{petId}', () => {
    it('returns 404 for a non-existent id', () => {
      getPetById(nonExistentId()).then((response) => {
        expect(response.status).to.eq(404)
        petNotFoundSchema.parse(response.body)
      })
    })

    it('returns 404 for an invalid id format (Swagger: 400)', () => {
      getPetById('not-an-id').then((response) => {
        expect(response.status).to.eq(404)
        invalidPetIdSchema.parse(response.body)
      })
    })
  })

  describe('DELETE /pet/{petId}', () => {
    it('returns 404 with an empty body for a non-existent id', () => {
      deletePet(nonExistentId()).then((response) => {
        expect(response.status).to.eq(404)
        expect(response.body).to.be.empty
      })
    })
  })

  describe('POST /pet', () => {
    it('returns 500 for a non-numeric id (Swagger: 405)', () => {
      const invalidPet: InvalidPetPayload = {
        ...createPetData('available'),
        id: 'not-a-number',
      }

      createPetWithInvalidPayload(invalidPet).then((response) => {
        expect(response.status).to.eq(500)
        invalidPetInputSchema.parse(response.body)
      })
    })
  })

  describe('GET /pet/findByStatus', () => {
    it('returns an empty list for an invalid status (Swagger: 400)', () => {
      getPetByInvalidStatus('unknown').then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body).to.deep.eq([])
      })
    })
  })
})
