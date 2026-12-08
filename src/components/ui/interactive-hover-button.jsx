export function InteractiveHoverButton({ children, className = '', href, type = 'button', ...props }) {
  const Element = href ? 'a' : 'button'

  return (
    <Element
      className={`interactive-hover-button${className ? ` ${className}` : ''}`}
      {...(href ? { href } : { type })}
      {...props}
    >
      <span className="interactive-hover-button__content">
        <span className="interactive-hover-button__dot" aria-hidden="true" />
        <span className="interactive-hover-button__label">{children}</span>
      </span>
      <span className="interactive-hover-button__alternate" aria-hidden="true">
        {children}
      </span>
    </Element>
  )
}
