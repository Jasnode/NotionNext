import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useState } from 'react'

/**
 * 最新文章列表
 * @param posts 所有文章数据
 * @param sliceCount 截取展示的数量 默认6
 * @constructor
 */
export default function LatestPostsGroupMini({ latestPosts }) {
  // 获取当前路径
  const currentPath = useRouter().asPath
  const { locale } = useGlobal()
  const SUB_PATH = siteConfig('SUB_PATH', '')
  const [hoverPill, setHoverPill] = useState({
    top: 0,
    height: 0,
    visible: false,
    animate: false
  })

  if (!latestPosts) {
    return null
  }

  const handlePointerEnter = (selected, event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return
    if (selected) {
      setHoverPill(prev => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }
    const el = event.currentTarget
    if (!el || !el.offsetHeight) return
    setHoverPill(prev => ({
      top: el.offsetTop,
      height: el.offsetHeight,
      visible: true,
      animate: prev.visible
    }))
  }

  const handleMouseLeave = () => {
    setHoverPill(prev => (prev.visible ? { ...prev, visible: false } : prev))
  }

  return (
    <>
      <div className='mb-3 px-1 flex flex-nowrap justify-between'>
        <div>
          <i className='mr-2 fas fa-history' />
          {locale.COMMON.LATEST_POSTS}
        </div>
      </div>

      <div
        onMouseLeave={handleMouseLeave}
        className='relative flex flex-col gap-2.5'>
        <div
          aria-hidden='true'
          className={`pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[1rem] border border-[#93c5fd] bg-[#ebf4ff] dark:border-[#60a5fa40] dark:bg-[#60a5fa1f] ${
            hoverPill.animate
              ? 'transition-[transform,height,opacity] duration-200 ease-out'
              : 'transition-opacity duration-150 ease-out'
          }`}
          style={{
            opacity: hoverPill.visible ? 1 : 0,
            height: hoverPill.height,
            transform: `translate3d(0, ${hoverPill.top}px, 0)`
          }}
        />
        {latestPosts.map(post => {
          const selected = currentPath === `${SUB_PATH}/${post.slug}`

          return (
            <SmartLink
              key={post.id}
              title={post.title}
              href={post?.href}
              passHref
              onPointerEnter={event => handlePointerEnter(selected, event)}
              className={`group relative z-10 flex min-h-[3.35rem] items-center rounded-[1rem] border px-[0.6rem] py-[0.55rem] transition-colors duration-200 ${
                selected
                  ? 'border-[#60a5fa] bg-[#ebf4ff] dark:border-[#60a5fa66] dark:bg-[#60a5fa1f]'
                  : 'border-transparent bg-transparent'
              }`}>
              <div
                className={`${
                  selected
                    ? 'text-indigo-600 dark:text-[#93c5fd]'
                    : 'dark:text-gray-200 group-hover:text-indigo-600 dark:group-hover:text-[#93c5fd]'
                } flex w-full cursor-pointer items-center overflow-x-hidden rounded px-2 text-sm duration-200`}>
                <div>
                  <div className='line-clamp-2 menu-link'>{post.title}</div>
                  <div className='text-gray-400'>{post.lastEditedDay}</div>
                </div>
              </div>
            </SmartLink>
          )
        })}
      </div>
    </>
  )
}
