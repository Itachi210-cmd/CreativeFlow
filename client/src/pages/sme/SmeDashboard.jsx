import { useCallback, useEffect, useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { Icon } from '../../components/Icon.jsx';
import TaskCard from '../../components/TaskCard.jsx';
import { getTasksApi } from '../../api/tasksApi.js';

const NEEDS_ACTION_STATUSES = new Set(['CREATED', 'REFERENCE_REJECTED', 'DESIGN_SUBMITTED']);
const IN_REVIEW_STATUSES = new Set([
  'REFERENCE_SUBMITTED',
  'REFERENCE_APPROVED',
  'DESIGN_IN_PROGRESS',
  'DESIGN_REJECTED_BY_SME',
  'SME_APPROVED',
  'DESIGN_REJECTED_BY_ADMIN',
]);

export default function SmeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTasksApi();
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your assigned tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const groups = useMemo(() => {
    return {
      needsAction: tasks.filter((t) => NEEDS_ACTION_STATUSES.has(t.status)),
      inReview: tasks.filter((t) => IN_REVIEW_STATUSES.has(t.status)),
      completed: tasks.filter((t) => t.status === 'COMPLETED'),
    };
  }, [tasks]);

  function renderSection(heading, items, emptyNote) {
    return (
      <section style={{ display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>{heading}</h2>
          <span className="meta-stamp">{items.length}</span>
        </div>
        {items.length === 0 ? (
          <div
            className="card card-compact"
            style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}
          >
            {emptyNote}
          </div>
        ) : (
          <div className="cards-grid">
            {items.map((task) => (
              <TaskCard key={task.id || task._id} task={task} detailBasePath="/sme/tasks" />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <AppLayout
      title="SME workspace"
      subtitle="Add references, address feedback, and review designer submissions"
    >
      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="alert" size={16} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadTasks}>
            Retry
          </button>
        </div>
      )}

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
      ) : tasks.length === 0 ? (
        <section className="card empty-state">
          <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 500 }}>
            No assigned tasks yet
          </h2>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            When an Admin creates a task and assigns it to you, it will appear here.
          </p>
        </section>
      ) : (
        <div style={{ display: 'grid', gap: '32px' }}>
          {renderSection(
            'Needs action',
            groups.needsAction,
            'No tasks waiting on your references or creative review'
          )}
          {renderSection(
            'In progress / review',
            groups.inReview,
            'No tasks currently with Admin or Designer'
          )}
          {renderSection('Completed', groups.completed, 'No completed tasks yet')}
        </div>
      )}
    </AppLayout>
  );
}
