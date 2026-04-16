"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Package, Plus, Edit, Trash2, Search, AlertTriangle } from "lucide-react"
import type { Product, Notification } from "@/types"

interface InventoryManagementDBProps {
  onAddNotification: (notification: Omit<Notification, "id">) => void
}

export function InventoryManagementDB({ onAddNotification }: InventoryManagementDBProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "",
    unit_price: 0,
    quantity_in_stock: 0,
    reorder_level: 10,
    supplier_id: "",
  })

  // Fetch products on mount
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/products")
      if (!response.ok) throw new Error("Failed to fetch products")
      const data = await response.json()
      setProducts(data)
      setError(null)
    } catch (err) {
      setError(String(err))
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: "فشل في تحميل المنتجات",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async () => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to add product")

      const newProduct = await response.json()
      setProducts([newProduct, ...products])
      setIsDialogOpen(false)
      setFormData({
        name: "",
        sku: "",
        category: "",
        unit_price: 0,
        quantity_in_stock: 0,
        reorder_level: 10,
        supplier_id: "",
      })

      onAddNotification({
        type: "success",
        title: "نجاح",
        message: "تم إضافة المنتج بنجاح",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: String(err),
      })
    }
  }

  const handleUpdateProduct = async () => {
    if (!editingProduct) return

    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to update product")

      const updated = await response.json()
      setProducts(products.map((p) => (p.id === updated.id ? updated : p)))
      setIsDialogOpen(false)
      setEditingProduct(null)

      onAddNotification({
        type: "success",
        title: "نجاح",
        message: "تم تحديث المنتج بنجاح",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: String(err),
      })
    }
  }

  const handleDeleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete product")

      setProducts(products.filter((p) => p.id !== id))
      onAddNotification({
        type: "success",
        title: "نجاح",
        message: "تم حذف المنتج بنجاح",
      })
    } catch (err) {
      onAddNotification({
        type: "error",
        title: "خطأ",
        message: String(err),
      })
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const lowStockProducts = products.filter((p) => p.quantity_in_stock <= p.reorder_level)

  if (loading) {
    return <div className="p-8 text-center">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      {lowStockProducts.length > 0 && (
        <Card className="border-l-4 border-l-red-600 bg-red-50">
          <CardContent className="p-4 flex items-center gap-4">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900">تنبيه المخزون المنخفض</p>
              <p className="text-sm text-red-700">
                {lowStockProducts.length} منتجات بحاجة إلى إعادة ترتيب
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-t-lg">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center text-2xl">
                <Package className="w-6 h-6 ml-2 text-orange-600" />
                المخزون والمنتجات
              </CardTitle>
              <CardDescription>إدارة المخزون والمنتجات المتاحة</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  <Plus className="w-4 h-4 ml-2" />
                  منتج جديد
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? "تعديل المنتج" : "منتج جديد"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>اسم المنتج</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="اسم المنتج"
                    />
                  </div>
                  <div>
                    <Label>SKU</Label>
                    <Input
                      value={formData.sku}
                      onChange={(e) =>
                        setFormData({ ...formData, sku: e.target.value })
                      }
                      placeholder="SKU"
                    />
                  </div>
                  <div>
                    <Label>الفئة</Label>
                    <Input
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      placeholder="الفئة"
                    />
                  </div>
                  <div>
                    <Label>سعر الوحدة</Label>
                    <Input
                      type="number"
                      value={formData.unit_price}
                      onChange={(e) =>
                        setFormData({ ...formData, unit_price: parseFloat(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>الكمية المتاحة</Label>
                    <Input
                      type="number"
                      value={formData.quantity_in_stock}
                      onChange={(e) =>
                        setFormData({ ...formData, quantity_in_stock: parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>مستوى إعادة الترتيب</Label>
                    <Input
                      type="number"
                      value={formData.reorder_level}
                      onChange={(e) =>
                        setFormData({ ...formData, reorder_level: parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <Button
                    onClick={editingProduct ? handleUpdateProduct : handleAddProduct}
                    className="w-full"
                  >
                    {editingProduct ? "تحديث" : "إضافة"}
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
                placeholder="ابحث عن منتج..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-12"
              />
            </div>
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
                  <th className="px-4 py-3 text-right">اسم المنتج</th>
                  <th className="px-4 py-3 text-right">SKU</th>
                  <th className="px-4 py-3 text-right">الفئة</th>
                  <th className="px-4 py-3 text-right">السعر</th>
                  <th className="px-4 py-3 text-right">المتاح</th>
                  <th className="px-4 py-3 text-right">الحد الأدنى</th>
                  <th className="px-4 py-3 text-right">الحالة</th>
                  <th className="px-4 py-3 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{product.name}</td>
                    <td className="px-4 py-3">{product.sku}</td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3">{product.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-3">{product.quantity_in_stock}</td>
                    <td className="px-4 py-3">{product.reorder_level}</td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          product.quantity_in_stock > product.reorder_level
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }
                      >
                        {product.quantity_in_stock > product.reorder_level
                          ? "متاح"
                          : "منخفض"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingProduct(product)
                          setFormData({
                            name: product.name,
                            sku: product.sku,
                            category: product.category,
                            unit_price: product.unit_price,
                            quantity_in_stock: product.quantity_in_stock,
                            reorder_level: product.reorder_level,
                            supplier_id: product.supplier_id,
                          })
                          setIsDialogOpen(true)
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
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
