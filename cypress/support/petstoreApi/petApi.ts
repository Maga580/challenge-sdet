import { getRequiredUrl } from '../config'
import type { Pet } from './petSchemas'

const getBaseUrl = (): string => getRequiredUrl('petstoreUrl', 'PETSTORE_URL')

export function createPet(pet: Pet) {
  return cy.request({
    method: 'POST',
    url: `${getBaseUrl()}/pet`,
    body: pet,
  })
}

export type InvalidPetPayload = Omit<Pet, 'id'> & { id: string }

export function createPetWithInvalidPayload(body: InvalidPetPayload) {
  return cy.request({
    method: 'POST',
    url: `${getBaseUrl()}/pet`,
    body,
    failOnStatusCode: false,
  })
}

/**
 * Test setup: creates a pet through the API so a test can start from an
 * existing pet. Fails with a setup-specific message, so a broken precondition
 * is not mistaken for a failure of the step under test.
 */
export function seedPet(pet: Pet) {
  return createPet(pet).then(({ status }) => {
    expect(status, `setup: create pet ${pet.id}`).to.eq(200)
  })
}

/** Accepts a string so negative tests can send a malformed id. */
export function getPetById(id: number | string) {
  return cy.request({
    method: 'GET',
    url: `${getBaseUrl()}/pet/${id}`,
    failOnStatusCode: false,
  })
}

export function getPetByInvalidStatus(invalidStatus: string) {
  return cy.request({
    method: 'GET',
    url: `${getBaseUrl()}/pet/findByStatus`,
    qs: { status: invalidStatus },
  })
}

export function updatePet(pet: Pet) {
  return cy.request({
    method: 'PUT',
    url: `${getBaseUrl()}/pet`,
    body: pet,
    headers: { 'Content-Type': 'application/json' },
    failOnStatusCode: false,
  })
}

export function deletePet(id: number) {
  return cy.request({
    method: 'DELETE',
    url: `${getBaseUrl()}/pet/${id}`,
    failOnStatusCode: false,
  })
}
