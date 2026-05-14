import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://girrfzqdepldtzlegcsa.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpcnJmenFkZXBsZHR6bGVnY3NhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3MzQ4NTIsImV4cCI6MjA5NDMxMDg1Mn0.28cuuUbKZtfEUFjBji2w9Z4tgf8VJxjVxXPeI2Be8q0'

export const supabase = createClient(supabaseUrl, supabaseKey)