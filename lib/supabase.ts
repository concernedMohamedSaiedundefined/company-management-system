import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for database operations
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "manager" | "user";
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  tax_id: string;
  payment_terms: string;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  tax_id: string;
  payment_terms: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit_price: number;
  quantity_in_stock: number;
  reorder_level: number;
  supplier_id: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  issue_date: string;
  due_date: string;
  amount: number;
  tax_amount: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  notes: string;
  created_at: string;
}

export interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  payment_method: string;
  status: "pending" | "approved" | "paid" | "rejected";
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "planning" | "in_progress" | "completed" | "cancelled";
  start_date: string;
  end_date: string;
  budget: number;
  created_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "completed" | "cancelled";
  assigned_to: string;
  due_date: string;
  priority: "low" | "medium" | "high" | "critical";
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  module: string;
  record_id: string;
  changes: Record<string, unknown>;
  timestamp: string;
}

// Database operations
export const db = {
  // Customer operations
  async getCustomers() {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async addCustomer(customer: Omit<Customer, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("customers")
      .insert([customer])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateCustomer(id: string, customer: Partial<Customer>) {
    const { data, error } = await supabase
      .from("customers")
      .update(customer)
      .eq("id", id)
      .select();
    if (error) throw error;
    return data[0];
  },

  async deleteCustomer(id: string) {
    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },

  // Invoice operations
  async getInvoices() {
    const { data, error } = await supabase
      .from("invoices")
      .select("*, customers(name, email)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async addInvoice(invoice: Omit<Invoice, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("invoices")
      .insert([invoice])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateInvoice(id: string, invoice: Partial<Invoice>) {
    const { data, error } = await supabase
      .from("invoices")
      .update(invoice)
      .eq("id", id)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Product operations
  async getProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*, suppliers(name)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async addProduct(product: Omit<Product, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("products")
      .insert([product])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateProduct(id: string, product: Partial<Product>) {
    const { data, error } = await supabase
      .from("products")
      .update(product)
      .eq("id", id)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Expense operations
  async getExpenses() {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false });
    if (error) throw error;
    return data;
  },

  async addExpense(expense: Omit<Expense, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("expenses")
      .insert([expense])
      .select();
    if (error) throw error;
    return data[0];
  },

  // Activity log operations
  async logActivity(activity: Omit<ActivityLog, "id">) {
    const { data, error } = await supabase
      .from("activity_logs")
      .insert([activity])
      .select();
    if (error) throw error;
    return data[0];
  },

  async getActivityLogs(limit = 100) {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*, users(full_name)")
      .order("timestamp", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },
}