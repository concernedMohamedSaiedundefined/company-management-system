import { supabase } from "@/lib/supabase"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const reportType = request.nextUrl.searchParams.get("type") || "summary"
    const startDate = request.nextUrl.searchParams.get("startDate")
    const endDate = request.nextUrl.searchParams.get("endDate")

    let data = {}

    switch (reportType) {
      case "summary":
        data = await getSummaryReport(startDate, endDate)
        break
      case "invoices":
        data = await getInvoicesReport(startDate, endDate)
        break
      case "expenses":
        data = await getExpensesReport(startDate, endDate)
        break
      case "inventory":
        data = await getInventoryReport()
        break
      case "sales":
        data = await getSalesReport(startDate, endDate)
        break
      default:
        data = await getSummaryReport(startDate, endDate)
    }

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    )
  }
}

async function getSummaryReport(startDate?: string | null, endDate?: string | null) {
  const { data: invoices } = await supabase
    .from("invoices")
    .select("amount, status")
    .gte("issue_date", startDate || "2024-01-01")
    .lte("issue_date", endDate || new Date().toISOString().split("T")[0])

  const { data: expenses } = await supabase
    .from("expenses")
    .select("amount, status")
    .gte("date", startDate || "2024-01-01")
    .lte("date", endDate || new Date().toISOString().split("T")[0])

  const { data: customers } = await supabase
    .from("customers")
    .select("id")

  const totalInvoices = invoices?.reduce((sum, inv) => sum + (inv.amount || 0), 0) || 0
  const totalExpenses = expenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0
  const totalRevenue = totalInvoices - totalExpenses

  return {
    type: "summary",
    totalInvoices,
    totalExpenses,
    totalRevenue,
    customerCount: customers?.length || 0,
    invoiceCount: invoices?.length || 0,
    expenseCount: expenses?.length || 0,
    paidInvoices: invoices?.filter((inv) => inv.status === "paid").length || 0,
  }
}

async function getInvoicesReport(startDate?: string | null, endDate?: string | null) {
  const { data } = await supabase
    .from("invoices")
    .select("*, customers(name, email)")
    .gte("issue_date", startDate || "2024-01-01")
    .lte("issue_date", endDate || new Date().toISOString().split("T")[0])
    .order("issue_date", { ascending: false })

  const statusBreakdown = {
    draft: 0,
    sent: 0,
    paid: 0,
    overdue: 0,
    cancelled: 0,
  }

  let totalAmount = 0
  let totalTax = 0

  data?.forEach((invoice) => {
    statusBreakdown[invoice.status as keyof typeof statusBreakdown]++
    totalAmount += invoice.amount || 0
    totalTax += invoice.tax_amount || 0
  })

  return {
    type: "invoices",
    totalAmount,
    totalTax,
    invoiceCount: data?.length || 0,
    statusBreakdown,
    invoices: data || [],
  }
}

async function getExpensesReport(startDate?: string | null, endDate?: string | null) {
  const { data } = await supabase
    .from("expenses")
    .select("*")
    .gte("date", startDate || "2024-01-01")
    .lte("date", endDate || new Date().toISOString().split("T")[0])
    .order("date", { ascending: false })

  const byCategory: Record<string, number> = {}
  let totalAmount = 0

  data?.forEach((expense) => {
    byCategory[expense.category] = (byCategory[expense.category] || 0) + (expense.amount || 0)
    totalAmount += expense.amount || 0
  })

  return {
    type: "expenses",
    totalAmount,
    expenseCount: data?.length || 0,
    byCategory,
    expenses: data || [],
  }
}

async function getInventoryReport() {
  const { data } = await supabase
    .from("products")
    .select("*")

  const lowStock = data?.filter((p) => p.quantity_in_stock <= p.reorder_level) || []
  const totalInventoryValue =
    data?.reduce((sum, p) => sum + p.unit_price * p.quantity_in_stock, 0) || 0

  return {
    type: "inventory",
    totalProducts: data?.length || 0,
    totalInventoryValue,
    lowStockCount: lowStock.length,
    lowStockProducts: lowStock,
    products: data || [],
  }
}

async function getSalesReport(startDate?: string | null, endDate?: string | null) {
  const { data: invoices } = await supabase
    .from("invoices")
    .select("*, customers(name)")
    .eq("status", "paid")
    .gte("issue_date", startDate || "2024-01-01")
    .lte("issue_date", endDate || new Date().toISOString().split("T")[0])

  const totalSales = invoices?.reduce((sum, inv) => sum + (inv.amount || 0), 0) || 0
  const topCustomers = invoices
    ?.reduce(
      (acc: Record<string, number>, inv) => {
        const name = inv.customers?.name || "Unknown"
        acc[name] = (acc[name] || 0) + (inv.amount || 0)
        return acc
      },
      {}
    )
    .sort((a, b) => b - a)
    .slice(0, 10) || {}

  return {
    type: "sales",
    totalSales,
    saleCount: invoices?.length || 0,
    topCustomers,
    invoices: invoices || [],
  }
}
