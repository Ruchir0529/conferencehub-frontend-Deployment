import { useState } from 'react';

// ── Badge ────────────────────────────────────────────────────────
export function Badge({ status }) {
  const s = (status || '').toLowerCase().replace(/[_ ]/g, '_');
  const labels = { under_review: 'Under Review', revision_required: 'Revision Required', in_progress: 'In Progress' };
  const display = labels[s] || (status || '').replace(/_/g, ' ');
  return <span className={`badge badge-${s}`}>{display}</span>;
}

// ── Spinner ──────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="loading">
      <div className="spinner" />
      <span>Loading…</span>
    </div>
  );
}

// ── EmptyState ───────────────────────────────────────────────────
export function EmptyState({ icon = '📭', message, children }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <p>{message}</p>
      {children}
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal fade-in">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ── FormGroup ────────────────────────────────────────────────────
export function FormGroup({ label, hint, children }) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      {children}
      {hint && <div className="form-hint">{hint}</div>}
    </div>
  );
}

// ── Alert ────────────────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  return <div className={`alert alert-${type}`}>{children}</div>;
}

// ── StatCard ─────────────────────────────────────────────────────
export function StatCard({ value, label, icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-accent" style={color ? { background: color } : {}} />
      {icon && <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{icon}</div>}
      <div className="stat-value" style={color ? { color } : {}}>{value ?? 0}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

// ── Date formatters ───────────────────────────────────────────────
export const fmtDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const fmtDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};
