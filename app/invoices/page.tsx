"use client"

import { useState } from "react"
import { printInvoice } from "../../lib/invoice-core"

export default function InvoicePage() {
  const [invoice, setInvoice] = useState({
    invoiceNumber: "INV-001",
    customerName: "",
    items: [{ productName: "", quantity: 1, unitPrice: 0 }],
    discount: 0,
    tax: 0,
  })

  const addItem = () => {
    setInvoice({
      ...invoice,
      items: [...invoice.items, { productName: "", quantity: 1, unitPrice: 0 }],
    })
  }

  const updateItem = (i: number, field: string, value: any) => {
    const newItems = [...invoice.items]
    newItems[i][field] = value
    setInvoice({ ...invoice, items: newItems })
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>إنشاء فاتورة</h1>

      <input
        placeholder="اسم العميل"
        onChange={(e) =>
          setInvoice({ ...invoice, customerName: e.target.value })
        }
      />

      {invoice.items.map((item, i) => (
        <div key={i}>
          <input
            placeholder="منتج"
            onChange={(e) => updateItem(i, "productName", e.target.value)}
          />
          <input
            type="number"
            placeholder="كمية"
            onChange={(e) => updateItem(i, "quantity", Number(e.target.value))}
          />
          <input
            type="number"
            placeholder="سعر"
            onChange={(e) => updateItem(i, "unitPrice", Number(e.target.value))}
          />
        </div>
      ))}

      <button onClick={addItem}>إضافة منتج</button>

      <br /><br />

      <button onClick={() => printInvoice(invoice)}>
        طباعة الفاتورة
      </button>
    </div>
  )
}