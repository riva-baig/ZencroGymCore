/**
 * GYMCORE Backend Sync & Adaptation Layer
 * Connects FastAPI REST APIs (Days 1–7) with frontend state stores.
 * Normalizes backend schemas (full_name, amount_paise, ISO timestamps)
 * to frontend formats, maintaining reactivity and RBAC compliance.
 */

import {
  api,
  getStoredAuthToken,
  getActiveSession,
  isDemoModeEnabled,
} from "./api-client";
import {
  type Member,
  type AttendanceRecord,
  type PaymentRecord,
  type DueItem,
  type MembershipPlanItem,
  type StaffMember,
  saveMembers,
  getStoredMembers,
  saveAttendance,
  getStoredAttendance,
  savePayments,
  getStoredPayments,
  saveDues,
  savePlans,
  getStoredPlans,
  saveStaff,
  getStoredStaff,
} from "./mock-data";
import {
  type AuditRecord,
  type AuditActionType,
  type AuditEntityType,
  getStoredAuditLogs,
  AUDIT_STORAGE_KEY,
} from "./audit-trail";

export function isBackendConnected(): boolean {
  return !!getStoredAuthToken() && !isDemoModeEnabled();
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MEMBERS MODULE SYNC
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncMembersFromBackend(): Promise<{ success: boolean; members: Member[]; error?: string }> {
  if (!getStoredAuthToken() && !isDemoModeEnabled()) {
    return { success: false, members: getStoredMembers(), error: "Not authenticated" };
  }
  try {
    const res = await api.members.list({ page: 1, page_size: 100 });
    if (res.success && res.data) {
      // Attempt to get membership plan assignments & status from backend memberships
      const memberPlanMap: Record<string, string> = {};
      const memberStatusMap: Record<string, "Active" | "Expired" | "Frozen"> = {};
      const memberValidUntilMap: Record<string, string> = {};

      try {
        const memRes = await api.memberships.list({ page: 1, page_size: 100 });
        if (memRes.success && memRes.data && Array.isArray(memRes.data.items)) {
          // Backend memberships are ordered by created_at DESC; first hit is the latest membership
          for (const m of memRes.data.items) {
            const item = m as any;
            const memId = String(item.member_id || "");
            if (!memId) continue;

            if (!memberPlanMap[memId] && item.membership_plan?.name) {
              memberPlanMap[memId] = item.membership_plan.name;
            }

            if (!memberStatusMap[memId] && item.status) {
              const msStatus = String(item.status).toUpperCase();
              if (msStatus === "FROZEN") {
                memberStatusMap[memId] = "Frozen";
              } else if (msStatus === "ACTIVE") {
                memberStatusMap[memId] = "Active";
              } else if (msStatus === "EXPIRED" || msStatus === "CANCELLED") {
                memberStatusMap[memId] = "Expired";
              }
            }

            if (!memberValidUntilMap[memId] && item.end_date) {
              try {
                const d = new Date(item.end_date);
                if (!isNaN(d.getTime())) {
                  memberValidUntilMap[memId] = d.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  });
                }
              } catch {}
            }
          }
        }
      } catch {
        // Memberships list non-fatal
      }

      // Existing local members map to preserve locally assigned plan, status, and stats
      const existingMembers = getStoredMembers();
      const existingPlanMap: Record<string, string> = {};
      const existingStatusMap: Record<string, "Active" | "Expired" | "Frozen"> = {};
      const existingValidUntilMap: Record<string, string> = {};
      const existingVisitsMap: Record<string, number> = {};
      const existingLastVisitMap: Record<string, string | undefined> = {};

      for (const em of existingMembers) {
        if (em.id) {
          if (em.plan && em.plan !== "Standard") {
            existingPlanMap[em.id] = em.plan;
            existingPlanMap[em.name.toLowerCase()] = em.plan;
          }
          if (em.status) {
            existingStatusMap[em.id] = em.status;
            existingStatusMap[em.name.toLowerCase()] = em.status;
          }
          if (em.validUntil) {
            existingValidUntilMap[em.id] = em.validUntil;
            existingValidUntilMap[em.name.toLowerCase()] = em.validUntil;
          }
          if (em.totalVisits) {
            existingVisitsMap[em.id] = em.totalVisits;
          }
          if (em.lastVisit) {
            existingLastVisitMap[em.id] = em.lastVisit;
          }
        }
      }

      const activePlans = getStoredPlans();
      const defaultPlanName = activePlans.length > 0 ? activePlans[0].name : "Standard";

      const backendMembers: Member[] = res.data.items.map((item) => {
        const statusMap: Record<string, "Active" | "Expired" | "Frozen"> = {
          ACTIVE: "Active",
          FROZEN: "Frozen",
          EXPIRED: "Expired",
          INACTIVE: "Expired",
          CANCELLED: "Expired",
        };

        const memberIdStr = String(item.id);
        const resolvedPlan =
          memberPlanMap[memberIdStr] ||
          existingPlanMap[memberIdStr] ||
          existingPlanMap[item.full_name?.toLowerCase()] ||
          (activePlans.length === 1 ? activePlans[0].name : defaultPlanName);

        // Status resolution priority:
        // 1. Backend membership status (from /memberships)
        // 2. Existing local status (preserves local freeze / demo mode state)
        // 3. Backend member.status (from /members)
        // 4. Default to Active
        let resolvedStatus: "Active" | "Expired" | "Frozen" = "Active";
        if (memberStatusMap[memberIdStr]) {
          resolvedStatus = memberStatusMap[memberIdStr];
        } else if (existingStatusMap[memberIdStr] === "Frozen") {
          resolvedStatus = "Frozen";
        } else if (item.full_name && existingStatusMap[item.full_name.toLowerCase()] === "Frozen") {
          resolvedStatus = "Frozen";
        } else if (item.status && statusMap[item.status]) {
          resolvedStatus = statusMap[item.status];
        } else if (existingStatusMap[memberIdStr]) {
          resolvedStatus = existingStatusMap[memberIdStr];
        }

        const resolvedValidUntil =
          memberValidUntilMap[memberIdStr] ||
          existingValidUntilMap[memberIdStr] ||
          (item.full_name ? existingValidUntilMap[item.full_name.toLowerCase()] : undefined);

        const emName = item.emergency_contact_name?.trim();
        const emPhone = item.emergency_contact_phone?.trim();
        const emCombined = emName && emPhone ? `${emName} (${emPhone})` : emName || emPhone || undefined;

        return {
          id: memberIdStr,
          name: item.full_name,
          email: item.email || "",
          phone: item.phone || "",
          plan: resolvedPlan,
          joinDate: item.created_at
            ? new Date(item.created_at).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Today",
          status: resolvedStatus,
          validUntil: resolvedValidUntil,
          totalVisits: existingVisitsMap[memberIdStr] ?? 0,
          lastVisit: existingLastVisitMap[memberIdStr],
          emergencyContactName: emName || undefined,
          emergencyContactPhone: emPhone || undefined,
          emergencyContact: emCombined,
          address: item.address || undefined,
        };
      });
      saveMembers(backendMembers);
      return { success: true, members: backendMembers };
    }
    return { success: false, members: getStoredMembers(), error: res.error };
  } catch (err: any) {
    return { success: false, members: getStoredMembers(), error: err?.message || "Failed to sync members" };
  }
}

