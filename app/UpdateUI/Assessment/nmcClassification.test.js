import test from 'node:test'
import assert from 'node:assert/strict'
import { nmcClassificationLabel, nmcSectionKey, nmcSectionTitleFromKey } from './nmcClassification.js'

test('a question with no classification has no label', () => {
  assert.equal(nmcClassificationLabel({ id: 'q1' }), '')
})

test('nmc_classification is shown', () => {
  assert.equal(
    nmcClassificationLabel({ nmc_classification: 'Reasoning' }),
    'NMC Classification: Reasoning',
  )
})

test('duplicate names are shown once', () => {
  assert.equal(
    nmcClassificationLabel({
      nmcClassification: 'Direct',
      nmcClassifications: ['Direct', 'Application'],
    }),
    'NMC Classification: Direct, Application',
  )
})

test('AETCOM stays its own section when the question category is Critical Thinking', () => {
  const question = {
    type: 'SAQs',
    questionCategory: 'Critical Thinking',
    nmcClassification: 'AETCOM',
  }
  assert.equal(nmcSectionKey(question), 'saqs-nmc-aetcom')
  assert.equal(nmcSectionTitleFromKey('saqs-nmc-aetcom'), 'AETCOM Questions')
})

test('Application keeps the Application header', () => {
  assert.equal(nmcSectionKey({ type: 'SAQs', nmcClassification: 'Application' }), 'saqs-nmc-application')
  assert.equal(nmcSectionTitleFromKey('saqs-nmc-application'), 'Application Questions')
})

test('a custom section is not replaced by the NMC name', () => {
  assert.equal(nmcSectionKey({
    type: 'SAQs',
    assessmentSectionKey: 'custom-section-1',
    nmcClassification: 'AETCOM',
  }), 'custom-section-1')
})
