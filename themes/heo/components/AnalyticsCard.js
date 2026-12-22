import CONFIG from '../config'
import { siteConfig } from '@/lib/config'

/**
 * 博客统计卡牌
 * @param {*} props
 * @returns
 */
export function AnalyticsCard(props) {
  const targetDate = new Date(siteConfig('HEO_SITE_CREATE_TIME', null, CONFIG))
  const today = new Date()
  const diffTime = today.getTime() - targetDate.getTime() // 获取两个日期之间的毫秒数差值
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // 将毫秒数差值转换为天数差值
  const postCountTitle = siteConfig('HEO_POST_COUNT_TITLE', null, CONFIG)
  const siteTimeTitle = siteConfig('HEO_SITE_TIME_TITLE', null, CONFIG)
  const siteVisitTitle = siteConfig('HEO_SITE_VISIT_TITLE', null, CONFIG)
  const siteVisitorTitle = siteConfig('HEO_SITE_VISITOR_TITLE', null, CONFIG)

  const { postCount } = props
  const tileClass =
    'rounded-2xl border border-slate-100 bg-slate-50/85 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.035]'

  return (
    <div className='grid grid-cols-2 gap-2.5'>
      <div className={tileClass}>
        <div className='text-[11.5px] font-medium text-slate-500 dark:text-slate-400'>
          {postCountTitle}
        </div>
        <div className='mt-1 text-[17px] font-bold leading-tight tabular-nums text-slate-800 dark:text-slate-100'>
          {postCount}
        </div>
      </div>

      <div className={tileClass}>
        <div className='text-[11.5px] font-medium text-slate-500 dark:text-slate-400'>
          {siteTimeTitle}
        </div>
        <div className='mt-1 flex items-baseline gap-0.5 text-[17px] font-bold leading-tight tabular-nums text-slate-800 dark:text-slate-100'>
          <span>{diffDays}</span>
          <span className='text-xs font-medium text-slate-400 dark:text-slate-400'>
            天
          </span>
        </div>
      </div>

      <div className={`hidden busuanzi_container_site_pv ${tileClass}`}>
        <div className='text-[11.5px] font-medium text-slate-500 dark:text-slate-400'>
          {siteVisitTitle}
        </div>
        <div className='busuanzi_value_site_pv mt-1 text-[17px] font-bold leading-tight tabular-nums text-slate-800 dark:text-slate-100' />
      </div>

      <div className={`hidden busuanzi_container_site_uv ${tileClass}`}>
        <div className='text-[11.5px] font-medium text-slate-500 dark:text-slate-400'>
          {siteVisitorTitle}
        </div>
        <div className='busuanzi_value_site_uv mt-1 text-[17px] font-bold leading-tight tabular-nums text-slate-800 dark:text-slate-100' />
      </div>
    </div>
  )
}
