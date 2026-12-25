
import { useEffect, useState } from 'react'
import {
  BookOpen,
  Search,
  Plus,
  Check,
  RefreshCw,
} from 'lucide-react'
import { searchBooks } from '../lib/bookSearch'
import { getGenres, type Genre } from '../lib/catalogueMetadata'
import { addBookToShelf } from '../lib/bookshelf'
import type { Book } from '../lib/books'

export default function Explore() {
  const [books, setBooks] = useState<Book[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addingBook, setAddingBook] = useState<string | null>(null)
  const [addedBooks, setAddedBooks] = useState<Set<string>>(new Set())
  const [actionMessage, setActionMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadGenres() {
      try {
        const data = await getGenres()
        if (active) setGenres(data)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load genres.',
          )
        }
      }
    }

    void loadGenres()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true)
        setError(null)

        const data = await searchBooks({
          searchTerm,
          genreId: selectedGenre || undefined,
          limit: 30,
        })

        if (active) setBooks(data)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load books.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [searchTerm, selectedGenre])

  async function handleAddBook(bookId: string) {
    try {
      setAddingBook(bookId)
      setActionMessage('')

      await addBookToShelf(bookId)

      setAddedBooks((previous) => new Set(previous).add(bookId))
      setActionMessage('Book added to your bookshelf.')
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : 'Unable to add this book.',
      )
    } finally {
      setAddingBook(null)
    }
  }

  return (
    <div className="dashboard-content explore-page">
      <section className="welcome-section">
        <div>
          <span className="welcome-label">DISCOVER YOUR NEXT READ</span>
          <h1>Explore Books</h1>
          <p>Find books, explore genres and build your personal collection.</p>
        </div>
      </section>

      <section className="explore-toolbar">
        <div className="explore-search">
          <Search size={19} />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search books by title..."
            aria-label="Search books by title"
          />
        </div>

        <select
          className="explore-filter"
          value={selectedGenre}
          onChange={(event) => setSelectedGenre(event.target.value)}
          aria-label="Filter books by genre"
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </section>

      {actionMessage && (
        <p className="explore-message" role="status">
          {actionMessage}
        </p>
      )}

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Book Catalogue</h2>
            <p>
              {loading
                ? 'Finding books...'
                : `${books.length} books found`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="explore-state">
            <RefreshCw size={24} />
            <p>Loading books...</p>
          </div>
        ) : error ? (
          <div className="explore-state explore-error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm((value) => value)
                setSelectedGenre((value) => value)
              }}
            >
              Try again
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="explore-state">
            <BookOpen size={32} />
            <h3>No books found</h3>
            <p>Try another title or choose a different genre.</p>
          </div>
        ) : (
          <div className="explore-grid">
            {books.map((book) => (
              <article className="explore-book-card" key={book.id}>
                <div className="explore-book-cover">
                  {book.cover_image_url ? (
                    <img
                      src={book.cover_image_url}
                      alt={`Cover of ${book.title}`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="explore-cover-placeholder">
                      <BookOpen size={38} />
                      <span>{book.title}</span>
                    </div>
                  )}
                </div>

                <div className="explore-book-details">
                  <h3>{book.title}</h3>
                  <p>
                    {book.publisher || 'Publisher unavailable'}
                  </p>
                  <span className="explore-book-meta">
                    {book.publication_year ?? 'Year unknown'}
                    {' · '}
                    {book.language_code.toUpperCase()}
                  </span>

                  <button
                    type="button"
                    className="explore-add-button"
                    disabled={addingBook === book.id || addedBooks.has(book.id)}
                    onClick={() => void handleAddBook(book.id)}
                  >
                    {addedBooks.has(book.id) ? (
                      <>
                        <Check size={16} /> Added
                      </>
                    ) : addingBook === book.id ? (
                      'Adding...'
                    ) : (
                      <>
                        <Plus size={16} /> Add to Bookshelf
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
