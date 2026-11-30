import Company from '../models/Company.js'
import PlacementDrive from '../models/PlacementDrive.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { escapeRegex, parseQueryValue, parseSearchTerm } from '../utils/query.js'

function sanitizeContacts(contacts) {
  if (!Array.isArray(contacts)) return []
  return contacts.map(({ name, email, phone, designation }) => ({
    name,
    email,
    phone,
    designation
  }))
}

export async function getCompanies(req, res, next) {
  try {
    const { page, limit, skip } = parsePaginationParams(req.query)
    const search = parseSearchTerm(req.query.search)
    const industry = parseQueryValue(req.query.industry, { field: 'industry' })

    if (!isDatabaseConnected()) {
      let filtered = store.companies.filter((company) => company.isActive !== false)
      if (industry) filtered = filtered.filter((c) => c.industry === industry)
      if (search) {
        filtered = filtered.filter((c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          String(c.industry || '').toLowerCase().includes(search.toLowerCase())
        )
      }
      filtered.sort((left, right) => left.name.localeCompare(right.name))
      const total = filtered.length
      return paginatedResponse(res, filtered.slice(skip, skip + limit), page, limit, total)
    }

    const filter = { isActive: true }
    if (industry) filter.industry = industry
    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { industry: { $regex: escapeRegex(search), $options: 'i' } }
      ]
    }

    const [companies, total] = await Promise.all([
      Company.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
      Company.countDocuments(filter)
    ])

    return paginatedResponse(res, companies, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function getCompanyById(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const company = store.companies.find((c) => (c._id || c.id) === req.params.id)
      if (!company) throw new AppError('Company not found.', 404)
      const drives = store.drives.filter((d) => (d.company?._id || d.company?.id) === (company._id || company.id))
      return successResponse(res, { company, drives })
    }

    const company = await Company.findById(req.params.id)
    if (!company) throw new AppError('Company not found.', 404)

    const drives = await PlacementDrive.find({ company: company._id }).sort({ createdAt: -1 })
    return successResponse(res, { company, drives })
  } catch (err) {
    next(err)
  }
}

export async function createCompany(req, res, next) {
  try {
    const { name, description, website, industry, headquarters, tier, contacts } = req.body

    if (!isDatabaseConnected()) {
      const newComp = {
        _id: createId('comp'),
        id: createId('comp'),
        name: name.trim(),
        description: description || '',
        website: website || '',
        industry: industry || 'Technology',
        headquarters: headquarters || 'India',
        tier: tier || 'Tier 1',
        contacts: sanitizeContacts(contacts),
        isActive: true
      }
      store.companies.push(newComp)
      return successResponse(res, { company: newComp }, 'Company created successfully', 201)
    }

    const existing = await Company.findOne({ name: name.trim() })
    if (existing) throw new AppError('A company with this name already exists.', 409)

    const company = await Company.create({
      name: name.trim(),
      description,
      website,
      industry: industry || 'Technology',
      headquarters,
      tier: tier || 'Tier 1',
      contacts: sanitizeContacts(contacts),
      createdBy: req.user._id,
      isActive: true
    })

    return successResponse(res, { company }, 'Company created successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function updateCompany(req, res, next) {
  try {
    const editableFields = ['name', 'description', 'website', 'industry', 'headquarters', 'tier', 'contacts']
    const updates = Object.fromEntries(
      editableFields
        .filter((field) => Object.hasOwn(req.body, field))
        .map((field) => {
          if (field === 'name') return [field, req.body[field].trim()]
          if (field === 'contacts') return [field, sanitizeContacts(req.body[field])]
          return [field, req.body[field]]
        })
    )

    if (!isDatabaseConnected()) {
      const company = store.companies.find((c) => (c._id || c.id) === req.params.id)
      if (!company) throw new AppError('Company not found.', 404)
      Object.assign(company, updates)
      return successResponse(res, { company }, 'Company updated successfully')
    }

    const company = await Company.findById(req.params.id)
    if (!company) throw new AppError('Company not found.', 404)
    Object.assign(company, updates)
    await company.save()

    return successResponse(res, { company }, 'Company updated successfully')
  } catch (err) {
    next(err)
  }
}

export async function deleteCompany(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const company = store.companies.find((c) => (c._id || c.id) === req.params.id)
      if (!company) throw new AppError('Company not found.', 404)
      company.isActive = false
      return successResponse(res, null, 'Company deactivated')
    }

    const company = await Company.findById(req.params.id)
    if (!company) throw new AppError('Company not found.', 404)
    company.isActive = false
    await company.save()

    return successResponse(res, null, 'Company deactivated')
  } catch (err) {
    next(err)
  }
}

export default {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany
}
