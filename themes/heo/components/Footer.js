import { BeiAnGongAn } from '@/components/BeiAnGongAn'
import CopyRightDate from '@/components/CopyRightDate'
import PoweredBy from '@/components/PoweredBy'
import { siteConfig } from '@/lib/config'
import {
  IconArrowUpRight,
  IconBrush,
  IconCalendarCheck,
  IconCheck,
  IconCode,
  IconCompass,
  IconCopy,
  IconHeadphones,
  IconMail,
  IconMessageCircle,
  IconSparkles,
  IconTool,
  IconWorld
} from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import SocialButton from './SocialButton'

const CONTACT_EMAIL = '431761794@qq.com'
const CONTACT_WECHAT = 'Zenvoin'

const PORTFOLIO_SITES = [
  {
    name: '开发者作品集',
    href: 'https://dev.88lin.eu.org/',
    desc: '开源项目与 AI Agent 实践',
    Icon: IconCode
  },
  {
    name: '灵感图鉴 UI',
    href: 'https://ui.88lin.eu.org/',
    desc: '前端设计灵感与 React 动效库',
    Icon: IconBrush
  }
]

const TOOL_SITES = [
  {
    name: 'WorkBuddy 签到',
    href: 'https://88lin.github.io/workbuddy-auto-signin/',
    desc: '开源自动签到脚本与定时安装',
    Icon: IconCalendarCheck
  },
  {
    name: '电脑维修 Skill',
    href: 'https://repair.88lin.eu.org/',
    desc: 'Agent 电脑故障排查 Playbook',
    Icon: IconTool
  },
  {
    name: 'Lofi 专注电台',
    href: 'https://lofi.88lin.eu.org/',
    desc: '21 个免费在线专注音乐电台',
    Icon: IconHeadphones
  },
  {
    name: '实用工具导航',
    href: 'https://go.88lin.eu.org/',
    desc: '精选在线轻工具与趣味项目',
    Icon: IconCompass
  }
]

/**
 * 页脚
 * @returns
 */
