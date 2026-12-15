import { Icon } from './Icon.jsx';
import { getStatusConfig } from '../utils/statusConfig.js';

export default function StatusBadge({ status }) {
  const config = getStatusConfig(status);

  return (
    <span className={`badge ${config.className}`}>
      <Icon name={config.icon} size={14} />
      <span>{config.label}</span>
    </span>
  );
}
