import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { LedgerHead, LedgerEmpty, LedgerLoading } from "../../components/admin/AdminUI";
import { couponApi } from "../../services/api";
import {
  Tag, Plus, Search, Edit2, Trash2, X, Check, AlertCircle,
  Percent, DollarSign, Calendar, Users, ToggleLeft, ToggleRight,
  ChevronDown, Loader2, RefreshCw,
} from "lucide-react";

/* ── helpers ──────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n ?? 0);

const fmtDate = (s) =>
  s ? new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const isExpired = (expiresAt) => expiresAt && new Date(expiresAt) < new Date();

const EMPTY_FORM = {
  code: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  minOrderAmount: "",
  maxDiscountAmount: "",
  maxUses: "",
  expiresAt: "",
  active: true,
};

/* ── StatusBadge ──────────────────────────────────────────────── */
const StatusBadge = ({ coupon }) => {
  if (!coupon.active)
    return <span className="status-pill status-neutral">Inactive</span>;
  if (isExpired(coupon.expiresAt))
    return <span className="status-pill status-gold">Expired</span>;
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses)
    return <span className="status-pill status-red">Exhausted</span>;
  return <span className="status-pill status-moss">Active</span>;
};

/* ── Modal ────────────────────────────────────────────────────── */
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
    <div className="absolute inset-0 bg-brand-black/55 backdrop-blur-[2px]" onClick={onClose} />
    <div className="ledger-modal relative max-h-[92dvh] max-w-lg overflow-y-auto rounded-b-none sm:rounded-b-[1.4rem]">
      <div className="ledger-modal-head sticky top-0 z-10 flex items-center justify-between gap-3">
        <div><p className="label-caption">Coupon ticket</p><h2 className="font-serif text-2xl font-semibold text-brand-moss">{title}</h2></div>
        <button
          type="button"
          onClick={onClose}
          className="admin-icon-btn" aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </div>
  </div>
);

