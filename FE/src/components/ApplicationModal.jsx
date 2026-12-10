import { useEffect, useState } from "react";

const INITIAL_FORM = {
  company: "",
  role: "",
  location: "",
  status: "",
  applicationDate: "",
  jobUrl: "",
  notes: "",
};

export default function ApplicationModal({
  isOpen,
  initialData,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (initialData) {
      setForm({
        company: initialData.company || "",
        role: initialData.role || initialData.position || "",
        location: initialData.location || "",
        status: initialData.status || "Applied",
        applicationDate: initialData.date || "",
        jobUrl: initialData.jobUrl || initialData.jobLink || "",
        notes: initialData.notes || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialData?.id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave({
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        status: form.status || "Applied",
        applicationDate: form.applicationDate || undefined,
        jobUrl: form.jobUrl.trim(),
        notes: form.notes.trim(),
      });
    } catch (err) {
      setError(err.message || "Unable to save application.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="addApplicationModalLabel"
        onClick={(e) => {
          if (e.target === e.currentTarget && !saving) onClose();
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title fw-bold" id="addApplicationModalLabel">
                {isEditing ? "Edit Job Application" : "Add Job Application"}
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                disabled={saving}
                onClick={onClose}
              />
            </div>

            <div className="modal-body">
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              <form id="applicationForm" onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="company" className="form-label fw-semibold">
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Microsoft"
                    value={form.company}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="role" className="form-label fw-semibold">
                    Position
                  </label>
                  <input
                    id="role"
                    name="role"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Software Engineer"
                    value={form.role}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="location" className="form-label fw-semibold">
                    Location
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Bangalore / Remote"
                    value={form.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="status" className="form-label fw-semibold">
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="form-select"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Status</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Offer">Offer</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="applicationDate"
                    className="form-label fw-semibold"
                  >
                    Application Date
                  </label>
                  <input
                    id="applicationDate"
                    name="applicationDate"
                    type="date"
                    className="form-control"
                    value={form.applicationDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="jobUrl" className="form-label fw-semibold">
                    Job Link
                  </label>
                  <input
                    id="jobUrl"
                    name="jobUrl"
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={form.jobUrl}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-2">
                  <label htmlFor="notes" className="form-label fw-semibold">
                    Notes
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="form-control"
                    rows="3"
                    placeholder="Add notes about this application"
                    value={form.notes}
                    onChange={handleChange}
                  />
                </div>
              </form>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-dark"
                disabled={saving}
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="applicationForm"
                className="btn btn-dark"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Application"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
