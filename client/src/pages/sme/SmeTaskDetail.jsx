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
  getTaskByIdApi,
  smeReviewCreativeApi,
  submitReferencesApi,
  updateReferencesApi,
} from '../../api/tasksApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_REF = { type: 'link', url: '', note: '' };
const EDITABLE_STATUSES = new Set(['CREATED', 'REFERENCE_REJECTED']);

export default function SmeTaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isSme = user?.role === 'SME';

  const [task, setTask] = useState(null);
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectFormError, setRejectFormError] = useState('');

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTaskByIdApi(id);
      setTask(data);
      setReferences(
        data.references?.length > 0
          ? data.references.map((r) => ({ type: r.type, url: r.url, note: r.note || '' }))
          : [{ ...EMPTY_REF }]
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load task details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const isEditable = task ? EDITABLE_STATUSES.has(task.status) : false;

  function handleRefChange(index, field, value) {
    setReferences((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  function handleAddRef() {
    setReferences((prev) => [...prev, { ...EMPTY_REF }]);
  }

  function handleRemoveRef(index) {
    setReferences((prev) => prev.filter((_, idx) => idx !== index));
  }

  function validateReferencesList() {
    const cleaned = references
      .map((r) => ({
        type: r.type,
        url: r.url.trim(),
        note: (r.note || '').trim(),
      }))
      .filter((r) => r.url.length > 0 || r.note.length > 0);

    for (let i = 0; i < cleaned.length; i += 1) {
      try {
        const parsed = new URL(cleaned[i].url);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        setFormError(`Reference #${i + 1} must have a valid http:// or https:// URL.`);
        return null;
      }
    }

    return cleaned;
  }

  async function handleSaveDraft(event) {
    event.preventDefault();
    setFormError('');
    setSuccessMsg('');

    const cleaned = validateReferencesList();
    if (!cleaned) return;

    setSaving(true);
    try {
      const updated = await updateReferencesApi(id, cleaned);
      setTask(updated);
      setReferences(updated.references.length > 0 ? updated.references : [{ ...EMPTY_REF }]);
      setSuccessMsg('References saved');
      showToast('References saved', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save references.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    setFormError('');
    setSuccessMsg('');

    const cleaned = validateReferencesList();
    if (!cleaned) return;

    if (cleaned.length === 0) {
      setFormError('Add at least one valid reference URL before submitting to Admin.');
      return;
    }

    setSubmitting(true);
    try {
      await updateReferencesApi(id, cleaned);
      const submitted = await submitReferencesApi(id);
      setTask(submitted);
      setReferences(submitted.references);
      setSuccessMsg('References submitted to Admin for review');
      showToast('References submitted to Admin for review', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit references.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApproveCreative() {
    setReviewError('');
    setSuccessMsg('');
    setReviewing(true);
    try {
      const updated = await smeReviewCreativeApi(id, { decision: 'APPROVE' });
      setTask(updated);
      const msg = 'Creative approved and forwarded to Admin for final review';
      setSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to approve creative.';
      setReviewError(msg);
      showToast(msg, 'error');
    } finally {
      setReviewing(false);
    }
  }

  async function handleRejectCreativeSubmit(event) {
    event.preventDefault();
    setRejectFormError('');
    if (!rejectReason.trim()) {
      setRejectFormError('Provide a rejection reason for the Designer.');
      return;
    }

    setReviewError('');
    setSuccessMsg('');
    setReviewing(true);
    try {
      const updated = await smeReviewCreativeApi(id, {
        decision: 'REJECT',
        reason: rejectReason.trim(),
      });
      setTask(updated);
      setIsRejectOpen(false);
      setRejectReason('');
      const msg = 'Creative rejected and returned to Designer for rework';
      setSuccessMsg(msg);
      showToast(msg, 'info');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to reject creative.';
      setRejectFormError(msg);
      showToast(msg, 'error');
    } finally {
      setReviewing(false);
    }
  }

  return (
    <AppLayout
      title={task ? task.title : 'Task detail'}
      subtitle="Gather references and review Designer creative submissions"
    >
      <div style={{ marginBottom: '20px' }}>
        <Link
          to="/sme"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
          }}
        >
          <Icon name="arrowLeft" size={16} />
          <span>Back to My tasks</span>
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
                  Admin rejected your references — action required
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>{task.referenceRejectionReason}</span>
              </div>
            </div>
          )}

          {task.status === 'DESIGN_REJECTED_BY_ADMIN' && task.adminRejectionReason && (
            <div className="rejection-banner" role="alert">
              <Icon name="alert" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>
                  Admin rejected creative — returned to Designer
                </strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>{task.adminRejectionReason}</span>
              </div>
            </div>
          )}

          {task.status === 'COMPLETED' && (
            <div className="completed-banner">
              <Icon name="checkCircle" size={18} />
              <div style={{ display: 'grid', gap: '4px' }}>
                <strong style={{ fontWeight: 500 }}>Admin final approval complete</strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>
                  Approved on{' '}
                  <span className="mono-meta">
                    {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'completion'}
                  </span>
                  . Final creative is marked below.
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

          {reviewError && (
            <div className="alert-error" role="alert" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{reviewError}</span>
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
                    Task brief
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
                      Assigned Designer
                    </div>
                    <div style={{ fontWeight: 500 }}>
                      {task.assignedDesigner?.name || 'Unassigned'}
                    </div>
                  </div>
                </div>
              </section>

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
                    References
                  </h2>
                  {isEditable && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleAddRef}
                      disabled={saving || submitting}
                    >
                      <Icon name="plus" size={14} />
                      <span>Add reference</span>
                    </button>
                  )}
                </div>

                {isEditable ? (
                  <form
                    onSubmit={handleSaveDraft}
                    noValidate
                    style={{ display: 'grid', gap: '16px' }}
                  >
                    {formError && (
                      <div className="alert-error" role="alert">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Icon name="alert" size={16} />
                          <span>{formError}</span>
                        </div>
                      </div>
                    )}

                    {references.length === 0 ? (
                      <p
                        style={{
                          margin: 0,
                          fontSize: 'var(--text-sm)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        No references yet. Use Add reference to attach an image, video, or link URL.
                      </p>
                    ) : (
                      references.map((ref, idx) => (
                        <div
                          key={idx}
                          className="inset-item"
                          style={{
                            display: 'grid',
                            gap: '12px',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <span className="meta-stamp">Reference #{idx + 1}</span>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleRemoveRef(idx)}
                              disabled={saving || submitting}
                            >
                              Remove
                            </button>
                          </div>

                          <div className="form-row-split">
                            <div className="form-field">
                              <label htmlFor={`ref-type-${idx}`} className="form-label">
                                Type
                              </label>
                              <select
                                id={`ref-type-${idx}`}
                                className="form-input"
                                value={ref.type}
                                onChange={(e) => handleRefChange(idx, 'type', e.target.value)}
                                disabled={saving || submitting}
                              >
                                <option value="image">Image</option>
                                <option value="video">Video</option>
                                <option value="link">Link</option>
                              </select>
                            </div>

                            <div className="form-field">
                              <label htmlFor={`ref-url-${idx}`} className="form-label">
                                Reference URL
                              </label>
                              <input
                                id={`ref-url-${idx}`}
                                type="url"
                                className="form-input"
                                placeholder="https://example.com/inspiration"
                                value={ref.url}
                                onChange={(e) => handleRefChange(idx, 'url', e.target.value)}
                                disabled={saving || submitting}
                              />
                            </div>
                          </div>

                          <div className="form-field">
                            <label htmlFor={`ref-note-${idx}`} className="form-label">
                              Note (optional)
                            </label>
                            <input
                              id={`ref-note-${idx}`}
                              type="text"
                              className="form-input"
                              placeholder="Direction or elements to follow"
                              value={ref.note || ''}
                              onChange={(e) => handleRefChange(idx, 'note', e.target.value)}
                              disabled={saving || submitting}
                            />
                          </div>
                        </div>
                      ))
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <button
                        type="submit"
                        className="btn btn-secondary"
                        disabled={saving || submitting}
                      >
                        {saving ? 'Saving...' : 'Save references'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-accent"
                        onClick={handleSubmitForReview}
                        disabled={saving || submitting}
                      >
                        {submitting
                          ? 'Submitting...'
                          : task.status === 'REFERENCE_REJECTED'
                            ? 'Resubmit to Admin'
                            : 'Submit to Admin'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <ReferenceList references={task.references} />
                )}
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
              {isSme && task.status === 'DESIGN_SUBMITTED' && (
                <section className="card" style={{ display: 'grid', gap: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>
                    Review creative
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Review the latest creative submitted by{' '}
                    <strong style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
                      {task.assignedDesigner?.name || 'Designer'}
                    </strong>
                    . Approve to forward to Admin, or reject with feedback.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleApproveCreative}
                      disabled={reviewing}
                    >
                      <Icon name="check" size={16} />
                      <span>{reviewing ? 'Saving...' : 'Approve & forward'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        setRejectFormError('');
                        setRejectReason('');
                        setIsRejectOpen(true);
                      }}
                      disabled={reviewing}
                    >
                      <Icon name="xCircle" size={16} />
                      <span>Reject with reason</span>
                    </button>
                  </div>
                </section>
              )}

              <section className="card" style={{ display: 'grid', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 500 }}>Next step</h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  {task.status === 'CREATED' &&
                    'Add your reference links and submit them to Admin for approval.'}
                  {task.status === 'REFERENCE_REJECTED' &&
                    'Update your references based on Admin feedback and resubmit.'}
                  {task.status === 'REFERENCE_SUBMITTED' &&
                    'References are locked while Admin reviews your submission.'}
                  {task.status === 'REFERENCE_APPROVED' &&
                    'References approved. Admin will assign a Designer next.'}
                  {task.status === 'DESIGN_IN_PROGRESS' &&
                    `${task.assignedDesigner?.name || 'Designer'} is working on the creative.`}
                  {task.status === 'DESIGN_SUBMITTED' &&
                    'Designer submitted a creative — approve or reject it above.'}
                  {task.status === 'DESIGN_REJECTED_BY_SME' &&
                    `Returned to ${task.assignedDesigner?.name || 'Designer'} for rework.`}
                  {task.status === 'SME_APPROVED' && 'Forwarded to Admin for final sign-off.'}
                  {task.status === 'DESIGN_REJECTED_BY_ADMIN' &&
                    'Admin rejected the creative; Designer will rework and resubmit.'}
                  {task.status === 'COMPLETED' &&
                    'Admin approved the final creative. Task is complete.'}
                </p>
              </section>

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
        isOpen={isRejectOpen}
        title="Reject creative submission"
        onClose={() => !reviewing && setIsRejectOpen(false)}
      >
        <form
          onSubmit={handleRejectCreativeSubmit}
          noValidate
          style={{ display: 'grid', gap: '16px' }}
        >
          {rejectFormError && (
            <div className="alert-error" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{rejectFormError}</span>
              </div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="sme-reject-reason" className="form-label">
              Rejection reason (required)
            </label>
            <textarea
              id="sme-reject-reason"
              rows={4}
              className="form-input"
              placeholder="Explain what the Designer should revise"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              disabled={reviewing}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsRejectOpen(false)}
              disabled={reviewing}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={reviewing}>
              {reviewing ? 'Rejecting...' : 'Confirm reject'}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
