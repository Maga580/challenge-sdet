import {
  createPet,
  deletePet,
  getPetById,
  seedPet,
  updatePet,
} from '../../support/petstoreApi/petApi'
import { createPetData } from '../../support/petstoreApi/petData'
import {
  type Pet,
  petDeletedSchema,
  petNotFoundSchema,
  petSchema,
} from '../../support/petstoreApi/petSchemas'

// Each lifecycle step is its own test with its own API setup, so a failure in
// one step is reported on its own and does not hide the result of the others.
describe('Petstore pet lifecycle', () => {
  let pet: Pet

  beforeEach(() => {
    pet = createPetData('available')
  })

  // Cleanup runs even when a test fails. After a successful DELETE test it
  // returns 404, which is expected and ignored.
  afterEach(() => {
    deletePet(pet.id)
  })

  it('POST /pet creates a pet', () => {
    createPet(pet).then((response) => {
      expect(response.status).to.eq(200)
      expect(petSchema.parse(response.body)).to.deep.include(pet)
    })
  })

  it('GET /pet/{petId} returns an existing pet', () => {
    seedPet(pet)

    getPetById(pet.id).then((response) => {
      expect(response.status).to.eq(200)
      expect(petSchema.parse(response.body)).to.deep.include(pet)
    })
  })

  it('PUT /pet updates an existing pet and the change is persisted', () => {
    const soldPet: Pet = { ...pet, status: 'sold' }
    seedPet(pet)

    updatePet(soldPet).then((response) => {
      expect(response.status).to.eq(200)
      expect(petSchema.parse(response.body)).to.deep.include(soldPet)
    })

    getPetById(pet.id).then((response) => {
      expect(response.status).to.eq(200)
      expect(petSchema.parse(response.body)).to.deep.include(soldPet)
    })
  })

  it('DELETE /pet/{petId} deletes an existing pet', () => {
    seedPet(pet)

    deletePet(pet.id).then((response) => {
      expect(response.status).to.eq(200)
      petDeletedSchema(pet.id).parse(response.body)
    })
  })

  it('GET /pet/{petId} returns 404 for a deleted pet', () => {
    seedPet(pet)
    deletePet(pet.id).then(({ status }) => {
      expect(status, `setup: delete pet ${pet.id}`).to.eq(200)
    })

    getPetById(pet.id).then((response) => {
      expect(response.status).to.eq(404)
      petNotFoundSchema.parse(response.body)
    })
  })
})
