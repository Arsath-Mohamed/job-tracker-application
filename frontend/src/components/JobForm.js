import React, { useState } from "react";
import api from "../api/api";
import { IconX } from "./Icons";

const initialForm = {
  company: "",
  position: "",
  status: "Applied",
  location: "",
  salary: "",
  jobUrl: "",
  appliedDate: new Date().toISOString().slice(0, 10),
  notes: "",
};

function JobForm({ onAdd, onCancel, onNotify }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/jobs", form);
      setForm(initialForm);
      if (onNotify) onNotify("Application added to pipeline.", "success");
      onAdd();
    } catch (err) {
      if (onNotify) {
        onNotify(err.response?.data?.message || "Failed to add application.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <form className="modal-card" onSubmit={handleSubmit}>
        <div className="modal-header">
          <div>
            <h3 id="modal-title">New Application</h3>
            <p className="modal-subtitle">Add a role to track in your pipeline.</p>
          </div>
          {onCancel && (
            <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
              <IconX size={18} />
            </button>
          )}
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="job-company">Company *</label>
            <input
              id="job-company"
              name="company"
              placeholder="e.g. Stripe"
              value={form.company}
              onChange={handleChange}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="job-position">Role / Position *</label>
            <input
              id="job-position"
              name="position"
              placeholder="e.g. Frontend Engineer"
              value={form.position}
              onChange={handleChange}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="job-status">Stage</label>
            <select id="job-status" name="status" value={form.status} onChange={handleChange}>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="job-date">Applied Date</label>
            <input
              id="job-date"
              name="appliedDate"
              type="date"
              value={form.appliedDate}
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label htmlFor="job-location">Location</label>
            <input
              id="job-location"
              name="location"
              placeholder="Remote / San Francisco, CA"
              value={form.location}
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label htmlFor="job-salary">Compensation</label>
            <input
              id="job-salary"
              name="salary"
              placeholder="$150k – $180k"
              value={form.salary}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="job-url">Job Posting URL</label>
          <input
            id="job-url"
            name="jobUrl"
            type="url"
            placeholder="https://company.com/careers/role"
            value={form.jobUrl}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="job-notes">Notes</label>
          <textarea
            id="job-notes"
            name="notes"
            rows={3}
            placeholder="Recruiter contact, interview prep, or referral details..."
            value={form.notes}
            onChange={handleChange}
          />
        </div>

        <div className="modal-footer">
          {onCancel && (
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Application"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default JobForm;
