import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animate, createTimeline, stagger, type JSAnimation, type Timer, type Timeline } from 'animejs'

gsap.registerPlugin(ScrollTrigger)

const magneticSelector = [
  '.hpl-button',
  '.button-arrow',
  '.button-text',
  '.hpl-review-card__button',
  '.creative-system-card__button',
  '.real-demo__chrome a',
].join(',')

const tiltSelector = [
  '.check-card',
  '.creative-capability',
  '.tool-group',
  '.support-grid article',
  '.privacy-grid article',
  '.hpl-security__grid article',
  '.spec-strip article',
  '.process-step',
  '.sequence-card',
  '.creative-system-card',
  '.data-path',
].join(',')

function splitWords(element: HTMLElement) {
  if (element.dataset.motionSplit === 'true') return Array.from(element.querySelectorAll<HTMLElement>('.motion-word'))
  const text = element.textContent || ''
  if (!text.trim()) return []
  element.dataset.motionSplit = 'true'
  element.setAttribute('aria-label', text)
  element.textContent = ''
  const words: HTMLElement[] = []
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue
    if (/^\s+$/.test(part)) {
      element.append(document.createTextNode(part))
      continue
    }
    const mask = document.createElement('span')
    mask.className = 'motion-word-mask'
    mask.setAttribute('aria-hidden', 'true')
    const word = document.createElement('span')
    word.className = 'motion-word'
    word.textContent = part
    mask.append(word)
    element.append(mask)
    words.push(word)
  }
  return words
}

