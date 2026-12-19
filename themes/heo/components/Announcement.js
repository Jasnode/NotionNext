import { siteConfig } from '@/lib/config'
import dynamic from 'next/dynamic'

const NotionPage = dynamic(() => import('@/components/NotionPage'))

const Announcement = ({ post, className }) => {
  const brand = siteConfig('SEO_BRAND') || siteConfig('AUTHOR') || ''
  const imageAltFallback = brand ? `${brand}站长公告配图` : '站长公告配图'

  if (post?.blockMap) {
    return (
      <div>
        {post && (
          <div id='announcement-content'>
            <NotionPage post={post} imageAltFallback={imageAltFallback} />
          </div>
        )}
      </div>
    )
  } else {
    return <></>
  }
}
export default Announcement
