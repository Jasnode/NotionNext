function normalizeSourceSlug(slug) {
  if (typeof slug !== 'string') {
    return ''
  }

  const normalized = slug.trim()
  if (
    !normalized ||
    normalized === '#' ||
    /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(normalized)
  ) {
    return ''
  }

  return normalized.replace(/^\/+|\/+$/g, '')
}

export function getSourcePageSlugs(collectionData) {
  return new Map(
    collectionData
      .filter(page => page?.type === 'Page' && page?.slug)
      .map(page => [page.id, page.slug])
  )
}

function getPageHrefBySourceSlug(collectionData, sourcePageSlugs) {
  const pageHrefBySourceSlug = new Map()
  const ambiguousSlugs = new Set()

  collectionData.forEach(page => {
    const isDirectlyRoutable =
      page?.status === 'Published' || page?.status === 'Invisible'
    if (page?.type !== 'Page' || !isDirectlyRoutable || !page?.href) {
      return
    }

    const sourceSlug = normalizeSourceSlug(sourcePageSlugs?.get(page.id))
    if (!sourceSlug || ambiguousSlugs.has(sourceSlug)) {
      return
    }

    const existingHref = pageHrefBySourceSlug.get(sourceSlug)
    if (existingHref && existingHref !== page.href) {
      pageHrefBySourceSlug.delete(sourceSlug)
      ambiguousSlugs.add(sourceSlug)
      return
    }

    pageHrefBySourceSlug.set(sourceSlug, page.href)
  })

  return pageHrefBySourceSlug
}

function pickMenuFields(item, resolvedHref) {
  const menu = {
    type: item.type,
    name: item.name || item.title || '',
    title: item.title || item.name || '',
    href: resolvedHref ?? item.href,
    show: true
  }
  if (item.id !== undefined) menu.id = item.id
  if (item.icon) menu.icon = item.icon
  if (item.slug !== undefined) menu.slug = item.slug
  if (item.target) menu.target = item.target
  return menu
}

export function getCustomMenu({ collectionData, sourcePageSlugs }) {
  const pageHrefBySourceSlug = getPageHrefBySourceSlug(
    collectionData,
    sourcePageSlugs
  )
  const menuPages = collectionData.filter(
    post =>
      post.status === 'Published' &&
      (post?.type === 'Menu' || post?.type === 'SubMenu')
  )
  const menus = []
  if (menuPages && menuPages.length > 0) {
    menuPages.forEach(e => {
      const sourceSlug = normalizeSourceSlug(e.slug)
      const resolvedHref =
        sourceSlug && pageHrefBySourceSlug.has(sourceSlug)
          ? pageHrefBySourceSlug.get(sourceSlug)
          : e.href
      const menuItem = pickMenuFields(e, resolvedHref)
      if (menuItem.type === 'Menu') {
        menus.push(menuItem)
      } else if (menuItem.type === 'SubMenu') {
        const parentMenu = menus[menus.length - 1]
        if (parentMenu) {
          if (parentMenu.subMenus) {
            parentMenu.subMenus.push(menuItem)
          } else {
            parentMenu.subMenus = [menuItem]
          }
        }
      }
    })
  }
  return menus
}
