import { fireEvent, render, waitFor } from '@testing-library/react'
import SEO, { generateStructuredData } from '@/components/SEO'
import CopyRightDate from '@/components/CopyRightDate'
import { resolveNotionImageAlt } from '@/components/NotionPage'
import { buildRobotsTxt } from '@/lib/utils/robots.txt'
import AISummar from '@/themes/heo/components/AISummar'
import BlogPostCard from '@/themes/heo/components/BlogPostCard'
import Footer from '@/themes/heo/components/Footer'
import { getCustomMenu } from '@/lib/db/notion/getCustomMenu'

jest.mock('react-notion-x', () => ({
  NotionRenderer: () => null
}))

jest.mock('@/components/NotionEmbed', () => () => null)
jest.mock('@/components/NotionLink', () => () => null)
jest.mock('@/components/OriginalityProof', () => () => null)

jest.mock('@/lib/config', () => ({
  siteConfig: jest.fn()
}))

const mockRouter = { route: '/archive', locale: 'zh-CN', query: {} }
jest.mock('next/router', () => ({
  useRouter: () => mockRouter
}))

jest.mock('@/lib/global', () => ({
  useGlobal: () => ({
    locale: {
      NAV: { ARCHIVE: '归档', SEARCH: '搜索', PAGE_NOT_FOUND: '404' },
      COMMON: { CATEGORY: '分类', TAGS: '标签' }
    }
  })
}))

jest.mock('@/components/SmartLink', () => ({
  __esModule: true,
  default: ({ children, href, className }) => (
    <a href={href} className={className}>
      {children}
    </a>
  )
}))

const { siteConfig } = require('@/lib/config')

const zhConfig = {
  AUTHOR: '茉灵智库',
  BIO: '分享技术与生活的无限可能',
  KEYWORDS: '技术教程, 软件资源, 实用工具',
  LANG: 'zh-CN',
  LINK: 'https://blog.88lin.eu.org',
  SEO_BRAND: '茉灵智库',
  SEO_BRAND_ALIAS: 'Zenvoin',
  SINCE: 2021,
  TITLE: '茉灵智库 | 提供优质资源与技术教程',
  PATH: '',
  SUB_PATH: '',
  ENABLE_RSS: true,
  SEO_BING_SITE_VERIFICATION: 'bing-token',
  SEO_360_SITE_VERIFICATION: '360-token',
  SEO_SOGOU_SITE_VERIFICATION: 'sogou-token',
  SEO_SHENMA_SITE_VERIFICATION: 'shenma-token'
}

