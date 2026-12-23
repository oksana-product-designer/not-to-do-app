import { notToDoSchema } from './schema'

const base = { projectId: '', title: ' Expense report ', when: '', activityId: 'a1', hours: '', minutes: '' }

describe('notToDoSchema (PRD section 6)', () => {
  it('needs only a title and an Instead activity', () => {
    expect(notToDoSchema.parse(base)).toEqual({
      projectId: null,
      title: 'Expense report',
      when: null,
      activityId: 'a1',
      estimateMinutes: null,
    })
  })

  it('reads When as local time and adds up the estimation', () => {
    const values = notToDoSchema.parse({ ...base, when: '2026-12-23T14:00', hours: '1', minutes: '30' })
    expect(values.when).toEqual(new Date(2026, 11, 23, 14))
    expect(values.estimateMinutes).toBe(90)
  })

  it.each([
    ['title', { title: '   ' }],
    ['title', { title: 'x'.repeat(121) }],
    ['activityId', { activityId: '' }],
    ['minutes', { minutes: '60' }],
    ['hours', { hours: '-1' }],
  ])('refuses a bad %s', (field, change) => {
    const result = notToDoSchema.safeParse({ ...base, ...change })
    expect(result.error?.issues[0]?.path).toEqual([field])
  })
})
