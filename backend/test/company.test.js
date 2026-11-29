import test from 'node:test'
import assert from 'node:assert/strict'
import { createCompany, deleteCompany, getCompanies } from '../src/controllers/companyController.js'
import { store } from '../src/store.js'

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
}

test('company creation returns the newly created company', async () => {
  const previousCompanies = store.companies
  store.companies = []
  const response = createResponse()

  try {
    await createCompany({
      body: { name: 'New Partner', industry: 'Engineering' },
      user: { _id: 'test-officer' }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 201)
    assert.equal(response.body.data.company.name, 'New Partner')
    assert.equal(store.companies.length, 1)
  } finally {
    store.companies = previousCompanies
  }
})

test('removing a company deactivates it and excludes it from active company listings', async () => {
  const previousCompanies = store.companies
  store.companies = [
    { _id: 'company-remove', name: 'Remove Me', industry: 'Technology', isActive: true },
    { _id: 'company-keep', name: 'Keep Me', industry: 'Finance', isActive: true }
  ]

  try {
    const deleteResponse = createResponse()
    await deleteCompany({ params: { id: 'company-remove' } }, deleteResponse, (error) => { throw error })
    assert.equal(store.companies[0].isActive, false)

    const listResponse = createResponse()
    await getCompanies({ query: {} }, listResponse, (error) => { throw error })
    assert.deepEqual(listResponse.body.data.map((company) => company._id), ['company-keep'])
  } finally {
    store.companies = previousCompanies
  }
})
