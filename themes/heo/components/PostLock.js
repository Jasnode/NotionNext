import { useGlobal } from '@/lib/global'
import { useEffect, useRef, useState } from 'react'

/**
 * 加密文章校验组件
 * @param {object} props
 * @param props.validPassword 服务端校验回调，接收输入密码并异步返回布尔值
 * @returns
 */
export const PostLock = props => {
  const { validPassword } = props
  const { locale } = useGlobal()
  const [showError, setShowError] = useState(false)
  const passwordInputRef = useRef(null)

  const submitPassword = async () => {
    const value = passwordInputRef.current?.value
    if (!(await validPassword(value))) {
      // 触发抖动动画：先取消再加上，让 CSS 动画重新跑
      setShowError(false)
      // 下一帧再设 true，确保动画重启
      requestAnimationFrame(() => setShowError(true))
    } else {
      setShowError(false)
    }
  }

  useEffect(() => {
    // 选中密码输入框并将其聚焦（带空保护，组件未挂载时不会崩）
    passwordInputRef.current?.focus?.()
  }, [])

  return (
    <div
      id='container'
      className='w-full flex justify-center items-center h-96 '>
      <div className='w-72 max-w-full text-center space-y-3'>
        <div className='font-bold dark:text-gray-300 text-black'>
          {locale.COMMON.ARTICLE_LOCK_TIPS}
        </div>
        <div className='flex mx-4 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e1e1e] focus-within:border-indigo-500 transition-colors'>
          <input
            id='password'
            type='password'
            onKeyDown={e => {
              if (e.key === 'Enter') {
                submitPassword()
              }
            }}
            ref={passwordInputRef} // 绑定ref到passwordInputRef变量
            className='outline-none flex-1 min-w-0 text-sm pl-4 pr-2 leading-10 bg-transparent text-gray-900 dark:text-gray-100 font-normal'></input>
          <button
            type='button'
            onClick={() => {
              void submitPassword()
            }}
            className='flex items-center justify-center whitespace-nowrap cursor-pointer px-4 leading-10 bg-indigo-500 hover:bg-indigo-600 text-white duration-200 select-none'>
            <i className='fas fa-key' />
            <span className='ml-1.5'>{locale.COMMON.SUBMIT}</span>
          </button>
        </div>
        <div id='tips'>
          {showError && (
            <div className='text-red-500 animate__shakeX animate__animated'>
              {locale.COMMON.PASSWORD_ERROR}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