export async function createMemberOnBackend(data: {
  name: string;
  email?: string;
  phone?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContact?: string;
  address?: string;
  planName?: string;
}): Promise<{ success: boolean; member?: Member; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.members.create({
      full_name: data.name.trim(),
      email: data.email?.trim() || undefined,
      phone: data.phone?.trim() || undefined,
      emergency_contact_name: data.emergencyContactName?.trim() || data.emergencyContact?.trim() || undefined,
      emergency_contact_phone: data.emergencyContactPhone?.trim() || undefined,
      address: data.address?.trim() || undefined,
    });
    if (!res.success || !res.data) {
      return { success: false, error: res.error || "Failed to create member on backend" };
    }
  }
  return { success: true };
}

export async function updateMemberOnBackend(
  id: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    emergencyContact?: string;
    address?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.members.update(id, {
      full_name: data.name?.trim(),
      email: data.email?.trim(),
      phone: data.phone?.trim(),
      emergency_contact_name: data.emergencyContact?.trim(),
      address: data.address?.trim(),
    });
    if (!res.success) {
      return { success: false, error: res.error || "Failed to update member on backend" };
    }
  }
  return { success: true };
}

export async function deleteMemberOnBackend(id: string): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.members.delete(id);
    if (!res.success) {
      return { success: false, error: res.error || "Failed to deactivate member on backend" };
    }
  }
  return { success: true };
}

/**
 * FREEZE / UNFREEZE / RENEW MEMBER ON BACKEND
 */
