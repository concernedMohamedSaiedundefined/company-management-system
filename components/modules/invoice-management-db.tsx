"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { FileText, Plus, Edit, Trash2, Search, Download } from "lucide-react"
import type { Invoice, Notification } from "@/types"

interface InvoiceManagementDBProps {
  onAddNotification: (notification: Omit<Notification, "id">) => void
}

export function InvoiceManagementDB({ onAddNotification }: InvoiceManagementDBProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [formData, setFormData] = useState({
    invoice_number: "",
    customer_id: "",
    issue_date: new Date().toISOString().split("T")[0],
    due_date: "",
    amount: 0,
    tax_amount: 0,
    status: "draft",
    notes: "",
  })

  // Fetch invoices on mount
  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/invoices")
      if (!response.ok) throw new Error("Failed to fetch invoices")
      const data = await response.json()
      setInvoices(data)
      setError(null)
    } catch (err) {
      setError(String(err))
      onAddNotification({
        type: "error",
        title: "Error",
        message: "Failed to fetch invoices",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddInvoice = async () => {
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to add invoice")

      const newInvoice = await response.json()
      setInvoices([newInvoice, ...invoices])
      setIsDialogOpen(false)
      setFormData({
        invoice_number: "",
        customer_id: "",
        issue_date: new Date().toISOString().split("T")[0],
        due_date: "",
        amount: 0,
        tax_amount: 0,
        status: "draft",
        notes: "",
      })

      onAddNotification({
        type: "success",
        title: "Success",
        message: "Invoice created successfully",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "Error",
        message: String(err),
      })
    }
  }

  const handleUpdateInvoice = async () => {
    if (!editingInvoice) return

    try {
      const response = await fetch(`/api/invoices/${editingInvoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to update invoice")

      const updated = await response.json()
      setInvoices(invoices.map((inv) => (inv.id === updated.id ? updated : inv)))
      setIsDialogOpen(false)
      setEditingInvoice(null)

      onAddNotification({
        type: "success",
        title: "Success",
        message: "Invoice updated successfully",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "Error",
        message: String(err),
      })
    }
  }

  const handleDeleteInvoice = async (id: string) => {
    try {
      const response = await fetch(`/api/invoices/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete invoice")

      setInvoices(invoices.filter((inv) => inv.id !== id))
      onAddNotification({
        type: "success",
        title: "Success",
        message: "Invoice deleted successfully",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "Error",
        message: String(err),
      })
    }
  }

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer_id?.toString().includes(searchTerm)
    const matchesStatus = filterStatus === "all" || invoice.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: "bg-gray-100 text-gray-800",
      sent: "bg-blue-100 text-blue-800",
      paid: "bg-green-100 text-green-800",
      overdue: "bg-red-100 text-red-800",
      cancelled: "bg-gray-400 text-white",
    }
    return colors[status] || "bg-gray-100 text-gray-800"
  }

  if (loading) {
    return <div className="p-8 text-center">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-t-lg">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center text-2xl">
                <FileText className="w-6 h-6 ml-2 text-blue-600" />
                الفواتير
              </CardTitle>
              <CardDescription>إدارة الفواتير والدفعات</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 ml-2" />
                  فاتورة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingInvoice ? "تعديل الفاتورة" : "فاتورة جديدة"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>رقم الفاتورة</Label>
                    <Input
                      value={formData.invoice_number}
                      onChange={(e) =>
                        setFormData({ ...formData, invoice_number: e.target.value })
                      }
                      placeholder="INV-2024-001"
                    />
                  </div>
                  <div>
                    <Label>المبلغ</Label>
                    <Input
                      type="number"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: parseFloat(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>الحالة</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">مسودة</SelectItem>
                        <SelectItem value="sent">مرسلة</SelectItem>
                        <SelectItem value="paid">مدفوعة</SelectItem>
                        <SelectItem value="overdue">متأخرة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={editingInvoice ? handleUpdateInvoice : handleAddInvoice}
                    className="w-full"
                  >
                    {editingInvoice ? "تحديث" : "إضافة"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="ابحث عن فاتورة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-12"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="draft">مسودة</SelectItem>
                <SelectItem value="sent">مرسلة</SelectItem>
                <SelectItem value="paid">مدفوعة</SelectItem>
                <SelectItem value="overdue">متأخرة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="p-4 bg-red-100 text-red-800 rounded-lg">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-right">رقم الفاتورة</th>
                  <th className="px-4 py-3 text-right">التاريخ</th>
                  <th className="px-4 py-3 text-right">المبلغ</th>
                  <th className="px-4 py-3 text-right">الحالة</th>
                  <th className="px-4 py-3 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{invoice.invoice_number}</td>
                    <td className="px-4 py-3">{invoice.issue_date}</td>
                    <td className="px-4 py-3">{invoice.amount.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingInvoice(invoice)
                          setIsDialogOpen(true)
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteInvoice(invoice.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
