import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useEffect, useRef } from 'react'
import Card from './Card'
import SearchInput from './SearchInput'
import TagItemMini from './TagItemMini'

/**
 * 搜索页面的导航
 * @param {*} props
 * @returns
 */
export default function SearchNav(props) {
  const { tagOptions, categoryOptions } = props
  const cRef = useRef(null)
  const { locale } = useGlobal()
  useEffect(() => {
    // 自动聚焦到搜索框
    cRef?.current?.focus()
  }, [])

  return <>
    <div className="my-6 px-2">
        <SearchInput cRef={cRef} {...props} />
        {/* 分类 */}
        <Card className="w-full mt-4 bg-white dark:bg-[#1e1e1e]">
            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 mb-4 mx-1 pb-3 border-b border-gray-100 dark:border-gray-700/60 text-lg font-bold">
                <i className="fas fa-folder text-indigo-600 dark:text-indigo-400 text-base" aria-hidden="true" />
                <span>{locale.COMMON.CATEGORY}</span>
            </div>
            <div id="category-list" className="duration-200 flex flex-wrap gap-2 px-1">
                {categoryOptions?.map(category => {
                  return (
                      <SmartLink
                          key={category.name}
                          href={`/category/${encodeURIComponent(category.name)}`}
                          className="inline-flex items-center gap-1.5 duration-200 bg-gray-50 dark:bg-indigo-900/20 text-gray-700 dark:text-gray-200 hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white dark:hover:text-white rounded-2xl px-3 py-1 text-sm cursor-pointer border border-gray-200/80 dark:border-indigo-700/30"
                      >
                          <i className="fas fa-folder text-xs opacity-70" />
                          <span>{category.name}({category.count})</span>
                      </SmartLink>
                  )
                })}
            </div>
        </Card>
        {/* 标签 */}
        <Card className="w-full mt-4 bg-white dark:bg-[#1e1e1e]">
            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 mb-4 mx-1 pb-3 border-b border-gray-100 dark:border-gray-700/60 text-lg font-bold">
                <i className="fas fa-tags text-indigo-600 dark:text-indigo-400 text-base" aria-hidden="true" />
                <span>{locale.COMMON.TAGS}</span>
            </div>
            <div id="tags-list" className="duration-200 flex flex-wrap gap-2 px-1">
                {tagOptions?.map(tag => {
                  return (
                        <TagItemMini key={tag.name} tag={tag} />
                  )
                })}
            </div>
        </Card>
    </div>
</>
}
