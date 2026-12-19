import { useRouter } from 'next/router'
import { useImperativeHandle, useRef, useState } from 'react'
import { useGlobal } from '@/lib/global'

const SearchInput = props => {
  const { currentSearch, cRef, className, staticSearch = false } = props
  const [onLoading, setLoadingState] = useState(false)
  const router = useRouter()
  const searchInputRef = useRef()
  const { locale } = useGlobal()
  // 输入法组合期锁定 — 用 useRef 持有，避免使用模块级变量在 SSR
  // 多请求 / 多实例间互相污染（之前 `let lock = false` 是模块作用域）。
  const lockRef = useRef(false)
  useImperativeHandle(cRef, () => {
    return {
      focus: () => {
        searchInputRef?.current?.focus()
      }
    }
  })

  const handleSearch = () => {
    if (lockRef.current) return
    const key = searchInputRef.current.value.trim()
    if (key && key !== '') {
      setLoadingState(true)
      // 静态导出无法生成任意关键词路径；动态部署保留服务端全文搜索。
      const destination = staticSearch
        ? { pathname: '/search', query: { s: key } }
        : { pathname: '/search/[keyword]', query: { keyword: key } }
      router.push(destination).catch(() => {}).finally(() => {
        setLoadingState(false)
      })
    } else {
      router.push({ pathname: '/' }).then(r => {})
    }
  }
  const handleKeyUp = e => {
    if (e.keyCode === 13) {
      // 回车
      handleSearch(searchInputRef.current.value)
    } else if (e.keyCode === 27) {
      // ESC
      cleanSearch()
    }
  }
  const cleanSearch = () => {
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
    setShowClean(false)
  }

  const [showClean, setShowClean] = useState(Boolean(currentSearch))
  const updateSearchKey = val => {
    if (lockRef.current) {
      return
    }
    searchInputRef.current.value = val

    if (val) {
      setShowClean(true)
    } else {
      setShowClean(false)
    }
  }
  function lockSearchInput () {
    lockRef.current = true
  }

  function unLockSearchInput () {
    lockRef.current = false
  }

  return (
    <div
      className={`relative flex items-center w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e1e1e] focus-within:border-indigo-600 dark:focus-within:border-indigo-400 transition-colors ${className || ''}`}>
      <input
        ref={searchInputRef}
        type='text'
        className='outline-none flex-1 min-w-0 text-sm pl-5 pr-2 py-2.5 rounded-2xl bg-transparent text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-400 font-normal leading-6'
        onKeyUp={handleKeyUp}
        onCompositionStart={lockSearchInput}
        onCompositionUpdate={lockSearchInput}
        onCompositionEnd={unLockSearchInput}
        placeholder={locale.SEARCH.ARTICLES}
        onChange={e => updateSearchKey(e.target.value)}
        defaultValue={currentSearch || ''}
      />

      {showClean && (
        <button
          type='button'
          aria-label='清空搜索'
          onClick={cleanSearch}
          className='flex items-center justify-center w-8 h-8 rounded-full text-gray-400 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-100 transition-colors cursor-pointer'>
          <i className='fas fa-times' />
        </button>
      )}

      <button
        type='button'
        aria-label={locale?.NAV?.SEARCH || '搜索'}
        onClick={handleSearch}
        className='flex items-center justify-center w-10 h-10 mr-1 rounded-full text-gray-500 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors cursor-pointer'>
        <i
          className={`fas ${
            onLoading ? 'fa-spinner animate-spin' : 'fa-search'
          }`}
        />
      </button>
    </div>
  )
}

export default SearchInput
