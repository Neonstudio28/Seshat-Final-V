import { createRoot } from 'react-dom/client'
import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Cloud, CloudOff, CloudAlert, RefreshCw } from 'lucide-react'
import { animate, stagger } from 'animejs'
import Magnetic from './components/sona/Magnetic'

import { GlassLayer } from './components/liquid-glass/glass-layer'
import { GlassTabs } from './components/liquid-glass/glass-tabs'

declare global {
  interface Window {
    mountCreativeGlassNav: () => void
    unmountCreativeGlassNav?: () => void
  }
}

const userIcon = (
  <span className="icon fill" aria-hidden="true">
    <svg viewBox="0 0 24 24">
      <g fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12.0001 1.25C9.37678 1.25 7.25013 3.37665 7.25013 6C7.25013 8.62335 9.37678 10.75 12.0001 10.75C14.6235 10.75 16.7501 8.62335 16.7501 6C16.7501 3.37665 14.6235 1.25 12.0001 1.25ZM8.75013 6C8.75013 4.20507 10.2052 2.75 12.0001 2.75C13.7951 2.75 15.2501 4.20507 15.2501 6C15.2501 7.79493 13.7951 9.25 12.0001 9.25C10.2052 9.25 8.75013 7.79493 8.75013 6Z" />
        <path fillRule="evenodd" clipRule="evenodd" d="M12.0001 12.25C9.68658 12.25 7.55506 12.7759 5.97558 13.6643C4.41962 14.5396 3.25013 15.8661 3.25013 17.5L3.25007 17.602C3.24894 18.7638 3.24752 20.222 4.52655 21.2635C5.15602 21.7761 6.03661 22.1406 7.22634 22.3815C8.4194 22.6229 9.97436 22.75 12.0001 22.75C14.0259 22.75 15.5809 22.6229 16.7739 22.3815C17.9637 22.1406 18.8443 21.7761 19.4737 21.2635C20.7527 20.222 20.7513 18.7638 20.7502 17.602L20.7501 17.5C20.7501 15.8661 19.5807 14.5396 18.0247 13.6643C16.4452 12.7759 14.3137 12.25 12.0001 12.25ZM4.75013 17.5C4.75013 16.6487 5.37151 15.7251 6.71098 14.9717C8.02693 14.2315 9.89541 13.75 12.0001 13.75C14.1049 13.75 15.9733 14.2315 17.2893 14.9717C18.6288 15.7251 19.2501 16.6487 19.2501 17.5C19.2501 18.8078 19.2098 19.544 18.5265 20.1004C18.156 20.4022 17.5366 20.6967 16.4763 20.9113C15.4194 21.1252 13.9744 21.25 12.0001 21.25C10.0259 21.25 8.58087 21.1252 7.52393 20.9113C6.46366 20.6967 5.84425 20.4022 5.47372 20.1004C4.79045 19.544 4.75013 18.8078 4.75013 17.5Z" />
      </g>
    </svg>
  </span>
)

function CreativeProductNav() {
  const [productView, setProductView] = useState<'classroom' | 'creative'>('creative')

  return (
    <header className="creative-product-nav creative-product-nav--real-glass" data-glass-host="" aria-label="Sheshat products">
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
      <a className="creative-product-brand" href="/home" aria-label="Sheshat home">
        <img src="/sheshat-logo-transparent.webp" alt="Sheshat" />
      </a>
      <GlassTabs
        aria-label="Sheshat products"
        value={productView}
        onValueChange={(value) => {
          setProductView(value)
          if (value === 'classroom') window.setTimeout(() => { window.location.href = '/home' }, 260)
        }}
        options={[
          { value: 'classroom', label: 'Classroom' },
          { value: 'creative', label: 'Creative' },
        ]}
        size="md"
        highlightClassName="bg-white/90"
        className="creative-product-switch"
      />
      <div className="creative-product-actions">
        <Magnetic magneticIntensity={0.22} magneticRange={48} className="account-magnet">
        <button className="creative-product-profile" data-glass-host="" type="button" popoverTarget="creative-account-menu" aria-label="Account" title="Account">
          <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
          {userIcon}
        </button>
        </Magnetic>
        <div id="creative-account-menu" popover="auto">
          <button data-action="cloud-account">{userIcon} Account settings</button>
          <button data-action="cloud-alerts">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM9 20q3 4 6 0" />
            </svg> Alerts
          </button>
        </div>
      </div>
    </header>
  )
}

