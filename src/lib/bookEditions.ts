
import { supabase } from './supabase'

export type BookFormat = 'pdf' | 'epub'

export interface BookEdition {
  id: string
  book_id: string
  edition_name: string | null
  edition_number: number | null
  format: BookFormat
  language_code: string
  storage_bucket: string
  storage_path: string
  file_size_bytes: number | null
  checksum_sha256: string | null
  mime_type: string
  access_type: 'catalogue_only' | 'open_access' | 'licensed' | 'user_upload'
  license_name: string | null
  license_url: string | null
  uploaded_by: string | null
  created_at: string
  updated_at: string
}

const BUCKET_NAME = 'user-books'
const MAX_FILE_SIZE = 50 * 1024 * 1024

const ALLOWED_TYPES: Record<BookFormat, string> = {
  pdf: 'application/pdf',
  epub: 'application/epub+zip',
}

export async function getBookEditions(
  bookId: string,
): Promise<BookEdition[]> {
  const { data, error } = await supabase
    .from('book_editions')
    .select('*')
    .eq('book_id', bookId)
    .order('edition_number', { ascending: true })

  if (error) {
    throw new Error(`Failed to fetch book editions: ${error.message}`)
  }

  return (data ?? []) as BookEdition[]
}

export async function uploadUserBook(
  bookId: string,
  file: File,
  format: BookFormat,
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('You must be signed in to upload a book.')
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new Error('File must be larger than 0 bytes and no larger than 50 MB.')
  }

  if (file.type !== ALLOWED_TYPES[format]) {
    throw new Error(`Invalid ${format.toUpperCase()} file type.`)
  }

  const userId = userData.user.id
  const editionId = crypto.randomUUID()
  const extension = format
  const storagePath = `${userId}/${editionId}/book.${extension}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, file, {
      contentType: ALLOWED_TYPES[format],
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Failed to upload book file: ${uploadError.message}`)
  }

  const { error: databaseError } = await supabase
    .from('book_editions')
    .insert({
      id: editionId,
      book_id: bookId,
      edition_name: 'Personal Upload',
      format,
      language_code: 'en',
      storage_bucket: BUCKET_NAME,
      storage_path: storagePath,
      file_size_bytes: file.size,
      mime_type: ALLOWED_TYPES[format],
      access_type: 'user_upload',
      uploaded_by: userId,
    })

  if (databaseError) {
    await supabase.storage.from(BUCKET_NAME).remove([storagePath])
    throw new Error(`Failed to save edition metadata: ${databaseError.message}`)
  }
}

export async function getBookFileUrl(
  edition: BookEdition,
): Promise<string> {
  if (edition.storage_bucket !== BUCKET_NAME) {
    throw new Error('This edition is not stored in the user-books bucket.')
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('You must be signed in to access book files.')
  }

  if (edition.uploaded_by !== userData.user.id) {
    throw new Error('You cannot access another user’s uploaded book.')
  }

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(edition.storage_path, 300)

  if (error) {
    throw new Error(`Failed to generate book URL: ${error.message}`)
  }

  return data.signedUrl
}

export async function deleteUserBookEdition(
  edition: BookEdition,
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('You must be signed in to delete a book.')
  }

  if (edition.uploaded_by !== userData.user.id) {
    throw new Error('You cannot delete another user’s uploaded book.')
  }

  if (edition.storage_bucket !== BUCKET_NAME) {
    throw new Error('This edition is not stored in the user-books bucket.')
  }

  const { error: storageError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([edition.storage_path])

  if (storageError) {
    throw new Error(`Failed to delete book file: ${storageError.message}`)
  }

  const { error: databaseError } = await supabase
    .from('book_editions')
    .delete()
    .eq('id', edition.id)
    .eq('uploaded_by', userData.user.id)

  if (databaseError) {
    throw new Error(`Failed to delete edition metadata: ${databaseError.message}`)
  }
}
