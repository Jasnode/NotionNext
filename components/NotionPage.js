import { siteConfig } from '@/lib/config'
import { compressImage, mapImgUrl } from '@/lib/db/notion/mapImage'
import NotionEmbed from '@/components/NotionEmbed'
import NotionLink from '@/components/NotionLink'
import { resolveNotionPageUrl } from '@/lib/db/notion/pageUrl'
import { useGlobal } from '@/lib/global'
import { isBrowser, loadExternalResource } from '@/lib/utils'
import mediumZoom from '@fisch0920/medium-zoom'
import 'katex/dist/katex.min.css'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/compat/router'
import { useEffect, useId, useMemo, useRef } from 'react'
import { NotionRenderer } from 'react-notion-x'
import OriginalityProof from './OriginalityProof'

const EMPTY_LINK_PAGES = []

const INVALID_IMAGE_ALTS = new Set([
  'notion image',
  'lazy loaded image',
  'image'
])

export function resolveNotionImageAlt(alt, fallbackLabel = '') {
  const normalized = typeof alt === 'string' ? alt.trim() : ''
  if (normalized && !INVALID_IMAGE_ALTS.has(normalized.toLowerCase())) {
    return normalized
  }
  const fallback = typeof fallbackLabel === 'string' ? fallbackLabel.trim() : ''
  return fallback || '文章配图'
}

const NotionImage = ({
  src,
  alt,
  className,
  style,
  width,
  height,
  priority,
  unoptimized: _unoptimized,
  blurDataURL: _blurDataURL,
  placeholder: _placeholder,
  onLoad,
  fallbackAlt,
  ...rest
}) => {
  const imgRef = useRef(null)
  const resolvedAlt = resolveNotionImageAlt(alt, fallbackAlt)

  useEffect(() => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth > 0 && typeof onLoad === 'function') {
      onLoad({ target: img })
    }
  }, [src, onLoad])

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={resolvedAlt}
      className={className}
      style={style}
      width={width || undefined}
      height={height || undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding='async'
      onLoad={onLoad}
      {...rest}
    />
  )
}

/**
 * 整个站点的核心组件
 * 将Notion数据渲染成网页
 * @param {*} param0
 * @returns
 */