function RailMotion({ rail }: { rail: HTMLElement }) {
  const reduced = useReducedMotion()
  const [position, setPosition] = useState<{ y: number, height: number } | null>(null)

  useLayoutEffect(() => {
    const active = rail.querySelector<HTMLElement>('.active')
    if (!active) return
    let current = active
    const move = (item: HTMLElement) => {
      current = item
      setPosition({ y: item.offsetTop, height: item.offsetHeight })
    }
    const follow = (event: Event) => {
      const item = (event.target as Element).closest<HTMLElement>('.home-rail-item')
      if (item && current !== item) move(item)
    }
    let selected = active
    selected.setAttribute('aria-current', 'true')
    const select = (event: MouseEvent) => {
      const item = (event.target as Element).closest<HTMLElement>('.home-rail-item')
      if (!item) return
      selected.classList.remove('active')
      selected.removeAttribute('aria-current')
      selected = item
      selected.classList.add('active')
      selected.setAttribute('aria-current', 'true')
      move(selected)
    }
    const reset = () => move(rail.querySelector<HTMLElement>('.home-rail-item:focus-visible') ?? selected)
    const observer = new ResizeObserver(() => move(current))
    observer.observe(rail)
    move(active)
    rail.addEventListener('click', select)
    rail.addEventListener('pointerover', follow)
    rail.addEventListener('pointerleave', reset)
    rail.addEventListener('focusin', follow)
    rail.addEventListener('focusout', reset)
    const entrance = reduced ? null : animate('.quick-item', {
      opacity: [0, 1], y: [10, 0], duration: 420, delay: stagger(32), ease: 'outCubic',
    })
    return () => {
      observer.disconnect()
      entrance?.revert()
      rail.removeEventListener('click', select)
      rail.removeEventListener('pointerover', follow)
      rail.removeEventListener('pointerleave', reset)
      rail.removeEventListener('focusin', follow)
      rail.removeEventListener('focusout', reset)
    }
  }, [rail, reduced])

  return position && <motion.div className="rail-lens" data-glass-host="" initial={false} animate={position}
    transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 36, mass: 0.8 }}>
    <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
  </motion.div>
}

function mountCreativeGlassNav() {
  const editor = document.querySelector('.editor-topbar')
  const mount = document.getElementById('creativeProductGlassNav') ?? document.getElementById('editorAccount')
  if (!mount || mount.dataset.mounted === 'true') return
  mount.dataset.mounted = 'true'
  const tab = document.getElementById('tabGlass')
  const search = document.querySelector('.hero-search')
  const glass = document.getElementById('railGlass')
  const indicator = document.getElementById('railIndicator')
  const rail = indicator?.parentElement
  const root = createRoot(mount)
  window.unmountCreativeGlassNav = () => {
    root.unmount()
    delete window.unmountCreativeGlassNav
  }
  if (editor) {
    const sync = editor.querySelector('.editor-sync')
    root.render(<>
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
      {userIcon}
      {createPortal(
        <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />,
        editor
      )}
      {sync && createPortal(<>
        <Cloud className="online" />
        <CloudOff className="offline" />
        <CloudAlert className="error" />
        <RefreshCw className="syncing" />
      </>, sync)}
    </>)
    return
  }
  root.render(<>
    <CreativeProductNav />
    {tab?.parentElement && createPortal(
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />,
      tab.parentElement
    )}
    {tab && createPortal(
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />,
      tab
    )}
    {search && createPortal(
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />,
      search
    )}
    {glass && createPortal(
      <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />,
      glass
    )}
    {indicator && rail && createPortal(<RailMotion rail={rail} />, indicator)}
  </>)
}

window.mountCreativeGlassNav = mountCreativeGlassNav
mountCreativeGlassNav()
