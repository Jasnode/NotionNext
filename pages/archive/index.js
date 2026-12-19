import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { cleanPostSummaries, fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { isBrowser } from '@/lib/utils'
import { formatDateFmt } from '@/lib/utils/formatDate'
import { DynamicLayout } from '@/themes/theme'
import { useEffect } from 'react'

/**
 * 归档首页
 * @param {*} props
 * @returns
 */
const ArchiveIndex = props => {
  useEffect(() => {
    if (isBrowser) {
      const anchor = window.location.hash
      if (anchor) {
        setTimeout(() => {
          const anchorElement = document.getElementById(anchor.substring(1))
          if (anchorElement) {
            anchorElement.scrollIntoView({ block: 'start', behavior: 'smooth' })
          }
        }, 300)
      }
    }
  }, [])

  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutArchive' {...props} />
}

const ARCHIVE_THEMES_USING_POSTS = new Set(['claude', 'typography'])

function slimArchivePostForHeo(post) {
  return {
    id: post.id,
    title: post.title || '',
    slug: post.slug,
    href: post.href,
    ...(post.category ? { category: post.category } : {}),
    ...(Array.isArray(post.tagItems) && post.tagItems.length
      ? { tagItems: post.tagItems.slice(0, 2) }
      : {}),
    ...(post.pageCoverThumbnail
      ? { pageCoverThumbnail: post.pageCoverThumbnail }
      : {}),
    ...(post.publishDate !== undefined ? { publishDate: post.publishDate } : {}),
    ...(post.publishDay ? { publishDay: post.publishDay } : {}),
    type: post.type,
    status: post.status,
    ...(post.password ? { password: post.password } : {})
  }
}

export async function getStaticProps({ locale }) {
  const props = await fetchGlobalAllData({ from: 'archive-index', locale })
  const activeTheme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  const themeSwitchCfg = siteConfig(
    'THEME_SWITCH',
    BLOG.THEME_SWITCH,
    props.NOTION_CONFIG
  )
  const themeSwitchEnabled =
    themeSwitchCfg === true || themeSwitchCfg === 'true'
  const isHeoOnly = activeTheme === 'heo' && !themeSwitchEnabled

  const publishedPosts = cleanPostSummaries(
    (props.allPages ?? []).filter(
      page => page.type === 'Post' && page.status === 'Published'
    )
  )
  delete props.allPages

  const postsSortByDate = [...publishedPosts].sort(
    (a, b) => (b?.publishDate ?? 0) - (a?.publishDate ?? 0)
  )

  const archivePosts = {}

  postsSortByDate.forEach(post => {
    const date = formatDateFmt(post.publishDate, 'yyyy-MM')
    const item = isHeoOnly ? slimArchivePostForHeo(post) : post
    if (archivePosts[date]) {
      archivePosts[date].push(item)
    } else {
      archivePosts[date] = [item]
    }
  })

  props.archivePosts = archivePosts
  // 仅保留确实依赖 props.posts 的主题数据，避免在 Heo 归档页重复序列化全量文章列表
  if (themeSwitchEnabled || ARCHIVE_THEMES_USING_POSTS.has(activeTheme)) {
    props.posts = publishedPosts
  }

  return {
    props,
    revalidate: process.env.EXPORT
      ? undefined
      : siteConfig(
          'NEXT_REVALIDATE_SECOND',
          BLOG.NEXT_REVALIDATE_SECOND,
          props.NOTION_CONFIG
        )
  }
}

export default ArchiveIndex
