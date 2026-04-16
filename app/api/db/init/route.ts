import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function POST() {
  try {
    const { data, error } = await supabase.rpc("init_database")

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
  message: "Database initialized successfully",
  data: data || null
})
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}