describe('SEO & GEO optimizations', () => {
  beforeEach(() => {
    mockRouter.route = '/archive'
    mockRouter.locale = 'zh-CN'
    mockRouter.query = {}
    siteConfig.mockImplementation((key, defaultVal) =>
      Object.prototype.hasOwnProperty.call(zhConfig, key)
        ? zhConfig[key]
        : defaultVal
    )
  })

  it('replaces invalid default Notion image alts with meaningful fallback', () => {
    expect(resolveNotionImageAlt('notion image', '茉灵智库站长公告配图')).toBe(
      '茉灵智库站长公告配图'
    )
    expect(
      resolveNotionImageAlt('  Lazy loaded image ', 'Windows 教程配图')
    ).toBe('Windows 教程配图')
    expect(resolveNotionImageAlt('', '默认配图')).toBe('默认配图')
    expect(resolveNotionImageAlt('真实图表说明', '默认配图')).toBe(
      '真实图表说明'
    )
  })

  it('generates robots.txt blocking theme/utm params and allowing domestic & AI crawlers', () => {
    const robots = buildRobotsTxt({
      NOTION_CONFIG: { LINK: 'https://blog.88lin.eu.org/' }
    })

    for (const agent of [
      'Baiduspider',
      'Sogou web spider',
      '360Spider',
      'YisouSpider',
      'Bingbot',
      'OAI-SearchBot',
      'Claude-SearchBot',
      'PerplexityBot',
      'ChatGPT-User',
      'Bytespider'
    ]) {
      expect(robots).toContain(`User-agent: ${agent}`)
    }
    const groups = robots
      .split('\n\n')
      .filter(block => block.includes('User-agent:'))
    expect(groups.length).toBe(5)
    for (const group of groups) {
      expect(group).toContain('Allow: /')
      expect(group).toContain('Disallow: /*?theme=*')
      expect(group).toContain('Disallow: /*?utm_*')
      expect(group).toContain('Disallow: /api/')
      expect(group).toContain('Disallow: /search')
      expect(group).toContain('Disallow: /auth')
    }
    expect(robots).toContain('Sitemap: https://blog.88lin.eu.org/sitemap.xml')
  })

  it('outputs llms.txt discovery link, domestic verifications, and refined zh-CN titles', () => {
    const siteInfo = {
      title: '茉灵智库 | 提供优质资源与技术教程',
      description: '专注学术研究与技术分享',
      icon: '/favicon.svg',
      pageCover: '/bg.jpg',
      link: 'https://blog.88lin.eu.org'
    }

    const { container, rerender } = render(<SEO siteInfo={siteInfo} />)
    expect(
      container.querySelector(
        'link[rel="describedby"][href="https://blog.88lin.eu.org/llms.txt"]'
      )
    ).toBeInTheDocument()
    expect(
      container.querySelector('meta[name="msvalidate.01"]')
    ).toHaveAttribute('content', 'bing-token')
    expect(
      container.querySelector('meta[name="360-site-verification"]')
    ).toHaveAttribute('content', '360-token')
    expect(
      container.querySelector('meta[name="sogou_site_verification"]')
    ).toHaveAttribute('content', 'sogou-token')
    expect(
      container.querySelector('meta[name="shenma-site-verification"]')
    ).toHaveAttribute('content', 'shenma-token')
    expect(document.title).toBe('文章归档 | 茉灵智库')

    mockRouter.route = '/tag'
    rerender(<SEO siteInfo={siteInfo} />)
    expect(document.title).toBe('文章标签 | 茉灵智库')
  })

  it('localizes zh-CN breadcrumb root and includes alternateName, knowsAbout, and abstract in JSON-LD', () => {
    const data = generateStructuredData(
      {
        type: 'Post',
        title: '测试文章',
        description: '简介',
        aiSummary: '结论前置核心摘要内容',
        category: '技术教程',
        publishTime: '2026-08-01T00:00:00.000Z'
      },
      { title: '茉灵智库', description: '站点简介', icon: '/favicon.svg' },
      'https://blog.88lin.eu.org/article/test',
      'https://blog.88lin.eu.org/cover.jpg',
      '茉灵智库',
      'https://blog.88lin.eu.org',
      { language: 'zh-CN', siteName: '茉灵智库' }
    )
    const org = data['@graph'].find(item => item['@type'] === 'Organization')
    const person = data['@graph'].find(item => item['@type'] === 'Person')
    const website = data['@graph'].find(item => item['@type'] === 'WebSite')
    const breadcrumb = data['@graph'].find(
      item => item['@type'] === 'BreadcrumbList'
    )
    const article = data['@graph'].find(item => item['@type'] === 'BlogPosting')

    expect(org.alternateName).toBe('Zenvoin')
    expect(person.alternateName).toBe('Zenvoin')
    expect(website.alternateName).toBe('Zenvoin')
    expect(org.knowsAbout).toEqual(['技术教程', '软件资源', '实用工具'])
    expect(breadcrumb.itemListElement[0].name).toBe('首页')
    expect(article.abstract).toBe('结论前置核心摘要内容')
  })

  it('shows both primary brand and Zenvoin alias in footer copyright', () => {
    const { container } = render(<CopyRightDate />)
    expect(container.querySelector('a')).toHaveTextContent(
      '💖茉灵智库 · Zenvoin'
    )
  })

  it('renders Heo footer site matrix in configured order without duplicate nav clutter', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    })

    const { container, getByRole } = render(<Footer />)
    const matrixHrefs = Array.from(
      container.querySelectorAll('nav[aria-label="旗下站点矩阵"] ul a')
    ).map(anchor => anchor.getAttribute('href'))
    expect(matrixHrefs).toEqual([
      'https://dev.88lin.eu.org/',
      'https://ui.88lin.eu.org/',
      'https://88lin.github.io/workbuddy-auto-signin/',
      'https://repair.88lin.eu.org/',
      'https://lofi.88lin.eu.org/',
      'https://go.88lin.eu.org/'
    ])

    fireEvent.click(getByRole('button', { name: '复制微信号 Zenvoin' }))
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('Zenvoin')
      expect(getByRole('status')).toHaveTextContent('已复制微信号 Zenvoin')
    })
  })

  it('renders AISummar full summary in SSR/DOM while expanding height naturally during typing and supporting click-to-skip', () => {
    const { container } = render(
      <AISummar
        post={{ AISummar: '本文总结了学术文献免费检索的 5 类核心通道。🚀' }}
      />
    )
    expect(container.innerHTML).toContain(
      '本文总结了学术文献免费检索的 5 类核心通道。🚀'
    )
    expect(container.querySelector('section#AI-Summary')).toBeInTheDocument()
    const summarySpan = container.querySelector('section#AI-Summary p > span')
    const typingSpan = container.querySelector(
      'section#AI-Summary p > span[aria-hidden="true"]'
    )
    expect(summarySpan).toHaveClass('sr-only')
    expect(summarySpan).not.toHaveClass('opacity-0')
    expect(typingSpan).toBeInTheDocument()
    expect(typingSpan.className).not.toContain('absolute')
    expect(container.querySelector('.blinking-cursor')).toBeInTheDocument()

    // 点击摘要卡片立即展示完整内容并移除打字光标与 sr-only
    fireEvent.click(
      container.querySelector('section#AI-Summary p').parentElement
    )
    expect(container.querySelector('.blinking-cursor')).toBeNull()
    expect(summarySpan).not.toHaveClass('sr-only')
  })

  it('keeps BlogPostCard height flexible on mobile so multiple tags are not clipped', () => {
    siteConfig.mockImplementation((key, defaultVal) => {
      if (key === 'HEO_POST_LIST_COVER') return false
      return defaultVal
    })
    const { container } = render(
      <BlogPostCard
        post={{
          title: '彻底卸载360和2345等流氓软件！',
          href: '/article/14',
          summary: '国产捆绑软件清理教程，介绍 Revo Uninstaller。',
          category: 'Windows',
          tagItems: [
            { name: '工具' },
            { name: '软件资源' },
            { name: '教程' },
            { name: '热门' }
          ]
        }}
        showSummary
        siteInfo={{}}
      />
    )
    const card = container.querySelector('article > div')
    expect(card.className).toContain('h-auto')
    expect(card.className).not.toContain('h-[23rem]')
    expect(container.textContent).toContain('热门')
  })

  it('uses semantic h2 and p without nested main landmark in BlogPostCard', () => {
    siteConfig.mockImplementation((key, defaultVal) => {
      if (key === 'HEO_POST_LIST_COVER') return false
      return defaultVal
    })
    const { container } = render(
      <BlogPostCard
        post={{
          title: 'Windows 系统优化指南',
          href: '/article/14',
          summary: '覆盖系统精简与常见故障排查。',
          category: 'Windows'
        }}
        showSummary
        siteInfo={{}}
      />
    )
    expect(container.querySelector('h2')).toHaveTextContent(
      'Windows 系统优化指南'
    )
    expect(container.querySelector('p')).toHaveTextContent(
      '覆盖系统精简与常见故障排查。'
    )
    expect(container.querySelector('main')).toBeNull()
  })

  it('slims customMenu entries to navigation-only fields', () => {
    const menus = getCustomMenu({
      collectionData: [
        {
          id: 'm1',
          type: 'Menu',
          status: 'Published',
          title: '归档',
          name: '归档',
          slug: '/archive',
          href: '/archive',
          icon: 'fas fa-archive',
          pageCover: 'https://example.com/heavy.png',
          summary: 'unused summary',
          ext: {},
          tagItems: []
        }
      ],
      sourcePageSlugs: new Map()
    })

    expect(menus[0]).toEqual({
      id: 'm1',
      type: 'Menu',
      name: '归档',
      title: '归档',
      href: '/archive',
      slug: '/archive',
      icon: 'fas fa-archive',
      show: true
    })
    expect(menus[0]).not.toHaveProperty('pageCover')
    expect(menus[0]).not.toHaveProperty('summary')
  })
})
