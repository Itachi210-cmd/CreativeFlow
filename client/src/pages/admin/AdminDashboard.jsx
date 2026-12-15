import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout.jsx';
import { Icon } from '../../components/Icon.jsx';
import Modal from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { createTaskApi, getTasksApi } from '../../api/tasksApi.js';
import { getUsersByRoleApi } from '../../api/usersApi.js';
import { useToast } from '../../context/ToastContext.jsx';

const STATUS_FILTERS = [
  { value: '', label: 'All statuses' },
  { value: 'CREATED', label: 'Created' },
  { value: 'REFERENCE_SUBMITTED', label: 'Reference submitted' },
  { value: 'REFERENCE_REJECTED', label: 'Reference rejected' },
  { value: 'REFERENCE_APPROVED', label: 'Reference approved' },
  { value: 'DESIGN_IN_PROGRESS', label: 'Design in progress' },
  { value: 'DESIGN_SUBMITTED', label: 'Design submitted' },
  { value: 'DESIGN_REJECTED_BY_SME', label: 'Design rejected (SME)' },
  { value: 'SME_APPROVED', label: 'Pending final review (SME approved)' },
  { value: 'DESIGN_REJECTED_BY_ADMIN', label: 'Design rejected (Admin)' },
  { value: 'COMPLETED', label: 'Completed' },
];

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [smes, setSmes] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedSME, setAssignedSME] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskList, smeList] = await Promise.all([getTasksApi(), getUsersByRoleApi('SME')]);
      setTasks(taskList);
      setSmes(smeList);
      setAssignedSME((prev) => prev || smeList[0]?.id || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    return {
      total: tasks.length,
      pendingRefReview: tasks.filter((t) => t.status === 'REFERENCE_SUBMITTED').length,
      pendingFinalReview: tasks.filter((t) => t.status === 'SME_APPROVED').length,
      completed: tasks.filter((t) => t.status === 'COMPLETED').length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (!statusFilter) return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  function openCreateModal() {
    setCreateError('');
    setTitle('');
    setDescription('');
    setAssignedSME(smes[0]?.id || '');
    setIsCreateOpen(true);
  }

  async function handleCreateSubmit(event) {
    event.preventDefault();
    setCreateError('');

    if (!title.trim() || !description.trim() || !assignedSME) {
      setCreateError('Title, description, and an assigned SME are required.');
      return;
    }

    setCreating(true);
    try {
      const created = await createTaskApi({
        title: title.trim(),
        description: description.trim(),
        assignedSME,
      });
      setTasks((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      setSuccessMsg(`Created task "${created.title}"`);
      showToast(`Created task "${created.title}"`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create task.';
      setCreateError(msg);
      showToast(msg, 'error');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppLayout
      title="Admin dashboard"
      subtitle="Create campaign tasks, review SME references, and approve final creative deliverables"
    >
      <div className="summary-grid">
        <div className="card card-compact">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Total tasks
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 500,
              marginTop: '8px',
              lineHeight: 1.1,
            }}
          >
            {counts.total}
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Pending reference review
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 500,
              marginTop: '8px',
              lineHeight: 1.1,
              color:
                counts.pendingRefReview > 0 ? 'var(--color-primary)' : 'var(--color-text-primary)',
            }}
          >
            {counts.pendingRefReview}
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Pending final review
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 500,
              marginTop: '8px',
              lineHeight: 1.1,
              color:
                counts.pendingFinalReview > 0
                  ? 'var(--color-primary)'
                  : 'var(--color-text-primary)',
            }}
          >
            {counts.pendingFinalReview}
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Completed
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 500,
              marginTop: '8px',
              lineHeight: 1.1,
            }}
          >
            {counts.completed}
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="alert-success" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="checkCircle" size={16} />
            <span>{successMsg}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="alert" size={16} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <label htmlFor="admin-status-filter" className="form-label">
            Status
          </label>
          <select
            id="admin-status-filter"
            className="form-input"
            style={{ width: 'auto', minWidth: '220px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn btn-accent" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>Create task</span>
        </button>
      </div>

      {loading ? (
        <div className="cards-grid" aria-busy="true" aria-label="Loading tasks">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card card-compact" style={{ display: 'grid', gap: '12px' }}>
              <div className="skeleton" style={{ height: '20px', width: '70%' }} />
              <div className="skeleton" style={{ height: '36px', width: '100%' }} />
              <div className="skeleton" style={{ height: '24px', width: '50%' }} />
            </div>
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <section className="card empty-state">
          <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 500 }}>
            {statusFilter ? 'No tasks match this status' : 'No creative tasks yet'}
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: 'var(--text-sm)' }}>
            {statusFilter
              ? 'Clear the status filter to see all campaign tasks'
              : 'Create a task and assign it to an SME to start reference curation'}
          </p>
          {!statusFilter && (
            <button type="button" className="btn btn-accent" onClick={openCreateModal}>
              <Icon name="plus" size={16} />
              <span>Create first task</span>
            </button>
          )}
        </section>
      ) : (
        <div className="table-wrap">
          <table className="responsive-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Status</th>
                <th>Assigned SME</th>
                <th>Assigned Designer</th>
                <th>Assets</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const taskId = task.id || task._id;
                const refCount = task.references?.length || 0;
                const creativeCount = task.creatives?.length || 0;
                return (
                  <tr key={taskId}>
                    <td data-label="Task" style={{ fontWeight: 500 }}>
                      {task.title}
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={task.status} />
                    </td>
                    <td data-label="SME">{task.assignedSME?.name || 'Unassigned'}</td>
                    <td data-label="Designer">{task.assignedDesigner?.name || 'Unassigned'}</td>
                    <td data-label="Assets">
                      <span className="mono-meta" style={{ fontSize: 'var(--text-xs)' }}>
                        {refCount} {refCount === 1 ? 'ref' : 'refs'}
                        {creativeCount > 0 ? ` · v${creativeCount}` : ''}
                      </span>
                    </td>
                    <td data-label="Action">
                      <Link to={`/admin/tasks/${taskId}`} className="btn btn-secondary btn-sm">
                        <span>Open task</span>
                        <Icon name="arrowRight" size={14} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isCreateOpen}
        title="Create creative task"
        onClose={() => !creating && setIsCreateOpen(false)}
      >
        <form onSubmit={handleCreateSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
          {createError && (
            <div className="alert-error" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{createError}</span>
              </div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="task-title" className="form-label">
              Task title
            </label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="Campaign title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={creating}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="task-description" className="form-label">
              Brief and description
            </label>
            <textarea
              id="task-description"
              rows={4}
              className="form-input"
              placeholder="Campaign goal, channel format, and key message"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={creating}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="task-sme" className="form-label">
              Assign to SME
            </label>
            <select
              id="task-sme"
              className="form-input"
              value={assignedSME}
              onChange={(e) => setAssignedSME(e.target.value)}
              disabled={creating || smes.length === 0}
              required
            >
              {smes.length === 0 ? (
                <option value="">No active SMEs available</option>
              ) : (
                smes.map((sme) => (
                  <option key={sme.id} value={sme.id}>
                    {sme.name} ({sme.email})
                  </option>
                ))
              )}
            </select>
          </div>

          <div
            style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsCreateOpen(false)}
              disabled={creating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-accent"
              disabled={creating || smes.length === 0}
            >
              {creating ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
