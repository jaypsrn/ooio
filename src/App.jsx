import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Lenis from '@studio-freight/lenis'
import exitIcon from '../exit-svgrepo-com.svg'
import nextIcon from '../next-svgrepo-com.svg'
import ChessGridTransition from './components/ChessGridTransition'
import AnimatedThemeToggler from './components/AnimatedThemeToggler'
import NavMenu from './components/NavMenu'
import TeamSection from './components/TeamSection'
import HomeHero from './components/HomeHero'
import PresentationScroll from './components/PresentationScroll'
import GlassIconReveal from './components/GlassIconReveal'
import RapidImageHoverMenu from './components/RapidImageHoverMenu'
import { DisclosureGallery } from './components/disclosure'
import ProjectGallery from './components/ProjectGallery'
import ProjectEditorial from './components/ProjectEditorial'
import GalleryImageViewer from './components/GalleryImageViewer'
import { InteractiveHoverButton } from './components/ui/interactive-hover-button'
import { PROJECTS } from './generatedGallery'
import { PROJECT_DETAILS } from './projectDetails'
import { getProjectImageTags } from './lib/projectGallery'

const SERVICE_IMAGE_EXTENSIONS = /\.(?:jpe?g|png|webp|avif)$/i
const SERVICE_PREVIEWS = new Map(
  PROJECTS.flatMap((project) =>
    project.images
      .filter((image) => SERVICE_IMAGE_EXTENSIONS.test(image.fileName))
      .map((image) => [
        `../${project.category === 'build' ? 'builds' : 'designs'}/${project.folder}/${image.fileName}`,
        image.thumbnailSrc,
      ]),
  ),
)
const getServicePreview = (assetPath) => SERVICE_PREVIEWS.get(`../${assetPath}`) ?? ''

const SERVICES = [
  {
    title: 'Architectural Design Services',
    image: getServicePreview('designs/OOIO/PROJECT-J/EXT FRONT 1.png'),
    items: [
      'Design Consultation',
      'Site Planning',
      'Architectural Interior Design',
      'Preparation of Plans for Building Permit',
      'Construction Drawings',
    ],
  },
  {
    title: 'Architectural Visualization',
    image: getServicePreview('designs/OOIO/PROJECT-J/Scene 5.png'),
    items: ['3D Modeling Works', 'Visualization / Rendering Works'],
  },
  {
    title: 'Drafting Works',
    image: getServicePreview('designs/OOIO/PROJECT-H/0-COVER.jpg'),
    items: ['3D and 2D Technical Drawings'],
  },
  {
    title: 'Building Information Modeling',
    image: getServicePreview('builds/SORIANO/20251210_024402550_iOS.jpg'),
    items: [],
  },
  {
    title: 'Renovation and Home Improvement',
    image: getServicePreview('designs/OOIO/PROJECT-J/INT - LOUNGE 1.jpg'),
    items: ['Preparation of Plans and Documentations', 'Construction Drawings'],
  },
  {
    title: 'Plumbing Design Services',
    image: getServicePreview('designs/HOMELIFE/NILO/SERVICE DECK 2.png'),
    items: ['Preparation of Plans for Building Permit'],
  },
]

function TestimonialSection() {
  return (
    <section className="project-testimonials section-frame" id="testimonial" aria-labelledby="testimonial-title">
      <header className="project-testimonials__header">
        <h3 id="testimonial-title">CLIENT TESTIMONIAL</h3>
      </header>
      <div className="project-testimonials__content">
        <div className="testimonial-placeholder" role="img" aria-label="Testimonial video placeholder">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 6.5 18 12l-9 5.5z" /></svg>
        </div>
        <div className="project-testimonials__details">
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <p>
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
            nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui
            officia deserunt mollit anim id est laborum.
          </p>
        </div>
      </div>
    </section>
  )
}

