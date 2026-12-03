import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import JobCard, { formatDate } from "./JobCard";
import { IconEdit, IconExternalLink, IconGrid, IconPlus, IconSearch, IconTable, IconTrash } from "./Icons";

const STATUSES = ["All", "Applied", "Interview", "Offer", "Rejected"];

function JobList({ onUnauthorized, onOpenAddForm, onNotify }) {
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("table");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs");
      setJobs(res.data);
    } catch (err) {
      if (err.response?.status === 401 && onUnauthorized) {
        onUnauthorized();
      } else if (onNotify) {
        onNotify("Failed to load applications.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateJob = async (id, updatedData) => {
    try {
      const res = await api.put(`/jobs/${id}`, updatedData);
      setJobs(jobs.map((job) => (job._id === id ? res.data : job)));
      if (onNotify) onNotify("Application updated.", "success");
    } catch (err) {
      if (onNotify) {
        onNotify(err.response?.data?.message || "Failed to update application.", "error");
      }
    }
  };

  const deleteJob = async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(jobs.filter((job) => job._id !== id));
      setConfirmDeleteId(null);
      if (onNotify) onNotify("Application removed.", "success");
    } catch (err) {
      if (onNotify) {
        onNotify(err.response?.data?.message || "Failed to delete application.", "error");
      }
    }
  };

  const startTableEdit = (job) => {
    setEditingId(job._id);
    setEditForm({
      company: job.company,
      position: job.position,
      status: job.status,
      location: job.location || "",
      salary: job.salary || "",
    });
  };

  const saveTableEdit = async (id) => {
    await updateJob(id, editForm);
    setEditingId(null);
  };

  const stats = useMemo(() => {
    const total = jobs.length;
    const interviews = jobs.filter((j) => j.status === "Interview").length;
    const offers = jobs.filter((j) => j.status === "Offer").length;
    const responded = jobs.filter((j) => j.status !== "Applied").length;
    const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;
    return { total, interviews, offers, responseRate };
  }, [jobs]);

  const countsByStatus = useMemo(() => {
    const counts = { All: jobs.length, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
    jobs.forEach((j) => {
      if (counts[j.status] !== undefined) counts[j.status] += 1;
    });
    return counts;
  }, [jobs]);

  const visibleJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = jobs.filter((job) => {
      const matchesStatus = filter === "All" || job.status === filter;
      const matchesQuery =
        !query ||
        job.company.toLowerCase().includes(query) ||
        job.position.toLowerCase().includes(query) ||
        (job.location && job.location.toLowerCase().includes(query)) ||
        (job.notes && job.notes.toLowerCase().includes(query));
      return matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "company") return a.company.localeCompare(b.company);
      if (sortBy === "status") return a.status.localeCompare(b.status);
      return new Date(b.appliedDate || b.createdAt || 0) - new Date(a.appliedDate || a.createdAt || 0);
    });
  }, [jobs, filter, search, sortBy]);

  if (loading) {
    return <div className="empty-state">Loading applications...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p className="page-subtitle">Manage your active roles, interview stages, and offers.</p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenAddForm}>
          <IconPlus /> New Application
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Applications</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Interviews</span>
          <strong className="stat-value">{stats.interviews}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Offers Received</span>
          <strong className="stat-value">{stats.offers}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Response Rate</span>
          <strong className="stat-value">{stats.responseRate}%</strong>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-tab ${filter === status ? "active" : ""}`}
              onClick={() => setFilter(status)}
            >
              {status}
              <span className="filter-count">{countsByStatus[status]}</span>
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <div className="search-box">
            <span className="search-icon"><IconSearch size={15} /></span>
            <input
              type="search"
              placeholder="Search company, role, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort applications"
          >
            <option value="newest">Newest first</option>
            <option value="company">Company (A–Z)</option>
            <option value="status">Stage</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table view"
            >
              <IconTable />
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === "cards" ? "active" : ""}`}
              onClick={() => setViewMode("cards")}
              title="Card view"
            >
              <IconGrid />
            </button>
          </div>
        </div>
      </div>

      {visibleJobs.length === 0 ? (
        <div className="empty-state">
          <p>
            {jobs.length === 0
              ? "No applications tracked yet. Click \"New Application\" to add your first role."
              : "No applications match your current filter or search."}
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className="table-container">
          <table className="jobs-table">
            <thead>
              <tr>
                <th>Company & Role</th>
                <th>Stage</th>
                <th>Location</th>
                <th>Compensation</th>
                <th>Applied</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleJobs.map((job) => {
                const isRowEditing = editingId === job._id;
                const initial = (job.company || "?").charAt(0).toUpperCase();
                return (
                  <tr key={job._id}>
                    <td>
                      {isRowEditing ? (
                        <div className="table-edit-stack">
                          <input
                            value={editForm.position}
                            onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                            placeholder="Position"
                          />
                          <input
                            value={editForm.company}
                            onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                            placeholder="Company"
                          />
                        </div>
                      ) : (
                        <div className="table-role-cell">
                          <div className="company-avatar sm">{initial}</div>
                          <div>
                            <div className="table-position">
                              {job.position}
                              {job.jobUrl && (
                                <a
                                  href={job.jobUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-ext-link"
                                  title="Open job posting"
                                >
                                  <IconExternalLink size={13} />
                                </a>
                              )}
                            </div>
                            <div className="table-company">{job.company}</div>
                          </div>
                        </div>
                      )}
                    </td>
                    <td>
                      {isRowEditing ? (
                        <select
                          className="table-select"
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Interview">Interview</option>
                          <option value="Offer">Offer</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      ) : (
                        <span className={`status-pill status-${job.status.toLowerCase()}`}>
                          <span className="status-dot" />
                          {job.status}
                        </span>
                      )}
                    </td>
                    <td className="td-muted">
                      {isRowEditing ? (
                        <input
                          className="table-input"
                          value={editForm.location}
                          onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                          placeholder="Location"
                        />
                      ) : (
                        job.location || "—"
                      )}
                    </td>
                    <td className="td-muted td-num">
                      {isRowEditing ? (
                        <input
                          className="table-input"
                          value={editForm.salary}
                          onChange={(e) => setEditForm({ ...editForm, salary: e.target.value })}
                          placeholder="Salary"
                        />
                      ) : (
                        job.salary || "—"
                      )}
                    </td>
                    <td className="td-muted td-num">{formatDate(job.appliedDate || job.createdAt) || "—"}</td>
                    <td className="td-actions">
                      {isRowEditing ? (
                        <div className="row-actions">
                          <button type="button" className="btn-primary btn-sm" onClick={() => saveTableEdit(job._id)}>
                            Save
                          </button>
                          <button type="button" className="btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                            Cancel
                          </button>
                        </div>
                      ) : confirmDeleteId === job._id ? (
                        <div className="row-actions">
                          <button type="button" className="btn-danger btn-sm" onClick={() => deleteJob(job._id)}>
                            Delete
                          </button>
                          <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirmDeleteId(null)}>
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="row-actions">
                          <button type="button" className="icon-btn" onClick={() => startTableEdit(job)} title="Edit">
                            <IconEdit size={15} />
                          </button>
                          <button type="button" className="icon-btn danger" onClick={() => setConfirmDeleteId(job._id)} title="Delete">
                            <IconTrash size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="job-list">
          {visibleJobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onUpdate={updateJob}
              onDelete={deleteJob}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default JobList;
