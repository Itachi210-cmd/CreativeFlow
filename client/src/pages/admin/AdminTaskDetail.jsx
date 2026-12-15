import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../../components/AppLayout.jsx';
import CreativeList from '../../components/CreativeList.jsx';
import HistoryTimeline from '../../components/HistoryTimeline.jsx';
import { Icon } from '../../components/Icon.jsx';
import Modal from '../../components/Modal.jsx';
import ReferenceList from '../../components/ReferenceList.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import {
  adminReviewCreativeApi,
  assignDesignerApi,
  getTaskByIdApi,
  reviewReferencesApi,
} from '../../api/tasksApi.js';
import { getUsersByRoleApi } from '../../api/usersApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminTaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [task, setTask] = useState(null);
  const [designers, setDesigners] = useState([]);
  const [selectedDesigner, setSelectedDesigner] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [rejectTarget, setRejectTarget] = useState(null); // 'reference' | 'creative' | null
  const [rejectReason, setRejectReason] = useState('');
  const [rejectFormError, setRejectFormError] = useState('');

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskData, designerList] = await Promise.all([
        getTaskByIdApi(id),
        getUsersByRoleApi('DES').catch(() => []),
      ]);
      setTask(taskData);
      setDesigners(designerList);
      setSelectedDesigner(taskData.assignedDesigner?.id || designerList[0]?.id || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load task details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  async function handleApproveReferences() {
    setActionError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const updated = await reviewReferencesApi(id, { decision: 'APPROVE' });
      setTask(updated);
      const msg = 'References approved. You can now assign a Designer';
      setSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to approve references.';
      setActionError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApproveCreative() {
    setActionError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const updated = await adminReviewCreativeApi(id, { decision: 'APPROVE' });
      setTask(updated);
      const msg = 'Final creative approved — task marked Completed';
      setSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to approve creative.';
      setActionError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRejectSubmit(event) {
    event.preventDefault();
    setRejectFormError('');
    if (!rejectReason.trim()) {
      setRejectFormError('Provide a rejection reason before submitting.');
      return;
    }

    setSubmitting(true);
    setActionError('');
    setSuccessMsg('');
    try {
      const updated =
        rejectTarget === 'creative'
          ? await adminReviewCreativeApi(id, {
              decision: 'REJECT',
              reason: rejectReason.trim(),
            })
          : await reviewReferencesApi(id, {
              decision: 'REJECT',
              reason: rejectReason.trim(),
            });

      setTask(updated);
      setRejectTarget(null);
      setRejectReason('');
      const msg =
        rejectTarget === 'creative'
          ? 'Creative rejected and returned to Designer'
          : 'References rejected and returned to SME';
      setSuccessMsg(msg);
      showToast(msg, 'info');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit rejection.';
      setRejectFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAssignDesigner(event) {
    event.preventDefault();
    if (!selectedDesigner) {
      setActionError('Select a Designer.');
      return;
    }

    setActionError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const updated = await assignDesignerApi(id, selectedDesigner);
      setTask(updated);
      const msg = `Assigned ${updated.assignedDesigner?.name} — task is now Design in progress`;
      setSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to assign designer.';
      setActionError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppLayout
      title={task ? task.title : 'Task detail'}
      subtitle="Review references, assign designers, and give final creative sign-off"
    >
      <div style={{ marginBottom: '20px' }}>
        <Link
          to="/admin"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
          }}
        >
          <Icon name="arrowLeft" size={16} />
          <span>Back to Admin dashboard</span>
        </Link>
      </div>

      {loading ? (
        <div className="card" aria-busy="true" style={{ display: 'grid', gap: '16px' }}>
          <div className="skeleton" style={{ height: '28px', width: '45%' }} />
          <div className="skeleton" style={{ height: '80px', width: '100%' }} />
          <div className="skeleton" style={{ height: '120px', width: '100%' }} />
        </div>
      ) : error ? (
        <div className="alert-error" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="alert" size={16} />
            <span>{error}</span>
          </div>
        </div>
      ) : task ? (
        <>
          {task.status === 'REFERENCE_REJECTED' && task.referenceRejectionReason && (
            <div className="rejection-banner" role="alert">
              <Icon name="alert" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>
                  Reference rejected — awaiting SME resubmission
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>{task.referenceRejectionReason}</span>
              </div>
            </div>
          )}

          {task.status === 'DESIGN_REJECTED_BY_SME' && task.smeRejectionReason && (
            <div className="rejection-banner" role="alert">
              <Icon name="alert" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>
                  SME rejected creative — awaiting Designer rework
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>{task.smeRejectionReason}</span>
              </div>
            </div>
          )}

          {task.status === 'DESIGN_REJECTED_BY_ADMIN' && task.adminRejectionReason && (
            <div className="rejection-banner" role="alert">
              <Icon name="alert" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>
                  Admin rejected creative — awaiting Designer rework
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>{task.adminRejectionReason}</span>
              </div>
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="completed-banner">
              <Icon name="checkCircle" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>
                  Task completed — final creative approved
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>
                  Completed on{' '}
                  <span className="mono-meta">
                    {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'approval'}
                  </span>
                </span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="alert-success" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="checkCircle" size={16} />
                <span>{successMsg}</span>
              </div>
            </div>
          )}

          {actionError && (
            <div className="alert-error" role="alert" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{actionError}</span>
              </div>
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
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Brief &amp; ownership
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
                    gap: '16px',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--color-border)',
                    fontSize: 'var(--text-sm)',
                  }}
                >
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Created by
                    </div>
                    <div style={{ fontWeight: 500 }}>{task.createdBy?.name || 'Admin'}</div>
                  </div>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Assigned SME
                    </div>
                    <div style={{ fontWeight: 500 }}>{task.assignedSME?.name || 'Unassigned'}</div>
                  </div>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Assigned Designer
                    </div>
                    <div style={{ fontWeight: 500 }}>
                      {task.assignedDesigner?.name || 'Unassigned'}
                    </div>
                  </div>
                </div>
              </section>

              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Submitted references
                  </h2>
                  <span className="meta-stamp">{task.references?.length || 0}</span>
                </div>
                <ReferenceList references={task.references} />
              </section>

              {(task.creatives?.length > 0 || task.assignedDesigner) && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                      Creative submissions
                    </h2>
                    <span className="meta-stamp">{task.creatives?.length || 0}</span>
                  </div>
                  <CreativeList
                    creatives={task.creatives}
                    isCompleted={task.status === 'COMPLETED'}
                  />
                </section>
              )}
            </div>

            <aside style={{ display: 'grid', gap: '24px' }}>
              {isAdmin && task.status === 'REFERENCE_SUBMITTED' && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Review references
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Approve these references to unlock Designer assignment, or reject with a reason.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleApproveReferences}
                      disabled={submitting}
                    >
                      <Icon name="check" size={16} />
                      <span>{submitting ? 'Saving...' : 'Approve references'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        setRejectFormError('');
                        setRejectReason('');
                        setRejectTarget('reference');
                      }}
                      disabled={submitting}
                    >
                      <Icon name="xCircle" size={16} />
                      <span>Reject with reason</span>
                    </button>
                  </div>
                </section>
              )}

              {isAdmin && task.status === 'REFERENCE_APPROVED' && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Assign Designer
                  </h2>
                  <form onSubmit={handleAssignDesigner} style={{ display: 'grid', gap: '16px' }}>
                    <div className="form-field">
                      <label htmlFor="assign-designer-select" className="form-label">
                        Designer
                      </label>
                      <select
                        id="assign-designer-select"
                        className="form-input"
                        value={selectedDesigner}
                        onChange={(e) => setSelectedDesigner(e.target.value)}
                        disabled={submitting || designers.length === 0}
                      >
                        {designers.length === 0 ? (
                          <option value="">No active Designers available</option>
                        ) : (
                          designers.map((des) => (
                            <option key={des.id} value={des.id}>
                              {des.name} ({des.email})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-accent"
                      disabled={submitting || designers.length === 0}
                    >
                      {submitting ? 'Assigning...' : 'Assign Designer'}
                    </button>
                  </form>
                </section>
              )}

              {isAdmin && task.status === 'SME_APPROVED' && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Final approval review
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {task.assignedSME?.name || 'SME'} approved the latest creative. Approve to mark
                    this task completed, or reject back to the Designer with feedback.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleApproveCreative}
                      disabled={submitting}
                    >
                      <Icon name="check" size={16} />
                      <span>{submitting ? 'Completing...' : 'Approve & complete'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        setRejectFormError('');
                        setRejectReason('');
                        setRejectTarget('creative');
                      }}
                      disabled={submitting}
                    >
                      <Icon name="xCircle" size={16} />
                      <span>Reject with reason</span>
                    </button>
                  </div>
                </section>
              )}

              {!['REFERENCE_SUBMITTED', 'REFERENCE_APPROVED', 'SME_APPROVED'].includes(
                task.status
              ) && (
                <section className="card" style={{ display: 'grid', gap: '8px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Current stage
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {task.status === 'CREATED' &&
                      `${task.assignedSME?.name || 'SME'} is gathering references before submitting for review.`}
                    {task.status === 'REFERENCE_REJECTED' &&
                      `Waiting on ${task.assignedSME?.name || 'SME'} to revise and resubmit references.`}
                    {task.status === 'DESIGN_IN_PROGRESS' &&
                      `Assigned to ${task.assignedDesigner?.name || 'Designer'} for creative production.`}
                    {task.status === 'DESIGN_SUBMITTED' &&
                      `Waiting on ${task.assignedSME?.name || 'SME'} to review the creative.`}
                    {task.status === 'DESIGN_REJECTED_BY_SME' &&
                      `Waiting on ${task.assignedDesigner?.name || 'Designer'} to address SME feedback.`}
                    {task.status === 'DESIGN_REJECTED_BY_ADMIN' &&
                      `Waiting on ${task.assignedDesigner?.name || 'Designer'} to rework based on your feedback.`}
                    {task.status === 'COMPLETED' &&
                      'Final creative approved. Task lifecycle is complete.'}
                  </p>
                </section>
              )}

              <section className="card" style={{ display: 'grid', gap: '16px' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                  Activity timeline
                </h2>
                <HistoryTimeline history={task.history} />
              </section>
            </aside>
          </div>
        </>
      ) : null}

      <Modal
        isOpen={Boolean(rejectTarget)}
        title={rejectTarget === 'creative' ? 'Reject creative (final review)' : 'Reject references'}
        onClose={() => !submitting && setRejectTarget(null)}
      >
        <form onSubmit={handleRejectSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
          {rejectFormError && (
            <div className="alert-error" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{rejectFormError}</span>
              </div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="reject-reason" className="form-label">
              Rejection reason (required)
            </label>
            <textarea
              id="reject-reason"
              rows={4}
              className="form-input"
              placeholder="Explain what needs to be changed or added"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectTarget(null)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={submitting}>
              {submitting ? 'Rejecting...' : 'Confirm reject'}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
