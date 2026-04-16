import { supabase } from "./supabase"

export interface ActivityLog {
  id?: string
  user_id: string
  action: string
  module: string
  record_id: string
  changes?: Record<string, unknown>
  timestamp?: string
}

export async function logActivity(activity: Omit<ActivityLog, "id" | "timestamp">) {
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .insert([
        {
          ...activity,
          timestamp: new Date().toISOString(),
        },
      ])
      .select()

    if (error) throw error
    return data[0]
  } catch (error) {
    console.error("Failed to log activity:", error)
    throw error
  }
}

export async function getActivityLogs(limit = 100) {
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*, users(full_name, email)")
      .order("timestamp", { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Failed to fetch activity logs:", error)
    throw error
  }
}

export async function getActivityLogsByModule(module: string, limit = 50) {
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*, users(full_name, email)")
      .eq("module", module)
      .order("timestamp", { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Failed to fetch activity logs:", error)
    throw error
  }
}

export async function getActivityLogsByUser(userId: string, limit = 50) {
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .eq("user_id", userId)
      .order("timestamp", { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Failed to fetch activity logs:", error)
    throw error
  }
}

// Activity log actions
export const ActivityActions = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  VIEW: "view",
  EXPORT: "export",
  PRINT: "print",
  DOWNLOAD: "download",
  SEND: "send",
  APPROVE: "approve",
  REJECT: "reject",
  PAY: "pay",
  CANCEL: "cancel",
  ARCHIVE: "archive",
}

// Activity log modules
export const ActivityModules = {
  INVOICE: "invoice",
  CUSTOMER: "customer",
  SUPPLIER: "supplier",
  PRODUCT: "product",
  EXPENSE: "expense",
  PROJECT: "project",
  TASK: "task",
  USER: "user",
  SETTINGS: "settings",
  REPORT: "report",
}
