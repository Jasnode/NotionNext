import BLOG from '@/blog.config'
import fs from 'fs'

const SHARED_RULES = [
  'Allow: /',
  'Disallow: /*?theme=*',
  'Disallow: /*?utm_*',
  'Disallow: /api/',
  'Disallow: /search',
  'Disallow: /search/',
  'Disallow: /auth',
  'Disallow: /auth/',
  'Disallow: /sign-in',
  'Disallow: /sign-up',
  'Disallow: /dashboard'
].join('\n')

// 按用途分组，遵循 RFC 9309 specificity 规则（每个具名分组自带完整 Disallow，
// 避免跳过通配符规则导致抓取 ?theme=* 等重复参数页或内部接口）
const CRAWLER_GROUPS = [
  {
    comment: '# 搜索引擎爬虫（国内 + 海外主流）',
    agents: [
      'Baiduspider',
      'Sogou web spider',
      '360Spider',
      'YisouSpider',
      'Googlebot',
      'Bingbot',
      'Applebot'
    ]
  },
  {
    comment: '# AI 检索类爬虫（必须放行以保持 AI 答案引用资格）',
    agents: [
      'OAI-SearchBot',
      'Claude-SearchBot',
      'PerplexityBot',
      'meta-webindexer',
      'DuckAssistBot',
      'YouBot'
    ]
  },
  {
    comment: '# AI 用户触发实时抓取',
    agents: [
      'ChatGPT-User',
      'Claude-User',
      'Perplexity-User',
      'meta-externalfetcher'
    ]
  },
  {
    comment: '# AI 训练与基础模型爬虫',
    agents: [
      'GPTBot',
      'ClaudeBot',
      'anthropic-ai',
      'Google-Extended',
      'Bytespider',
      'meta-externalagent',
      'CCBot'
    ]
  },
  {
    comment: '# 默认通配符兜底规则',
    agents: ['*']
  }
]

export function buildRobotsTxt(props) {
  const { siteInfo, NOTION_CONFIG } = props || {}
  const LINK = String(
    NOTION_CONFIG?.LINK || siteInfo?.link || BLOG.LINK || ''
  ).replace(/\/+$/, '')

  const sections = CRAWLER_GROUPS.map(
    group =>
      `${group.comment}\n${group.agents.map(agent => `User-agent: ${agent}`).join('\n')}\n${SHARED_RULES}`
  )

  return `${sections.join('\n\n')}\n\nHost: ${LINK}\n\nSitemap: ${LINK}/sitemap.xml\n`
}

export function generateRobotsTxt(props) {
  const content = buildRobotsTxt(props)
  try {
    fs.mkdirSync('./public', { recursive: true })
    fs.writeFileSync('./public/robots.txt', content)
  } catch (error) {
    // 在vercel运行环境是只读的，这里会报错；
    // 但在vercel编译阶段、或VPS等其他平台这行代码会成功执行
  }
}
