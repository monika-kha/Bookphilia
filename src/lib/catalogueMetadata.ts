
import { supabase } from './supabase'

export interface Author {
  id: string
  name: string
  biography: string | null
  photo_url: string | null
  created_at: string
}

export interface Genre {
  id: string
  name: string
  description: string | null
  created_at: string
}

export async function getAuthors(searchTerm?: string): Promise<Author[]> {
  let query = supabase
    .from('authors')
    .select('id, name, biography, photo_url, created_at')
    .order('name', { ascending: true })
    .limit(100)

  const search = searchTerm?.trim()

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to fetch authors: ${error.message}`)
  }

  return (data ?? []) as Author[]
}

export async function getGenres(searchTerm?: string): Promise<Genre[]> {
  let query = supabase
    .from('genres')
    .select('id, name, description, created_at')
    .order('name', { ascending: true })
    .limit(100)

  const search = searchTerm?.trim()

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to fetch genres: ${error.message}`)
  }

  return (data ?? []) as Genre[]
}
