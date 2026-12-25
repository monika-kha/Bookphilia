interface SectionPageProps {
  title: string
  description: string
}

export default function SectionPage({
  title,
  description,
}: SectionPageProps) {
  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <span className="welcome-label">BOOKPHILIA</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </section>
    </div>
  )
}