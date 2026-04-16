"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Package,
  Download,
  FileText,
} from "lucide-react"
import type { Notification } from "@/types"

interface ReportsDashboardDBProps {
  onAddNotification: (notification: Omit<Notification, "id">) => void
}

export function ReportsDashboardDB({ onAddNotification }: ReportsDashboardDBProps) {
  const [reportType, setReportType] = useState("summary")
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]
  )
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0])
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchReport()
  }, [reportType])

  const fetchReport = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        type: reportType,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      })

      const response = await fetch(`/api/reports?${params}`)
      if (!response.ok) throw new Error("Failed to fetch report")

      const reportData = await response.json()
      setData(reportData)
    } catch (err) {
      setError(String(err))
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: "فشل في تحميل التقرير",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      // Create CSV data
      let csvContent = "data:text/csv;charset=utf-8,"

      if (reportType === "summary") {
        csvContent += "المقياس,القيمة\n"
        csvContent += `إجمالي الفواتير,${data?.totalInvoices || 0}\n`
        csvContent += `إجمالي المصروفات,${data?.totalExpenses || 0}\n`
        csvContent += `إجمالي الإيرادات,${data?.totalRevenue || 0}\n`
        csvContent += `عدد العملاء,${data?.customerCount || 0}\n`
      } else if (reportType === "invoices" && data?.invoices) {
        csvContent += "رقم الفاتورة,التاريخ,المبلغ,الحالة\n"
        data.invoices.forEach((inv: any) => {
          csvContent += `${inv.invoice_number},${inv.issue_date},${inv.amount},${inv.status}\n`
        })
      } else if (reportType === "expenses" && data?.expenses) {
        csvContent += "الفئة,المبلغ,التاريخ,الحالة\n"
        data.expenses.forEach((exp: any) => {
          csvContent += `${exp.category},${exp.amount},${exp.date},${exp.status}\n`
        })
      }

      const encodedUri = encodeURI(csvContent)
      const link = document.createElement("a")
      link.setAttribute("href", encodedUri)
      link.setAttribute("download", `report-${reportType}-${new Date().toISOString().split("T")[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      onAddNotification({
        type: "success",
        title: "نجاح",
        message: "تم تنزيل التقرير بنجاح",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: "فشل في تنزيل التقرير",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-t-lg">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center text-2xl">
                <BarChart3 className="w-6 h-6 ml-2 text-green-600" />
                التقارير والتحليلات
              </CardTitle>
              <CardDescription>تحليل شامل لبيانات العمل</CardDescription>
            </div>
            <Button
              onClick={handleExport}
              className="bg-green-600 hover:bg-green-700"
            >
              <Download className="w-4 h-4 ml-2" />
              تنزيل التقرير
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">نوع التقرير</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">ملخص عام</SelectItem>
                  <SelectItem value="invoices">الفواتير</SelectItem>
                  <SelectItem value="expenses">المصروفات</SelectItem>
                  <SelectItem value="inventory">المخزون</SelectItem>
                  <SelectItem value="sales">المبيعات</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">تاريخ البداية</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">تاريخ النهاية</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-12"
              />
            </div>

            <div className="space-y-2 flex items-end">
              <Button onClick={fetchReport} className="w-full h-12">
                عرض التقرير
              </Button>
            </div>
          </div>

          {/* Report Content */}
          {loading && <div className="text-center py-8">جاري التحميل...</div>}

          {error && (
            <div className="p-4 bg-red-100 text-red-800 rounded-lg">
              {error}
            </div>
          )}

          {data && !loading && (
            <>
              {reportType === "summary" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">إجمالي الفواتير</p>
                          <p className="text-3xl font-bold text-blue-600">
                            {data.totalInvoices?.toFixed(2)}
                          </p>
                        </div>
                        <FileText className="w-12 h-12 text-blue-300" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-red-50 to-red-100">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">إجمالي المصروفات</p>
                          <p className="text-3xl font-bold text-red-600">
                            {data.totalExpenses?.toFixed(2)}
                          </p>
                        </div>
                        <DollarSign className="w-12 h-12 text-red-300" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-50 to-green-100">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
                          <p className="text-3xl font-bold text-green-600">
                            {data.totalRevenue?.toFixed(2)}
                          </p>
                        </div>
                        <TrendingUp className="w-12 h-12 text-green-300" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">عدد العملاء</p>
                          <p className="text-3xl font-bold text-purple-600">
                            {data.customerCount}
                          </p>
                        </div>
                        <Package className="w-12 h-12 text-purple-300" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {reportType === "invoices" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-blue-50">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600">إجمالي المبلغ</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {data.totalAmount?.toFixed(2)}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-green-50">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600">الفواتير المدفوعة</p>
                        <p className="text-2xl font-bold text-green-600">
                          {data.statusBreakdown?.paid || 0}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="bg-orange-50">
                      <CardContent className="p-4">
                        <p className="text-sm text-gray-600">المتأخرة</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {data.statusBreakdown?.overdue || 0}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-3 text-right">رقم الفاتورة</th>
                            <th className="px-4 py-3 text-right">التاريخ</th>
                            <th className="px-4 py-3 text-right">المبلغ</th>
                            <th className="px-4 py-3 text-right">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.invoices?.slice(0, 10).map((inv: any) => (
                            <tr key={inv.id} className="border-b">
                              <td className="px-4 py-3">{inv.invoice_number}</td>
                              <td className="px-4 py-3">{inv.issue_date}</td>
                              <td className="px-4 py-3">{inv.amount?.toFixed(2)}</td>
                              <td className="px-4 py-3">
                                <Badge className="bg-blue-100 text-blue-800">
                                  {inv.status}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}

              {reportType === "expenses" && (
                <div className="space-y-4">
                  <Card className="bg-red-50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-600">إجمالي المصروفات</p>
                      <p className="text-3xl font-bold text-red-600">
                        {data.totalAmount?.toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="overflow-hidden">
                    <CardHeader className="bg-gray-50">
                      <CardTitle>المصروفات حسب الفئة</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y">
                        {data.byCategory &&
                          Object.entries(data.byCategory).map(([category, amount]: [string, any]) => (
                            <div key={category} className="px-4 py-3 flex justify-between">
                              <span>{category}</span>
                              <span className="font-semibold">{amount.toFixed(2)}</span>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
