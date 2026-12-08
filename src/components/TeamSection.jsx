import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import ArchitectProfile from './ArchitectProfile'
import { InteractiveHoverButton } from './ui/interactive-hover-button'
import './TeamSection.css'

const leadArchitects = [
  {
    id: 'lead-architect-01',
    name: 'Lead Architect 01',
    role: 'Principal Architect — Spatial Design & Masterplanning',
    biography: 'Biography to be added.',
    description: 'Professional background and design approach to be added.',
    cardImage: null,
    portraitImage: null,
    cvUrl: null,
  },
  {
    id: 'lead-architect-02',
    name: 'Lead Architect 02',
    role: 'Principal Architect — Architecture & Project Delivery',
    mediaSide: 'left',
    biography: 'Biography to be added.',
    description: 'Professional background and design approach to be added.',
    cardImage: null,
    portraitImage: null,
    cvUrl: null,
  },
]

function TeamCard({ person, level, onOpen }) {
  const isLead = level === 'lead'

  return (
    <article className={`team-card team-card--${level}`} aria-labelledby={person.id}>
      <div className="team-card__portrait">
        {person.cardImage ? (
          <img src={person.cardImage} alt="" loading="lazy" style={{ objectPosition: person.imagePosition }} />
        ) : isLead ? (
          <span className="team-card__placeholder" role="img" aria-label={`${person.name} portrait pending`}>
            Portrait forthcoming
          </span>
        ) : null}
        {isLead && (
          <InteractiveHoverButton
            className="team-card__open"
            aria-label={`View profile for ${person.name}`}
            onClick={(event) => onOpen(person, event)}
          >
            View Profile
          </InteractiveHoverButton>
        )}
      </div>
      <div className="team-card__info">
        <h3 id={person.id}>{person.name}</h3>
        <p>{person.role}</p>
      </div>
    </article>
  )
}

export default function TeamSection() {
  const [activeProfile, setActiveProfile] = useState(null)
  const closeProfile = useCallback(() => setActiveProfile(null), [])

  const openProfile = (architect, event) => {
    const portrait = event.currentTarget.closest('.team-card').querySelector('.team-card__portrait')
    const { left, top, width, height } = portrait.getBoundingClientRect()
    setActiveProfile({ architect, sourceRect: { left, top, width, height }, trigger: event.currentTarget })
  }

  return (
    <>
      <section className="team" id="team" aria-labelledby="team-title">
        <div className="section-frame">
          <header className="team__header">
            <h2 id="team-title">Behind the Lines</h2>
            <p>The architects, spatial thinkers, and builders.</p>
            <div className="team__group-photo" role="img" aria-label="OOIO group photograph pending">
              <span>Group portrait forthcoming</span>
            </div>
          </header>

          <div className="team__lead-section">
            <h3 className="team__lead-heading">Lead Architects</h3>
            <div className="team__lead-grid">
              {leadArchitects.map((person) => (
                <TeamCard key={person.id} person={person} level="lead" onOpen={openProfile} />
              ))}
            </div>
          </div>

        </div>
      </section>

      {activeProfile && createPortal(
        <ArchitectProfile {...activeProfile} onClose={closeProfile} />,
        document.body,
      )}
    </>
  )
}
