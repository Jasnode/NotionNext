import { useGlobal } from '@/lib/global'
import throttle from 'lodash.throttle'
import { uuidToId } from 'notion-utils'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * 目录导航组件
 * @param toc
 * @returns {JSX.Element}
 * @constructor
 */
const Catalog = ({ toc, onItemClick }) => {
  const { locale } = useGlobal()

  // 目录自动滚动
  const tRef = useRef(null)
  const navRef = useRef(null)

  // 当前激活目录
  const [activeSection, setActiveSection] = useState(null)
  const activeSectionRef = useRef(null)

  // 滑动激活背景与悬停背景位置（基于 nav 内局部坐标，滚动零抖动）
  const [activePill, setActivePill] = useState({
    top: 0,
    height: 0,
    visible: false,
    animate: false
  })
  const [hoverPill, setHoverPill] = useState({
    id: null,
    top: 0,
    height: 0,
    visible: false,
    animate: false
  })
  const [isHoveringActive, setIsHoveringActive] = useState(false)

  useEffect(() => {
    activeSectionRef.current = activeSection
  }, [activeSection])

  const measureActivePill = useCallback((sectionId, animate) => {
    const nav = navRef.current
    if (!nav || !sectionId) {
      setActivePill(prev =>
        prev.visible ? { ...prev, visible: false, animate: false } : prev
      )
      return
    }
    const item = nav.querySelector(`[data-toc-id="${sectionId}"]`)
    if (!item || !item.offsetHeight) {
      setActivePill(prev =>
        prev.visible ? { ...prev, visible: false, animate: false } : prev
      )
      return
    }
    const nextTop = item.offsetTop
    const nextHeight = item.offsetHeight
    setActivePill(prev => ({
      top: nextTop,
      height: nextHeight,
      visible: true,
      animate: Boolean(animate && prev.visible)
    }))
  }, [])

  const scrollTocToActive = useCallback(sectionId => {
    const container = tRef.current
    if (!container || !sectionId) return

    const currentTocItem = container.querySelector(
      `[data-toc-id="${sectionId}"]`
    )
    if (!currentTocItem) return

    const containerRect = container.getBoundingClientRect()
    const itemRect = currentTocItem.getBoundingClientRect()

    const nextTop =
      container.scrollTop + (itemRect.top - containerRect.top) - 12

    container.scrollTo({
      top: Math.max(0, nextTop),
      behavior: 'auto'
    })
  }, [])

  // 监听滚动事件
  const actionSectionScrollSpy = useMemo(
    () =>
      throttle(() => {
        const sections = document.getElementsByClassName('notion-h')
        let prevBBox = null
        let currentSectionId = activeSectionRef.current

        for (let i = 0; i < sections.length; ++i) {
          const section = sections[i]
          if (!section || !(section instanceof Element)) continue

          if (!currentSectionId) {
            currentSectionId = section.getAttribute('data-id')
          }

          const bbox = section.getBoundingClientRect()
          const prevHeight = prevBBox ? bbox.top - prevBBox.bottom : 0
          const offset = Math.max(150, prevHeight / 4)

          // GetBoundingClientRect returns values relative to viewport
          if (bbox.top - offset < 0) {
            currentSectionId = section.getAttribute('data-id')
            prevBBox = bbox
            continue
          }

          break
        }

        if (!currentSectionId) return

        // 只有变更时才更新，避免重复滚动
        if (activeSectionRef.current !== currentSectionId) {
          activeSectionRef.current = currentSectionId
          setActiveSection(currentSectionId)
          scrollTocToActive(currentSectionId)
        }
      }, 200),
    [scrollTocToActive]
  )

  useEffect(() => {
    const hasCurrentInToc =
      Boolean(activeSectionRef.current) &&
      Array.isArray(toc) &&
      toc.some(item => uuidToId(item.id) === activeSectionRef.current)
    if (!hasCurrentInToc) {
      activeSectionRef.current = null
      setActiveSection(null)
    }

    window.addEventListener('scroll', actionSectionScrollSpy, { passive: true })
    actionSectionScrollSpy()

    return () => {
      window.removeEventListener('scroll', actionSectionScrollSpy)
      actionSectionScrollSpy.cancel()
    }
  }, [actionSectionScrollSpy, toc])

  useEffect(() => {
    measureActivePill(activeSection, true)
  }, [activeSection, toc, measureActivePill])

  useEffect(() => {
    const nav = navRef.current
    if (!nav || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      measureActivePill(activeSectionRef.current, false)
    })
    observer.observe(nav)
    return () => observer.disconnect()
  }, [measureActivePill])

  // 无目录就直接返回空
  if (!toc || toc.length < 1) {
    return null
  }

  const activeIndex = toc.findIndex(item => uuidToId(item.id) === activeSection)
  const progressPercent =
    activeIndex >= 0
      ? Math.round(((activeIndex + 1) / toc.length) * 100)
      : 0
  const progressLabel =
    activeIndex >= 0 ? `${activeIndex + 1} / ${toc.length}` : `${toc.length} 节`

  const handleItemClick = (id, event) => {
    activeSectionRef.current = id
    setActiveSection(id)
    setHoverPill(prev => (prev.visible ? { ...prev, visible: false } : prev))
    setIsHoveringActive(true)
    onItemClick?.(event)
  }

  const handleItemPointerEnter = (id, event) => {
    // 触摸设备不触发悬停态，避免移动端残留「双选中」高亮框
    if (event.pointerType && event.pointerType !== 'mouse') return
    if (id === activeSectionRef.current) {
      setIsHoveringActive(true)
      setHoverPill(prev => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }
    setIsHoveringActive(false)
    const el = event.currentTarget
    if (!el || !el.offsetHeight) return
    const nextTop = el.offsetTop
    const nextHeight = el.offsetHeight
    setHoverPill(prev => ({
      id,
      top: nextTop,
      height: nextHeight,
      visible: true,
      animate: prev.visible
    }))
  }

  const handleNavMouseLeave = () => {
    setIsHoveringActive(false)
    setHoverPill(prev => (prev.visible ? { ...prev, visible: false } : prev))
  }

  return (
    <div className='dark:text-slate-100 text-slate-800'>
      <div className='mb-3'>
        <div
          className={`flex items-center justify-between gap-2 pb-2.5 ${
            onItemClick ? 'pr-9' : ''
          }`}>
          <div className='flex items-center gap-2 min-w-0'>
            <svg
              aria-hidden='true'
              viewBox='0 0 18 18'
              fill='none'
              className='h-[17px] w-[17px] shrink-0 text-[#2563EB] dark:text-[#60A5FA]'>
              <path
                d='M2.75 4.5H15.25M2.75 9H11.75M2.75 13.5H13.75'
                stroke='currentColor'
                strokeWidth='1.85'
                strokeLinecap='round'
              />
            </svg>
            <span className='text-[15px] font-bold tracking-[-0.01em] text-slate-900 dark:text-slate-100 truncate'>
              {locale.COMMON.TABLE_OF_CONTENTS}
            </span>
          </div>
          <span className='shrink-0 text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500'>
            {progressLabel}
          </span>
        </div>
        <div
          aria-hidden='true'
          className='h-[2px] w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]'>
          <div
            className='h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA] transition-[width] duration-300 ease-out'
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div
        data-lenis-prevent
        className='heo-toc-scroll -mx-1.5 overflow-y-auto max-h-[60vh] lg:max-h-96 overscroll-none px-1.5 py-1'
        ref={tRef}>
        <nav
          ref={navRef}
          aria-label={locale.COMMON.TABLE_OF_CONTENTS}
          onMouseLeave={handleNavMouseLeave}
          className={`heo-toc-nav relative flex flex-col gap-2.5 ${
            activePill.visible ? 'has-active-pill' : ''
          } ${hoverPill.visible ? 'has-hover-pill' : ''} ${
            isHoveringActive ? 'is-hovering-active' : ''
          }`}>
          <div
            aria-hidden='true'
            className={`heo-toc-hover-pill ${
              hoverPill.animate ? 'is-animated' : ''
            }`}
            style={{
              opacity: hoverPill.visible ? 1 : 0,
              height: hoverPill.height,
              transform: `translate3d(0, ${hoverPill.top}px, 0)`
            }}
          />
          <div
            aria-hidden='true'
            className={`heo-toc-active-pill ${
              activePill.animate ? 'is-animated' : ''
            }`}
            style={{
              opacity: activePill.visible ? 1 : 0,
              height: activePill.height,
              transform: `translate3d(0, ${activePill.top}px, 0)`
            }}
          />
          {toc.map(tocItem => {
            const id = uuidToId(tocItem.id)
            const selected = activeSection === id
            const level = Math.min(Math.max(tocItem.indentLevel || 0, 0), 3)
            const paddingLeft = 12 + level * 12
            const levelSizeClass =
              level === 0
                ? 'text-[14px]'
                : level === 1
                  ? 'text-[13.5px]'
                  : level === 2
                    ? 'text-[13px]'
                    : 'text-[12.5px]'
            const levelStateClass = selected
              ? 'is-active font-semibold'
              : level === 0
                ? 'font-medium text-slate-800 dark:text-slate-100'
                : level === 1
                  ? 'font-normal text-slate-600 dark:text-slate-300'
                  : 'font-normal text-slate-500 dark:text-slate-400'

            return (
              <a
                key={id}
                data-toc-id={id}
                href={`#${id}`}
                title={tocItem.text}
                aria-current={selected ? 'location' : undefined}
                onPointerEnter={event => handleItemPointerEnter(id, event)}
                onClick={event => handleItemClick(id, event)}
                style={{ paddingLeft }}
                className={`heo-toc-item py-[7px] pr-3 ${levelSizeClass} ${levelStateClass}`}>
                <span className='heo-toc-label min-w-0 flex-1 line-clamp-2 leading-[1.45]'>
                  {tocItem.text}
                </span>
              </a>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default Catalog