export function mountMarketingMotion(root: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined

  const animeInstances: Array<JSAnimation | Timeline | Timer> = []
  const listenerCleanups: Array<() => void> = []

  const context = gsap.context(() => {
    gsap.fromTo('.marketing-announcement',
      { autoAlpha: 0, y: -28, scale: 0.96 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.72, ease: 'expo.out' },
    )
    gsap.fromTo('.marketing-nav',
      { autoAlpha: 0, y: -54 },
      { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.08, ease: 'expo.out' },
    )
    gsap.fromTo('[data-enter]',
      { autoAlpha: 0, y: 54, scale: 0.985, filter: 'blur(8px)' },
      { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.9, delay: 0.16, ease: 'expo.out' },
    )

    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element, index) => {
      gsap.fromTo(element,
        { autoAlpha: 0, y: 72, scale: 0.94, rotateX: 7, filter: 'blur(10px)' },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          filter: 'blur(0px)',
          duration: 1.05,
          delay: (index % 3) * 0.055,
          ease: 'expo.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        },
      )
    })

    gsap.utils.toArray<HTMLElement>('.hpl-flow__inputs .hpl-mini-card').forEach((card, index) => {
      gsap.fromTo(card,
        { autoAlpha: 0, x: -110, rotate: -5, scale: 0.94 },
        {
          autoAlpha: 1,
          x: 0,
          rotate: 0,
          scale: 1,
          duration: 0.9,
          delay: index * 0.09,
          ease: 'back.out(1.35)',
          scrollTrigger: { trigger: '.hpl-flow__canvas', start: 'top 72%', once: true },
        },
      )
    })
    gsap.utils.toArray<HTMLElement>('.hpl-flow__outputs .hpl-output-card').forEach((card, index) => {
      gsap.fromTo(card,
        { autoAlpha: 0, x: 110, rotate: 5, scale: 0.94 },
        {
          autoAlpha: 1,
          x: 0,
          rotate: 0,
          scale: 1,
          duration: 0.9,
          delay: index * 0.11,
          ease: 'back.out(1.35)',
          scrollTrigger: { trigger: '.hpl-flow__canvas', start: 'top 72%', once: true },
        },
      )
    })
    if (root.querySelector('.hpl-flow__center')) {
      gsap.fromTo('.hpl-flow__center',
        { autoAlpha: 0, y: 110, scale: 0.9, rotateX: 8 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 1.05,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.hpl-flow__canvas', start: 'top 70%', once: true },
        },
      )
    }

    gsap.utils.toArray<HTMLElement>('.process-step').forEach((step, index) => {
      gsap.fromTo(step.querySelector('.process-step__number'),
        { autoAlpha: 0, x: -34, rotate: -8 },
        {
          autoAlpha: 1,
          x: 0,
          rotate: 0,
          duration: 0.62,
          ease: 'power3.out',
          scrollTrigger: { trigger: step, start: 'top 84%', once: true },
        },
      )
      gsap.fromTo(step.querySelector('.process-step__icon'),
        { autoAlpha: 0, scale: 0.35, rotate: index % 2 ? 28 : -28 },
        {
          autoAlpha: 1,
          scale: 1,
          rotate: 0,
          duration: 0.68,
          ease: 'back.out(1.7)',
          scrollTrigger: { trigger: step, start: 'top 84%', once: true },
        },
      )
    })

    gsap.utils.toArray<HTMLElement>('.check-meter i, .hpl-fit-row i em').forEach((bar) => {
      gsap.fromTo(bar,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1.15,
          ease: 'power4.out',
          scrollTrigger: { trigger: bar, start: 'top 90%', once: true },
        },
      )
    })

    gsap.utils.toArray<HTMLElement>('.hpl-collab-card').forEach((card, index) => {
      gsap.fromTo(card,
        { autoAlpha: 0, y: 95, rotate: index === 1 ? 0 : index === 0 ? -3 : 3, scale: 0.92 },
        {
          autoAlpha: 1,
          y: 0,
          rotate: 0,
          scale: 1,
          duration: 0.92,
          delay: index * 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.hpl-collab-grid', start: 'top 78%', once: true },
        },
      )
    })

    if (root.querySelector('.hpl-webmcp__tools code')) {
      gsap.fromTo('.hpl-webmcp__tools code',
        { autoAlpha: 0, y: 26, scale: 0.82 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.045,
          ease: 'back.out(1.5)',
          scrollTrigger: { trigger: '.hpl-webmcp__panel', start: 'top 76%', once: true },
        },
      )
    }

    if (root.querySelector('.real-demo__frame')) {
      gsap.fromTo('.real-demo__frame',
        { autoAlpha: 0, y: 92, scale: 0.94, rotateX: 5 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 1.15,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.real-demo__frame', start: 'top 84%', once: true },
        },
      )
    }

    gsap.to('.marketing-footer__word img', {
      yPercent: -16,
      rotate: -2.5,
      scale: 1.035,
      ease: 'none',
      scrollTrigger: {
        trigger: '.marketing-footer',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 0.8,
      },
    })
  }, root)

  const headingSelector = '.hpl-hero__copy h1, .marketing-hero__copy h1, .real-demo__intro h1'
  const heroWords = Array.from(root.querySelectorAll<HTMLElement>(headingSelector)).flatMap(splitWords)
  if (heroWords.length) {
    const heroTimeline = createTimeline({ defaults: { ease: 'outExpo' } })
    heroTimeline
      .add(heroWords, {
        y: ['112%', '0%'],
        opacity: [0, 1],
        rotate: [5, 0],
        duration: 920,
        delay: stagger(48),
      }, 90)
      .add(root.querySelectorAll('.hpl-actions, .hero-actions'), {
        y: [24, 0],
        opacity: [0, 1],
        duration: 620,
        delay: stagger(90),
      }, 460)
    animeInstances.push(heroTimeline)
  }

  const scrollHeadingContext = gsap.context(() => {
    const scrollHeadingSelector = [
      '.section-heading h2',
      '.hpl-section-heading h2',
      '.closing-word h2',
      '.hpl-closing h2',
      '.split-copy h2',
      '.hpl-webmcp__copy h2',
      '.hpl-security__content h2',
    ].join(',')
    root.querySelectorAll<HTMLElement>(scrollHeadingSelector).forEach((heading) => {
      const words = splitWords(heading)
      if (!words.length) return
      const wordAnimation = animate(words, {
        y: ['108%', '0%'],
        opacity: [0, 1],
        rotate: [3, 0],
        duration: 760,
        delay: stagger(34),
        ease: 'outExpo',
        autoplay: false,
      })
      animeInstances.push(wordAnimation)
      ScrollTrigger.create({
        trigger: heading,
        start: 'top 86%',
        once: true,
        onEnter: () => wordAnimation.play(),
      })
    })
  }, root)

  const arrow = root.querySelector('.marketing-announcement svg')
  if (arrow) {
    animeInstances.push(animate(arrow, {
      x: [0, 5, 0],
      duration: 950,
      loop: true,
      ease: 'inOutSine',
    }))
  }

  const progress = root.querySelector('.hpl-progress i')
  if (progress) {
    animeInstances.push(animate(progress, {
      scaleX: [0.68, 1, 0.76],
      duration: 2200,
      loop: true,
      ease: 'inOutQuart',
    }))
  }

  if (window.matchMedia('(pointer: fine)').matches) {
    root.querySelectorAll<HTMLElement>(tiltSelector).forEach((element) => {
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        gsap.to(element, {
          rotateY: x * 7,
          rotateX: y * -7,
          y: -6,
          scale: 1.008,
          transformPerspective: 900,
          duration: 0.42,
          ease: 'power3.out',
        })
      }
      const leave = () => {
        gsap.to(element, {
          rotateY: 0,
          rotateX: 0,
          y: 0,
          scale: 1,
          duration: 0.72,
          ease: 'elastic.out(1, 0.48)',
        })
      }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', leave)
      listenerCleanups.push(() => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
      })
    })

    root.querySelectorAll<HTMLElement>(magneticSelector).forEach((element) => {
      const moveX = gsap.quickTo(element, 'x', { duration: 0.42, ease: 'power3.out' })
      const moveY = gsap.quickTo(element, 'y', { duration: 0.42, ease: 'power3.out' })
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect()
        moveX((event.clientX - rect.left - rect.width / 2) * 0.16)
        moveY((event.clientY - rect.top - rect.height / 2) * 0.22)
      }
      const leave = () => {
        gsap.to(element, { x: 0, y: 0, duration: 0.72, ease: 'elastic.out(1, 0.46)' })
      }
      const down = () => {
        gsap.to(element, { scale: 0.96, duration: 0.15, ease: 'power2.out' })
      }
      const up = () => {
        gsap.to(element, { scale: 1, duration: 0.3, ease: 'power2.out' })
      }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', leave)
      element.addEventListener('pointerdown', down)
      element.addEventListener('pointerup', up)
      listenerCleanups.push(() => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
        element.removeEventListener('pointerdown', down)
        element.removeEventListener('pointerup', up)
      })
    })
  }

  window.setTimeout(() => ScrollTrigger.refresh(), 80)

  return () => {
    listenerCleanups.forEach((cleanup) => cleanup())
    animeInstances.forEach((instance) => instance.revert())
    scrollHeadingContext.revert()
    context.revert()
  }
}

export function animateMobileNavigation(menu: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  gsap.fromTo(menu,
    { opacity: 0, y: -18, scale: 0.97, rotateX: -5 },
    { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.34, ease: 'expo.out' },
  )
  gsap.fromTo(menu.querySelectorAll('a'),
    { opacity: 0, x: -18 },
    { opacity: 1, x: 0, duration: 0.28, stagger: 0.045, delay: 0.06, ease: 'power3.out' },
  )
}
