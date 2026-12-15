export const STATUS_CONFIG = {
  CREATED: { label: 'Created', className: 'badge-info', icon: 'circle' },
  REFERENCE_SUBMITTED: {
    label: 'Reference submitted',
    className: 'badge-warning',
    icon: 'clock',
  },
  REFERENCE_REJECTED: {
    label: 'Reference rejected',
    className: 'badge-danger',
    icon: 'xCircle',
  },
  REFERENCE_APPROVED: {
    label: 'Reference approved',
    className: 'badge-success',
    icon: 'check',
  },
  DESIGN_IN_PROGRESS: {
    label: 'Design in progress',
    className: 'badge-info',
    icon: 'play',
  },
  DESIGN_SUBMITTED: {
    label: 'Design submitted',
    className: 'badge-warning',
    icon: 'clock',
  },
  DESIGN_REJECTED_BY_SME: {
    label: 'Design rejected (SME)',
    className: 'badge-danger',
    icon: 'xCircle',
  },
  SME_APPROVED: {
    label: 'SME approved',
    className: 'badge-warning',
    icon: 'clock',
  },
  DESIGN_REJECTED_BY_ADMIN: {
    label: 'Design rejected (Admin)',
    className: 'badge-danger',
    icon: 'xCircle',
  },
  COMPLETED: {
    label: 'Completed',
    className: 'badge-success',
    icon: 'check',
  },
};

export function getStatusConfig(status) {
  return (
    STATUS_CONFIG[status] || {
      label: status || 'Unknown',
      className: 'badge-info',
      icon: 'circle',
    }
  );
}
