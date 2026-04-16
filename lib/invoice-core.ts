export interface InvoiceItem {
  productName: string
  quantity: number
  unitPrice: number
}

export interface InvoiceData {
  invoiceNumber: string
  customerName: string
  items: InvoiceItem[]
  discount: number
  tax: number
}

// حساب الإجمالي
export function calculateTotals(invoice: InvoiceData) {
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )

  const total = subtotal - invoice.discount + invoice.tax

  return { subtotal, total }
}

// طباعة الفاتورة
export function printInvoice(invoice: InvoiceData) {
  const win = window.open("", "_blank")
  if (!win) return

  win.document.write(`<h1>Invoice ${invoice.invoiceNumber}</h1>`)
  win.document.write(`<p>Customer: ${invoice.customerName}</p>`)

  invoice.items.forEach(item => {
    win.document.write(`<p>${item.productName} - ${item.quantity}</p>`)
  })

  const totals = calculateTotals(invoice)
  win.document.write(`<h2>Total: ${totals.total}</h2>`)

  win.document.close()
  win.print()
}