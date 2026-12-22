import { ChevronDoubleRight } from '@/components/HeroIcons'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useState } from 'react'

/**
 * 数字翻页插件
 * @param page 当前页码
 * @param totalPage 总页数
 * @returns {JSX.Element}
 * @constructor
 */
const PaginationNumber = ({ page, totalPage }) => {
  const router = useRouter()
  const { locale } = useGlobal()

  const total = Math.max(1, Math.floor(Number(totalPage)) || 1)
  const currentPage = Math.min(total, Math.max(1, Math.floor(Number(page)) || 1))

  const showNext = currentPage < total && total > 1
  const showPrev = currentPage > 1
  const pagePrefix = router.asPath
    .split(/[?#]/)[0]
    .replace(/\/$/, '')
    .replace(/\.html$/, '')
    .replace(/\/page\/\d+$/, '')

  const getPageHref = targetPage => {
    const query = router.query.s ? { s: router.query.s } : {}
    if (router.route === '/search') {
      return {
        pathname: '/search',
        query: { ...query, ...(targetPage > 1 ? { page: targetPage } : {}) }
      }
    }
    return { pathname: getPagePath(pagePrefix, targetPage), query }
  }
  const pages = generatePages(getPageHref, currentPage, total)

  const [value, setValue] = useState('')

  const handleInputChange = (event) => {
    const newValue = event.target.value.replace(/[^0-9]/g, '')
    setValue(newValue)
  }

  /**
   * 跳到指定页
   */
  const jumpToPage = () => {
    if (!value) return
    const targetPage = Math.min(total, Math.max(1, Number(value)))

    router.push(getPageHref(targetPage))
  }

  return (
    <nav
      aria-label={locale?.PAGINATION?.ARIA_LABEL || 'Pagination'}
      className='w-full'
    >
      {/* pc端分页按钮 */}
      <div className='hidden lg:flex justify-between items-end mt-10 px-px pb-px font-medium text-black duration-500 dark:text-gray-300 pt-3 space-x-2 overflow-x-auto'>
        {/* 上一页 */}
        {showPrev ? (<SmartLink
          href={getPageHref(currentPage - 1)}
          rel='prev'
          aria-label={locale?.PAGINATION?.PREV || 'Previous page'}
          className={`${showPrev ? 'block' : 'invisible'}`}
        >
          <div className='hover:border-indigo-600 dark:hover:border-indigo-500 relative w-24 h-10 flex items-center transition-all duration-200 justify-center px-2 bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 rounded-full cursor-pointer group'>
            <i className='fas fa-angle-left transition-all duration-200 transform group-hover:-translate-x-7' />
            <div className='absolute translate-x-3 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-1.5'>
              {locale.PAGINATION.PREV}
            </div>
          </div>
        </SmartLink>) : <div aria-hidden='true' className='w-24 h-10 invisible' />}

        {/* 分页 */}
        <div className='flex items-center space-x-2'>
          {pages}

          {/* 跳转页码 */}
          <div className='bg-white hover:bg-gray-100 dark:hover:bg-indigo-500/20 dark:bg-[#1e1e1e] h-10 border border-gray-200/80 dark:border-gray-700/80 flex justify-center items-center rounded-full group focus-within:border-indigo-600 dark:focus-within:border-indigo-500 hover:border-indigo-600 transition-all duration-200'>
            <input
              value={value}
              onInput={handleInputChange}
              inputMode='numeric'
              pattern='[0-9]*'
              aria-label={locale?.PAGINATION?.JUMP_TO_PAGE || 'Jump to page'}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  jumpToPage()
                }
              }}
              className='w-0 group-hover:w-20 group-focus-within:w-20 group-hover:px-3 group-focus-within:px-3 transition-all duration-200 bg-transparent dark:text-gray-100 border-none outline-none h-full rounded-full'
            />
            <div
              onClick={jumpToPage}
              className='cursor-pointer hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white px-4 py-2 group-hover:px-2 group-focus-within:px-2 group-hover:mx-1 group-focus-within:mx-1 rounded-full'
            >
              <ChevronDoubleRight className={'w-4 h-4'} />
            </div>
          </div>
        </div>

        {/* 下一页 */}
        {showNext ? (<SmartLink
          href={getPageHref(currentPage + 1)}
          rel='next'
          aria-label={locale?.PAGINATION?.NEXT || 'Next page'}
          className={`${showNext ? 'block' : 'invisible'}`}
        >
          <div className='hover:border-indigo-600 dark:hover:border-indigo-500 relative w-24 h-10 flex items-center transition-all duration-200 justify-center px-2 bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 rounded-full cursor-pointer group'>
            <i className='fas fa-angle-right transition-all duration-200 transform group-hover:translate-x-7' />
            <div className='absolute -translate-x-3 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-x-1.5'>
              {locale.PAGINATION.NEXT}
            </div>
          </div>
        </SmartLink>) : <div aria-hidden='true' className='w-24 h-10 invisible' />}
      </div>

      {/* 移动端分页 */}
      <div className='lg:hidden w-full flex flex-row gap-3 mt-6'>
        {/* 上一页 */}
        {showPrev && (<SmartLink
          href={getPageHref(currentPage - 1)}
          rel='prev'
          aria-label={locale?.PAGINATION?.PREV || 'Previous page'}
          className={`${showPrev ? 'flex' : 'hidden'} dark:text-white relative w-full flex-1 h-11 items-center transition-all duration-200 justify-center px-4 text-sm font-medium bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 rounded-2xl cursor-pointer`}
        >
          {locale.PAGINATION.PREV}
        </SmartLink>)}

        {/* 下一页 */}
        {showNext && (<SmartLink
          href={getPageHref(currentPage + 1)}
          rel='next'
          aria-label={locale?.PAGINATION?.NEXT || 'Next page'}
          className={`${showNext ? 'flex' : 'hidden'} dark:text-white relative w-full flex-1 h-11 items-center transition-all duration-200 justify-center px-4 text-sm font-medium bg-white dark:bg-[#1e1e1e] border border-gray-200/80 dark:border-gray-700/80 rounded-2xl cursor-pointer`}
        >
          {locale.PAGINATION.NEXT}
        </SmartLink>)}
      </div>
    </nav>
  )
}

