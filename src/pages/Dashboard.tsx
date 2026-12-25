
import { useEffect, useState } from 'react'
import {
  BookOpen,
  Clock3,
  Flame,
  Target,
  ArrowRight,
  Play,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getDashboardData, type DashboardData } from '../lib/dashboard'

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError(null)

        const data = await getDashboardData()

        if (active) {
          setDashboard(data)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your dashboard.',
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadDashboard()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="dashboard-content">
        <p>Loading your reading dashboard...</p>
      </div>
    )
  }

  if (error || !dashboard) {
    return (
      <div className="dashboard-content">
        <section className="welcome-section">
          <div>
            <h1>Unable to load your dashboard</h1>
            <p>{error ?? 'Please try again.'}</p>
          </div>
          <button
            type="button"
            className="explore-button"
            onClick={() => window.location.reload()}
          >
            Retry <ArrowRight size={17} />
          </button>
        </section>
      </div>
    )
  }

  const { summary, currentlyReading, activeGoals } = dashboard

  const booksReadGoal = activeGoals.find(
    (goal) => goal.goal_type === 'books' && goal.period === 'yearly',
  )

  const goalTarget = booksReadGoal?.target_value ?? 0
  const goalProgress = goalTarget > 0
    ? Math.min(100, Math.round((summary.completedBooks / goalTarget) * 100))
    : 0

  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <span className="welcome-label">YOUR READING SPACE</span>
          <h1>Welcome back, Reader!</h1>
          <p>Every book opens a new world. Continue where you left off.</p>
        </div>

        <Link to="/explore" className="explore-button">
          Explore Books <ArrowRight size={17} />
        </Link>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <BookOpen size={21} />
          </div>
          <div>
            <p>Books Read</p>
            <h2>{summary.completedBooks}</h2>
            <span>Completed books</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Reading Hours</p>
            <h2>{(summary.totalReadingMinutes / 60).toFixed(1)}</h2>
            <span>Total time spent</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Flame size={21} />
          </div>
          <div>
            <p>Day Streak</p>
            <h2>{summary.currentStreak} Days</h2>
            <span>Keep the habit alive</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Target size={21} />
          </div>
          <div>
            <p>Reading Goal</p>
            <h2>
              {goalTarget > 0
                ? `${summary.completedBooks} / ${goalTarget}`
                : 'Not set'}
            </h2>
            <span>
              {goalTarget > 0
                ? `${goalProgress}% of yearly goal`
                : 'Create a yearly book goal'}
            </span>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Continue Reading</h2>
            <p>Pick up where you left off.</p>
          </div>
          <Link to="/bookshelf" className="text-link">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {currentlyReading.length === 0 ? (
          <p>No books in progress. Add a book to your bookshelf to get started.</p>
        ) : (
          <div className="reading-grid">
            {currentlyReading.map((shelfBook) => {
              const book = shelfBook.book
              const totalPages = book.page_count ?? 0
              const currentPage = shelfBook.current_page
              const progress = totalPages > 0
                ? Math.min(100, Math.round((currentPage / totalPages) * 100))
                : 0

              return (
                <article className="reading-card" key={shelfBook.id}>
                  <div className="book-cover cover-purple">
                    {book.cover_image_url ? (
                      <img
                        src={book.cover_image_url}
                        alt={`Cover of ${book.title}`}
                      />
                    ) : (
                      <>
                        <BookOpen size={34} />
                        <span>{book.title}</span>
                      </>
                    )}
                  </div>

                  <div className="reading-details">
                    <div>
                      <h3>{book.title}</h3>
                      <p>
                        {book.publisher ?? 'Unknown publisher'}
                      </p>
                    </div>

                    <div className="progress-label">
                      <span>Reading progress</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="reading-footer">
                      <span>
                        Page {currentPage} of {totalPages || 'Unknown'}
                      </span>
                      <Link
                        to="/bookshelf"
                        className="read-button"
                        aria-label={`Continue reading ${book.title}`}
                      >
                        <Play size={15} fill="currentColor" />
                        Continue
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="dashboard-section recommendations-section">
        <div className="section-heading">
          <div>
            <h2>Your Reading Activity</h2>
            <p>A summary of your recent reading activity.</p>
          </div>
          <Link to="/history" className="text-link">
            View history <ArrowRight size={16} />
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen size={21} />
            </div>
            <div>
              <p>Total Pages</p>
              <h2>{summary.totalPagesRead}</h2>
              <span>Pages read in recorded sessions</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <Clock3 size={21} />
            </div>
            <div>
              <p>Reading Sessions</p>
              <h2>{dashboard.analytics.totalSessions}</h2>
              <span>Recorded sessions</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Target size={21} />
            </div>
            <div>
              <p>Books on Shelf</p>
              <h2>{summary.totalBooks}</h2>
              <span>Across all reading statuses</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Flame size={21} />
            </div>
            <div>
              <p>Longest Streak</p>
              <h2>{summary.longestStreak} Days</h2>
              <span>Your personal best</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
