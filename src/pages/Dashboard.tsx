import {
  BookOpen,
  Clock3,
  Flame,
  Target,
  ArrowRight,
  Play,
  Star,
} from 'lucide-react'

const readingBooks = [
  {
    id: 1,
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self Improvement',
    progress: 68,
    color: 'cover-purple',
    currentPage: 174,
    totalPages: 256,
  },
  {
    id: 2,
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    progress: 42,
    color: 'cover-green',
    currentPage: 96,
    totalPages: 228,
  },
]

const recommendedBooks = [
  {
    id: 1,
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    category: 'Fiction',
    rating: '4.8',
    color: 'cover-orange',
  },
  {
    id: 2,
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'Productivity',
    rating: '4.7',
    color: 'cover-blue',
  },
  {
    id: 3,
    title: 'Ikigai',
    author: 'Héctor García',
    category: 'Lifestyle',
    rating: '4.6',
    color: 'cover-pink',
  },
  {
    id: 4,
    title: 'Think Like a Monk',
    author: 'Jay Shetty',
    category: 'Self Growth',
    rating: '4.7',
    color: 'cover-gold',
  },
]

export default function Dashboard() {
  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <span className="welcome-label">YOUR READING SPACE</span>
          <h1>Welcome back, Reader!</h1>
          <p>
            Every book opens a new world. Continue where you left off.
          </p>
        </div>

        <button type="button" className="explore-button">
          Explore Books <ArrowRight size={17} />
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <BookOpen size={21} />
          </div>
          <div>
            <p>Books Read</p>
            <h2>12</h2>
            <span>Lifetime reading</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Reading Hours</p>
            <h2>48.5</h2>
            <span>Total time spent</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Flame size={21} />
          </div>
          <div>
            <p>Day Streak</p>
            <h2>7 Days</h2>
            <span>Keep the habit alive</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Target size={21} />
          </div>
          <div>
            <p>Reading Goal</p>
            <h2>12 / 20</h2>
            <span>Books this year</span>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Continue Reading</h2>
            <p>Pick up where you left off.</p>
          </div>
          <button type="button" className="text-link">
            View all <ArrowRight size={16} />
          </button>
        </div>

        <div className="reading-grid">
          {readingBooks.map((book) => (
            <article className="reading-card" key={book.id}>
              <div className={`book-cover ${book.color}`}>
                <BookOpen size={34} />
                <span>{book.title}</span>
              </div>

              <div className="reading-details">
                <div>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                </div>

                <div className="progress-label">
                  <span>Reading progress</span>
                  <strong>{book.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${book.progress}%` }}
                  />
                </div>

                <div className="reading-footer">
                  <span>
                    Page {book.currentPage} of {book.totalPages}
                  </span>
                  <button
                    type="button"
                    className="read-button"
                    aria-label={`Continue reading ${book.title}`}
                  >
                    <Play size={15} fill="currentColor" />
                    Continue
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section recommendations-section">
        <div className="section-heading">
          <div>
            <h2>Recommended for You</h2>
            <p>Discover something worth reading.</p>
          </div>
          <button type="button" className="text-link">
            Explore all <ArrowRight size={16} />
          </button>
        </div>

        <div className="recommendation-grid">
          {recommendedBooks.map((book) => (
            <article className="recommendation-card" key={book.id}>
              <div className={`recommendation-cover ${book.color}`}>
                <BookOpen size={35} />
                <span>{book.title}</span>
              </div>

              <div className="recommendation-details">
                <span className="book-category">{book.category}</span>
                <h3>{book.title}</h3>
                <p>{book.author}</p>

                <div className="rating">
                  <Star size={15} fill="currentColor" />
                  <strong>{book.rating}</strong>
                  <span>Community rating</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}