/* ── CouponForm ───────────────────────────────────────────────── */
const CouponForm = ({ initial, onSave, onCancel, saving }) => {
  const [form, setForm] = useState(() => {
    if (!initial) return EMPTY_FORM;
    return {
      code: initial.code ?? "",
      description: initial.description ?? "",
      discountType: initial.discountType ?? "PERCENTAGE",
      discountValue: initial.discountValue ?? "",
      minOrderAmount: initial.minOrderAmount ?? "",
      maxDiscountAmount: initial.maxDiscountAmount ?? "",
      maxUses: initial.maxUses ?? "",
      expiresAt: initial.expiresAt ? initial.expiresAt.slice(0, 16) : "",
      active: initial.active ?? true,
    };
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.code.trim()) e.code = "Code is required";
    else if (!/^[A-Z0-9_-]+$/.test(form.code)) e.code = "Only uppercase letters, digits, _ and - allowed";
    if (!form.discountValue || isNaN(form.discountValue) || Number(form.discountValue) <= 0)
      e.discountValue = "Enter a positive discount value";
    if (form.discountType === "PERCENTAGE" && Number(form.discountValue) > 100)
      e.discountValue = "Percentage cannot exceed 100";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave({
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
      maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      expiresAt: form.expiresAt || null,
      active: form.active,
    });
  };

  const field = (label, name, type = "text", placeholder = "", extra = {}) => (
    <div>
      <label className="ledger-label">{label}</label>
      <input
        type={type}
        value={form[name]}
        onChange={e => set(name, type === "checkbox" ? e.target.checked : e.target.value)}
        placeholder={placeholder}
        className={`input-field ${errors[name] ? "field-invalid" : ""}`}
        {...extra}
      />
      {errors[name] && <p className="field-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Code */}
      <div>
        <label className="ledger-label">Coupon Code <span className="text-red-700">*</span></label>
        <input
          value={form.code}
          onChange={e => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
          placeholder="e.g. SAVE20"
          className={`input-field font-mono font-bold uppercase tracking-widest ${errors.code ? "field-invalid" : ""}`}
          disabled={!!initial}
        />
        {initial && <p className="mt-1 text-xs text-brand-earth/45">Coupon code cannot be changed after creation.</p>}
        {errors.code && <p className="field-error">{errors.code}</p>}
      </div>

      {field("Description (optional)", "description", "text", "e.g. New user discount")}

      {/* Discount type + value */}
      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <div>
          <label className="ledger-label">Discount Type <span className="text-red-700">*</span></label>
          <div className="relative">
            <select
              value={form.discountType}
              onChange={e => set("discountType", e.target.value)}
              className="input-field appearance-none pr-10 font-semibold"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed (₹)</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-earth/45 pointer-events-none" />
          </div>
        </div>
        <div>
          <label className="ledger-label">
            Value <span className="text-red-700">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-earth/45 text-sm">
              {form.discountType === "PERCENTAGE" ? "%" : "₹"}
            </span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.discountValue}
              onChange={e => set("discountValue", e.target.value)}
              placeholder="e.g. 20"
              className={`input-field pl-9 ${errors.discountValue ? "field-invalid" : ""}`}
            />
          </div>
          {errors.discountValue && <p className="field-error">{errors.discountValue}</p>}
        </div>
      </div>

      {/* Min order + max discount */}
      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <div>
          <label className="ledger-label">Min Order (₹)</label>
          <input
            type="number" min="0" step="1"
            value={form.minOrderAmount}
            onChange={e => set("minOrderAmount", e.target.value)}
            placeholder="0"
            className="input-field"
          />
        </div>
        {form.discountType === "PERCENTAGE" && (
          <div>
            <label className="ledger-label">Max Discount (₹)</label>
            <input
              type="number" min="0" step="1"
              value={form.maxDiscountAmount}
              onChange={e => set("maxDiscountAmount", e.target.value)}
              placeholder="No cap"
              className="input-field"
            />
          </div>
        )}
      </div>

      {/* Max uses + expiry */}
      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <div>
          <label className="ledger-label">Max Uses</label>
          <input
            type="number" min="1" step="1"
            value={form.maxUses}
            onChange={e => set("maxUses", e.target.value)}
            placeholder="Unlimited"
            className="input-field"
          />
        </div>
        <div>
          <label className="ledger-label">Expires At</label>
          <input
            type="datetime-local"
            value={form.expiresAt}
            onChange={e => set("expiresAt", e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      {/* Active toggle */}
      <div className="flex min-h-11 items-center gap-3 rounded-2xl border border-dashed border-brand-sage/50 bg-brand-cream/70 px-4 py-2">
        <button
          type="button"
          onClick={() => set("active", !form.active)}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${form.active ? "bg-brand-moss" : "bg-brand-sand"}`} role="switch" aria-checked={form.active} aria-label="Coupon active"
        >
          <span className={`inline-block h-6 w-6 rounded-full bg-brand-cream shadow transition-transform ${form.active ? "translate-x-7" : "translate-x-1"}`} />
        </button>
        <span className="text-[15px] font-semibold text-brand-earth">
          {form.active ? "Active — customers can use this coupon" : "Inactive — coupon disabled"}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn-outline flex-1"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary flex-1"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
          {initial ? "Save Changes" : "Create Coupon"}
        </button>
      </div>
    </form>
  );
};

/* ── AdminCouponsPage ─────────────────────────────────────────── */
const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all | active | inactive | expired

  const [modal, setModal] = useState(null); // null | "create" | "edit"
  const [editTarget, setEditTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await couponApi.getAll();
      setCoupons(Array.isArray(data) ? data : data.content ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* filtering */
  const filtered = coupons.filter(c => {
    const matchSearch =
      !search ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      (c.description ?? "").toLowerCase().includes(search.toLowerCase());

    const expired = isExpired(c.expiresAt);
    const exhausted = c.maxUses && c.usedCount >= c.maxUses;
    const effectivelyActive = c.active && !expired && !exhausted;

    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && effectivelyActive) ||
      (filterStatus === "inactive" && !c.active) ||
      (filterStatus === "expired" && (expired || exhausted));

    return matchSearch && matchStatus;
  });

  /* stats */
  const stats = {
    total: coupons.length,
    active: coupons.filter(c => c.active && !isExpired(c.expiresAt) && !(c.maxUses && c.usedCount >= c.maxUses)).length,
    totalUses: coupons.reduce((s, c) => s + (c.usedCount ?? 0), 0),
  };

  /* handlers */
  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (modal === "edit") {
        await couponApi.update(editTarget.id, data);
        showToast("Coupon updated successfully");
      } else {
        await couponApi.create(data);
        showToast("Coupon created successfully");
      }
      setModal(null);
      setEditTarget(null);
      await load();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await couponApi.delete(deleteId);
      showToast("Coupon deleted");
      setDeleteId(null);
      await load();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  const toggleActive = async (coupon) => {
    try {
      await couponApi.update(coupon.id, { ...coupon, active: !coupon.active });
      setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, active: !c.active } : c));
      showToast(coupon.active ? "Coupon deactivated" : "Coupon activated");
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  /* ── render ── */
  return (
    <AdminLayout>
      {/* Toast */}
      {toast && (
        <div role="status" className={`fixed bottom-24 left-4 right-4 z-[100] flex items-center gap-3 rounded-2xl px-5 py-4 text-[15px] font-bold shadow-2xl transition-all sm:bottom-auto sm:left-auto sm:right-5 sm:top-5 ${
          toast.type === "error" ? "bg-red-700 text-white" : "bg-brand-moss text-brand-cream"
        }`}>
          {toast.type === "error" ? <AlertCircle size={16} /> : <Check size={16} />}
          {toast.msg}
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <Modal title="Delete Coupon" onClose={() => setDeleteId(null)}>
          <p className="hand-note mb-6 text-[17px]">Tear this ticket out of the register? This cannot be undone.</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDeleteId(null)}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-red-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-800 disabled:opacity-60"
            >
              {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={17} />}
              Delete
            </button>
          </div>
        </Modal>
      )}

      {/* Coupon form modal */}
      {(modal === "create" || modal === "edit") && (
        <Modal
          title={modal === "edit" ? `Edit "${editTarget?.code}"` : "Create New Coupon"}
          onClose={() => { setModal(null); setEditTarget(null); }}
        >
          <CouponForm
            initial={editTarget}
            onSave={handleSave}
            onCancel={() => { setModal(null); setEditTarget(null); }}
            saving={saving}
          />
        </Modal>
      )}

      <div className="space-y-6">
        <LedgerHead title="Coupon tickets" sub="A little kindness, torn from the register — discounts for the family's orders.">
          <button type="button" onClick={() => { setEditTarget(null); setModal("create"); }} className="btn-accent">
            <Plus size={18} /> New coupon
          </button>
        </LedgerHead>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total coupons", value: stats.total, icon: Tag, tone: "bg-brand-moss text-brand-yellow" },
            { label: "Active coupons", value: stats.active, icon: Check, tone: "bg-brand-terracotta text-brand-cream" },
            { label: "Total redemptions", value: stats.totalUses, icon: Users, tone: "bg-brand-yellow text-brand-black" },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="ledger-card ledger-lines flex items-center gap-4 p-5">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${tone}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="ledger-num text-3xl">{value}</p>
                <p className="label-caption mt-1">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="admin-toolbar">
          <div className="flex gap-3 flex-wrap items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-earth/45" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by code or description…"
                className="input-field pl-12"
              />
            </div>

            {/* Status filter */}
            <div className="flex flex-wrap items-center gap-1 rounded-full border border-brand-sage/40 bg-white/80 p-1" role="group" aria-label="Filter by status">
              {["all", "active", "inactive", "expired"].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilterStatus(s)}
                  className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold capitalize transition-colors ${
                    filterStatus === s
                      ? "bg-brand-moss text-brand-cream"
                      : "text-brand-earth/65 hover:text-brand-moss"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={load}
              className="admin-icon-btn"
              title="Refresh" aria-label="Refresh coupons"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="ledger-card overflow-hidden">
          {loading ? (
<LedgerLoading label="Counting the coupon tickets…" />
          ) : error ? (
            <div className="p-4 sm:p-6">
              <div className="alert-letter" role="alert">
                <AlertCircle size={20} className="mt-0.5 shrink-0 text-brand-terracotta" />
                <div>
                  <p className="font-bold">{error}</p>
                  <button type="button" onClick={load} className="btn-outline mt-3 px-5 py-2">Try again</button>
                </div>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-4 sm:p-6">
              <LedgerEmpty
                title="No coupon tickets here"
                sub={search || filterStatus !== "all" ? "Nothing matches those filters. Loosen them and the register opens again." : "The ticket book is fresh. Tear out the first coupon for your customers."}
              >
                {!search && filterStatus === "all" && (
                  <button type="button" onClick={() => { setEditTarget(null); setModal("create"); }} className="btn-accent">
                    <Plus size={18} /> Create your first coupon
                  </button>
                )}
              </LedgerEmpty>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table min-w-[720px]">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th className="hidden md:table-cell">Discount</th>
                    <th className="hidden lg:table-cell">Min Order</th>
                    <th>Usage</th>
                    <th className="hidden lg:table-cell">Expires</th>
                    <th>Status</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((coupon, idx) => (
<tr key={coupon.id}>
                      {/* Code */}
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-moss">
                            <Tag size={17} className="text-brand-yellow" />
                          </div>
                          <div>
                            <p className="inline-block rounded-md border border-dashed border-brand-terracotta/60 bg-brand-cream px-2 py-0.5 font-mono text-[15px] font-bold tracking-widest text-brand-terracotta">{coupon.code}</p>
                            {coupon.description && (
                              <p className="mt-1 max-w-[180px] truncate text-sm text-brand-earth/55">{coupon.description}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Discount */}
                      <td className="hidden md:table-cell">
                        <div className="flex items-center gap-1.5">
                          {coupon.discountType === "PERCENTAGE" ? (
                            <Percent size={13} className="text-brand-terracotta" />
                          ) : (
                            <DollarSign size={13} className="text-brand-terracotta" />
                          )}
                          <span className="ledger-num text-lg">
                            {coupon.discountType === "PERCENTAGE"
                              ? `${coupon.discountValue}%`
                              : fmt(coupon.discountValue)}
                          </span>
                          {coupon.discountType === "PERCENTAGE" && coupon.maxDiscountAmount && (
                            <span className="text-xs text-brand-earth/45">(max {fmt(coupon.maxDiscountAmount)})</span>
                          )}
                        </div>
                      </td>

                      {/* Min order */}
                      <td className="hidden text-brand-earth/65 lg:table-cell">
                        {coupon.minOrderAmount > 0 ? fmt(coupon.minOrderAmount) : <span className="text-brand-sage/70">—</span>}
                      </td>

                      {/* Usage */}
                      <td>
                        <div className="flex items-center gap-2">
                          <div>
                            <span className="ledger-num text-lg">{coupon.usedCount ?? 0}</span>
                            {coupon.maxUses && (
                              <span className="text-brand-earth/45"> / {coupon.maxUses}</span>
                            )}
                          </div>
                          {coupon.maxUses && (
                            <div className="h-2 w-16 overflow-hidden rounded-full bg-brand-sand">
                              <div
                                className="h-full rounded-full bg-brand-olive transition-all"
                                style={{ width: `${Math.min(100, ((coupon.usedCount ?? 0) / coupon.maxUses) * 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Expires */}
                      <td className="hidden lg:table-cell">
                        {coupon.expiresAt ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar size={13} className={isExpired(coupon.expiresAt) ? "text-red-700" : "text-brand-earth/45"} />
                            <span className={isExpired(coupon.expiresAt) ? "font-bold text-red-800" : "text-brand-earth/65"}>
                              {fmtDate(coupon.expiresAt)}
                            </span>
                          </div>
                        ) : (
                          <span className="hand-note">Never</span>
                        )}
                      </td>

                      {/* Status */}
                      <td>
                        <StatusBadge coupon={coupon} />
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="flex items-center gap-1 justify-end">
                          {/* Toggle active */}
                          <button
                            type="button"
                            onClick={() => toggleActive(coupon)}
                            title={coupon.active ? "Deactivate" : "Activate"}
                            aria-label={coupon.active ? "Deactivate coupon" : "Activate coupon"}
                            className={`admin-icon-btn ${coupon.active ? "border-brand-moss bg-brand-moss text-brand-yellow" : ""}`}
                          >
                            {coupon.active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => { setEditTarget(coupon); setModal("edit"); }}
                            className="admin-icon-btn" aria-label="Edit coupon"
                            title="Edit"
                          >
                            <Edit2 size={17} />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => setDeleteId(coupon.id)}
                            className="admin-icon-btn admin-icon-btn-danger" aria-label="Delete coupon"
                            title="Delete"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Footer */}
              <div className="border-t border-dashed border-brand-sage/40 bg-brand-sand/50 px-5 py-3 text-sm text-brand-earth/60">
                Showing {filtered.length} of {coupons.length} coupon{coupons.length !== 1 ? "s" : ""}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCouponsPage;
