import Comment from '@/components/Comment'
import { AdSlot } from '@/components/GoogleAdsense'
import LazyImage from '@/components/LazyImage'
import LoadingCover from '@/components/LoadingCover'
import replaceSearchResult from '@/components/Mark'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import WWAds from '@/components/WWAds'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { hasEnabledComments } from '@/lib/utils/comments'
import { loadWowJS } from '@/lib/plugins/wow'
import { Transition } from '@headlessui/react'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useState, useMemo } from 'react'
import BlogPostArchive from './components/BlogPostArchive'
import BlogPostListPage from './components/BlogPostListPage'
import BlogPostListScroll from './components/BlogPostListScroll'
import CategoryBar from './components/CategoryBar'
import FloatTocButton from './components/FloatTocButton'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import LatestPostsGroup from './components/LatestPostsGroup'
import { NoticeBar } from './components/NoticeBar'
import PostAdjacent from './components/PostAdjacent'
import PostCopyright from './components/PostCopyright'
import PostHeader from './components/PostHeader'
import { PostLock } from './components/PostLock'
import PostRecommend from './components/PostRecommend'
import SearchNav from './components/SearchNav'
import SideRight from './components/SideRight'
import TaxonomyIndex from './components/TaxonomyIndex'
import CONFIG from './config'
import { Style } from './style'
import AISummar from './components/AISummar'
import BookShelf from './components/Book'
import InlinePodcastPlayer from './components/PostAudioPlayer'
import Lenis from '@/components/Lenis'

/**
 * 基础布局 采用上中下布局，移动端使用顶部侧边导航栏
 * @param props
 * @returns {JSX.Element}
 * @constructor
 */