/**
 * 页码按钮
 * @param {*} page
 * @param {*} currentPage
 * @param {*} pagePrefix
 * @returns
 */
function getPageElement(page, currentPage, getPageHref) {
  if (!page) return null

  const selected = page === currentPage

  return (
    <SmartLink
      href={getPageHref(page)}
      key={page}
      passHref
      aria-current={selected ? 'page' : undefined}
      className={
        (selected
          ? 'bg-indigo-600 dark:bg-indigo-500 text-white '
          : 'dark:bg-[#1e1e1e] bg-white') +
        ' hover:border-indigo-600 dark:hover:bg-indigo-500 border-gray-200/80 dark:border-gray-700/80 w-10 h-10 border rounded-full drop-shadow-sm duration-200 transition-colors inline-flex items-center justify-center'
      }
    >
      {page}
    </SmartLink>
  )
}

function getPagePath(pagePrefix, page) {
  if (page === 1) return pagePrefix || '/'
  return `${pagePrefix}/page/${page}`
}

/**
 * 获取所有页码
 * @param {*} pagePrefix
 * @param {*} currentPage
 * @param {*} totalPage
 * @returns
 */
function generatePages(getPageHref, currentPage, totalPage) {
  const pages = []
  const groupCount = 7 // 最多显示页签数
  if (totalPage <= groupCount) {
    for (let i = 1; i <= totalPage; i++) {
      pages.push(getPageElement(i, currentPage, getPageHref))
    }
  } else {
    pages.push(getPageElement(1, currentPage, getPageHref))

    const dynamicGroupCount = groupCount - 2
    let startPage = currentPage - 2

    if (startPage <= 2) {
      startPage = 2
    }
    if (startPage + dynamicGroupCount > totalPage) {
      startPage = totalPage - dynamicGroupCount
    }
    if (startPage > 2) {
      pages.push(
        <span
          key='start-ellipsis'
          className='inline-flex h-10 w-6 select-none items-center justify-center text-slate-400 dark:text-slate-500'
          aria-hidden='true'
        >
          ...
        </span>
      )
    }

    for (let i = 0; i < dynamicGroupCount; i++) {
      const page = startPage + i
      if (page < totalPage) {
        pages.push(getPageElement(page, currentPage, getPageHref))
      }
    }

    if (startPage + dynamicGroupCount < totalPage) {
      pages.push(
        <span
          key='end-ellipsis'
          className='inline-flex h-10 w-6 select-none items-center justify-center text-slate-400 dark:text-slate-500'
          aria-hidden='true'
        >
          ...
        </span>
      )
    }

    pages.push(getPageElement(totalPage, currentPage, getPageHref))
  }
  return pages
}
export default PaginationNumber