export async function freezeMemberOnBackend(
  memberId: string,
  reason: string = "Member requested freeze"
): Promise<{ success: boolean; error?: string }> {
  // 1. Immediately ensure local store has Frozen status
  const members = getStoredMembers();
  const target = members.find((m) => m.id.toLowerCase() === memberId.toLowerCase());
  if (target) {
    target.status = "Frozen";
    saveMembers(members);
  }

  const token = getStoredAuthToken();
  if (!token) {
    return { success: true };
  }

  try {
    // 2. Fetch memberships for this member from backend
    const memRes = await api.memberships.list({ member_id: memberId, page: 1, page_size: 10 });
    let membershipId: string | null = null;
    let membershipEndDate: string | null = null;

    if (memRes.success && memRes.data && Array.isArray(memRes.data.items) && memRes.data.items.length > 0) {
      // Find an active or existing membership
      const ms = memRes.data.items.find((m: any) => String(m.status).toUpperCase() === "ACTIVE") || memRes.data.items[0];
      if (ms) {
        membershipId = String(ms.id);
        membershipEndDate = ms.end_date;
      }
    }

    // If member has no backend membership row yet, create one from their plan
    if (!membershipId) {
      const plansRes = await api.membershipPlans.list({ include_inactive: false });
      if (plansRes.success && plansRes.data) {
        const rawPlans = (Array.isArray(plansRes.data) ? plansRes.data : (plansRes.data as any).items || []) as any[];
        if (rawPlans.length > 0) {
          const matchingPlan = rawPlans.find((p: any) => p.name?.toLowerCase() === target?.plan?.toLowerCase()) || rawPlans[0];
          const now = new Date();
          const startStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
          const createMs = await api.memberships.create({
            member_id: memberId,
            plan_id: matchingPlan.id,
            start_date: startStr,
          });
          if (createMs.success && createMs.data) {
            membershipId = String(createMs.data.id);
            membershipEndDate = (createMs.data as any).end_date;
          }
        }
      }
    }

    if (membershipId) {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      // Default freeze for 30 days
      const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      let freezeEndStr = `${thirtyDays.getFullYear()}-${String(thirtyDays.getMonth() + 1).padStart(2, "0")}-${String(thirtyDays.getDate()).padStart(2, "0")}`;

      if (membershipEndDate) {
        const endD = new Date(membershipEndDate);
        if (endD > now && thirtyDays >= endD) {
          freezeEndStr = membershipEndDate;
        }
      }

      const freezeRes = await api.memberships.freeze(membershipId, {
        freeze_start_date: todayStr,
        freeze_end_date: freezeEndStr,
        reason,
      });

      if (!freezeRes.success) {
        console.warn("Backend membership freeze warning:", freezeRes.error);
      }
    }

    // Refresh store from backend to lock in synchronization
    await syncMembersFromBackend();
    return { success: true };
  } catch (err: any) {
    console.error("Failed to freeze member on backend:", err);
    return { success: false, error: err?.message || "Freeze operation failed" };
  }
}

export async function unfreezeMemberOnBackend(
  memberId: string,
  reason: string = "Member requested unfreeze"
): Promise<{ success: boolean; error?: string }> {
  // 1. Immediately ensure local store has Active status
  const members = getStoredMembers();
  const target = members.find((m) => m.id.toLowerCase() === memberId.toLowerCase());
  if (target) {
    target.status = "Active";
    saveMembers(members);
  }

  const token = getStoredAuthToken();
  if (!token) {
    return { success: true };
  }

  try {
    const memRes = await api.memberships.list({ member_id: memberId, page: 1, page_size: 10 });
    if (memRes.success && memRes.data && Array.isArray(memRes.data.items)) {
      const frozenMs = memRes.data.items.find((m: any) => String(m.status).toUpperCase() === "FROZEN");
      if (frozenMs) {
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const unfreezeRes = await api.memberships.unfreeze(String(frozenMs.id), {
          unfreeze_date: todayStr,
          reason,
        });
        if (!unfreezeRes.success) {
          console.warn("Backend membership unfreeze warning:", unfreezeRes.error);
        }
      }
    }

    // Refresh store from backend to lock in synchronization
    await syncMembersFromBackend();
    return { success: true };
  } catch (err: any) {
    console.error("Failed to unfreeze member on backend:", err);
    return { success: false, error: err?.message || "Unfreeze operation failed" };
  }
}

