"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Printer,
  X,
  IndianRupee,
  Clock,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import {
  type PaymentRecord,
  type PaymentMethod,
  type PaymentStatus,
  recordPayment,
  sortMembersByNumericId,
} from "@/lib/mock-data";
import { usePaymentsStore } from "@/lib/use-payments-store";
import { useMembersStore } from "@/lib/use-members-store";
import {
  syncPaymentsFromBackend,
  recordPaymentOnBackend,
  isBackendConnected,
} from "@/lib/backend-sync";

export function PaymentsView() {
  const payments = usePaymentsStore();
  const members = useMembersStore();

  useEffect(() => {
    if (isBackendConnected()) {
      syncPaymentsFromBackend().catch(() => {});
    }
  }, []);

  // Transactions Search & Filters
  const [txnSearchQuery, setTxnSearchQuery] = useState("");
  const [txnMethodFilter, setTxnMethodFilter] = useState<string>("All");
  const [txnStatusFilter, setTxnStatusFilter] = useState<string>("All");

  // Modals state
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [receiptRecord, setReceiptRecord] = useState<PaymentRecord | null>(null);

  // Direct Record Payment Form state
  const [formMemberId, setFormMemberId] = useState("");
  const [formAmount, setFormAmount] = useState<number>(3999);
  const [formMethod, setFormMethod] = useState<PaymentMethod>("UPI");
  const [formDescription, setFormDescription] = useState("Standard 3-Month Membership Fee");
  const [formReference, setFormReference] = useState("");
  const [formStatus, setFormStatus] = useState<PaymentStatus>("Paid");
  const [formErrors, setFormErrors] = useState<{
    memberId?: string;
    amount?: string;
    description?: string;
  }>({});

  // Toast Notification
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(null);

  const showNotification = (message: string, type: "success" | "error" | "warning" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Compute Overall Stats
  const totalRevenue = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  // Submit Direct Payment Record
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: typeof formErrors = {};

    if (!formMemberId) {
      errors.memberId = "Please select a member.";
    }
    if (!formAmount || formAmount <= 0) {
      errors.amount = "Please enter a valid amount greater than ₹0.";
    }
    if (!formDescription.trim()) {
      errors.description = "Please enter a description for this transaction.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const res = recordPayment({
      memberId: formMemberId,
      amount: Number(formAmount),
      method: formMethod,
      description: formDescription.trim(),
      reference: formReference.trim() || undefined,
      status: formStatus,
    });

    if (res.success && res.payment) {
      if (isBackendConnected()) {
        recordPaymentOnBackend({
          memberId: formMemberId,
          amount: Number(formAmount),
          method: formMethod,
          notes: formDescription.trim(),
        }).catch(() => {});
      }
      showNotification(res.message, "success");
      setIsRecordModalOpen(false);
      setFormMemberId("");
      setFormAmount(3999);
      setFormDescription("Standard 3-Month Membership Fee");
      setFormReference("");
      setFormStatus("Paid");
      setFormErrors({});
      setReceiptRecord(res.payment);
    } else {
      showNotification(res.message, "error");
    }
  };

  // Filtered Payments (Ledger)
  const filteredPayments = payments.filter((payment) => {
    if (txnMethodFilter !== "All" && payment.method !== txnMethodFilter) {
      return false;
    }
    if (txnStatusFilter !== "All" && payment.status !== txnStatusFilter) {
      return false;
    }
    if (txnSearchQuery.trim()) {
      const q = txnSearchQuery.toLowerCase();
      const match =
        payment.id.toLowerCase().includes(q) ||
        payment.receiptNumber.toLowerCase().includes(q) ||
        payment.memberName.toLowerCase().includes(q) ||
        payment.memberId.toLowerCase().includes(q) ||
        payment.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const getMethodBadge = (method: PaymentMethod) => {
    switch (method) {
      case "UPI":
        return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
      case "Card":
        return "border-blue-500/20 bg-blue-500/10 text-blue-400";
      case "Cash":
        return "border-[#C9A04F]/20 bg-[#C9A04F]/10 text-[#C9A04F]";
      case "Bank Transfer":
        return "border-purple-500/20 bg-purple-500/10 text-purple-400";
      default:
        return "border-border bg-card text-foreground";
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border p-4 text-sm font-medium animate-in fade-in slide-in-from-top-2 ${
            notification.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
              : notification.type === "warning"
              ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
              : "border-red-500/30 bg-red-500/15 text-red-400"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : notification.type === "warning" ? (
            <AlertTriangle size={18} className="shrink-0 text-amber-400" />
          ) : (
            <AlertCircle size={18} className="shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-card via-card to-[#C9A04F]/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A04F]">
              <Sparkles size={14} />
              <span>Financial Ledger & Billing Operations</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Payments & Invoices
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Record payments, manage billing history, and issue verified membership receipts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setFormErrors({});
                setIsRecordModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-[#1A1815] px-5 py-3 text-sm font-bold text-[#FAF8F5] transition-all hover:bg-[#8E735B] shadow-lg shadow-black/10"
            >
              <Plus size={18} />
              <span>Record Payment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-[#C9A04F]/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Revenue Settled
            </span>
            <div className="rounded-xl bg-[#C9A04F]/10 p-2.5 text-[#C9A04F]">
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#C9A04F]">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Paid collections to date</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-[#C9A04F]/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Transactions
            </span>
            <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
              <Receipt size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-foreground">{payments.length}</span>
            <span className="text-xs text-muted-foreground">receipts issued</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">All membership collections to date</p>
        </div>
      </div>

      {/* INVOICES & RECEIPTS LEDGER */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">Transaction Logs</h2>
            <p className="text-xs text-muted-foreground">
              Chronological log of all gym membership collections and payments
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search Txn ID, Member, Receipt..."
                value={txnSearchQuery}
                onChange={(e) => setTxnSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#C9A04F] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1 text-xs">
              <Filter size={13} className="text-muted-foreground" />
              <select
                value={txnMethodFilter}
                onChange={(e) => setTxnMethodFilter(e.target.value)}
                className="bg-transparent text-xs text-foreground focus:outline-none"
              >
                <option value="All">All Methods</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1 text-xs">
              <Filter size={13} className="text-muted-foreground" />
              <select
                value={txnStatusFilter}
                onChange={(e) => setTxnStatusFilter(e.target.value)}
                className="bg-transparent text-xs text-foreground focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="pb-3 pl-2">Transaction ID</th>
                <th className="pb-3">Member</th>
                <th className="pb-3">Description</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-foreground">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-muted-foreground">
                    No transactions match your search and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-muted/30">
                    <td className="py-3.5 pl-2 font-mono text-xs font-semibold text-foreground">
                      <div>{p.id}</div>
                      <div className="text-[11px] text-muted-foreground">{p.receiptNumber}</div>
                    </td>
                    <td className="py-3.5">
                      <div>
                        <Link
                          href={`/members/${p.memberId}`}
                          className="font-medium hover:text-[#C9A04F] transition-colors"
                        >
                          {p.memberName}
                        </Link>
                        <div className="text-[11px] font-mono text-muted-foreground">
                          {p.memberId}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-xs text-muted-foreground">
                      {p.description}
                      {p.reference && (
                        <div className="text-[10px] text-muted-foreground">Ref: {p.reference}</div>
                      )}
                    </td>
                    <td className="py-3.5 font-bold text-foreground">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getMethodBadge(
                          p.method
                        )}`}
                      >
                        {p.method}
                      </span>
                    </td>
                    <td className="py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      {p.paymentDate}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.status === "Paid"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-2 text-right whitespace-nowrap">
                      <button
                        onClick={() => setReceiptRecord(p)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:border-[#C9A04F] hover:text-[#C9A04F] transition-colors"
                      >
                        <Receipt size={13} />
                        <span>Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DIRECT RECORD PAYMENT MODAL */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsRecordModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 border-b border-border pb-4">
              <CreditCard size={20} className="text-[#C9A04F]" />
              <h2 className="text-lg font-bold text-foreground">Record Member Payment</h2>
            </div>

            <form onSubmit={handleRecordPayment} noValidate className="mt-5 space-y-4">
              {/* Member select */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Member <span className="text-red-400">*</span>
                </label>
                <select
                  value={formMemberId}
                  onChange={(e) => setFormMemberId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#C9A04F] focus:outline-none"
                >
                  <option value="">-- Choose Member --</option>
                  {sortMembersByNumericId(members).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} - {m.name} ({m.plan})
                    </option>
                  ))}
                </select>
                {formErrors.memberId && (
                  <p className="mt-1 text-xs text-red-400">{formErrors.memberId}</p>
                )}
              </div>

              {/* Amount & Method */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Amount (INR ₹) <span className="text-red-400">*</span>
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={formAmount}
                      onChange={(e) => setFormAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-border bg-background py-2.5 pl-8 pr-3 text-sm text-foreground focus:border-[#C9A04F] focus:outline-none"
                    />
                  </div>
                  {formErrors.amount && (
                    <p className="mt-1 text-xs text-red-400">{formErrors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Payment Method
                  </label>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#C9A04F] focus:outline-none"
                  >
                    <option value="UPI">UPI / QR Code</option>
                    <option value="Card">Debit / Credit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer / NEFT</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description / Purpose <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Standard 3-Month Membership Fee"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A04F] focus:outline-none"
                />
                {formErrors.description && (
                  <p className="mt-1 text-xs text-red-400">{formErrors.description}</p>
                )}
              </div>

              {/* Reference & Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Reference / UTR / Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UPI/2026/123456"
                    value={formReference}
                    onChange={(e) => setFormReference(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A04F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Payment Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as PaymentStatus)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#C9A04F] focus:outline-none"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1A1815] px-5 py-2.5 text-sm font-bold text-[#FAF8F5] transition-all hover:bg-[#8E735B]"
                >
                  Confirm & Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {receiptRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => setReceiptRecord(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground print:hidden"
            >
              <X size={18} />
            </button>

            {/* Printable Receipt Content */}
            <div id="gymcore-official-receipt" className="space-y-6">
              {/* Receipt Header */}
              <div className="border-b border-border pb-4 text-center">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C9A04F] text-black font-extrabold text-lg shadow-md mb-2">
                  GC
                </div>
                <h3 className="text-xl font-black tracking-wider text-foreground">GYMCORE</h3>
                <p className="text-xs tracking-widest text-[#C9A04F] font-semibold uppercase">
                  Official Payment Receipt
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Receipt No: <span className="font-mono font-bold text-foreground">{receiptRecord.receiptNumber}</span>
                </p>
              </div>

              {/* Transaction Key Details */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background/50 p-4 text-xs">
                <div>
                  <span className="text-muted-foreground">Receipt Number:</span>
                  <div className="font-mono font-bold text-foreground mt-0.5">
                    {receiptRecord.receiptNumber}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Transaction ID:</span>
                  <div className="font-mono text-foreground mt-0.5">{receiptRecord.id}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Date:</span>
                  <div className="font-medium text-foreground mt-0.5">
                    {receiptRecord.paymentDate}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Mode:</span>
                  <div className="font-semibold text-emerald-400 mt-0.5">
                    {receiptRecord.method}
                  </div>
                </div>
              </div>

              {/* Member & Plan Details */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Billed To (Member):</span>
                  <span className="font-bold text-foreground">
                    {receiptRecord.memberName} ({receiptRecord.memberId})
                  </span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Description:</span>
                  <span className="font-medium text-foreground text-right max-w-[240px]">
                    {receiptRecord.description}
                  </span>
                </div>
                {receiptRecord.reference && (
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">UTR / Transaction Ref:</span>
                    <span className="font-mono text-muted-foreground">
                      {receiptRecord.reference}
                    </span>
                  </div>
                )}
              </div>

              {/* Amount Breakdown */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Base Amount</span>
                  <span>
                    ₹{Math.round(receiptRecord.amount / 1.18).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>GST (18% inclusive)</span>
                  <span>
                    ₹
                    {(
                      receiptRecord.amount - Math.round(receiptRecord.amount / 1.18)
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-2 text-sm font-bold text-foreground">
                  <span>Total Amount Paid</span>
                  <span className="text-[#C9A04F]">
                    ₹{receiptRecord.amount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Payment Status:</span>
                  <span
                    className={`font-semibold ${
                      receiptRecord.status === "Paid" ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {receiptRecord.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Footer Note */}
              <div className="border-t border-border pt-3 text-center text-[11px] text-muted-foreground">
                <p>Thank you for training with GYMCORE Fitness Club.</p>
                <p className="mt-0.5">This is a computer-generated membership payment receipt (Demo). For a statutory tax invoice, please contact the front desk.</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 print:hidden">
              <button
                onClick={() => setReceiptRecord(null)}
                className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                Close
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-xl bg-[#1A1815] px-4 py-2 text-xs font-bold text-[#FAF8F5] transition-all hover:bg-[#8E735B]"
              >
                <Printer size={14} />
                <span>Print Official Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
