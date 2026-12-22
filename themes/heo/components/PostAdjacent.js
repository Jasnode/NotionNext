import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import CONFIG from '../config'

/**
 * 上一篇，下一篇文章
 * @param {prev,next} param0
 * @returns
 */
export default function PostAdjacent({ prev, next }) {
  const [isShow, setIsShow] = useState(false)
  const router = useRouter()
  const { locale } = useGlobal()

  useEffect(() => {
    setIsShow(false)
  }, [router.asPath])

  useEffect(() => {
    // 文章到底部时显示下一篇文章推荐
    const articleEnd = document.getElementById('article-end')
    const footerBottom = document.getElementById('footer-bottom')

    const handleIntersect = entries => {
      entries.forEach(entry => {
        if (entry.target === articleEnd) {
          setIsShow(entry.isIntersecting)
        } else if (entry.target === footerBottom) {
          if (entry.isIntersecting) {
            setIsShow(false)
          }
        }
      })
    }

    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    }

    const observer = new IntersectionObserver(handleIntersect, options)
    if (articleEnd) observer.observe(articleEnd)
    if (footerBottom) observer.observe(footerBottom)

    return () => {
      if (articleEnd) observer.unobserve(articleEnd)
      if (footerBottom) observer.unobserve(footerBottom)
      observer.disconnect()
    }
  }, [])

  if (!prev || !next || !siteConfig('HEO_ARTICLE_ADJACENT', null, CONFIG)) {
    return <></>
  }

  return (
    <div id='article-end'>
      {/* 移动端 */}
      <section className='lg:hidden mt-6 text-gray-800 dark:text-white flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-[#1e1e1e] shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none'>
        <SmartLink
          href={`/${prev.slug}`}
          passHref
          className='group flex w-full flex-col gap-1.5 px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] transition-colors duration-200 hover:bg-slate-50/80 dark:hover:bg-white/[0.03]'>
          <div className='flex items-center gap-1.5 text-xs font-medium text-gray-800 dark:text-white'>
            <i className='fas fa-arrow-left text-[10px]' />
            <span>上一篇</span>
          </div>
          <div className='text-[15px] font-semibold leading-snug text-gray-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-[#ffc848] line-clamp-2 transition-colors duration-200'>
            {prev.title}
          </div>
        </SmartLink>
        <SmartLink
          href={`/${next.slug}`}
          passHref
          className='group flex w-full flex-col gap-1.5 px-5 py-4 transition-colors duration-200 hover:bg-slate-50/80 dark:hover:bg-white/[0.03]'>
          <div className='flex items-center gap-1.5 text-xs font-medium text-gray-800 dark:text-white'>
            <span>下一篇</span>
            <i className='fas fa-arrow-right text-[10px]' />
          </div>
          <div className='text-[15px] font-semibold leading-snug text-gray-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-[#ffc848] line-clamp-2 transition-colors duration-200'>
            {next.title}
          </div>
        </SmartLink>
      </section>

      {/* 桌面端 */}
      <div
        id='pc-next-post'
        className={`${
          isShow
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-6 opacity-0 pointer-events-none'
        } hidden md:block fixed z-40 right-8 bottom-6 transition-[transform,opacity] duration-300 ease-out`}>
        <SmartLink
          href={`/${next.slug}`}
          className='group block w-72 rounded-3xl border border-slate-200/85 bg-white px-5 py-4 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16)] transition-colors duration-200 hover:border-blue-300/80 dark:border-white/10 dark:bg-[#1e2028] dark:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.55)] dark:hover:border-[#ffc848]/40'>
          <div className='flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100 dark:border-white/[0.07]'>
            <span className='text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-400'>
              {locale.COMMON.NEXT_POST}
            </span>
            <i className='fas fa-arrow-right text-xs text-slate-400 transition-colors duration-200 group-hover:text-indigo-600 dark:group-hover:text-[#ffc848]' />
          </div>
          <div className='text-sm font-semibold leading-snug text-slate-800 line-clamp-2 transition-colors duration-200 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-[#ffc848]'>
            {next?.title}
          </div>
        </SmartLink>
      </div>
    </div>
  )
}
