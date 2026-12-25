
import { supabase } from './supabase'

export type AnnotationType = 'bookmark' | 'highlight' | 'note'

export interface ReadingAnnotation {
  id: string
  user_id: string
  user_book_id: string
  annotation_type: AnnotationType
  page_number: number
  selected_text: string | null
  note: string | null
  color: string | null
  position_data: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface CreateAnnotation {
  userBookId: string
  annotationType: AnnotationType
  pageNumber: number
  selectedText?: string
  note?: string
  color?: string
  positionData?: Record<string, unknown>
}

export async function getAnnotations(
  userBookId: string,
): Promise<ReadingAnnotation[]> {
  const { data, error } = await supabase
    .from('reading_annotations')
    .select('*')
    .eq('user_book_id', userBookId)
    .order('page_number', { ascending: true })

  if (error) {
    throw new Error(`Failed to fetch annotations: ${error.message}`)
  }

  return (data ?? []) as ReadingAnnotation[]
}

export async function createAnnotation(
  annotation: CreateAnnotation,
): Promise<ReadingAnnotation> {
  if (
    !Number.isInteger(annotation.pageNumber) ||
    annotation.pageNumber < 1
  ) {
    throw new Error('Page number must be a positive integer.')
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('You must be signed in to create an annotation.')
  }

  const { data, error } = await supabase
    .from('reading_annotations')
    .insert({
      user_id: userData.user.id,
      user_book_id: annotation.userBookId,
      annotation_type: annotation.annotationType,
      page_number: annotation.pageNumber,
      selected_text: annotation.selectedText ?? null,
      note: annotation.note ?? null,
      color: annotation.color ?? null,
      position_data: annotation.positionData ?? null,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create annotation: ${error.message}`)
  }

  return data as ReadingAnnotation
}

export async function updateAnnotation(
  annotationId: string,
  updates: Pick<ReadingAnnotation, 'note' | 'color' | 'selected_text' | 'position_data'>,
): Promise<void> {
  const { error } = await supabase
    .from('reading_annotations')
    .update({
      note: updates.note,
      color: updates.color,
      selected_text: updates.selected_text,
      position_data: updates.position_data,
    })
    .eq('id', annotationId)

  if (error) {
    throw new Error(`Failed to update annotation: ${error.message}`)
  }
}

export async function deleteAnnotation(
  annotationId: string,
): Promise<void> {
  const { error } = await supabase
    .from('reading_annotations')
    .delete()
    .eq('id', annotationId)

  if (error) {
    throw new Error(`Failed to delete annotation: ${error.message}`)
  }
}
