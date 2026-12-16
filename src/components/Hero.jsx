import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import '../styles/Hero.css'

const SLIDE_INTERVAL_MS = 4000 // how long each slide stays before moving to the next

export default function Hero() {
  const loading = useOutletContext()?.loading // the preloader is still covering the page
  const [active, setActive] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [focused, setFocused] = useState(false)
  const pointerStart = useRef(null)
  const swiped = useRef(false)
  const autoDirection = useRef(1)

  const slides = [
    {
      image: '/zaid-banners/hero-banner-desktop.png',
      mobileImage: '/zaid-banners/hero-banner-mobile.png',
      to: '/collections/jewellery',
      label: 'Explore wedding rings',
      className: 'hero-slide-rings',
    },
    {
      image: '/zaid-banners/hero-banner-desktop-2.png',
      mobileImage: '/zaid-banners/hero-banner-mobile-2.png',
      to: '/collections/jewellery',
      label: 'Explore earrings',
      className: 'hero-slide-earrings',
    },
  ]

  useEffect(() => {
    const touch = window.matchMedia('(hover: none)').matches
    if (loading || dragging || (!touch && focused) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setActive((index) => {
        if (index === slides.length - 1) autoDirection.current = -1
        if (index === 0) autoDirection.current = 1
        return index + autoDirection.current
      })
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [active, dragging, focused, loading, slides.length])

  const go = (direction) => setActive((index) => Math.max(0, Math.min(slides.length - 1, index + direction)))
  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerStart.current = event.clientX
    swiped.current = false
  }
  const onPointerMove = (event) => {
    if (pointerStart.current == null) return
    const distance = event.clientX - pointerStart.current
    if (Math.abs(distance) < 8 && !dragging) return
    if (!dragging) {
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    swiped.current = true
    setDragX(distance)
  }
  const onPointerUp = (event) => {
    if (pointerStart.current == null) return
    const distance = event.clientX - pointerStart.current
    pointerStart.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    setDragging(false)
    setDragX(0)
    if (Math.abs(distance) >= 35) {
      go(distance < 0 ? 1 : -1)
    }
  }

  return (
    <section
      className={`hero ${dragging ? 'is-dragging' : ''}`}
      aria-label="Featured jewellery collections. Drag to browse or use the left and right arrow keys."
      aria-roledescription="carousel"
      tabIndex={0}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
        if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
      }}
      onPointerDown={onPointerDown}
      onDragStart={(event) => event.preventDefault()}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        pointerStart.current = null
        swiped.current = false
        setDragging(false)
        setDragX(0)
      }}
      onClickCapture={(event) => {
        if (!swiped.current) return
        if (event.target.closest('.hero-dots')) {
          swiped.current = false
          return
        }
        event.preventDefault()
        event.stopPropagation()
        swiped.current = false
      }}
    >
      {slides.map((slide, index) => (
        <Link
          key={slide.className}
          className={`hero-slide ${slide.className} ${index === active ? 'is-active' : ''}`}
          to={slide.to}
          draggable={false}
          aria-label={slide.label}
          style={{ '--slide-position': `${(index - active) * 100}%`, '--drag-x': `${dragX}px` }}
          aria-hidden={index !== active}
          inert={index !== active}
        >
          <picture>
            <source media="(max-width: 800px)" srcSet={slide.mobileImage} />
            <img
              className="hero-photo"
              src={slide.image}
              alt=""
              draggable="false"
              loading={index < 2 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : undefined}
            />
          </picture>
        </Link>
      ))}

      <div className="hero-dots" role="tablist" aria-label="Choose a slide" onPointerDown={(event) => event.stopPropagation()}>
        {slides.map((slide, index) => (
          <button
            key={slide.className}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={`Slide ${index + 1}: ${slide.label}`}
            className={index === active ? 'on' : ''}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </section>
  )
}