export async function renewMemberOnBackend(
  memberId: string,
  durationMonths: number = 12
): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (!token) return { success: true };

  try {
    const memRes = await api.memberships.list({ member_id: memberId, page: 1, page_size: 10 });
    if (memRes.success && memRes.data && Array.isArray(memRes.data.items) && memRes.data.items.length > 0) {
      const ms = memRes.data.items[0];
      await api.memberships.renew(String(ms.id), {
        duration_days: durationMonths * 30,
      });
      await syncMembersFromBackend();
    }
    return { success: true };
  } catch {
    return { success: true };
  }
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ATTENDANCE MODULE SYNC
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncAttendanceFromBackend(): Promise<{ success: boolean; records: AttendanceRecord[]; error?: string }> {
  const token = getStoredAuthToken();
  if (!token) {
    return { success: false, records: getStoredAttendance(), error: "Not authenticated" };
  }
  const res = await api.attendance.getToday();
  if (res.success && res.data) {
    const backendRecords: AttendanceRecord[] = res.data.map((item) => {
      const checkInDate = new Date(item.check_in_time);
      const checkInTimeStr = checkInDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      const checkOutTimeStr = item.check_out_time
        ? new Date(item.check_out_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
        : undefined;

      return {
        id: String(item.id),
        memberId: String(item.member_id),
        memberName: item.member_name,
        memberPlan: "Standard",
        date: checkInDate.toISOString().slice(0, 10),
        checkInTime: checkInTimeStr,
        checkOutTime: checkOutTimeStr,
        status: (item.check_out_time ? "Checked Out" : "Present") as AttendanceRecord["status"],
        isOverride: !!item.override,
        overrideReason: item.override ? "Authorized administrative override" : undefined,
      };
    });
    saveAttendance(backendRecords);
    return { success: true, records: backendRecords };
  }
  return { success: false, records: getStoredAttendance(), error: res.error };
}

export async function checkInOnBackend(data: {
  memberId: string;
  override?: boolean;
  overrideReason?: string;
}): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.attendance.checkIn({
      member_id: data.memberId,
      override: !!data.override,
      override_reason: data.overrideReason?.trim() || undefined,
    });
    if (!res.success) {
      return { success: false, error: res.error || "Check-in failed" };
    }
  }
  return { success: true };
}

export async function checkOutOnBackend(attendanceId: string, notes?: string): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.attendance.checkOut(attendanceId, { notes });
    if (!res.success) {
      return { success: false, error: res.error || "Check-out failed" };
    }
  }
  return { success: true };
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * PAYMENTS & INVOICES MODULE SYNC
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncPaymentsFromBackend(): Promise<{ success: boolean; payments: PaymentRecord[]; error?: string }> {
  const token = getStoredAuthToken();
  if (!token) {
    return { success: false, payments: getStoredPayments(), error: "Not authenticated" };
  }
  const res = await api.payments.list({ page: 1, page_size: 100 });
  if (res.success && res.data) {
    const backendPayments: PaymentRecord[] = res.data.items.map((item) => {
      const methodMap: Record<string, "Cash" | "UPI" | "Card" | "Bank Transfer"> = {
        CASH: "Cash",
        UPI: "UPI",
        CARD: "Card",
        BANK_TRANSFER: "Bank Transfer",
        CHEQUE: "Bank Transfer",
      };
      const statusMap: Record<string, "Paid" | "Pending" | "Refunded"> = {
        COMPLETED: "Paid",
        PENDING: "Pending",
        FAILED: "Pending",
        REFUNDED: "Refunded",
        PARTIALLY_REFUNDED: "Paid",
        REVERSED: "Refunded",
      };

      const pDate = new Date(item.payment_date);
      const dateStr = pDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

      return {
        id: String(item.id),
        receiptNumber: item.receipt_number || `RCP-${String(item.id).slice(-4)}`,
        memberId: String(item.member_id),
        memberName: "Gym Member",
        amount: Math.round(item.amount_paise / 100),
        paymentDate: dateStr,
        method: methodMap[item.payment_method] || "UPI",
        description: item.notes || "Membership Fee Payment",
        status: statusMap[item.payment_status] || "Paid",
      };
    });
    savePayments(backendPayments);
    return { success: true, payments: backendPayments };
  }
  return { success: false, payments: getStoredPayments(), error: res.error };
}

