import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../../components/AppLayout.jsx';
import CreativeList from '../../components/CreativeList.jsx';
import HistoryTimeline from '../../components/HistoryTimeline.jsx';
import ReferenceList from '../../components/ReferenceList.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { getTaskByIdApi, submitCreativeApi } from '../../api/tasksApi.js';
import { useToast } from '../../context/ToastContext.jsx';

const SUBMITTABLE_STATUSES = new Set([
  'DESIGN_IN_PROGRESS',
  'DESIGN_REJECTED_BY_SME',
  'DESIGN_REJECTED_BY_ADMIN',
]);

export default function DesignerTaskDetail() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [creativeType, setCreativeType] = useState('image');
  const [creativeUrl, setCreativeUrl] = useState('');
  const [creativeNote, setCreativeNote] = useState('');
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTaskByIdApi(id);
      setTask(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load task details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const canSubmit = task ? SUBMITTABLE_STATUSES.has(task.status) : false;
  const isRejected =
    task?.status === 'DESIGN_REJECTED_BY_SME' || task?.status === 'DESIGN_REJECTED_BY_ADMIN';
  const rejectionBanner =
    task?.status === 'DESIGN_REJECTED_BY_SME' && task.smeRejectionReason
      ? { by: 'SME Rejected Creative', reason: task.smeRejectionReason }
      : task?.status === 'DESIGN_REJECTED_BY_ADMIN' && task.adminRejectionReason
        ? { by: 'Admin Rejected Creative', reason: task.adminRejectionReason }
        : null;

  const finalCreative =
    task?.status === 'COMPLETED' && task.creatives?.length > 0
      ? [...task.creatives].sort((a, b) => (b.version || 0) - (a.version || 0))[0]
      : null;

  async function handleSubmitCreative(event) {
    event.preventDefault();
    setFormError('');
    setSuccessMsg('');

    const trimmedUrl = creativeUrl.trim();
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
    } catch {
      setFormError('Please enter a valid http:// or https:// URL for your creative.');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await submitCreativeApi(id, {
        type: creativeType,
        url: trimmedUrl,
        note: creativeNote.trim(),
      });
      setTask(updated);
      setCreativeUrl('');
      setCreativeNote('');
      setSuccessMsg('Creative submitted to SME for review.');
      showToast('Creative submitted to SME for review.', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit creative.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppLayout
      title={task ? task.title : 'Task Detail'}
      subtitle="Review approved references, submit creative versions, and track feedback."
    >
      <div style={{ marginBottom: '16px' }}>
        <Link to="/designer" style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
          ← Back to My Tasks
        </Link>
      </div>

      {loading ? (
        <div className="card" aria-busy="true" style={{ display: 'grid', gap: '16px' }}>
          <div className="skeleton" style={{ height: '28px', width: '45%' }} />
          <div className="skeleton" style={{ height: '80px', width: '100%' }} />
          <div className="skeleton" style={{ height: '140px', width: '100%' }} />
        </div>
      ) : error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : task ? (
        <>
          {rejectionBanner && (
            <div className="rejection-banner" role="alert">
              <strong style={{ display: 'block', marginBottom: '4px' }}>
                {rejectionBanner.by} — Rework Required
              </strong>
              <span>{rejectionBanner.reason}</span>
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="completed-banner">
              <strong style={{ display: 'block', marginBottom: '4px' }}>
                ✓ Task Completed — Final Creative Approved
              </strong>
              <span>
                Approved on{' '}
                {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'completion'}
                {finalCreative ? ` (v${finalCreative.version})` : ''}.
              </span>
            </div>
          )}

          {successMsg && (
            <div className="alert-success" style={{ marginBottom: '16px' }}>
              {successMsg}
            </div>
          )}

          <div className="task-detail-grid">
            <div style={{ display: 'grid', gap: '24px' }}>
              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                    Task Brief
                  </h2>
                  <StatusBadge status={task.status} />
                </div>

                <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 'var(--text-sm)' }}>
                  {task.description}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--color-neutral-200)',
                    fontSize: 'var(--text-sm)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-600)' }}>
                      Created By
                    </div>
                    <div style={{ fontWeight: 500 }}>{task.createdBy?.name || 'Admin'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-600)' }}>
                      Reviewing SME
                    </div>
                    <div style={{ fontWeight: 500 }}>{task.assignedSME?.name || 'SME'}</div>
                  </div>
                </div>
              </section>

              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  Approved References ({task.references?.length || 0})
                </h2>
                <ReferenceList references={task.references} />
              </section>

              {canSubmit && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                    {isRejected ? 'Resubmit Reworked Creative' : 'Submit Creative'}
                  </h2>

                  <form
                    onSubmit={handleSubmitCreative}
                    noValidate
                    style={{ display: 'grid', gap: '16px' }}
                  >
                    {formError && (
                      <div className="alert-error" role="alert">
                        {formError}
                      </div>
                    )}

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '150px 1fr',
                        gap: '12px',
                      }}
                    >
                      <div className="form-field">
                        <label htmlFor="creative-type" className="form-label">
                          Asset Type
                        </label>
                        <select
                          id="creative-type"
                          className="form-input"
                          value={creativeType}
                          onChange={(e) => setCreativeType(e.target.value)}
                          disabled={submitting}
                        >
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                          <option value="pdf">PDF</option>
                          <option value="link">Link</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label htmlFor="creative-url" className="form-label">
                          Creative URL
                        </label>
                        <input
                          id="creative-url"
                          type="url"
                          className="form-input"
                          placeholder="https://example.com/creative-v1.png"
                          value={creativeUrl}
                          onChange={(e) => setCreativeUrl(e.target.value)}
                          disabled={submitting}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="creative-note" className="form-label">
                        Submission Note (optional)
                      </label>
                      <textarea
                        id="creative-note"
                        rows={3}
                        className="form-input"
                        placeholder="Summarize changes, export format, or design choices..."
                        value={creativeNote}
                        onChange={(e) => setCreativeNote(e.target.value)}
                        disabled={submitting}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting
                          ? 'Submitting...'
                          : isRejected
                            ? 'Resubmit Creative'
                            : 'Submit Creative'}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  Creative Submissions ({task.creatives?.length || 0})
                </h2>
                <CreativeList
                  creatives={task.creatives}
                  isCompleted={task.status === 'COMPLETED'}
                />
              </section>
            </div>

            <aside style={{ display: 'grid', gap: '24px' }}>
              <section className="card">
                <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  Status Summary
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-neutral-600)',
                  }}
                >
                  {task.status === 'DESIGN_IN_PROGRESS' &&
                    'Review the approved references and submit your first creative version.'}
                  {task.status === 'DESIGN_SUBMITTED' &&
                    `Submitted and awaiting review from ${task.assignedSME?.name || 'SME'}.`}
                  {task.status === 'DESIGN_REJECTED_BY_SME' &&
                    'Address the SME feedback above and upload a new creative version.'}
                  {task.status === 'SME_APPROVED' &&
                    'SME approved your creative! Awaiting final sign-off from Admin.'}
                  {task.status === 'DESIGN_REJECTED_BY_ADMIN' &&
                    'Address the Admin feedback above and upload a reworked creative version.'}
                  {task.status === 'COMPLETED' &&
                    'Final creative approved by Admin. No further action needed.'}
                </p>
              </section>

              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  Activity Timeline
                </h2>
                <HistoryTimeline history={task.history} />
              </section>
            </aside>
          </div>
        </>
      ) : null}
    </AppLayout>
  );
}
