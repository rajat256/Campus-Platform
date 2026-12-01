import test from 'node:test'
import assert from 'node:assert/strict'
import { PRACTICE_QUESTIONS } from '../src/lib/practiceQuestions.js'

test('every practice category has at least six complete questions', () => {
  let totalQuestions = 0
  for (const [category, questions] of Object.entries(PRACTICE_QUESTIONS)) {
    totalQuestions += questions.length
    assert.ok(questions.length >= 6, `${category} should offer a useful practice set`)
    assert.equal(new Set(questions.map((question) => question.id)).size, questions.length)

    for (const question of questions) {
      assert.ok(question.question)
      assert.equal(question.options.length, 4)
      assert.ok(Number.isInteger(question.correctIndex))
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length)
      assert.ok(question.explanation)
    }
  }
  assert.ok(totalQuestions >= 45, 'the practice bank should offer at least 45 questions overall')
})
