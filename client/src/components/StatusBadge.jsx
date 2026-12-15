const STATUS_CONFIG = {
  CREATED: { label: 'Created', className: 'badge-info', icon: '●' },
  REFERENCE_SUBMITTED: { label: 'Reference Submitted', className: 'badge-warning', icon: '◷' },
  REFERENCE_REJECTED: { label: 'Reference Rejected', className: 'badge-danger', icon: '✕' },
  REFERENCE_APPROVED: { label: 'Reference Approved', className: 'badge-success', icon: '✓' },
  DESIGN_IN_PROGRESS: { label: 'Design In Progress', className: 'badge-info', icon: '▶' },
  DESIGN_SUBMITTED: { label: 'Design Submitted', className: 'badge-warning', icon: '◷' },
  DESIGN_REJECTED_BY_SME: { label: 'Design Rejected (SME)', className: 'badge-danger', icon: '✕' },
  SME_APPROVED: { label: 'SME Approved', className: 'badge-warning', icon: '◷' },
  DESIGN_REJECTED_BY_ADMIN: {
    label: 'Design Rejected (Admin)',
    className: 'badge-danger',
    icon: '✕',
  },
  COMPLETED: { label: 'Completed', className: 'badge-success', icon: '✓' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    className: 'badge-info',
    icon: '●',
  };

  return (
    <span className={`badge ${config.className}`}>
      <span aria-hidden="true">{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