const NotionPage = ({ post, className, linkOptions = {}, imageAltFallback }) => {
  // 是否关闭数据库和画册的点击跳转
  const POST_DISABLE_GALLERY_CLICK = linkOptions.disableGalleryClick ?? siteConfig('POST_DISABLE_GALLERY_CLICK')
  const POST_DISABLE_DATABASE_CLICK = siteConfig('POST_DISABLE_DATABASE_CLICK')
  const SPOILER_TEXT_TAG = siteConfig('SPOILER_TEXT_TAG')
  const INNER_PAGE_URL_PARENT_PATH = linkOptions.innerPageUrlParentPath ?? siteConfig('INNER_PAGE_URL_PARENT_PATH', false)
  const siteOrigin = linkOptions.siteOrigin ?? siteConfig('LINK')
  const global = useGlobal()
  const allLinkPages = linkOptions.allLinkPages ?? global?.allLinkPages ?? EMPTY_LINK_PAGES
  const lang = global?.lang
  const absoluteUrls = linkOptions.absoluteUrls ?? false
  // RSS renders this component directly, outside Next's router context.
  const { asPath = post?.href || '/', locale, defaultLocale } = useRouter() || {}
  // Next's asPath omits the native i18n prefix; exported rewrites keep it in the path.
  const langPrefix = linkOptions.langPrefix ?? (locale && defaultLocale
    ? (locale === defaultLocale ? '' : `/${locale}`)
    : (asPath.split(/[?#]/)[0].split('/')[1] === lang ? `/${lang}` : ''))
  const currentPath = linkOptions.currentPath ?? asPath.split(/[?#]/)[0]
  const { mapPageUrl, PageLink } = useMemo(() => {
    const mapPageUrl = value => resolveNotionPageUrl(value, allLinkPages, langPrefix, { siteOrigin })
    const PageLink = ({ href, ...props }) => {
      const classes = props.className?.split(/\s+/) || []
      const disabledGallery = POST_DISABLE_GALLERY_CLICK &&
        classes.includes('notion-collection-card')
      const resolvedHref = resolveNotionPageUrl(href, allLinkPages, langPrefix, {
        siteOrigin,
        parentPath: INNER_PAGE_URL_PARENT_PATH && classes.includes('notion-page-link')
          ? currentPath : undefined
      })
      let linkHref = resolvedHref
      if (absoluteUrls && typeof resolvedHref === 'string' && resolvedHref) {
        try {
          linkHref = new URL(resolvedHref, new URL(currentPath, siteOrigin)).href
        } catch {
          // Keep the resolved link if the configured site origin is invalid.
        }
      }
      return <NotionLink {...props} siteOrigin={siteOrigin} preferSameTab href={disabledGallery ? undefined : linkHref} />
    }
    return { mapPageUrl, PageLink }
  }, [allLinkPages, langPrefix, siteOrigin, currentPath, absoluteUrls, POST_DISABLE_GALLERY_CLICK, INNER_PAGE_URL_PARENT_PATH])

  const articleRef = useRef(null)
  const zoomRef = useRef(null)
  const zoomOwnerId = useId()
  const zoomSequence = useRef(0)
  const IMAGE_ZOOM_IN_WIDTH = siteConfig('IMAGE_ZOOM_IN_WIDTH', 1200)
  // 页面首次打开时执行的勾子
  useEffect(() => {
    // 检测当前的url并自动滚动到对应目标
    const timer = autoScrollToHash(articleRef.current)
    return () => clearTimeout(timer)
  }, [post?.id])

  // 页面文章发生变化时会执行的勾子
  useEffect(() => {
    const articleRoot = articleRef.current
    if (!articleRoot) return
    const timers = new Set()
    // 相册视图点击禁止跳转，只能放大查看图片
    if (POST_DISABLE_GALLERY_CLICK) {
      if (!zoomRef.current && isBrowser) {
        zoomRef.current = mediumZoom({
          background: 'rgba(0, 0, 0, 0.2)',
          margin: getMediumZoomMargin()
        })
      }
      // 针对页面中的gallery视图，点击后是放大图片还是跳转到gallery的内部页面
      timers.add(processGalleryImg(zoomRef.current, articleRoot))
    }

    // 页内数据库点击禁止跳转，只能查看
    if (POST_DISABLE_DATABASE_CLICK) {
      processDisableDatabaseUrl(articleRoot)
    }

    return () => {
      timers.forEach(clearTimeout)
      zoomRef.current?.detach()
      zoomRef.current = null
    }
  }, [post, POST_DISABLE_GALLERY_CLICK, POST_DISABLE_DATABASE_CLICK])

  useEffect(() => {
    const articleRoot = articleRef.current
    if (!articleRoot) return
    const zoomSources = new Map()
    const activeZooms = new Map()
    const markerAttribute = 'data-notionnext-zoom-id'
    const finishZoom = (image, entry) => {
      // A broken image can become complete before its error event. medium-zoom
      // may already have appended that HD copy, then lose its reference on error.
      document.querySelectorAll(
        `.medium-zoom-image--opened[${markerAttribute}="${entry.marker}"]`
      ).forEach(copy => copy.remove())
      if (image.getAttribute(markerAttribute) === entry.marker) {
        if (entry.previousMarker === null) image.removeAttribute(markerAttribute)
        else image.setAttribute(markerAttribute, entry.previousMarker)
      }
    }
    const prepareZoomSource = event => {
      const image = event.target
      if (image.tagName !== 'IMG') return
      const zoom = event.detail?.zoom
      if (zoom) {
        const marker = `${zoomOwnerId}-${++zoomSequence.current}`
        activeZooms.set(image, { zoom, marker, previousMarker: image.getAttribute(markerAttribute) })
        image.setAttribute(markerAttribute, marker)
      }
      if (image.hasAttribute('data-zoom-src')) return
      const source = image.currentSrc || image.getAttribute('src')
      const hdSource = compressImage(source, IMAGE_ZOOM_IN_WIDTH)
      if (!hdSource || hdSource === source) return
      zoomSources.set(image, hdSource)
      image.setAttribute('data-zoom-src', hdSource)
    }
    const restoreZoomSource = image => {
      if (!zoomSources.has(image)) return
      if (image.getAttribute('data-zoom-src') === zoomSources.get(image)) {
        image.removeAttribute('data-zoom-src')
      }
      zoomSources.delete(image)
    }
    const onZoomClosed = event => {
      restoreZoomSource(event.target)
      const entry = activeZooms.get(event.target)
      if (entry) finishZoom(event.target, entry)
      activeZooms.delete(event.target)
    }
    const onZoomImageError = event => {
      const image = event.target
      if (!image.classList?.contains('medium-zoom-image--opened')) return
      const marker = image.getAttribute(markerAttribute)
      if ([...activeZooms.values()].some(entry => entry.marker === marker)) image.remove()
    }

    // medium-zoom dispatches a non-bubbling open event on the original image
    // before cloning it into document.body. Supply HD there so its own loader
    // can fall back to the thumbnail if the HD request fails.
    articleRoot.addEventListener('medium-zoom:open', prepareZoomSource, true)
    articleRoot.addEventListener('medium-zoom:closed', onZoomClosed, true)
    document.addEventListener('error', onZoomImageError, true)

    return () => {
      articleRoot.removeEventListener('medium-zoom:open', prepareZoomSource, true)
      articleRoot.removeEventListener('medium-zoom:closed', onZoomClosed, true)
      document.removeEventListener('error', onZoomImageError, true)
      zoomSources.forEach((_source, image) => restoreZoomSource(image))
      activeZooms.forEach((entry, image) => {
        const { zoom } = entry
        if (zoom.getZoomedImage() !== image) {
          finishZoom(image, entry)
          return
        }
        const closeZoom = () => {
          if (zoom.getZoomedImage() === image) void zoom.close()
        }
        // close() is ignored while opening. The original may already be detached,
        // so listen on it directly and close as soon as that animation finishes.
        image.addEventListener('medium-zoom:opened', closeZoom, { once: true })
        image.addEventListener('medium-zoom:closed', () => {
          image.removeEventListener('medium-zoom:opened', closeZoom)
          finishZoom(image, entry)
        }, { once: true })
        closeZoom()
      })
      activeZooms.clear()
    }
  }, [post, IMAGE_ZOOM_IN_WIDTH, zoomOwnerId])

  useEffect(() => {
    let disposed = false
    // Spoiler文本功能
    if (SPOILER_TEXT_TAG) {
      import('lodash/escapeRegExp').then(escapeRegExp => {
        if (disposed) return
        Promise.all([
          loadExternalResource('/js/spoilerText.js', 'js'),
          loadExternalResource('/css/spoiler-text.css', 'css')
        ]).then(() => {
          !disposed && window.textToSpoiler &&
            window.textToSpoiler(escapeRegExp.default(SPOILER_TEXT_TAG))
        })
      })
    }
    return () => { disposed = true }
  }, [post, SPOILER_TEXT_TAG])

  // const cleanBlockMap = cleanBlocksWithWarn(post?.blockMap);
  // console.log('NotionPage render with post:', post);

  const defaultImageAlt = useMemo(() => {
    if (typeof imageAltFallback === 'string' && imageAltFallback.trim()) {
      return imageAltFallback.trim()
    }
    const postTitle = typeof post?.title === 'string' ? post.title.trim() : ''
    if (post?.type === 'Notice') {
      return postTitle ? `${postTitle}配图` : '站长公告配图'
    }
    return postTitle ? `${postTitle}配图` : '文章配图'
  }, [imageAltFallback, post?.title, post?.type])

  const PageImage = useMemo(() => {
    const BoundNotionImage = imgProps => (
      <NotionImage {...imgProps} fallbackAlt={defaultImageAlt} />
    )
    BoundNotionImage.displayName = 'BoundNotionImage'
    return BoundNotionImage
  }, [defaultImageAlt])

  return (
    <div
      ref={articleRef}
      id='notion-article'
      className={`mx-auto overflow-hidden ${className || ''}`}>
      <NotionRenderer
        recordMap={post?.blockMap}
        mapPageUrl={mapPageUrl}
        mapImageUrl={mapImgUrl}
        forceCustomImages
        components={{
          Code,
          Collection,
          Embed: NotionEmbed,
          Equation,
          Image: PageImage,
          Link: PageLink,
          PageLink,
          Modal,
          Pdf,
          Quote: NotionQuote,
          Tweet
        }}
      />

      <AdEmbed />
      <OriginalityProof proof={post?.originalityProof} />
      {hasCodeBlock(post?.blockMap) && <PrismMac />}
    </div>
  )
}

const hasCodeBlock = blockMap => {
  const blocks = blockMap?.block
  if (!blocks) return false
  return Object.values(blocks).some(
    item => item?.value?.type === 'code'
  )
}

/**
 * 页面的数据库链接禁止跳转，只能查看
 */
const processDisableDatabaseUrl = articleRoot => {
  if (isBrowser) {
    const links = articleRoot.querySelectorAll('.notion-table a')
    for (const e of links) {
      e.removeAttribute('href')
    }
  }
}

/**
 * gallery视图，点击后是放大图片还是跳转到gallery的内部页面
 */
const processGalleryImg = (zoom, articleRoot) => {
  return setTimeout(() => {
    if (isBrowser) {
      const imgList = articleRoot.querySelectorAll(
        '.notion-collection-card-cover img'
      )
      if (imgList && zoom) {
        for (let i = 0; i < imgList.length; i++) {
          zoom.attach(imgList[i])
        }
      }

      const cards = articleRoot.getElementsByClassName('notion-collection-card')
      for (const e of cards) {
        e.removeAttribute('href')
      }
    }
  }, 800)
}

/**
 * 根据url参数自动滚动到锚位置
 */
const autoScrollToHash = articleRoot => {
  return setTimeout(() => {
    // 跳转到指定标题
    const hash = window?.location?.hash
    const needToJumpToTitle = hash && hash.length > 0
    if (needToJumpToTitle) {
      console.log('jump to hash', hash)
      const tocNode = document.getElementById(hash.substring(1))
      if (tocNode && articleRoot?.contains(tocNode) && tocNode?.className?.indexOf('notion') > -1) {
        tocNode.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }
    }
  }, 180)
}

/**
 * 缩放
 * @returns
 */
function getMediumZoomMargin() {
  const width = window.innerWidth

  if (width < 500) {
    return 8
  } else if (width < 800) {
    return 20
  } else if (width < 1280) {
    return 30
  } else if (width < 1600) {
    return 40
  } else if (width < 1920) {
    return 48
  } else {
    return 72
  }
}

// 代码
const Code = dynamic(
  () =>
    import('react-notion-x/build/third-party/code').then(m => {
      return m.Code
    }),
  { ssr: false }
)

// 公式
const Equation = dynamic(
  () =>
    import('@/components/Equation').then(async m => {
      // 化学方程式
      await import('@/lib/plugins/mhchem')
      return m.Equation
    }),
  { ssr: true }
)

// 原版文档
// const Pdf = dynamic(
//   () => import('react-notion-x/build/third-party/pdf').then(m => m.Pdf),
//   {
//     ssr: false
//   }
// )
const Pdf = dynamic(() => import('@/components/Pdf').then(m => m.Pdf), {
  ssr: false
})

// 美化代码 from: https://github.com/txs
const PrismMac = dynamic(() => import('@/components/PrismMac'), {
  ssr: false
})

/**
 * tweet嵌入
 */
const TweetEmbed = dynamic(() => import('react-tweet-embed'), {
  ssr: false
})

/**
 * 文内google广告
 */
const AdEmbed = dynamic(
  () => import('@/components/GoogleAdsense').then(m => m.AdEmbed),
  { ssr: true }
)

const Collection = dynamic(
  () => import('@/components/NotionCollection'),
  {
    ssr: true
  }
)

const Modal = dynamic(
  () => import('react-notion-x/build/third-party/modal').then(m => m.Modal),
  { ssr: false }
)

const Tweet = ({ id }) => {
  return <TweetEmbed tweetId={id} />
}

// Custom Quote override: react-notion-x drops quotes without properties.title
// (returns null from early guard). This renders them correctly — fixes #4140.
const NotionQuote = ({ block, children }) => {
  const title = block?.properties?.title
  return (
    <blockquote className='notion-quote'>
      {title && <NotionText value={title} />}
      {children}
    </blockquote>
  )
}

// Minimal inline text renderer for Notion rich-text arrays.
// Each segment is [plainText, [[formatType, optionalValue], ...]].
const NotionText = ({ value }) => {
  if (!Array.isArray(value)) return null
  return value.map((segment, i) => {
    if (!Array.isArray(segment) || !segment[0]) return null
    const [text, formats] = segment
    let element = <>{text}</>
    if (Array.isArray(formats)) {
      for (const fmt of formats) {
        const type = Array.isArray(fmt) ? fmt[0] : fmt
        if (type === 'b') element = <strong>{element}</strong>
        else if (type === 'i') element = <em>{element}</em>
        else if (type === 's') element = <s>{element}</s>
        else if (type === 'c') element = <code>{element}</code>
        else if (type === 'a') element = <a href={Array.isArray(fmt) ? fmt[1] : '#'}>{element}</a>
      }
    }
    return <span key={i}>{element}</span>
  })
}

export default NotionPage
