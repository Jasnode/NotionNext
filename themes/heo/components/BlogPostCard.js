import LazyImage from '@/components/LazyImage'
import NotionIcon from './NotionIcon'
import { siteConfig } from '@/lib/config'
import SmartLink from '@/components/SmartLink'
import CONFIG from '../config'
import TagItemMini from './TagItemMini'

const BlogPostCard = ({ post, showSummary, siteInfo, priority = false }) => {
  const showPreview =
    siteConfig('HEO_POST_LIST_PREVIEW', null, CONFIG) && post.blockMap
  const cover =
    post?.pageCoverThumbnail ||
    (siteConfig('HEO_POST_LIST_COVER_DEFAULT', null, CONFIG)
      ? siteInfo?.pageCover
      : null)
  const showPageCover =
    siteConfig('HEO_POST_LIST_COVER', null, CONFIG) && cover && !showPreview

  const POST_TWO_COLS = siteConfig('HEO_HOME_POST_TWO_COLS', true, CONFIG)
  const COVER_HOVER_ENLARGE = siteConfig(
    'HEO_POST_LIST_COVER_HOVER_ENLARGE',
    null,
    CONFIG
  )

  return (
    <article
      className={`${COVER_HOVER_ENLARGE ? 'hover:transition-all duration-150' : ''}`}
    >
      <div
        data-wow-delay='.2s'
        className={
          (POST_TWO_COLS ? 'xl:h-96 xl:flex-col' : '') +
          ' wow fadeInUp border border-gray-200/80 bg-white dark:bg-[#1e1e1e] shadow-[0_2px_6px_rgba(15,23,42,0.03),0_10px_24px_-8px_rgba(37,99,235,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_24px_-12px_rgba(0,0,0,0.4)] flex mb-4 flex-col h-auto md:h-52 md:flex-row group w-full dark:border-gray-700/80 hover:border-indigo-600 dark:hover:border-yellow-600 duration-300 transition-colors justify-between overflow-hidden rounded-3xl'
        }
      >
        {/* 图片封面 */}
        {showPageCover && (
          <SmartLink href={post?.href} passHref legacyBehavior>
            <div
              className={
                (POST_TWO_COLS
                  ? ' h-48 md:h-full xl:w-full xl:h-48 xl:shrink-0'
                  : '') +
                ' w-full md:w-5/12 overflow-hidden cursor-pointer select-none'
              }
            >
              <LazyImage
                priority={priority}
                src={cover}
                alt={post?.title}
                width={640}
                height={240}
                className={
                  (POST_TWO_COLS ? 'h-full' : 'h-60') +
                  ' w-full object-cover group-hover:scale-105 group-hover:brightness-75 transition-all duration-500 ease-in-out'
                } //宽高都调整为自适应,保证封面居中
                title={post?.title} // 为图片添加title属性以提高SEO
              />
            </div>
          </SmartLink>
        )}

        {/* 文字区块 */}
        <div
          className={
            (POST_TWO_COLS
              ? showPageCover
                ? 'xl:p-4 xl:h-48 xl:w-full'
                : 'xl:p-5 xl:h-full xl:w-full'
              : '') +
            ` flex p-5 flex-col justify-between gap-2.5 md:gap-1.5 min-h-[11rem] md:min-h-0 h-auto md:h-full w-full ${
              showPageCover ? 'md:w-7/12' : 'md:w-full'
            }`
          }
        >
          <header>
            {/* 分类 */}
            {post?.category && (
              <div
                className={`hidden md:flex mb-1 items-center ${showPreview ? 'justify-center' : 'justify-start'} flex-wrap`}
              >
                <SmartLink
                  passHref
                  href={`/category/${post.category}`}
                  className='cursor-pointer text-xs font-medium menu-link inline-block px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-yellow-900/30 dark:text-yellow-500 transition-colors duration-300 border border-indigo-100 dark:border-yellow-800/40'
                >
                  {post.category}
                </SmartLink>
              </div>
            )}

            {/* 标题和图标 */}
            <h2 className='text-xl font-extrabold leading-tight m-0'>
              <SmartLink
                href={post?.href}
                passHref
                className={
                  ' group-hover:text-indigo-700 dark:hover:text-[#ffc848] dark:group-hover:text-[#ffc848] text-black dark:text-gray-100  line-clamp-2 replace cursor-pointer text-xl font-extrabold leading-tight'
                }
              >
                {siteConfig('POST_TITLE_ICON') && (
                  <NotionIcon
                    icon={post.pageIcon}
                    className='heo-icon w-6 h-6 mr-1 align-middle transform translate-y-[-8%]' // 专门为 Heo 主题的图标设置样式
                  />
                )}
                <span className='menu-link '>{post.title}</span>
              </SmartLink>
            </h2>
          </header>

          {/* 摘要 */}
          {(!showPreview || showSummary) && !post.results && (
            <p className='m-0 line-clamp-2 replace text-gray-600 dark:text-gray-300 text-sm font-normal leading-relaxed md:leading-snug'>
              {post.summary}
            </p>
          )}

          {/* 搜索结果 */}
          {post.results && (
            <p className='m-0 line-clamp-3 replace text-gray-600 dark:text-gray-300 text-sm font-normal leading-relaxed md:leading-snug'>
              {post.results.map((result, resultIndex) => (
                <span key={resultIndex}>{result}</span>
              ))}
            </p>
          )}

          <div className='shrink-0 flex flex-wrap items-center gap-1.5 md:flex-nowrap md:overflow-x-auto scroll-hidden [scrollbar-width:none]'>
            {post.tagItems?.map(tag => (
              <TagItemMini key={tag.name} tag={tag} />
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

export default BlogPostCard
