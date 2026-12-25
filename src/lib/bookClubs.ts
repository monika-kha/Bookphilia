
import { supabase } from './supabase'

export interface BookClub {
  id: string
  name: string
  description: string | null
  cover_image_url: string | null
  created_by: string
  is_private: boolean
  created_at: string
  updated_at: string
}

export interface ClubMember {
  club_id: string
  user_id: string
  role: 'owner' | 'moderator' | 'member'
  joined_at: string
}

export interface ClubPost {
  id: string
  club_id: string
  user_id: string
  title: string
  content: string
  created_at: string
  updated_at: string
}

export interface ClubComment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error('You must be signed in to use book clubs.')
  }

  return data.user.id
}

// Fetch clubs visible to the current user.
export async function getBookClubs(): Promise<BookClub[]> {
  const { data, error } = await supabase
    .from('book_clubs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch book clubs: ${error.message}`)
  }

  return (data ?? []) as BookClub[]
}

// Fetch one club by ID.
export async function getBookClubById(
  clubId: string,
): Promise<BookClub> {
  const { data, error } = await supabase
    .from('book_clubs')
    .select('*')
    .eq('id', clubId)
    .single()

  if (error) {
    throw new Error(`Failed to fetch book club: ${error.message}`)
  }

  return data as BookClub
}

// Create a club. The database trigger adds its creator as owner.
export async function createBookClub(
  name: string,
  description: string,
  isPrivate = false,
): Promise<BookClub> {
  const userId = await getCurrentUserId()

  if (!name.trim()) {
    throw new Error('Club name is required.')
  }

  const { data, error } = await supabase
    .from('book_clubs')
    .insert({
      name: name.trim(),
      description: description.trim() || null,
      created_by: userId,
      is_private: isPrivate,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create book club: ${error.message}`)
  }

  return data as BookClub
}

// Join a club as a regular member.
export async function joinBookClub(clubId: string): Promise<void> {
  const userId = await getCurrentUserId()

  const { error } = await supabase
    .from('club_members')
    .insert({
      club_id: clubId,
      user_id: userId,
      role: 'member',
    })

  if (error) {
    throw new Error(`Failed to join book club: ${error.message}`)
  }
}

// Leave a club. Owners must transfer ownership first.
export async function leaveBookClub(clubId: string): Promise<void> {
  const userId = await getCurrentUserId()

  const { error } = await supabase
    .from('club_members')
    .delete()
    .eq('club_id', clubId)
    .eq('user_id', userId)
    .neq('role', 'owner')

  if (error) {
    throw new Error(`Failed to leave book club: ${error.message}`)
  }
}

// Fetch members of a club.
export async function getClubMembers(
  clubId: string,
): Promise<ClubMember[]> {
  const { data, error } = await supabase
    .from('club_members')
    .select('club_id, user_id, role, joined_at')
    .eq('club_id', clubId)
    .order('joined_at', { ascending: true })

  if (error) {
    throw new Error(`Failed to fetch club members: ${error.message}`)
  }

  return (data ?? []) as ClubMember[]
}

// Fetch posts belonging to a club.
export async function getClubPosts(
  clubId: string,
): Promise<ClubPost[]> {
  const { data, error } = await supabase
    .from('club_posts')
    .select('*')
    .eq('club_id', clubId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch club posts: ${error.message}`)
  }

  return (data ?? []) as ClubPost[]
}

// Create a post inside a club.
export async function createClubPost(
  clubId: string,
  title: string,
  content: string,
): Promise<ClubPost> {
  const userId = await getCurrentUserId()

  if (!title.trim() || !content.trim()) {
    throw new Error('Post title and content are required.')
  }

  const { data, error } = await supabase
    .from('club_posts')
    .insert({
      club_id: clubId,
      user_id: userId,
      title: title.trim(),
      content: content.trim(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create club post: ${error.message}`)
  }

  return data as ClubPost
}

// Fetch comments belonging to a post.
export async function getPostComments(
  postId: string,
): Promise<ClubComment[]> {
  const { data, error } = await supabase
    .from('club_comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(`Failed to fetch comments: ${error.message}`)
  }

  return (data ?? []) as ClubComment[]
}

// Add a comment to a post.
export async function addClubComment(
  postId: string,
  content: string,
): Promise<ClubComment> {
  const userId = await getCurrentUserId()

  if (!content.trim()) {
    throw new Error('Comment cannot be empty.')
  }

  const { data, error } = await supabase
    .from('club_comments')
    .insert({
      post_id: postId,
      user_id: userId,
      content: content.trim(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to add comment: ${error.message}`)
  }

  return data as ClubComment
}
