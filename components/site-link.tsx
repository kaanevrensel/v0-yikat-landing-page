"use client"

import NextLink from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useImperativeHandle, useRef, type ComponentProps } from "react"

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href" | "prefetch"> & {
  href: string
  /** For a page's main buttons: on a touch screen, fetch the page when the button comes into view. */
  prefetch?: "auto"
}

// The site's internal link. next/link fetches the page behind every link that comes into view; this one fetches it when
// somebody means to open it: the mouse is moved onto the link and stays, or the keyboard reaches it. A finger gives no
// such notice (it is down for about 90 ms, too short to fetch a page), so on a touch screen the pages of the main
// buttons are fetched when the button comes into view, and every other page on the tap.
export default function Link({ href, prefetch, ref, onPointerMove, onPointerLeave, onFocus, ...props }: LinkProps) {
  const router = useRouter()
  const link = useRef<HTMLAnchorElement>(null)
  const hover = useRef<number | undefined>(undefined)
  useImperativeHandle(ref, () => link.current!, [])

  // Next keeps a fetched page for minutes: asking again in that time costs no request.
  const fetchPage = useCallback(() => {
    if (new URL(href, window.location.href).pathname !== window.location.pathname) router.prefetch(href)
  }, [href, router])

  useEffect(() => {
    if (prefetch !== "auto" || !link.current || !matchMedia("(pointer: coarse)").matches) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) fetchPage()
    })
    observer.observe(link.current)
    return () => observer.disconnect()
  }, [prefetch, fetchPage])

  return (
    <NextLink
      {...props}
      ref={link}
      href={href}
      prefetch={false}
      // A move, not an "enter": scrolling slides links under a mouse nobody has moved.
      onPointerMove={event => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch") hover.current ??= window.setTimeout(fetchPage, 80)
      }}
      onPointerLeave={event => {
        onPointerLeave?.(event)
        window.clearTimeout(hover.current)
        hover.current = undefined
      }}
      onFocus={event => {
        onFocus?.(event)
        if (event.currentTarget.matches(":focus-visible")) fetchPage()
      }}
    />
  )
}