const LEGAL_POLICIES = [
  {
    id: 'privacy-policy',
    label: 'PRIVACY POLICY',
    title: 'Privacy Policy',
    clauses: [
      {
        title: 'Overview & scope',
        content: <>OOIO Architectural Design Studio (OOIO, we, or us) respects the privacy of clients and visitors. This notice explains how we handle personal information shared with the studio and applies to this portfolio and related inquiries. We process personal information in accordance with the Philippine <a href="https://privacy.gov.ph/Data-Privacy-Act/" target="_blank" rel="noreferrer">Data Privacy Act of 2012 (Republic Act No. 10173)</a> and its applicable rules.</>,
      },
      {
        title: 'Information we receive',
        content: <>When you contact us by email, phone, or social channel, we receive the details you choose to share. These may include your name, email address, phone number, Instagram handle, project location, lot or floor area, and architectural brief. This portfolio currently has no inquiry form. The current site code does not run analytics or advertising scripts and does not collect viewport or page-view metrics. The hosting provider may process routine connection logs, such as IP address, browser or device details, request time, requested page, and referrer, to deliver and secure the site; its own notice governs those logs.</>,
      },
      {
        title: 'How we use information',
        content: <>We use inquiry details to respond to design and build requests, assess project feasibility, prepare fee proposals, and maintain client communications. We do not sell, rent, or trade personal information, and we do not use inquiry details for unrelated advertising.</>,
      },
      {
        title: 'Sharing & retention',
        content: <>For an active project, information may be shared with authorized structural or MEP engineers, consultants, contractors, or professional service providers only when needed to deliver the agreed scope and where permitted by law. We limit access and require appropriate confidentiality and security safeguards. We retain inquiry and project records only while needed for the engagement, applicable legal obligations, or the establishment or defense of legal claims, then securely delete or de-identify them when practicable.</>,
      },
      {
        title: 'Your rights & contact',
        content: <>Subject to the conditions and exceptions in the Act, you may ask to be informed about processing, access or correct your information, object to processing where the law allows, and request blocking, removal, or destruction when statutory grounds apply. Other rights may include lodging a complaint with the National Privacy Commission and seeking damages or data portability where provided by law. To make a request or ask a question, contact <a href="mailto:example@example.com">example@example.com</a> or <a href="tel:+639121212121">+63 912 121 2121</a>. We may ask you to verify your identity before acting on a request.</>,
      },
    ],
  },
  {
    id: 'cookie-policy',
    label: 'COOKIE POLICY',
    title: 'Cookie Policy',
    clauses: [
      {
        title: 'Cookies & browser storage',
        content: <>Cookies are small text files a website can place in your browser. Local and session storage are browser features that save small key-value records. They can support site functions, preferences, or measurement, and can be cleared through browser settings.</>,
      },
      {
        title: 'Functional state on this portfolio',
        content: <><strong>Strictly necessary / functional:</strong> The current portfolio keeps the selected Design or Build view, gallery index, and open or closed dialog state in page memory; project and policy navigation may also appear in the URL hash. The current site code does not set cookies or write these values to localStorage or sessionStorage, so gallery and dialog state reset on reload. The hosting provider may use its own technical storage for delivery or security under its own notice.</>,
      },
      {
        title: 'Analytics & managing storage',
        content: <><strong>Performance & analytics:</strong> This build does not run page-view analytics and does not use third-party advertising trackers. If OOIO enables optional analytics later, this notice will be updated to describe what is collected and how it is used; any reporting will be aggregate and non-identifying where configured. You can clear or disable cookies and browser storage in your browser settings. Doing so does not block access to this portfolio.</>,
      },
    ],
  },
  {
    id: 'terms-and-conditions',
    label: 'TERMS & CONDITIONS',
    title: 'Terms & Conditions',
    clauses: [
      {
        title: 'Acceptance of terms',
        content: <>By accessing or browsing the OOIO Architectural Design Studio website, you agree to these Terms & Conditions. If you do not agree, please stop using the site.</>,
      },
      {
        title: 'Intellectual property & copyright',
        content: <>The site's architectural works, CAD drawings, floor plans, visualizations, build photographs, project descriptions, and OOIO brand mark are protected by applicable intellectual property laws, including the Philippine <a href="https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/4371" target="_blank" rel="noreferrer">Intellectual Property Code (Republic Act No. 8293)</a>. Rights belong to OOIO or the respective credited authors and rights-holders; third-party materials remain with their owners. Unless the applicable rights-holder gives prior written permission, you may not download in bulk, scrape, reproduce, republish, commercially use, or use project-specific protected drawings or designs to construct a building. Copyright protects the work's protected expression and does not claim ownership of general ideas, methods, or styles. “Spaces We've Shaped — Design & Build” is presented as studio portfolio work; project credits identify collaborators where provided.</>,
      },
      {
        title: 'Portfolio information & no binding offer',
        content: <>Projects, area measurements, timelines, and service descriptions are presented for portfolio and general information. They may be illustrative or subject to change. Viewing this site or sending an inquiry does not create an architect-client relationship, structural warranty, or binding fee proposal. Those arise only under a formal written agreement signed by the parties.</>,
      },
      {
        title: 'Third-party platforms & liability',
        content: <>External services, including Instagram, are governed by their own terms and privacy notices. The site is provided “as is” and may be unavailable or contain errors. To the extent permitted by applicable law, OOIO disclaims warranties of uninterrupted availability and is not liable for indirect or consequential loss arising from use of the site. Nothing in these terms excludes liability that cannot lawfully be excluded.</>,
      },
      {
        title: 'Governing law',
        content: <>These Terms & Conditions are governed by the laws of the Republic of the Philippines. Disputes are subject to the jurisdiction of the competent Philippine courts, subject to mandatory legal rules.</>,
      },
    ],
  },
]

