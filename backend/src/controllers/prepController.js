import PreparationResource from '../models/PreparationResource.js'
import PreparationProgress from '../models/PreparationProgress.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { parseQueryValue } from '../utils/query.js'

export async function getResources(req, res, next) {
  try {
    const category = parseQueryValue(req.query.category, { field: 'category' })
    const { page, limit, skip } = parsePaginationParams(req.query, { defaultLimit: 20 })

    if (!isDatabaseConnected()) {
      let filtered = store.prepResources
      if (category) filtered = filtered.filter((r) => r.category === category)
      filtered.sort((left, right) => (
        String(left.category || '').localeCompare(String(right.category || '')) ||
        String(left.title || '').localeCompare(String(right.title || ''))
      ))
      const total = filtered.length
      return paginatedResponse(res, filtered.slice(skip, skip + limit), page, limit, total)
    }

    const filter = { isActive: true }
    if (category) filter.category = category

    const [resources, total] = await Promise.all([
      PreparationResource.find(filter).sort({ category: 1, title: 1, _id: 1 }).skip(skip).limit(limit).lean(),
      PreparationResource.countDocuments(filter)
    ])

    return paginatedResponse(res, resources, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function createResource(req, res, next) {
  try {
    const { title, category, topic, difficulty, markdownContent, estimatedMinutes } = req.body

    if (!isDatabaseConnected()) {
      const newRes = {
        _id: createId('prep'),
        id: createId('prep'),
        title: title.trim(),
        category,
        topic: topic || 'General',
        difficulty: difficulty || 'Medium',
        markdownContent: markdownContent || '',
        estimatedMinutes: Number(estimatedMinutes) || 15,
        isActive: true
      }
      store.prepResources.push(newRes)
      return successResponse(res, { resource: newRes }, 'Preparation resource created', 201)
    }

    const resource = await PreparationResource.create({
      title: title.trim(),
      category,
      topic: topic || 'General',
      difficulty: difficulty || 'Medium',
      markdownContent: markdownContent || '',
      estimatedMinutes: Number(estimatedMinutes) || 15,
      isActive: true
    })

    return successResponse(res, { resource }, 'Preparation resource created', 201)
  } catch (err) {
    next(err)
  }
}

export async function getProgress(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      return successResponse(res, {
        totalResources: store.prepResources.length,
        completedCount: 3,
        overallReadinessScore: student?.readinessScore || 78,
        categories: [
          { category: 'DSA', completed: 2, total: 3, percentage: 67 },
          { category: 'React', completed: 1, total: 2, percentage: 50 }
        ]
      })
    }

    const [allResources, userProgressRecords] = await Promise.all([
      PreparationResource.find({ isActive: true }),
      PreparationProgress.find({ student: req.user._id }).populate('resource')
    ])

    const totalResources = allResources.length
    const completedCount = userProgressRecords.filter((p) => p.status === 'completed').length

    return successResponse(res, {
      totalResources,
      completedCount,
      overallReadinessScore: totalResources > 0 ? Math.round((completedCount / totalResources) * 100) : 0,
      records: userProgressRecords
    })
  } catch (err) {
    next(err)
  }
}

export async function updateProgress(req, res, next) {
  try {
    const { resourceId, status } = req.body

    if (!isDatabaseConnected()) {
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      if (student) {
        student.readinessScore = Math.min(100, (student.readinessScore || 70) + 5)
      }
      return successResponse(res, { readinessScore: student?.readinessScore || 80 }, 'Progress saved')
    }

    let progress = await PreparationProgress.findOne({ student: req.user._id, resource: resourceId })
    if (!progress) {
      progress = new PreparationProgress({ student: req.user._id, resource: resourceId })
    }
    progress.status = status
    if (status === 'completed') progress.completedAt = new Date()
    await progress.save()

    return successResponse(res, { progress }, 'Progress updated')
  } catch (err) {
    next(err)
  }
}

export default {
  getResources,
  createResource,
  getProgress,
  updateProgress
}
