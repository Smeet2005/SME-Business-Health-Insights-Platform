import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://hyvofdabvbasrtasgubv.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5dm9mZGFidmJhc3J0YXNndWJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzMzk4NTgsImV4cCI6MjA4OTkxNTg1OH0.QoL4vkMwMuwge55H3EpWE06FXu3Ktc3G-mCPUUF8VtQ"

export const supabase = createClient(supabaseUrl, supabaseKey)