function getLegalPolicyFromHash(hash = window.location.hash) {
  return LEGAL_POLICIES.find((policy) => '#' + policy.id === hash)?.id ?? null
}

function getRouteFromHash(hash = window.location.hash) {
  const [page, slug] = hash.slice(1).split('/')
  const normalizedPage = page === 'design' ? 'designs' : page
  return ['builds', 'designs'].includes(normalizedPage)
    ? { page: normalizedPage, slug: slug || null }
    : { page: 'home', slug: null }
}

function getCategoryForPage(page) {
  if (page === 'builds') return 'build'
  if (page === 'designs') return 'design'
  return null
}

function ProjectSpecifications({ detail = false }) {
  const fields = ['Architects', 'Area', 'Year']
  if (detail) fields.push('Lead Architects')
  return (
    <dl className="project-specifications">
      {fields.map((label) => (
        <div key={label}><dt>{label}:</dt><dd>—</dd></div>
      ))}
    </dl>
  )
}

const ProjectRow = memo(function ProjectRow({ project, page, onOpen }) {
  return (
    <article className="project-row">
      <h2 className="project-row__title">{project.title}</h2>
      <div className="project-row__content">
        <div className="project-row__media">
          <ProjectGallery project={project} onOpen={onOpen} />
        </div>

        <div className="project-row__details">
          <ProjectSpecifications />
          <InteractiveHoverButton href={`#${page}/${project.slug}`} className="project-row__link">VIEW PROJECT</InteractiveHoverButton>
        </div>
      </div>
    </article>
  )
})

