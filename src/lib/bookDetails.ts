
import { supabase } from './supabase'
import type { Book } from './books'
import type { Author, Genre } from './catalogueMetadata'

export interface BookAuthor {
  author_id: string
  author_role: 'author' | 'editor' | 'translator' | 'illustrator'
  display_order: number
  author: Author
}

export interface BookGenre {
  genre_id: string
  genre: Genre
}

export interface BookDetails {
  book: Book
  authors: BookAuthor[]
  genres: BookGenre[]
}

export async function getBookDetails(
  bookId: string,
): Promise<BookDetails> {
  const [bookResult, authorResult, genreResult] = await Promise.all([
    supabase
      .from('books')
      .select('*')
      .eq('id', bookId)
      .single(),

    supabase
      .from('book_authors')
      .select(`
        author_id,
        author_role,
        display_order,
        author:authors (
          id,
          name,
          biography,
          photo_url,
          created_at
        )
      `)
      .eq('book_id', bookId)
      .order('display_order', { ascending: true }),

    supabase
      .from('book_genres')
      .select(`
        genre_id,
        genre:genres (
          id,
          name,
          description,
          created_at
        )
      `)
      .eq('book_id', bookId),
  ])

  if (bookResult.error) {
    throw new Error(`Failed to fetch book: ${bookResult.error.message}`)
  }

  if (authorResult.error) {
    throw new Error(`Failed to fetch book authors: ${authorResult.error.message}`)
  }

  if (genreResult.error) {
    throw new Error(`Failed to fetch book genres: ${genreResult.error.message}`)
  }

  return {
    book: bookResult.data as Book,
    authors: (authorResult.data ?? []) as unknown as BookAuthor[],
    genres: (genreResult.data ?? []) as unknown as BookGenre[],
  }
}