export async function recordPaymentOnBackend(data: {
  memberId: string;
  amount: number;
  method: "Cash" | "UPI" | "Card" | "Bank Transfer";
  invoiceId?: string;
  notes?: string;
}): Promise<{ success: boolean; receiptNumber?: string; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const methodEnumMap: Record<string, "CASH" | "UPI" | "CARD" | "BANK_TRANSFER" | "CHEQUE"> = {
      Cash: "CASH",
      UPI: "UPI",
      Card: "CARD",
      "Bank Transfer": "BANK_TRANSFER",
    };
    const res = await api.payments.create({
      member_id: data.memberId,
      amount_paise: Math.round(data.amount * 100),
      payment_method: methodEnumMap[data.method] || "UPI",
      invoice_id: data.invoiceId,
      notes: data.notes?.trim() || undefined,
      auto_generate_receipt: true,
    });
    if (!res.success || !res.data) {
      return { success: false, error: res.error || "Payment recording failed" };
    }
    return { success: true, receiptNumber: res.data.receipt_number };
  }
  return { success: true, receiptNumber: `RCP-${Date.now().toString().slice(-4)}` };
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * DUES & INVOICES SYNC
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncDuesFromBackend(): Promise<{ success: boolean; dues: DueItem[]; error?: string }> {
  const token = getStoredAuthToken();
  if (!token) return { success: false, dues: [], error: "Not authenticated" };

  const res = await api.invoices.list({ page: 1, page_size: 100, status: "ISSUED" });
  if (res.success && res.data) {
    const backendDues: DueItem[] = res.data.items.map((inv) => ({
      id: String(inv.id),
      memberId: String(inv.member_id),
      memberName: "Member",
      memberPlan: "Standard",
      totalAmount: Math.round(inv.amount_paise / 100),
      amountPaid: Math.round(inv.paid_amount_paise / 100),
      remainingBalance: Math.round(inv.balance_amount_paise / 100),
      dueDate: inv.due_date,
      planName: inv.description || "Gym Membership Dues",
      description: inv.description || "Gym Membership Dues",
      status: (inv.invoice_status === "PAID" ? "Paid" : inv.paid_amount_paise > 0 ? "Partially Paid" : "Pending") as DueItem["status"],
      createdAt: inv.issue_date,
      payments: [],
    }));
    saveDues(backendDues);
    return { success: true, dues: backendDues };
  }
  return { success: false, dues: [], error: res.error };
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MEMBERSHIP PLANS SYNC
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncPlansFromBackend(): Promise<{ success: boolean; plans: MembershipPlanItem[]; error?: string }> {
  const token = getStoredAuthToken();
  if (!token) return { success: false, plans: getStoredPlans(), error: "Not authenticated" };

  try {
    const res = await api.membershipPlans.list({ include_inactive: false });
    if (res.success && res.data) {
      const rawList = Array.isArray(res.data)
        ? res.data
        : Array.isArray((res.data as any).items)
        ? (res.data as any).items
        : [];

      const backendPlans: MembershipPlanItem[] = rawList.map((p: any) => {
        let months = 1;
        if (p.duration_unit === "MONTHS" && typeof p.duration === "number") {
          months = p.duration;
        } else if (p.duration_unit === "DAYS" && typeof p.duration === "number") {
          months = Math.max(1, Math.round(p.duration / 30));
        } else if (typeof p.duration_days === "number") {
          months = Math.max(1, Math.round(p.duration_days / 30));
        } else if (typeof p.duration === "number") {
          months = p.duration;
        }

        let price = 0;
        if (typeof p.price !== "undefined" && p.price !== null) {
          price = typeof p.price === "string" ? parseFloat(p.price) : Number(p.price);
        } else if (typeof p.price_paise !== "undefined" && p.price_paise !== null) {
          price = Math.round(p.price_paise / 100);
        }

        const durationLabel =
          months === 1
            ? "1 Month"
            : months === 12
            ? "12 Months (1 Year)"
            : `${months} Months`;

        return {
          id: String(p.id),
          name: p.name,
          durationMonths: months,
          durationLabel,
          tagline: p.description || "Full access gym membership",
          price,
          description: p.description || `${p.name} Membership Plan`,
          features: ["Full Gym Floor Access", "Locker Room Access", "Mobile app check-in"],
          color: "border-border",
        };
      });

      if (backendPlans.length > 0) {
        savePlans(backendPlans);
        return { success: true, plans: backendPlans };
      }
      return { success: true, plans: getStoredPlans() };
    }
    return { success: false, plans: getStoredPlans(), error: res.error };
  } catch (err: any) {
    return { success: false, plans: getStoredPlans(), error: err?.message || "Failed to sync plans" };
  }
}

export async function createPlanOnBackend(data: {
  name: string;
  durationMonths: number;
  price: number;
  description?: string;
}): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.membershipPlans.create({
      name: data.name.trim(),
      description: data.description?.trim(),
      duration: data.durationMonths,
      duration_unit: "MONTHS",
      price: data.price,
      duration_days: data.durationMonths * 30,
      price_paise: Math.round(data.price * 100),
    });
    if (!res.success) {
      return { success: false, error: res.error || "Failed to create membership plan" };
    }
  }
  return { success: true };
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * STAFF MODULE SYNC (RBAC ENFORCED)
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncStaffFromBackend(): Promise<{ success: boolean; staff: StaffMember[]; error?: string }> {
  const token = getStoredAuthToken();
  const session = getActiveSession();
  if (!token || session?.role === "Front Desk") {
    return { success: false, staff: getStoredStaff(), error: "Front Desk does not have staff permissions" };
  }
  const res = await api.staff.list();
  if (res.success && res.data) {
    const backendStaff: StaffMember[] = res.data.items.map((s) => ({
      id: String(s.id),
      name: s.name || s.email.split("@")[0].toUpperCase(),
      role: s.role === "MANAGER" ? "Gym Manager" : "Receptionist",
      email: s.email,
      phone: s.phone || "9876543210",
      joiningDate: s.created_at ? new Date(s.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Today",
      status: s.is_active ? "Active" : "Inactive",
      salary: 45000,
    }));
    saveStaff(backendStaff);
    return { success: true, staff: backendStaff };
  }
  return { success: false, staff: getStoredStaff(), error: res.error };
}

export async function createStaffOnBackend(data: {
  name: string;
  email: string;
  password?: string;
  role: "Manager" | "Front Desk";
  phone?: string;
}): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.staff.create({
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
      password: data.password || "StaffPass@123",
      role: data.role === "Manager" ? "MANAGER" : "FRONT_DESK",
      phone: data.phone?.trim(),
    });
    if (!res.success) {
      return { success: false, error: res.error || "Failed to create staff account" };
    }
  }
  return { success: true };
}

