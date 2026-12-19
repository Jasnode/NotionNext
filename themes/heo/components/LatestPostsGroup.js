import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'

/**
 * 最新文章列表
 * @param posts 所有文章数据
 * @param sliceCount 截取展示的数量 默认6
 * @constructor
 */
const LatestPostsGroup = ({ latestPosts, siteInfo }) => {
  // 获取当前路径

  if (!latestPosts) {
    return <></>
  }

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
      {latestPosts.map(post => {
        const headerImage = post?.pageCoverThumbnail
          ? post.pageCoverThumbnail
          : siteInfo?.pageCover

        return (
          <SmartLink
            key={post.id}
            passHref
            title={post.title}
            href={post?.href}
            className='group flex flex-col w-full overflow-hidden rounded-2xl bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 hover:border-indigo-600 dark:hover:border-yellow-600 transition-colors duration-200'>
            <div className='w-full h-36 md:h-48 overflow-hidden relative'>
              <LazyImage
                src={`${headerImage}`}
                alt={post?.title}
                className='object-cover w-full h-full group-hover:scale-105 transition-transform duration-500'
              />
            </div>

            <div className='font-bold overflow-x-hidden text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-[#ffc848] px-4 py-3 duration-200 w-full cursor-pointer transition-colors'>
              <div className='line-clamp-2 menu-link leading-snug'>{post.title}</div>
            </div>
          </SmartLink>
        )
      })}
    </div>
  )
}
export default LatestPostsGroup
