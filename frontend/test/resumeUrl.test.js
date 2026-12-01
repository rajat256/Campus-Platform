import test from 'node:test'
import assert from 'node:assert/strict'
import { createResumeViewUrl, isSupportedResumeUrl } from '../src/lib/resumeUrl.js'

test('resume data URLs become browser-viewable blobs with the original PDF content', async () => {
  const pdfContent = '%PDF-1.4\n%%EOF'
  const resumeUrl = `data:application/pdf;base64,${Buffer.from(pdfContent).toString('base64')}`
  const viewUrl = createResumeViewUrl(resumeUrl)

  try {
    assert.match(viewUrl, /^blob:/)
    assert.equal(isSupportedResumeUrl(resumeUrl), true)
    const response = await fetch(viewUrl)
    assert.equal(response.headers.get('content-type'), 'application/pdf')
    assert.equal(await response.text(), pdfContent)
  } finally {
    URL.revokeObjectURL(viewUrl)
  }
})

test('resume links reject unsafe schemes and unsupported data MIME types', () => {
  assert.equal(isSupportedResumeUrl('javascript:alert(1)'), false)
  assert.equal(isSupportedResumeUrl('data:text/html;base64,PGgxPk5vdCBhIFBERjwvaDE+'), false)
  assert.equal(isSupportedResumeUrl('https://example.com/resume.pdf'), true)
})
