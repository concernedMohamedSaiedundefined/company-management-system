"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Activity, Search, Clock, User, FileText } from "lucide-react"
import type { Notification } from "@/types"

interface ActivityLog {
  id: string
  user_id: string
  action: string
  module: string
  record_id: string
  changes?: Record<string, unknown>
  timestamp: string
  users?: {
    full_name: string
    email: string
  }
}

interface ActivityLogsViewerProps {
  onAddNotification: (notification: Omit<Notification, "id">) => void
}

export function ActivityLogsViewer({ onAddNotification }: ActivityLogsViewerProps) {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchActivityLogs()
  }, [])

  const fetchActivityLogs = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/activity-logs?limit=100")
      if (!response.ok) throw new Error("Failed to fetch activity logs")
      const data = await response.json()
      setLogs(data)
      setError(null)
    } catch (err) {
      setError(String(err))
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: "فشل في تحميل السجلات",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.users?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      create: "bg-green-100 text-green-800",
      update: "bg-blue-100 text-blue-800",
      delete: "bg-red-100 text-red-800",
      view: "bg-gray-100 text-gray-800",
      export: "bg-purple-100 text-purple-800",
      print: "bg-indigo-100 text-indigo-800",
      download: "bg-cyan-100 text-cyan-800",
      send: "bg-yellow-100 text-yellow-800",
      approve: "bg-emerald-100 text-emerald-800",
      reject: "bg-rose-100 text-rose-800",
      pay: "bg-lime-100 text-lime-800",
    }
    return colors[action] || "bg-gray-100 text-gray-800"
  }

  const getModuleIcon = (module: string) => {
    const icons: Record<string, JSX.Element> = {
      invoice: <FileText className="w-4 h-4" />,
      customer: <User className="w-4 h-4" />,
      product: <FileText className="w-4 h-4" />,
      expense: <FileText className="w-4 h-4" />,
    }
    return icons[module] || <Activity className="w-4 h-4" />
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "منذ قليل"
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`
    if (diffHours < 24) return `منذ ${diffHours} ساعة`
    if (diffDays < 7) return `منذ ${diffDays} يوم`

    return date.toLocaleDateString("ar-EG")
  }

  if (loading) {
    return <div className="p-8 text-center">جاري التحميل...</div>
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-t-lg">
        <div>
          <CardTitle className="flex items-center text-2xl">
            <Activity className="w-6 h-6 ml-2 text-purple-600" />
            سجل النشاطات
          </CardTitle>
          <CardDescription>
            تتبع جميع الإجراءات والتعديلات في النظام
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
            <Input
              placeholder="ابحث عن نشاط..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-12 pr-10"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-100 text-red-800 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              لا توجد نشاطات
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200">
                  {getModuleIcon(log.module)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={getActionColor(log.action)}>
                      {log.action}
                    </Badge>
                    <span className="text-sm font-medium text-gray-700">
                      {log.module}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {log.users?.full_name || log.user_id}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {formatDate(log.timestamp)}
                  </div>
                </div>

                <div className="flex-shrink-0 text-right">
                  {log.changes && Object.keys(log.changes).length > 0 && (
                    <div className="text-xs text-gray-500">
                      <p className="font-medium">التغييرات:</p>
                      {Object.entries(log.changes).map(([key, value]) => (
                        <p key={key}>
                          {key}: {JSON.stringify(value)}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
