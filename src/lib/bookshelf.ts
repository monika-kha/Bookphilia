
import { supabase } from './supabase'
import type { Book } from './books'

export type ReadingStatus =
  | 'want_to_read'
  | 'currently_reading'
  | 'completed'
  | 'paused'
  | 'abandoned'

export interface ShelfBook {
  id: string
  user_id: string
  book_id: string
  status: ReadingStatus
  current_page: number
  started_at: string | null
  completed_at: string | null
  added_at: string
  updated_at: string
  book: Book
}

const SHELF_FIELDS = `
  id,
  user_id,
  book_id,
  status,
  current_page,
  started_at,
  completed_at,
  added_at,
  updated_at,
  book:books (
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
  )
`

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error('You must be signed in to access your bookshelf.')
  }

  return data.user.id
}

export async function getMyBooks(): Promise<ShelfBook[]> {
  const { data, error } = await supabase
    .from('user_books')
    .select(SHELF_FIELDS)
    .order('added_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch bookshelf: ${error.message}`)
  }

  return (data ?? []) as unknown as ShelfBook[]
}

export async function addBookToShelf(
  bookId: string,
  status: ReadingStatus = 'want_to_read',
): Promise<void> {
  const userId = await getCurrentUserId()

  const { error } = await supabase
    .from('user_books')
    .insert({
      user_id: userId,
      book_id: bookId,
      status,
    })

  if (error) {
    throw new Error(`Failed to add book: ${error.message}`)
  }
}

export async function updateReadingProgress(
  shelfBookId: string,
  currentPage: number,
): Promise<void> {
  if (!Number.isInteger(currentPage) || currentPage < 0) {
    throw new Error('Reading page must be a non-negative integer.')
  }

  const { error } = await supabase
    .from('user_books')
    .update({ current_page: currentPage })
    .eq('id', shelfBookId)

  if (error) {
    throw new Error(`Failed to update reading progress: ${error.message}`)
  }
}

export async function updateShelfStatus(
  shelfBookId: string,
  status: ReadingStatus,
): Promise<void> {
  const { error } = await supabase
    .from('user_books')
    .update({ status })
    .eq('id', shelfBookId)

  if (error) {
    throw new Error(`Failed to update book status: ${error.message}`)
  }
}

export async function removeBookFromShelf(
  shelfBookId: string,
): Promise<void> {
  const { error } = await supabase
    .from('user_books')
    .delete()
    .eq('id', shelfBookId)

  if (error) {
    throw new Error(`Failed to remove book: ${error.message}`)
  }
}