export async function updateStaffStatusOnBackend(
  id: string,
  isActive: boolean,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.staff.updateStatus(id, { is_active: isActive, reason });
    if (!res.success) {
      return { success: false, error: res.error || "Failed to update staff status" };
    }
  }
  return { success: true };
}

export async function updateStaffRoleOnBackend(
  id: string,
  role: "Manager" | "Front Desk",
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const token = getStoredAuthToken();
  if (token) {
    const res = await api.staff.updateRole(id, {
      role: role === "Manager" ? "MANAGER" : "FRONT_DESK",
      reason,
    });
    if (!res.success) {
      return { success: false, error: res.error || "Failed to update staff role" };
    }
  }
  return { success: true };
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * AUDIT LOGS MODULE SYNC (READ ONLY)
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function syncAuditLogsFromBackend(params?: {
  action?: string;
  resource_type?: string;
}): Promise<{ success: boolean; logs: AuditRecord[]; error?: string }> {
  const token = getStoredAuthToken();
  const session = getActiveSession();
  if (!token || session?.role === "Front Desk") {
    return { success: false, logs: getStoredAuditLogs(), error: "Audit logs restricted to Owner/Manager" };
  }
  const res = await api.audit.list(params);
  if (res.success && res.data) {
    const backendLogs: AuditRecord[] = res.data.items.map((log) => ({
      id: String(log.id),
      timestamp: log.created_at,
      action: log.action as AuditActionType,
      actionLabel: log.action.replace(/_/g, " "),
      entityType: (log.resource_type || "System") as AuditEntityType,
      entityId: log.resource_id || String(log.id),
      entityName: log.resource_type || "Record",
      performedBy: log.user_id ? "Staff Member" : "System",
      description: `${log.action} on ${log.resource_type} (${log.resource_id || "global"})`,
      severity: (log.action.includes("DELETE") || log.action.includes("CANCEL") ? "warning" : "info") as AuditRecord["severity"],
    }));
    if (typeof window !== "undefined") {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(backendLogs));
      window.dispatchEvent(new Event("gymcore_audit_change"));
    }
    return { success: true, logs: backendLogs };
  }
  return { success: false, logs: getStoredAuditLogs(), error: res.error };
}
