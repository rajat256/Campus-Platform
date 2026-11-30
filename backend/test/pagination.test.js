import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePaginationParams } from '../src/utils/response.js'
import { escapeRegex, parseQueryValue, parseSearchTerm } from '../src/utils/query.js'
import { getCompanies } from '../src/controllers/companyController.js'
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

test('pagination applies defaults and calculates offsets within the supported range', () => {
  assert.deepEqual(parsePaginationParams({ page: '3', limit: '25' }), {
    page: 3,
    limit: 25,
    skip: 50
  })
  assert.deepEqual(parsePaginationParams({}), { page: 1, limit: 10, skip: 0 })
  assert.throws(() => parsePaginationParams({ limit: '101' }), { statusCode: 400 })
  assert.throws(() => parsePaginationParams({ page: '2.5' }), { statusCode: 400 })
  assert.throws(() => parsePaginationParams({ page: '100002' }), { statusCode: 400 })
})

test('search filters treat user input literally and reject oversized or repeated values', () => {
  const search = parseSearchTerm('  C++ (Backend)  ')
  assert.equal(new RegExp(escapeRegex(search), 'i').test('C++ (Backend)'), true)
  assert.throws(() => parseSearchTerm('x'.repeat(101)), { statusCode: 400 })
  assert.throws(() => parseSearchTerm(['a', 'b']), { statusCode: 400 })
})

test('filter query values reject repeated or oversized input', () => {
  assert.equal(parseQueryValue(' computer science ', { field: 'industry' }), 'computer science')
  assert.equal(parseQueryValue(undefined), undefined)
  assert.throws(() => parseQueryValue({ $ne: null }), { statusCode: 400 })
  assert.throws(() => parseQueryValue('x'.repeat(101)), { statusCode: 400 })
})

test('company listing slices in-memory results and reports total pages', async () => {
  const previousUri = process.env.MONGODB_URI
  const previousMongoAlias = process.env.MONGO_URI
  const previousEnvironment = process.env.NODE_ENV
  const previousCompanies = store.companies
  process.env.NODE_ENV = 'test'
  delete process.env.MONGODB_URI
  delete process.env.MONGO_URI
  store.companies = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((name) => ({ name }))

  try {
    const response = createResponse()
    await getCompanies({ query: { page: '2', limit: '2' } }, response, (error) => { throw error })
    assert.deepEqual(response.body.data.map((company) => company.name), ['Charlie', 'Delta'])
    assert.deepEqual(response.body.pagination, {
      page: 2,
      limit: 2,
      total: 4,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true
    })
  } finally {
    store.companies = previousCompanies
    if (previousUri === undefined) delete process.env.MONGODB_URI
    else process.env.MONGODB_URI = previousUri
    if (previousMongoAlias === undefined) delete process.env.MONGO_URI
    else process.env.MONGO_URI = previousMongoAlias
    if (previousEnvironment === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousEnvironment
  }
})
