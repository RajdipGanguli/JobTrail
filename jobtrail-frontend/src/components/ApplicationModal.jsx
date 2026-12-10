import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import RollingText from "./landing/RollingText";

const STATUSES = [
  { value: "wishlist", label: "Wishlist" },
  { value: "applied", label: "Applied" },
  { value: "oa", label: "Online Assessment" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

function getInitialForm(initialData) {
  if (initialData) {
    return {
      companyName: initialData.companyName || "",
      roleTitle: initialData.roleTitle || "",
      jobPostingUrl: initialData.jobPostingUrl || "",
      status: initialData.status || "applied",
      source: initialData.source || "",
      notes: initialData.notes || "",
    };
  }
  return {
    companyName: "",
    roleTitle: "",
    jobPostingUrl: "",
    status: "applied",
    source: "",
    notes: "",
  };
}

function ApplicationModalForm({ initialData, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialForm(initialData));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form, initialData?._id);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="app-company"
            className="block text-sm font-medium text-cloud mb-1.5"
          >
            Company *
          </label>
          <input
            id="app-company"
            required
            placeholder="e.g. Stripe"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
          />
        </div>
        <div>
          <label
            htmlFor="app-role"
            className="block text-sm font-medium text-cloud mb-1.5"
          >
            Role *
          </label>
          <input
            id="app-role"
            required
            placeholder="e.g. Frontend Engineer"
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="app-status"
            className="block text-sm font-medium text-cloud mb-1.5"
          >
            Status
          </label>
          <select
            id="app-status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud focus-sunshine"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value} className="bg-graphite text-cloud">
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="app-source"
            className="block text-sm font-medium text-cloud mb-1.5"
          >
            Source
          </label>
          <input
            id="app-source"
            placeholder="e.g. Referral, LinkedIn"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="app-url"
          className="block text-sm font-medium text-cloud mb-1.5"
        >
          Job URL
        </label>
        <input
          id="app-url"
          type="url"
          placeholder="https://..."
          value={form.jobPostingUrl}
          onChange={(e) => setForm({ ...form, jobPostingUrl: e.target.value })}
          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
        />
      </div>

      <div>
        <label
          htmlFor="app-notes"
          className="block text-sm font-medium text-cloud mb-1.5"
        >
          Notes
        </label>
        <textarea
          id="app-notes"
          rows={3}
          placeholder="Interviewer names, compensation details, follow-up timeline..."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine resize-none"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-cloud-border">
        <button
          type="button"
          onClick={onClose}
          className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine text-sm font-medium transition-colors focus-sunshine cursor-pointer inline-flex items-center justify-center"
        >
          <RollingText>Cancel</RollingText>
        </button>
        <button
          type="submit"
          className="rolling-trigger h-12 px-6 rounded-full bg-sunshine text-graphite hover:opacity-90 text-sm font-semibold transition-opacity focus-sunshine cursor-pointer inline-flex items-center justify-center"
        >
          <RollingText>
            {initialData ? "Save changes" : "Create application"}
          </RollingText>
        </button>
      </div>
    </form>
  );
}

export default function ApplicationModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={initialData ? "Update application" : "New application"}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-graphite/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg bg-[#242529] text-cloud rounded-2xl shadow-2xl border border-cloud-border p-6 sm:p-7 z-10"
          >
            <div className="flex items-center justify-between pb-4 border-b border-cloud-border">
              <h2 className="text-xl font-display font-semibold tracking-[-0.02em] text-cloud">
                {initialData ? "Update application" : "New application"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] -mr-2 text-cloud-muted hover:text-cloud rounded-full hover:bg-graphite inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <ApplicationModalForm
              key={initialData?._id || "new"}
              initialData={initialData}
              onClose={onClose}
              onSave={onSave}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
