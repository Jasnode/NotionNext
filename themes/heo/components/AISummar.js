import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const TYPING_DELAY_MS = 25
const PUNCTUATION_DELAY_MULTIPLIER = 6
const PUNCTUATION_RE = /[，。！、？,.!?]/

const AISummar = ({ post }) => {
  const summary = typeof post?.AISummar === 'string' ? post.AISummar.trim() : ''
  const chars = useMemo(() => Array.from(summary), [summary])
  // SSR 和首帧保留完整摘要在 DOM 中供搜索引擎与 RAG 抓取；浏览器挂载后在视口内逐字播放打字动画
  const [typedLength, setTypedLength] = useState(chars.length)
  const [isTyping, setIsTyping] = useState(false)
  const cardRef = useRef(null)
  const cancelAnimationRef = useRef(null)

  const finishTyping = useCallback(() => {
    cancelAnimationRef.current?.()
    cancelAnimationRef.current = null
    setTypedLength(chars.length)
    setIsTyping(false)
  }, [chars.length])

  useEffect(() => {
    if (!chars.length) {
      setTypedLength(0)
      setIsTyping(false)
      return
    }

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setTypedLength(chars.length)
      setIsTyping(false)
      return
    }

    setTypedLength(0)
    setIsTyping(true)

    let currentIndex = 0
    let lastUpdateTime = performance.now()
    let animationFrameId = null
    let started = false
    let observer = null
    let cancelled = false

    const cleanup = () => {
      cancelled = true
      observer?.disconnect()
      observer = null
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
      }
    }
    cancelAnimationRef.current = cleanup

    const animate = now => {
      if (cancelled) return
      if (currentIndex < chars.length) {
        const currentTime = typeof now === 'number' ? now : performance.now()
        const timeDiff = currentTime - lastUpdateTime
        const letter = chars[currentIndex]
        const delay = PUNCTUATION_RE.test(letter)
          ? TYPING_DELAY_MS * PUNCTUATION_DELAY_MULTIPLIER
          : TYPING_DELAY_MS

        if (timeDiff >= delay) {
          currentIndex++
          setTypedLength(currentIndex)
          lastUpdateTime = currentTime
          if (currentIndex >= chars.length) {
            animationFrameId = null
            setIsTyping(false)
            return
          }
        }

        animationFrameId = requestAnimationFrame(animate)
      } else {
        animationFrameId = null
        setIsTyping(false)
      }
    }

    const startTyping = () => {
      if (started || cancelled) return
      started = true
      lastUpdateTime = performance.now()
      animationFrameId = requestAnimationFrame(animate)
    }

    if (typeof IntersectionObserver !== 'undefined' && cardRef.current) {
      observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            observer?.disconnect()
            observer = null
            startTyping()
          }
        },
        { threshold: 0.1 }
      )
      observer.observe(cardRef.current)
    } else {
      startTyping()
    }

    return () => {
      cleanup()
      if (cancelAnimationRef.current === cleanup) {
        cancelAnimationRef.current = null
      }
    }
  }, [chars])

  if (!summary) {
    return null
  }

  return (
    <section
      ref={cardRef}
      id='AI-Summary'
      aria-label='文章核心摘要'
      className='mx-auto overflow-hidden'
    >
      <div className='bg-ai-bg rounded-3xl p-4 border-ai-card my-4 md:mt-6 mx-auto overflow-hidden'>
        <div
          id='AI-Title'
          className='flex items-center justify-between px-1.5 cursor-default select-none text-ai-title'
        >
          <div className='flex items-center'>
            <i
              className='w-5 h-5 flex items-center justify-center'
              aria-hidden='true'
            >
              <svg
                width='22px'
                height='22px'
                viewBox='0 6 48 48'
                aria-hidden='true'
                focusable='false'
              >
                <g stroke='none' strokeWidth='1' fill='none' fillRule='evenodd'>
                  <path
                    d='M34.717885,5.03561087 C36.12744,5.27055371 37.079755,6.60373651 36.84481,8.0132786 L35.7944,14.3153359 L38.375,14.3153359 C43.138415,14.3153359 47,18.1768855 47,22.9402569 L47,34.4401516 C47,39.203523 43.138415,43.0650727 38.375,43.0650727 L9.625,43.0650727 C4.861585,43.0650727 1,39.203523 1,34.4401516 L1,22.9402569 C1,18.1768855 4.861585,14.3153359 9.625,14.3153359 L12.2056,14.3153359 L11.15519,8.0132786 C10.920245,6.60373651 11.87256,5.27055371 13.282115,5.03561087 C14.69167,4.80066802 16.024865,5.7529743 16.25981,7.16251639 L17.40981,14.0624532 C17.423955,14.1470924 17.43373,14.2315017 17.43948,14.3153359 L30.56052,14.3153359 C30.56627,14.2313867 30.576045,14.1470924 30.59019,14.0624532 L31.74019,7.16251639 C31.975135,5.7529743 33.30833,4.80066802 34.717885,5.03561087 Z M38.375,19.4902885 L9.625,19.4902885 C7.719565,19.4902885 6.175,21.0348394 6.175,22.9402569 L6.175,34.4401516 C6.175,36.3455692 7.719565,37.89012 9.625,37.89012 L38.375,37.89012 C40.280435,37.89012 41.825,36.3455692 41.825,34.4401516 L41.825,22.9402569 C41.825,21.0348394 40.280435,19.4902885 38.375,19.4902885 Z M14.8575,23.802749 C16.28649,23.802749 17.445,24.9612484 17.445,26.3902253 L17.445,28.6902043 C17.445,30.1191812 16.28649,31.2776806 14.8575,31.2776806 C13.42851,31.2776806 12.27,30.1191812 12.27,28.6902043 L12.27,26.3902253 C12.27,24.9612484 13.42851,23.802749 14.8575,23.802749 Z M33.1425,23.802749 C34.57149,23.802749 35.73,24.9612484 35.73,26.3902253 L35.73,28.6902043 C35.73,30.1191812 34.57149,31.2776806 33.1425,31.2776806 C31.71351,31.2776806 30.555,30.1191812 30.555,28.6902043 L30.555,26.3902253 C30.555,24.9612484 31.71351,23.802749 33.1425,23.802749 Z'
                    fill='currentColor'
                    fillRule='nonzero'
                  />
                </g>
              </svg>
            </i>
            <div className='font-bold ml-2 text-base leading-none'>
              文章摘要
            </div>
          </div>
          <div
            id='AI-tag'
            className='inline-flex items-center text-xs font-medium rounded-full px-3 py-1 bg-white/85 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-200/80 shadow-[0_1px_2px_rgba(37,99,235,0.06)] dark:border-blue-400/25'
          >
            茉灵智库
          </div>
        </div>
        <div
          onClick={isTyping ? finishTyping : undefined}
          title={isTyping ? '点击立即显示完整摘要' : undefined}
          className={`block mt-3 px-4 py-3 bg-ai-card-bg rounded-2xl border-ai-card text-[15px] sm:text-base leading-7 text-gray-700 dark:text-gray-100 w-full text-left break-words ${
            isTyping ? 'cursor-pointer' : ''
          }`}
        >
          <p className='m-0 relative'>
            {/* 完整原文保留在 DOM 与无障碍树中供 SSR/爬虫/读屏抓取，同时撑开最终高度防止打字过程引发布局抖动 */}
            <span
              className={
                isTyping
                  ? 'opacity-0 select-none pointer-events-none'
                  : undefined
              }
            >
              {summary}
            </span>
            {isTyping && (
              <span aria-hidden='true' className='absolute inset-0 block'>
                {chars.slice(0, typedLength).join('')}
                <span className='blinking-cursor' />
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}

export default AISummar