function getStoredTheme() {
  if (typeof window === 'undefined') return 'light'
  try {
    return window.localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function App() {
  const [theme, setTheme] = useState(getStoredTheme)
  const [route, setRoute] = useState(() => getRouteFromHash(window.location.hash))
  const [showPreloader, setShowPreloader] = useState(true)
  const [activeSection, setActiveSection] = useState('top')
  const activePage = route.page
  const routeKey = route.slug ? `${route.page}/${route.slug}` : route.page
  const [activeImageIndexes, setActiveImageIndexes] = useState({})
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lightboxProjectId, setLightboxProjectId] = useState(null)
  const [activePolicy, setActivePolicy] = useState(() => getLegalPolicyFromHash())
  const galleryDialogRef = useRef(null)
  const galleryTriggerRef = useRef(null)
  const galleryCloseButtonRef = useRef(null)
  const legalReaderRef = useRef(null)
  const legalCloseButtonRef = useRef(null)
  const legalReturnStateRef = useRef(null)
  const lenisRef = useRef(null)
  const isLegalReaderOpen = activePolicy !== null
  const lightboxProject = PROJECTS.find((project) => project.id === lightboxProjectId)
  const lightboxImageIndex = lightboxProject
    ? activeImageIndexes[lightboxProject.id] ?? 0
    : 0
  const lightboxImage = lightboxProject?.images[lightboxImageIndex]
  const activeLegalDocument = LEGAL_POLICIES.find((policy) => policy.id === activePolicy)

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis
    let frameId = null
    let removeVirtualScrollListener

    const destroy = () => {
      if (frameId !== null) cancelAnimationFrame(frameId)
      removeVirtualScrollListener?.()
      lenis?.destroy()
      if (lenisRef.current === lenis) lenisRef.current = null
      frameId = null
      lenis = null
    }

    const initialize = () => {
      if (motionPreference.matches || activePage === 'home' || isLightboxOpen || isLegalReaderOpen) return

      lenis = new Lenis({ lerp: 0.1, smoothTouch: false })
      lenisRef.current = lenis

      const render = (time) => {
        lenis.raf(time)
        frameId = lenis.animate.isRunning ? requestAnimationFrame(render) : null
      }

      removeVirtualScrollListener = lenis.virtualScroll.on('scroll', () => {
        if (frameId === null && lenis.animate.isRunning) {
          frameId = requestAnimationFrame(render)
        }
      })
    }

    const handleMotionPreferenceChange = () => {
      destroy()
      initialize()
    }

    initialize()
    motionPreference.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      motionPreference.removeEventListener('change', handleMotionPreferenceChange)
      destroy()
    }
  }, [activePage, isLightboxOpen, isLegalReaderOpen])

  const setProjectImageIndex = useCallback((projectId, imageIndex) => {
    setActiveImageIndexes((indexes) => ({ ...indexes, [projectId]: imageIndex }))
  }, [])

  const openProjectGallery = useCallback((projectId, imageIndex = 0, trigger) => {
    galleryTriggerRef.current = trigger ?? document.activeElement
    setProjectImageIndex(projectId, imageIndex)
    setLightboxProjectId(projectId)
    setIsLightboxOpen(true)
  }, [setProjectImageIndex])

  const openLegalPolicy = (event, policyId) => {
    event.preventDefault()

    if (!activePolicy) {
      legalReturnStateRef.current = {
        hash: window.location.hash,
        historyState: window.history.state,
        activeImageIndexes,
      }
    }

    const returnState = legalReturnStateRef.current
    window.history.pushState(
      {
        legalReader: true,
        returnHash: returnState.hash,
        returnState: returnState.historyState,
        returnImageIndexes: returnState.activeImageIndexes,
      },
      '',
      '#' + policyId,
    )
    setActivePolicy(policyId)
  }

  const switchLegalPolicy = (policyId) => {
    const currentState = window.history.state
    window.history.replaceState(
      currentState?.legalReader ? currentState : null,
      '',
      '#' + policyId,
    )
    setActivePolicy(policyId)
    if (legalReaderRef.current) legalReaderRef.current.scrollTop = 0
  }

  const closeLegalPolicy = () => {
    const currentState = window.history.state
    const returnState = legalReturnStateRef.current || {
      hash: currentState?.returnHash || '',
      historyState: currentState?.returnState ?? null,
      activeImageIndexes: currentState?.returnImageIndexes ?? {},
    }

    setActivePolicy(null)
    if (currentState?.legalReader) {
      window.history.back()
      return
    }

    window.history.replaceState(
      returnState.historyState,
      '',
      window.location.pathname + window.location.search + returnState.hash,
    )
    setRoute(getRouteFromHash(returnState.hash))
    setActiveImageIndexes(returnState.activeImageIndexes)
    legalReturnStateRef.current = null
  }

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      setRoute(getRouteFromHash(hash))
      setActivePolicy(getLegalPolicyFromHash())
      setIsLightboxOpen(false)
      setLightboxProjectId(null)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    const handlePopState = (event) => {
      const policyId = getLegalPolicyFromHash()
      setActivePolicy(policyId)

      if (policyId) {
        legalReturnStateRef.current = event.state?.legalReader
          ? {
              hash: event.state.returnHash,
              historyState: event.state.returnState,
              activeImageIndexes: event.state.returnImageIndexes ?? {},
            }
          : null
      } else {
        const returnImageIndexes = legalReturnStateRef.current?.activeImageIndexes
        legalReturnStateRef.current = null
        setRoute(getRouteFromHash(window.location.hash))
        if (returnImageIndexes) setActiveImageIndexes(returnImageIndexes)
        setIsLightboxOpen(false)
        setLightboxProjectId(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!isLegalReaderOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isLegalReaderOpen])

  useEffect(() => {
    const dialog = legalReaderRef.current

    if (isLegalReaderOpen && dialog && !dialog.open) {
      dialog.showModal()
      legalCloseButtonRef.current?.focus()
    } else if (!isLegalReaderOpen && dialog?.open) {
      dialog.close()
    }
  }, [isLegalReaderOpen])

  useEffect(() => {
    if (isLegalReaderOpen && legalReaderRef.current) {
      legalReaderRef.current.scrollTop = 0
    }
  }, [activePolicy, isLegalReaderOpen])

  useEffect(() => {
    const dialog = galleryDialogRef.current

    if (isLightboxOpen && dialog && !dialog.open) {
      dialog.showModal()
      galleryCloseButtonRef.current?.focus()
    } else if (!isLightboxOpen && dialog?.open) {
      dialog.close()
    }
  }, [isLightboxOpen])

  const lightboxImageCount = lightboxProject?.images.length ?? 0
  function stepGallery(direction) {
    if (!lightboxProjectId || lightboxImageCount < 2) return
    if (document.activeElement?.closest('.gallery-viewer')) {
      const side = direction < 0 ? 'previous' : 'next'
      galleryDialogRef.current?.querySelector(`.gallery-lightbox__navigation--${side}`)?.focus()
    }
    setActiveImageIndexes((indexes) => ({
      ...indexes,
      [lightboxProjectId]: ((indexes[lightboxProjectId] ?? 0) + direction + lightboxImageCount) % lightboxImageCount,
    }))
  }

  const category = getCategoryForPage(activePage)
  const categoryProjects = category
    ? PROJECTS.filter((project) => project.category === category)
    : []
  const activeProject = route.slug
    ? categoryProjects.find((project) => project.slug === route.slug)
    : null
  const projectDetails = activeProject ? PROJECT_DETAILS[activeProject.slug] : undefined
  const handlePreloaderComplete = () => {
    setShowPreloader(false)
  }
  const legalFooter = (
    <footer className="site-footer section-frame">
      <p className="site-footer__copyright">OOIO © 2026</p>
      <ul className="site-footer__policies">
        {LEGAL_POLICIES.map((policy) => (
          <li key={policy.id}>
            <a href={'#' + policy.id} onClick={(event) => openLegalPolicy(event, policy.id)}>
              {policy.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {showPreloader && (
        <div className="site-preloader" aria-label="OOIO loading animation" role="status" aria-live="polite">
          <GlassIconReveal
            logo={theme === 'dark' ? '/logo-dark.jpg' : '/logo.jpg'}
            look={theme}
            background={theme === 'dark' ? '#242424' : '#f1f1f1'}
            plateColor={theme === 'dark' ? '#242424' : '#f1f1f1'}
            originalColors
            loop={false}
            showFallback={false}
            tileSize={320}
            logoScale={1.05}
            tuning={{ present: 1.4, glide: 1.3, bounce: 0.25 }}
            onComplete={handlePreloaderComplete}
            label="OOIO Architectural Design Studio"
            className="site-preloader__mark"
          />
        </div>
      )}

      <NavMenu
        theme={theme}
        onThemeChange={setTheme}
        showThemeToggle={!isLightboxOpen && !isLegalReaderOpen}
        activeSection={activePage === 'home' ? activeSection : null}
      />

      <ChessGridTransition
        transitionKey={routeKey}
        color="var(--color-ink)"
        onCover={() => {
          if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true })
          else window.scrollTo({ top: 0, behavior: 'auto' })
        }}
        onComplete={() => {
          const section = window.location.hash.slice(1)
          if (['top', 'about', 'services', 'projects', 'team', 'contact'].includes(section)) {
            if (document.querySelector('.presentation')) window.dispatchEvent(new Event('presentation:navigate'))
            else document.getElementById(section)?.scrollIntoView()
          }
        }}
      >
      {activePage === 'home' ? (
        <>
          <PresentationScroll enabled={!showPreloader} onSectionChange={setActiveSection}>
            <HomeHero />

            <section className="about section-frame" id="about" aria-labelledby="about-title">
              <h1 className="about__title" id="about-title">ABOUT US</h1>
              <div className="about__grid">
                <figure className="about__logo-frame">
                  <img className="about__logo" src="/logo-transparent.png" alt="OOIO Architectural Design Studio logo" loading="lazy" decoding="async" />
                </figure>
                <div className="about__mission">
                  <h2>Our Mission</h2>
                  <p>
                    At OOIO Architectural Design Studio, we believe great architecture is the result of
                    shared vision and creative collaboration. Our mission is to partner with our clients
                    in transforming ideas into exceptional spaces, guided by innovation, technical
                    expertise, and a commitment to the highest standards of professional practice.
                  </p>
                  <h2>Our Vision</h2>
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in
                    reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                  </p>
                </div>
              </div>
              <section className="philosophy" id="philosophy" aria-label="Studio philosophy">
                <p className="philosophy__divider">Every design solution begins with <em>collaboration</em>.</p>
              </section>
            </section>

            <section className="services section-frame" id="services" aria-labelledby="services-title">
              <header className="services__heading">
                <h2 id="services-title">SERVICES</h2>
              </header>
              <RapidImageHoverMenu items={SERVICES} />
            </section>

            <section className="projects section-frame" id="projects" aria-labelledby="projects-title">
              <header className="projects__heading">
                <h2 id="projects-title">PROJECTS</h2>
              </header>

              <DisclosureGallery />
            </section>

            <TestimonialSection />

            <TeamSection />

            <section className="contact" id="contact" aria-labelledby="contact-title">
              <div className="contact__inner section-frame">
                <h2 id="contact-title">REACH OUT.</h2>
                <address className="contact__rows">
                  <a className="contact-row" href="https://www.instagram.com/ooio/">
                    <span className="contact-row__label">INSTAGRAM</span><span className="contact-row__value">OOIO</span>
                  </a>
                  <a className="contact-row" href="tel:+639121212121">
                    <span className="contact-row__label">PHONE NUMBER</span><span className="contact-row__value">+63 912 121 2121</span>
                  </a>
                  <a className="contact-row" href="mailto:example@example.com">
                    <span className="contact-row__label">EMAIL</span><span className="contact-row__value">example@example.com</span>
                  </a>
                </address>
              </div>
              {legalFooter}
            </section>
          </PresentationScroll>
        </>
      ) : (
        <>
          <div className="project-page__controls page-frame">
            {activeProject ? (
              <InteractiveHoverButton href={`#${activePage}`} className="project-page__back">
                BACK TO {activePage.toUpperCase()}
              </InteractiveHoverButton>
            ) : (
              <div className="project-page__nav">
                <InteractiveHoverButton href="#" className="project-page__back">BACK TO HOME</InteractiveHoverButton>
                <nav className="project-page__category-switcher" aria-label="Project categories">
                  <a href="#builds" aria-current={activePage === 'builds' ? 'page' : undefined}>BUILDS</a>
                  <span aria-hidden="true">|</span>
                  <a href="#designs" aria-current={activePage === 'designs' ? 'page' : undefined}>DESIGNS</a>
                </nav>
              </div>
            )}
          </div>

          <main className={`project-page section-frame${activeProject ? ' project-case' : ''}`} id="main-content">
            {activeProject ? (
              <>
                <header className="project-case__header">
                  <nav className="project-showcase__breadcrumb" aria-label="Breadcrumb">
                    <a href="#projects">SPACES WE'VE SHAPED</a>
                    <span aria-hidden="true"> / </span>
                    <a href={`#${activePage}`}>{activePage.toUpperCase()}</a>
                    <span aria-hidden="true"> / </span>
                    <span aria-current="page">PROJECT {String(categoryProjects.indexOf(activeProject) + 1).padStart(2, '0')}</span>
                  </nav>
                  <h1>{activeProject.title}</h1>
                  {projectDetails?.overview && <p className="project-case__overview">{projectDetails.overview}</p>}
                </header>

                <section className="project-case__hero" aria-label="Featured project image">
                  <ProjectGallery project={activeProject} onOpen={openProjectGallery} heroOnly />
                </section>
                <section className="project-case__details" aria-labelledby="project-information-title">
                  <h2 id="project-information-title">Project information</h2>
                  <ProjectSpecifications detail />
                </section>
                <ProjectEditorial project={activeProject} content={projectDetails} onOpen={openProjectGallery} />
                <section className="project-case__gallery" aria-labelledby="project-gallery-title">
                  <h2 id="project-gallery-title">Project gallery</h2>
                  <ProjectGallery project={activeProject} onOpen={openProjectGallery} detail />
                  {projectDetails?.photographCredits && <p className="project-caption">Photograph: {projectDetails.photographCredits}</p>}
                </section>
              </>
            ) : (
              <section className="project-feed" aria-labelledby="project-category-title">
                <h1 className="project-showcase__breadcrumb" id="project-category-title">
                  SPACES WE'VE SHAPED / {activePage.toUpperCase()}
                </h1>

                <div className="project-feed__list">
                  {categoryProjects.map((project) => (
                    <ProjectRow key={project.id} project={project} page={activePage} onOpen={openProjectGallery} />
                  ))}
                </div>
              </section>
            )}

            <dialog
              className="gallery-lightbox"
              data-lenis-prevent
              ref={galleryDialogRef}
              aria-labelledby="gallery-lightbox-title"
              onClose={() => {
                setIsLightboxOpen(false)
                if (galleryTriggerRef.current?.isConnected) galleryTriggerRef.current.focus({ preventScroll: true })
                galleryTriggerRef.current = null
              }}
              onCancel={() => setIsLightboxOpen(false)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                  event.preventDefault()
                  stepGallery(event.key === 'ArrowLeft' ? -1 : 1)
                }
              }}
              onClick={(event) => {
                if (event.target === galleryDialogRef.current) galleryDialogRef.current?.close()
              }}
            >
              {lightboxProject && (
                <div className="gallery-lightbox__inner">
                  <div className="gallery-lightbox__header">
                    <div className="gallery-lightbox__heading">
                      <h2 id="gallery-lightbox-title">{lightboxProject.title}</h2>
                      <p>© OOIO Architectural Design Studio</p>
                      <p className="gallery-lightbox__counter" aria-live="polite" aria-atomic="true">
                        {lightboxImageIndex + 1} / {lightboxProject.images.length}
                      </p>
                    </div>
                    <button className="gallery-lightbox__close" ref={galleryCloseButtonRef} type="button" aria-label="Close image viewer" onClick={() => galleryDialogRef.current?.close()}>
                      <img src={exitIcon} alt="" />
                    </button>
                  </div>
                  {lightboxImageCount > 1 && <button
                    className="gallery-lightbox__navigation gallery-lightbox__navigation--previous"
                    type="button"
                    aria-label="Previous image"
                    onClick={() => stepGallery(-1)}
                  >
                    <img className="gallery-lightbox__navigation-icon--previous" src={nextIcon} alt="" />
                  </button>}
                  {isLightboxOpen && (
                    <GalleryImageViewer
                      key={`${lightboxProject.id}/${lightboxImageIndex}`}
                      src={lightboxImage.viewerSrc ?? lightboxImage.src}
                      alt={PROJECT_DETAILS[lightboxProject.slug]?.images?.[lightboxImage.path]?.alt
                        ?? `${lightboxProject.name}, image ${lightboxImageIndex + 1}`}
                      onSwipe={stepGallery}
                    />
                  )}
                  {lightboxImageCount > 1 && <button
                    className="gallery-lightbox__navigation gallery-lightbox__navigation--next"
                    type="button"
                    aria-label="Next image"
                    onClick={() => stepGallery(1)}
                  >
                    <img src={nextIcon} alt="" />
                  </button>}
                  <div className="gallery-lightbox__footer">
                    <div className="gallery-lightbox__tags" aria-label="Image details">
                      {getProjectImageTags(lightboxProject, lightboxImage).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </dialog>
          </main>
          {legalFooter}
        </>
      )}
      </ChessGridTransition>


      <dialog
        className="legal-reader"
        data-lenis-prevent
        ref={legalReaderRef}
        aria-modal="true"
        aria-labelledby="legal-reader-title"
        onCancel={(event) => {
          event.preventDefault()
          closeLegalPolicy()
        }}
        onClose={() => {
          setActivePolicy(null)
        }}
        onClick={(event) => {
          if (event.target === legalReaderRef.current) closeLegalPolicy()
        }}
      >
        {activeLegalDocument && (
          <>
            <header className="legal-reader__topbar">
              <AnimatedThemeToggler theme={theme} onThemeChange={setTheme} />
              <nav className="legal-reader__tabs" aria-label="Legal documents" role="group">
                {LEGAL_POLICIES.map((policy, index) => (
                  <div className="legal-reader__tab-group" key={policy.id}>
                    <button
                      className={activePolicy === policy.id ? 'is-active' : ''}
                      type="button"
                      aria-pressed={activePolicy === policy.id}
                      onClick={() => switchLegalPolicy(policy.id)}
                    >
                      {policy.label}
                    </button>
                    {index < LEGAL_POLICIES.length - 1 && <span aria-hidden="true">|</span>}
                  </div>
                ))}
              </nav>
              <button
                className="legal-reader__close"
                ref={legalCloseButtonRef}
                type="button"
                onClick={closeLegalPolicy}
              >
                CLOSE [ESC]
              </button>
            </header>

            <article className="legal-reader__content">
              <h2 id="legal-reader-title">{activeLegalDocument.title}</h2>
              <p className="legal-reader__effective">Effective 2026</p>
              <ol className="legal-clauses">
                {activeLegalDocument.clauses.map((clause, index) => (
                  <li key={clause.title}>
                    <span className="legal-clause__number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <div>
                      <h3>{clause.title}</h3>
                      <p>{clause.content}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="legal-reader__contact">
                OOIO Architectural Design Studio · <a href="mailto:example@example.com">example@example.com</a> ·{' '}
                <a href="tel:+639121212121">+63 912 121 2121</a>
              </p>
            </article>
          </>
        )}
      </dialog>
    </>
  )
}

export default App

