
import { supabase } from './supabase'

export interface Book {
  id: string
  title: string
  subtitle: string | null
  description: string | null
  isbn_10: string | null
  isbn_13: string | null
  publisher: string | null
  publication_year: number | null
  language_code: string
  page_count: number | null
  cover_image_url: string | null
  created_at: string
  updated_at: string
}

const BOOK_FIELDS = `
  id,
  title,
  subtitle,
  description,
  isbn_10,
  isbn_13,
  publisher,
  publication_year,
  language_code,
  page_count,
  cover_image_url,
  created_at,
  updated_at
`

export async function getBooks(searchTerm?: string): Promise<Book[]> {
  let query = supabase
    .from('books')
    .select(BOOK_FIELDS)
    .order('title', { ascending: true })
    .limit(50)

  const search = searchTerm?.trim()

  if (search) {
    query = query.ilike('title', `%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to fetch books: ${error.message}`)
  }

  return (data ?? []) as Book[]
}

export async function getBookById(bookId: string): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_FIELDS)
    .eq('id', bookId)
    .single()

  if (error) {
    throw new Error(`Failed to fetch book: ${error.message}`)
  }

  return data as Book
}