const Footer = () => {
  const BEI_AN = siteConfig('BEI_AN')
  const BEI_AN_LINK = siteConfig('BEI_AN_LINK')
  const reserveMusicPlayerSpace =
    siteConfig('MUSIC_PLAYER') && siteConfig('MUSIC_PLAYER_VISIBLE')
  const [copiedKey, setCopiedKey] = useState('')
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopy = useCallback(value => {
    const markCopied = () => {
      setCopiedKey(value)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => setCopiedKey(''), 1800)
    }

    const fallbackCopy = () => {
      if (typeof document === 'undefined') return
      const textarea = document.createElement('textarea')
      textarea.value = value
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      textarea.style.pointerEvents = 'none'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        if (document.execCommand('copy')) {
          markCopied()
        }
      } catch {
        // 忽略无剪贴板权限的环境
      } finally {
        document.body.removeChild(textarea)
      }
    }

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(markCopied).catch(fallbackCopy)
      return
    }
    fallbackCopy()
  }, [])

  const emailCopied = copiedKey === CONTACT_EMAIL
  const wechatCopied = copiedKey === CONTACT_WECHAT
  const copyAnnouncement = emailCopied
    ? `已复制邮箱 ${CONTACT_EMAIL}`
    : wechatCopied
      ? `已复制微信号 ${CONTACT_WECHAT}`
      : ''

  return (
    <footer className='relative flex-shrink-0 bg-white dark:bg-[#17191d] justify-center text-center m-auto w-full leading-6 text-gray-500 dark:text-gray-400 text-sm'>
      {/* 颜色过渡区 */}
      <div
        id='color-transition'
        className='h-14 md:h-20 bg-gradient-to-b from-[var(--heo-color-bg,#f7f9fe)] to-white dark:from-[#17191d] dark:to-[#17191d]'
      />

      {/* Zenvoin UI 三联光感柔彩瓷釉 Bento（蓝 · 樱粉 · 薰衣草紫），不重复社交图标与导航 */}
      <nav
        aria-label='旗下站点矩阵'
        className='w-full px-4 sm:px-6 pb-6 md:pb-8 text-left'
      >
        <div className='max-w-[86rem] mx-auto'>
          {/* 蓝宝石渐隐细分隔线 */}
          <div
            aria-hidden='true'
            className='mb-7 md:mb-9 h-px w-full opacity-90 dark:opacity-50'
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.28) 25%, rgba(91, 63, 209, 0.24) 75%, transparent 100%)'
            }}
          />

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {/* 卡片 01：天蓝瓷釉 — 作品集与设计库 */}
            <div className='relative flex flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6 xl:p-7 bg-[linear-gradient(155deg,#ffffff_22%,#eaf2ff_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(28,43,89,0.03),0_0_0_1px_rgba(37,99,235,0.14),0_10px_26px_-14px_rgba(37,99,235,0.14)] dark:bg-[linear-gradient(155deg,rgba(37,99,235,0.16)_0%,#1a1f2c_56%,#151822_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_0_0_1px_rgba(96,165,250,0.22),0_14px_30px_-14px_rgba(0,0,0,0.45)]'>
              <span
                aria-hidden='true'
                style={{
                  fontFamily: 'Bitter, "Times New Roman", "Songti SC", serif',
                  fontVariantNumeric: 'lining-nums tabular-nums'
                }}
                className='pointer-events-none absolute -bottom-1 right-5 select-none text-[80px] italic leading-none text-[#2563eb]/[0.07] dark:text-blue-300/[0.07]'
              >
                01
              </span>
              <div className='relative z-10'>
                <span className='inline-flex items-center gap-1.5 rounded-full bg-white/85 dark:bg-blue-500/15 px-3 py-1 text-[11px] font-medium tracking-[0.02em] text-[#1d4ed8] dark:text-blue-300 ring-1 ring-[#2563eb]/15 dark:ring-blue-400/25'>
                  <IconWorld size={13} stroke={2} aria-hidden='true' />
                  <span>作品集与设计库</span>
                </span>
                <h3 className='m-0 mt-3.5 text-[18px] font-semibold tracking-normal text-[#161c33] dark:text-slate-100'>
                  Zenvoin · 开源与前端美学
                </h3>
                <p className='m-0 mt-1.5 text-[13px] leading-[1.7] text-[#444e6b] dark:text-slate-300'>
                  聚合独立开发作品集、AI Agent 实践源码，以及 298 个设计灵感站与
                  React 动效组件库。
                </p>
              </div>
              <ul className='relative z-10 m-0 mt-5 p-0 list-none flex flex-wrap gap-2'>
                {PORTFOLIO_SITES.map((site, index) => {
                  const SiteIcon = site.Icon
                  return (
                    <li key={site.href}>
                      <a
                        href={site.href}
                        target='_blank'
                        rel='noopener noreferrer'
                        title={`${site.name} — ${site.desc}`}
                        className={
                          index === 0
                            ? 'group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium text-white bg-[linear-gradient(180deg,#3b82f6_0%,#2563eb_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_2px_4px_rgba(37,99,235,0.14),0_8px_18px_-4px_rgba(37,99,235,0.22)] hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_10px_rgba(37,99,235,0.24),0_14px_28px_-6px_rgba(37,99,235,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none'
                            : 'group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium text-[#161c33] dark:text-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f9fbff_100%)] dark:[background-image:none] dark:bg-slate-800/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.1),0_2px_8px_rgba(28,43,89,0.045)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] hover:-translate-y-0.5 hover:text-[#2563eb] dark:hover:text-blue-300 dark:hover:bg-slate-700/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(37,99,235,0.28),0_8px_20px_-6px_rgba(37,99,235,0.14)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_0_1px_rgba(96,165,250,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none'
                        }
                      >
                        <SiteIcon
                          size={14}
                          stroke={2}
                          aria-hidden='true'
                          className={
                            index === 0
                              ? 'shrink-0 text-white/90'
                              : 'shrink-0 text-[#2563eb]/85 dark:text-blue-300/90'
                          }
                        />
                        <span>{site.name}</span>
                        <IconArrowUpRight
                          size={14}
                          stroke={2}
                          aria-hidden='true'
                          className={
                            index === 0
                              ? 'shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:transform-none'
                              : 'shrink-0 text-[#2563eb] dark:text-blue-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:transform-none'
                          }
                        />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* 卡片 02：樱粉瓷釉 — 效率工具与专注空间 */}
            <div className='relative flex flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6 xl:p-7 bg-[linear-gradient(155deg,#ffffff_22%,#ffeaf2_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(28,43,89,0.03),0_0_0_1px_rgba(190,43,98,0.14),0_10px_26px_-14px_rgba(190,43,98,0.12)] dark:bg-[linear-gradient(155deg,rgba(244,63,94,0.15)_0%,#1c1924_56%,#151822_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_0_0_1px_rgba(251,113,133,0.22),0_14px_30px_-14px_rgba(0,0,0,0.45)]'>
              <span
                aria-hidden='true'
                style={{
                  fontFamily: 'Bitter, "Times New Roman", "Songti SC", serif',
                  fontVariantNumeric: 'lining-nums tabular-nums'
                }}
                className='pointer-events-none absolute -bottom-1 right-5 select-none text-[80px] italic leading-none text-[#be2b62]/[0.07] dark:text-rose-300/[0.07]'
              >
                02
              </span>
              <div className='relative z-10'>
                <span className='inline-flex items-center gap-1.5 rounded-full bg-white/85 dark:bg-rose-500/15 px-3 py-1 text-[11px] font-medium tracking-[0.02em] text-[#be2b62] dark:text-rose-300 ring-1 ring-[#be2b62]/15 dark:ring-rose-400/25'>
                  <IconSparkles size={13} stroke={2} aria-hidden='true' />
                  <span>工具与专注空间</span>
                </span>
                <h3 className='m-0 mt-3.5 text-[18px] font-semibold tracking-normal text-[#161c33] dark:text-slate-100'>
                  开箱即用的效率站点
                </h3>
                <p className='m-0 mt-1.5 text-[13px] leading-[1.7] text-[#444e6b] dark:text-slate-300'>
                  覆盖自动签到、电脑故障排查、在线专注白噪音电台与精选实用工具导航。
                </p>
              </div>
              <ul className='relative z-10 m-0 mt-5 p-0 list-none flex flex-wrap gap-2'>
                {TOOL_SITES.map(site => {
                  const SiteIcon = site.Icon
                  return (
                    <li key={site.href}>
                      <a
                        href={site.href}
                        target='_blank'
                        rel='noopener noreferrer'
                        title={`${site.name} — ${site.desc}`}
                        className='group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[#161c33] dark:text-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#fffafb_100%)] dark:[background-image:none] dark:bg-slate-800/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.095),0_2px_8px_rgba(28,43,89,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] hover:-translate-y-0.5 hover:text-[#be2b62] dark:hover:text-rose-300 dark:hover:bg-slate-700/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(190,43,98,0.28),0_8px_20px_-6px_rgba(190,43,98,0.14)] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_0_1px_rgba(251,113,133,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be2b62] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none'
                      >
                        <SiteIcon
                          size={13.5}
                          stroke={2}
                          aria-hidden='true'
                          className='shrink-0 text-[#be2b62]/80 dark:text-rose-300/85'
                        />
                        <span>{site.name}</span>
                        <IconArrowUpRight
                          size={13.5}
                          stroke={2}
                          aria-hidden='true'
                          className='shrink-0 text-[#be2b62] dark:text-rose-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:transform-none'
                        />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* 卡片 03：薰衣草紫瓷釉 — 交流与合作联系 */}
            <div className='relative md:col-span-2 lg:col-span-1 flex flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6 xl:p-7 bg-[linear-gradient(155deg,#ffffff_22%,#f1ecff_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(28,43,89,0.03),0_0_0_1px_rgba(91,63,209,0.14),0_10px_26px_-14px_rgba(91,63,209,0.14)] dark:bg-[linear-gradient(155deg,rgba(139,92,246,0.16)_0%,#1a1928_56%,#151822_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_0_0_1px_rgba(167,139,250,0.22),0_14px_30px_-14px_rgba(0,0,0,0.45)]'>
              <span
                aria-hidden='true'
                style={{
                  fontFamily: 'Bitter, "Times New Roman", "Songti SC", serif',
                  fontVariantNumeric: 'lining-nums tabular-nums'
                }}
                className='pointer-events-none absolute -bottom-1 right-5 select-none text-[80px] italic leading-none text-[#5b3fd1]/[0.07] dark:text-violet-300/[0.07]'
              >
                03
              </span>
              <div className='relative z-10'>
                <span className='inline-flex items-center gap-1.5 rounded-full bg-white/85 dark:bg-violet-500/15 px-3 py-1 text-[11px] font-medium tracking-[0.02em] text-[#5b3fd1] dark:text-violet-300 ring-1 ring-[#5b3fd1]/15 dark:ring-violet-400/25'>
                  <IconMail size={13} stroke={2} aria-hidden='true' />
                  <span>联系与交流</span>
                </span>
                <h3 className='m-0 mt-3.5 text-[18px] font-semibold tracking-normal text-[#161c33] dark:text-slate-100'>
                  合作、投稿与定制开发
                </h3>
                <p className='m-0 mt-1.5 text-[13px] leading-[1.7] text-[#444e6b] dark:text-slate-300'>
                  网站定制、AI Agent
                  自动化合作，或交换友链与技术交流，欢迎随时来信。
                </p>
              </div>
              <div className='relative z-10 mt-5 flex flex-col gap-2 md:flex-row md:flex-wrap lg:flex-col'>
                <span className='sr-only' role='status' aria-live='polite'>
                  {copyAnnouncement}
                </span>
                <div className='flex flex-wrap items-center gap-2'>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className='inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#161c33] dark:text-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f9fbff_100%)] dark:[background-image:none] dark:bg-slate-800/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.095),0_2px_8px_rgba(28,43,89,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] hover:text-[#5b3fd1] dark:hover:text-violet-300 dark:hover:bg-slate-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3fd1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] transition-colors duration-200'
                  >
                    <IconMail
                      size={13.5}
                      stroke={2}
                      aria-hidden='true'
                      className='shrink-0 text-[#5b3fd1] dark:text-violet-300'
                    />
                    <span>{CONTACT_EMAIL}</span>
                  </a>
                  <button
                    type='button'
                    onClick={() => handleCopy(CONTACT_EMAIL)}
                    aria-label='复制邮箱地址'
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3fd1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] motion-reduce:transition-none motion-reduce:transform-none ${
                      emailCopied
                        ? 'text-white bg-[linear-gradient(180deg,#6d52e2_0%,#5b3fd1_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-4px_rgba(91,63,209,0.38)]'
                        : 'text-[#5b3fd1] dark:text-violet-200 bg-[#ede7ff]/90 dark:bg-violet-500/20 hover:bg-[#e4dcff] dark:hover:bg-violet-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_0_1px_rgba(91,63,209,0.2)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_0_1px_rgba(167,139,250,0.34)]'
                    }`}
                  >
                    {emailCopied ? (
                      <>
                        <IconCheck
                          size={13.5}
                          stroke={2.2}
                          aria-hidden='true'
                        />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <IconCopy size={13.5} stroke={2} aria-hidden='true' />
                        <span>复制邮箱</span>
                      </>
                    )}
                  </button>
                </div>

                <div className='flex flex-wrap items-center gap-2'>
                  <button
                    type='button'
                    onClick={() => handleCopy(CONTACT_WECHAT)}
                    aria-label={`复制微信号 ${CONTACT_WECHAT}`}
                    title='点击复制微信号'
                    className={`group inline-flex cursor-pointer items-center gap-2 rounded-full pl-3.5 pr-3 py-1.5 text-[12px] font-medium transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3fd1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151822] motion-reduce:transition-none motion-reduce:transform-none ${
                      wechatCopied
                        ? 'text-white bg-[linear-gradient(180deg,#6d52e2_0%,#5b3fd1_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-4px_rgba(91,63,209,0.38)]'
                        : 'text-[#161c33] dark:text-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f9fbff_100%)] dark:[background-image:none] dark:bg-slate-800/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.095),0_2px_8px_rgba(28,43,89,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] hover:text-[#5b3fd1] dark:hover:text-violet-300 dark:hover:bg-slate-700/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(91,63,209,0.28),0_8px_20px_-6px_rgba(91,63,209,0.14)]'
                    }`}
                  >
                    <IconMessageCircle
                      size={13.5}
                      stroke={2}
                      aria-hidden='true'
                      className={
                        wechatCopied
                          ? 'shrink-0 text-white'
                          : 'shrink-0 text-[#5b3fd1] dark:text-violet-300'
                      }
                    />
                    <span>
                      微信：<span className='font-mono'>{CONTACT_WECHAT}</span>
                    </span>
                    <span
                      aria-hidden='true'
                      className={
                        wechatCopied
                          ? 'h-3 w-px bg-white/35'
                          : 'h-3 w-px bg-[#5b3fd1]/20 dark:bg-slate-600'
                      }
                    />
                    <span
                      className={`inline-flex items-center gap-1 ${
                        wechatCopied
                          ? 'text-white'
                          : 'text-[#5b3fd1] dark:text-violet-300'
                      }`}
                    >
                      {wechatCopied ? (
                        <>
                          <IconCheck
                            size={13}
                            stroke={2.2}
                            aria-hidden='true'
                          />
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <IconCopy size={13} stroke={2} aria-hidden='true' />
                          <span>复制</span>
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 社交按钮 */}
      <div className='w-full py-4'>
        <SocialButton />
      </div>

      {/* 底部页面信息：有层次感的光感柔彩瓷釉底栏（浅色冰蓝→薰衣草柔光，深色曜石蓝紫微光） */}
      <div
        id='footer-bottom'
        className={`w-full pt-5 px-6 bg-[linear-gradient(105deg,#edf3ff_0%,#f5f7ff_48%,#f2edff_100%)] dark:bg-[linear-gradient(105deg,#191e2c_0%,#1b1f2b_50%,#211c2f_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.92)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] border-t border-[#2563eb]/[0.12] dark:border-slate-700/60 relative overflow-hidden ${
          reserveMusicPlayerSpace
            ? 'pb-[calc(5rem+env(safe-area-inset-bottom,0px))]'
            : 'pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]'
        }`}
      >
        {/* 顶部蓝紫受光边线 + 极轻环境光晕 */}
        <div
          aria-hidden='true'
          className='absolute top-0 left-0 right-0 h-px opacity-90 dark:opacity-55'
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.34) 24%, rgba(91, 63, 209, 0.28) 76%, transparent 100%)'
          }}
        />

        <div className='relative z-10 w-full max-w-[86rem] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-[13px] text-[#444e6b] dark:text-slate-300'>
          <div
            id='footer-bottom-left'
            className='flex flex-col sm:flex-row items-center gap-2 sm:gap-3'
          >
            <span
              aria-hidden='true'
              className='hidden lg:inline-block w-2 h-2 rounded-full bg-[#2563eb] dark:bg-blue-400 shadow-[0_0_0_3px_rgba(37,99,235,0.16)] dark:shadow-[0_0_0_3px_rgba(96,165,250,0.2)] shrink-0'
            />
            <PoweredBy className='justify-center text-[13px] text-[#444e6b] dark:text-slate-300' />
            <span className='hidden sm:inline text-[#c5cfe6] dark:text-slate-600'>
              ·
            </span>
            <CopyRightDate />
          </div>

          <div
            id='footer-bottom-right'
            className='flex flex-wrap items-center justify-center gap-2 text-xs sm:text-[13px]'
          >
            {BEI_AN && (
              <a
                href={BEI_AN_LINK}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 bg-[linear-gradient(180deg,#ffffff_0%,#f9fbff_100%)] dark:[background-image:none] dark:bg-slate-800/90 text-[#444e6b] dark:text-slate-200 hover:text-[#2563eb] dark:hover:text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.1),0_2px_8px_rgba(28,43,89,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#191e2c] transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none'
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src='https://cdn.jsdmirror.com/gh/88lin/picx-images-hosting@master/icon120.5xb0hthnf2.webp'
                  width={16}
                  height={16}
                  className='w-4 h-4 shrink-0'
                  alt='萌ICP备案图标'
                  loading='lazy'
                  decoding='async'
                />
                <span className='font-medium'>{BEI_AN}</span>
              </a>
            )}
            <BeiAnGongAn className='inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 bg-[linear-gradient(180deg,#ffffff_0%,#f9fbff_100%)] dark:[background-image:none] dark:bg-slate-800/90 text-[#444e6b] dark:text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(28,43,89,0.1),0_2px_8px_rgba(28,43,89,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(148,163,184,0.22)] text-xs font-medium' />

            {/* 不蒜子访问量与访客数（由 lib/plugins/busuanzi.js 异步回填并移除 hidden） */}
            <span className='hidden busuanzi_container_site_pv'>
              <span
                title='总访问量'
                aria-label='总访问量'
                className='inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 bg-[linear-gradient(180deg,#ffffff_0%,#eef5ff_100%)] dark:[background-image:none] dark:bg-blue-500/15 text-[#1d4ed8] dark:text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(37,99,235,0.16)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(96,165,250,0.28)] text-xs font-medium tabular-nums'
              >
                <i className='fas fa-eye text-[11px]' aria-hidden='true' />
                <span className='busuanzi_value_site_pv'> </span>
              </span>
            </span>
            <span className='hidden busuanzi_container_site_uv'>
              <span
                title='总访客数'
                aria-label='总访客数'
                className='inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 bg-[linear-gradient(180deg,#ffffff_0%,#f3efff_100%)] dark:[background-image:none] dark:bg-violet-500/15 text-[#5b3fd1] dark:text-violet-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(91,63,209,0.16)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(167,139,250,0.28)] text-xs font-medium tabular-nums'
              >
                <i className='fas fa-users text-[11px]' aria-hidden='true' />
                <span className='busuanzi_value_site_uv'> </span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
