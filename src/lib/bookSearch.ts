
import { supabase } from './supabase'
import type { Book } from './books'

export interface BookSearchFilters {
  searchTerm?: string
  genreId?: string
  languageCode?: string
  publicationYear?: number
  limit?: number
  offset?: number
}

export async function searchBooks(
  filters: BookSearchFilters = {},
): Promise<Book[]> {
  const {
    searchTerm,
    genreId,
    languageCode,
    publicationYear,
    limit = 30,
    offset = 0,
  } = filters

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    throw new Error('Invalid search pagination values.')
  }

  let query = supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true })
    .range(offset, offset + limit - 1)

  if (searchTerm?.trim()) {
    const term = searchTerm.trim().replace(/[,%()]/g, ' ')
    query = query.ilike('title', `%${term}%`)
  }

  if (languageCode?.trim()) {
    query = query.eq('language_code', languageCode.trim())
  }

  if (publicationYear !== undefined) {
    if (
      !Number.isInteger(publicationYear) ||
      publicationYear < 0 ||
      publicationYear > new Date().getFullYear()
    ) {
      throw new Error('Invalid publication year.')
    }

    query = query.eq('publication_year', publicationYear)
  }

  if (genreId) {
    const { data: relationships, error: relationshipError } = await supabase
      .from('book_genres')
      .select('book_id')
      .eq('genre_id', genreId)

    if (relationshipError) {
      throw new Error(`Failed to filter books by genre: ${relationshipError.message}`)
    }

    const bookIds = (relationships ?? []).map((item) => item.book_id)

    if (bookIds.length === 0) {
      return []
    }

    query = query.in('id', bookIds)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Book search failed: ${error.message}`)
  }

  return (data ?? []) as Book[]
}