const LayoutBase = props => {
  const { children, slotTop, className } = props

  // 全屏模式下的最大宽度
  const { fullWidth, isDarkMode } = useGlobal()
  const router = useRouter()

  const headerSlot = useMemo(() => (
    <header>
      {/* 顶部导航 */}
      <Header {...props} />

      {/* 通知横幅 */}
      {router.route === '/' ? (
        <>
          <NoticeBar />
          <Hero {...props} />
        </>
      ) : null}
      {fullWidth ? null : <PostHeader {...props} isDarkMode={isDarkMode} />}
    </header>
  ), [props, router.route, fullWidth, isDarkMode])

  // 右侧栏 用户信息+标签列表
  const slotRight = useMemo(() => {
    if (router.route === '/404' || fullWidth) return null
    return <SideRight {...props} />
  }, [router.route, fullWidth, props])

  const maxWidth = fullWidth ? 'max-w-[96rem]' : 'max-w-[86rem]' // 普通最大宽度是86rem和顶部菜单栏对齐，留空则与窗口对齐

  const HEO_HERO_BODY_REVERSE = siteConfig(
    'HEO_HERO_BODY_REVERSE',
    false,
    CONFIG
  )
  const HEO_LOADING_COVER = siteConfig('HEO_LOADING_COVER', true, CONFIG)
  const HEO_LENIS_ENABLE = siteConfig('HEO_LENIS_ENABLE', true, CONFIG)
  const HEO_ENABLE_AOS = siteConfig('HEO_ENABLE_AOS', false, CONFIG)

  // 只有明确开启 Heo 滚动动画时才加载 WOW，避免关闭动画仍请求 CDN。
  useEffect(() => {
    if (
      !HEO_ENABLE_AOS ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    loadWowJS()
  }, [HEO_ENABLE_AOS])

  return (
    <div
      id='theme-heo'
      className={`${siteConfig('FONT_STYLE')} text-black dark:text-gray-100 bg-[#f7f9fe] dark:bg-[#17191d] h-full min-h-screen flex flex-col scroll-smooth`}>
      <Style />

      {/* 顶部嵌入 导航栏，首页放hero，文章页放文章详情 */}
      {headerSlot}

      {/* 主区块 */}
      <main
        id='wrapper-outer'
        className={`flex-grow w-full ${maxWidth} mx-auto relative md:px-5`}>
        <div
          id='container-inner'
          className={`${HEO_HERO_BODY_REVERSE ? 'flex-row-reverse' : ''} w-full mx-auto lg:flex justify-center relative z-10`}>
          <div className={`w-full h-auto ${className || ''}`}>
            {/* 主区上部嵌入 */}
            {slotTop}
            {children}
          </div>

          <div className='lg:px-2'></div>

          <div className='hidden xl:block'>
            {/* 主区快右侧 */}
            {slotRight}
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <Footer />

      {/* 滚动阻尼动画 */}
      {HEO_LENIS_ENABLE && <Lenis />}

      {HEO_LOADING_COVER && <LoadingCover />}
    </div>
  )
}

/**
 * 首页
 * 是一个博客列表，嵌入一个Hero大图
 * @param {*} props
 * @returns
 */
const LayoutIndex = props => {
  const { siteInfo } = props
  return (
    <div id='post-outer-wrapper' className='px-5 md:px-0'>
      <h1 className='sr-only'>{siteInfo?.title || siteConfig('SEO_BRAND')}</h1>
      {/* 文章分类条 */}
      <CategoryBar {...props} />
      {siteConfig('POST_LIST_STYLE') === 'page' ? (
        <BlogPostListPage {...props} />
      ) : (
        <BlogPostListScroll {...props} />
      )}
    </div>
  )
}

const LayoutBook = ({ bookStats }) => <BookShelf bookStats={bookStats} />

/**
 * 博客列表
 * @param {*} props
 * @returns
 */
const LayoutPostList = props => {
  const { category, tag, page, siteInfo } = props
  const pageSuffix = page && Number(page) > 1 ? ` · 第${page}页` : ''
  const pageHeading = category
    ? `${category}${pageSuffix}`
    : tag
      ? `${tag}${pageSuffix}`
      : page
        ? `${siteInfo?.title || siteConfig('SEO_BRAND')}文章列表第${page}页`
        : ''
  return (
    <div id='post-outer-wrapper' className='px-5  md:px-0'>
      {pageHeading && (
        <h1
          className={
            category || tag
              ? 'text-2xl font-bold dark:text-gray-100 mb-4 mt-8'
              : 'sr-only'
          }>
          {pageHeading}
        </h1>
      )}
      {/* 文章分类条 */}
      <CategoryBar {...props} />
      {siteConfig('POST_LIST_STYLE') === 'page' ? (
        <BlogPostListPage {...props} />
      ) : (
        <BlogPostListScroll {...props} />
      )}
    </div>
  )
}

/**
 * 搜索
 * @param {*} props
 * @returns
 */
const LayoutSearch = props => {
  const { keyword } = props
  const router = useRouter()
  const currentSearch = keyword || router?.query?.s
  const querySearch = router.route === '/search'
  const pageSize = siteConfig('POSTS_PER_PAGE', 12, props.NOTION_CONFIG)
  const requestedPage = Number(router.query.page)
  const page = Math.min(
    Math.max(1, Math.ceil((props.postCount || 0) / pageSize)),
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  )
  const paginatedProps = querySearch
    ? { ...props, page, posts: props.posts?.slice((page - 1) * pageSize, page * pageSize) }
    : props

  useEffect(() => {
    // 高亮搜索结果
    if (!currentSearch || typeof window === 'undefined') return
      const timer = setTimeout(() => {
        replaceSearchResult({
          doms: document.getElementsByClassName('replace'),
          search: currentSearch,
          target: {
            element: 'span',
            className: 'text-red-500 border-b border-dashed'
          }
        })
      }, 100)
      return () => clearTimeout(timer)
  }, [currentSearch, paginatedProps.page])
  return (
    <div data-current-search={currentSearch || ''}>
      <div id='post-outer-wrapper' className='px-5  md:px-0'>
        {!currentSearch ? (
          <SearchNav {...props} />
        ) : (
          <div id='posts-wrapper'>
            {siteConfig('POST_LIST_STYLE', 'page', props.NOTION_CONFIG) === 'page' ? (
              <BlogPostListPage {...paginatedProps} />
            ) : (
              <BlogPostListScroll key={currentSearch} {...props} currentSearch={currentSearch} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * 归档
 * @param {*} props
 * @returns
 */
const LayoutArchive = props => {
  const { archivePosts, siteInfo } = props
  const { locale } = useGlobal()
  const brand = siteConfig('SEO_BRAND') || ''
  const archiveHeading =
    locale?.NAV?.ARCHIVE === '归档' && brand
      ? `${brand}文章归档`
      : locale.NAV.ARCHIVE
  // 归档页顶部显示条，如果是默认归档则不显示。分类详情页显示分类列表，标签详情页显示当前标签
  return (
    <div className='p-2 md:p-5 rounded-3xl border border-gray-200/80 dark:border-gray-700/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none max-w-6xl w-full bg-white dark:bg-[#1e1e1e]'>
      <h1 className='sr-only'>{archiveHeading}</h1>
      {/* 文章分类条 */}
      <CategoryBar {...props} border={false} />

      <div className='p-2 md:p-6'>
        {Object.keys(archivePosts).map(archiveTitle => (
          <BlogPostArchive
            key={archiveTitle}
            posts={archivePosts[archiveTitle]}
            archiveTitle={archiveTitle}
            siteInfo={siteInfo}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * 文章详情
 * @param {*} props
 * @returns
 */
const LayoutSlug = props => {
  const { post, lock, validPassword } = props
  const { locale, fullWidth } = useGlobal()

  useEffect(() => {
  if (post && !lock) {
    let isMounted = true;
    let debounceTimer;
    let observer;

    const handleLinks = () => {
      if (!isMounted) return;
      
      const containers = document.querySelectorAll(
        "#notion-article, .notion-page-content, #article-wrapper"
      );

      containers.forEach(container => {
        container.querySelectorAll("a").forEach(link => {
          const href = link.getAttribute("href");
          if (link.hostname && link.hostname !== window.location.hostname && !href?.startsWith('#')) {
            // 避免重复设置
            if (link.target !== "_blank" || !link.rel?.includes("noopener")) {
              link.target = "_blank";
              link.rel = "noopener noreferrer external";
            }
          }
        });
      });
    };

    const timer = setTimeout(() => {
      if (!isMounted) return;
      handleLinks();

      const containers = document.querySelectorAll(
        "#notion-article, .notion-page-content, #article-wrapper"
      );

      if (containers.length > 0) {
        observer = new MutationObserver(() => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(handleLinks, 100);
        });

        // 为所有容器添加监听
        containers.forEach(container => {
          observer.observe(container, {
            subtree: true,
            childList: true,
            attributes: true
          });
        });
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      clearTimeout(debounceTimer);
      if (observer) observer.disconnect();
    };
  }
}, [post, lock]);

  const [hasCode, setHasCode] = useState(false)

  useEffect(() => {
    if (!post || lock) {
      setHasCode(false)
      return
    }

    let frameId = null
    const article = document.getElementById('article-wrapper')

    const updateHasCode = () => {
      frameId = null
      const nextHasCode = Boolean(
        article?.querySelector(
          'pre.notion-code, .code-toolbar, pre[class*="language-"], code[class*="language-"]'
        )
      )
      setHasCode(current => (current === nextHasCode ? current : nextHasCode))
    }

    const scheduleUpdateHasCode = () => {
      if (frameId !== null) return
      frameId = requestAnimationFrame(updateHasCode)
    }

    scheduleUpdateHasCode()

    if (!article) {
      return () => {
        if (frameId !== null) {
          cancelAnimationFrame(frameId)
        }
      }
    }

    const observer = new MutationObserver(scheduleUpdateHasCode)
    observer.observe(article, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })

    return () => {
      observer.disconnect()
      if (frameId !== null) {
        cancelAnimationFrame(frameId)
      }
    }
  }, [post, lock])

  const commentEnable = post?.comment !== 'Hide' && hasEnabledComments(siteConfig)

  return (
    <>
      <div
        className={`article h-full w-full ${fullWidth ? '' : 'xl:max-w-5xl'} ${hasCode ? 'xl:w-[73.15vw]' : ''} bg-[#fff] dark:bg-[#1e1e1e] border-gray-200/80 dark:border-gray-700/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:shadow-none lg:hover:shadow lg:border rounded-3xl lg:px-2 lg:py-4 `}>
        {/* 文章锁 */}
        {lock && <PostLock validPassword={validPassword} />}

        {!lock && post && (
          <div className='mx-auto md:w-full md:px-5'>
            {/* 文章主体 */}
            <article id='article-wrapper'>
              {/* Notion文章主体 */}
              <section
                className='wow fadeInUp p-5 justify-center mx-auto'
                data-wow-delay='.2s'>
                <WWAds orientation='horizontal' className='w-full' />
                {post && <AISummar post={post} />}
                {post && <InlinePodcastPlayer post={post} />}
                {post && <NotionPage post={post} />}
                <WWAds orientation='horizontal' className='w-full' />
              </section>

              {post?.type === 'Post' && (
                <div className='heo-post-footer px-5 pb-1'>
                  <div className='heo-post-footer__inner space-y-6'>
                    
                    {/* 分享 */}
                    <div className='heo-post-footer__share'>
                      <ShareBar post={post} />
                    </div>

                    {/* 版权 */}
                    <PostCopyright {...props} />

                    {/* 上一篇\下一篇文章 */}
                    <PostAdjacent {...props} />

                    <div className='heo-post-footer__divider h-px bg-gradient-to-r from-transparent via-slate-200/80 to-transparent dark:via-slate-700/70' />

                    {/* 文章推荐 */}
                    <PostRecommend {...props} />
                  </div>
                </div>
              )}
            </article>

            {/* 评论区 */}
            {!fullWidth && commentEnable && (
              <div>
                <hr className='my-4 border-dashed dark:border-slate-700/60' />
                {/* 评论区上方广告 */}
                <div className='py-2'>
                  <AdSlot />
                </div>
                {/* 评论互动 */}
                {/* overflow-x-clip 不能换成 auto：auto 会连带把 overflow-y 变成 auto，
                    齐着评论区底边裁掉 Waline 表情面板 */}
                <div className='duration-200 overflow-x-clip px-5'>
                  <div className='flex items-center gap-2 text-xl font-bold text-gray-800 dark:text-white mb-2'>
                    <i className='fas fa-comment text-indigo-600 dark:text-indigo-400 text-lg' aria-hidden='true' />
                    <span>{locale.COMMON.COMMENTS}</span>
                  </div>
                  <Comment frontMatter={post} className='' />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <FloatTocButton {...props} />
    </>
  )
}

/**
 * 404
 * @param {*} props
 * @returns
 */
const Layout404 = props => {
  // const { meta, siteInfo } = props
  const { onLoading, fullWidth } = useGlobal()
  const router = useRouter()

  const handleOpenSearch = () => {
    const trigger = document.querySelector('[data-heo-search-trigger]')
    if (trigger instanceof HTMLElement) {
      trigger.click()
      return
    }
    router.push('/search')
  }
  return (
    <>
      {/* 主区块 */}
      <div
        id='error-wrapper'
        className={`flex-grow ${fullWidth ? '' : 'max-w-4xl'} w-full mx-auto px-5 justify-center`}>
          <Transition
            show={!onLoading}
            appear={true}
            enter='transition ease-in-out duration-700 transform order-first'
            enterFrom='opacity-0 translate-y-16'
            enterTo='opacity-100'
            leave='transition ease-in-out duration-300 transform'
            leaveFrom='opacity-100 translate-y-0'
            leaveTo='opacity-0 -translate-y-16'
            unmount={false}>
            {/* 404卡牌 */}
            <div className='error-content flex flex-col md:flex-row w-full mt-12 min-h-[26rem] md:h-96 justify-center items-center bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:shadow-none rounded-3xl p-6 md:p-8'>
              {/* 左侧动图 */}
              <LazyImage
                className='error-img h-56 md:h-full p-2 object-contain'
                src={
                  'https://cdn.jsdmirror.com/gh/88lin/picx-images-hosting@master/6401a7906aa4a.gif'
                }
                alt='页面未找到'></LazyImage>

              {/* 右侧文字 */}
              <div className='error-info flex-1 flex flex-col justify-center items-center space-y-4'>
                <h1 className='error-title font-extrabold md:text-9xl text-7xl text-gray-900 dark:text-white tracking-tight'>
                  404
                </h1>
                <div className='text-sm md:text-base text-gray-500 dark:text-gray-300'>
                  请尝试站内搜索寻找文章
                </div>
                <div className='flex items-center gap-3 pt-1'>
                  <SmartLink href='/'>
                    <button
                      type='button'
                      className='bg-indigo-600 py-2.5 px-6 text-sm font-medium text-white shadow-sm rounded-full hover:opacity-90 duration-200 transition-all'>
                      回到主页
                    </button>
                  </SmartLink>
                  <button
                    type='button'
                    onClick={handleOpenSearch}
                    className='py-2.5 px-5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full duration-200 transition-colors cursor-pointer'>
                    站内搜索
                  </button>
                </div>
              </div>
            </div>

            {/* 404页面底部显示最新文章 */}
            <div className='mt-10 mb-6'>
              <div className='mb-4 px-1 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-100'>
                <i className='fas fa-compass text-indigo-600 dark:text-indigo-400 text-base' aria-hidden='true' />
                <span>随便看看</span>
              </div>
              <LatestPostsGroup {...props} />
            </div>
          </Transition>
        </div>
    </>
  )
}

/**
 * 分类列表
 * @param {*} props
 * @returns
 */
const LayoutCategoryIndex = props => {
  return (
    <div id='category-outer-wrapper' className='mt-8 px-5 md:px-0'>
      <TaxonomyIndex {...props} kind='category' />
    </div>
  )
}

/**
 * 标签列表
 * @param {*} props
 * @returns
 */
const LayoutTagIndex = props => {
  return (
    <div id='tag-outer-wrapper' className='mt-8 px-5 md:px-0'>
      <TaxonomyIndex {...props} kind='tag' />
    </div>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutBook,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
  }
