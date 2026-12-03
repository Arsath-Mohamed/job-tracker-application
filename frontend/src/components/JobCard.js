import React, { useState } from "react";
import { IconCalendar, IconEdit, IconExternalLink, IconMapPin, IconTrash } from "./Icons";

export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function JobCard({ job, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [form, setForm] = useState({
    company: job.company,
    position: job.position,
    status: job.status,
    location: job.location || "",
    salary: job.salary || "",
    jobUrl: job.jobUrl || "",
    appliedDate: job.appliedDate ? String(job.appliedDate).slice(0, 10) : "",
    notes: job.notes || "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await onUpdate(job._id, form);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setForm({
      company: job.company,
      position: job.position,
      status: job.status,
      location: job.location || "",
      salary: job.salary || "",
      jobUrl: job.jobUrl || "",
      appliedDate: job.appliedDate ? String(job.appliedDate).slice(0, 10) : "",
      notes: job.notes || "",
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form className="job-card job-card-edit" onSubmit={handleSave}>
        <input name="company" value={form.company} onChange={handleChange} placeholder="Company" required />
        <input name="position" value={form.position} onChange={handleChange} placeholder="Position" required />
        <div className="edit-row">
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange} />
        </div>
        <div className="edit-row">
          <input name="location" value={form.location} onChange={handleChange} placeholder="Location" />
          <input name="salary" value={form.salary} onChange={handleChange} placeholder="Compensation" />
        </div>
        <input name="jobUrl" type="url" value={form.jobUrl} onChange={handleChange} placeholder="Job Posting URL" />
        <textarea name="notes" rows={2} value={form.notes} onChange={handleChange} placeholder="Notes" />
        <div className="job-card-actions">
          <button type="submit" className="btn-primary btn-sm">Save</button>
          <button type="button" className="btn-secondary btn-sm" onClick={handleCancel}>Cancel</button>
        </div>
      </form>
    );
  }

  const companyInitial = (job.company || "?").charAt(0).toUpperCase();
  const formattedDate = formatDate(job.appliedDate || job.createdAt);

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="company-identity">
          <div className="company-avatar">{companyInitial}</div>
          <div className="company-titles">
            <h3>{job.position}</h3>
            <p className="job-company">{job.company}</p>
          </div>
        </div>
        <span className={`status-pill status-${job.status.toLowerCase()}`}>
          <span className="status-dot" />
          {job.status}
        </span>
      </div>

      <div className="job-meta-list">
        {job.location && (
          <span className="meta-item">
            <IconMapPin /> {job.location}
          </span>
        )}
        {job.salary && <span className="meta-item">{job.salary}</span>}
        {formattedDate && (
          <span className="meta-item">
            <IconCalendar /> {formattedDate}
          </span>
        )}
      </div>

      {job.notes && <p className="job-notes">{job.notes}</p>}

      <div className="job-card-footer">
        <div className="job-card-actions">
          <button type="button" className="icon-action-btn" onClick={() => setIsEditing(true)} title="Edit">
            <IconEdit /> Edit
          </button>
          {confirmDelete ? (
            <>
              <button type="button" className="btn-danger btn-sm" onClick={() => onDelete(job._id)}>
                Confirm
              </button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="icon-action-btn danger" onClick={() => setConfirmDelete(true)} title="Delete">
              <IconTrash /> Delete
            </button>
          )}
        </div>
        {job.jobUrl && (
          <a href={job.jobUrl} target="_blank" rel="noopener noreferrer" className="job-link">
            Posting <IconExternalLink />
          </a>
        )}
      </div>
    </article>
  );
}

export default JobCard;
