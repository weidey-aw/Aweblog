import { describe, expect, it } from 'vitest'
import { SITE_NAME, formatPageTitle, joinBaseURL } from '../../app/utils/site'

describe('joinBaseURL', () => {
  it('根路径部署时保持前导斜杠', () => {
    expect(joinBaseURL('/about', '/')).toBe('/about')
    expect(joinBaseURL('about', '/')).toBe('/about')
  })

  it('子路径部署时拼接 baseURL', () => {
    expect(joinBaseURL('/about', '/Aweblog/')).toBe('/Aweblog/about')
    expect(joinBaseURL('about', '/Aweblog')).toBe('/Aweblog/about')
  })

  it('路径为空时返回 baseURL 本身', () => {
    expect(joinBaseURL('', '/Aweblog/')).toBe('/Aweblog/')
  })
})

describe('formatPageTitle', () => {
  it('有标题时追加站点名', () => {
    expect(formatPageTitle('关于')).toBe(`关于 · ${SITE_NAME}`)
  })

  it('标题为空时回退为站点名', () => {
    expect(formatPageTitle()).toBe(SITE_NAME)
    expect(formatPageTitle('   ')).toBe(SITE_NAME)
  })
})
