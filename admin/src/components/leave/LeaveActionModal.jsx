import React, { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';

export default function LeaveActionModal({
  isOpen,
  onClose,
  request,
  status = 'APPROVED',
  onConfirm,
}) {
  const [reason, setReason] = useState(request?.decisionReason || '');
  const [saving, setSaving] = useState(false);
  if (!request) return null;

  const isReject = status === 'REJECTED';
  const isPending = status === 'PENDING';

  const handleDecision = async (nextStatus) => {
    setSaving(true);
    try {
      await onConfirm(request.id, nextStatus, reason);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? undefined : onClose}
      title={
        isPending
          ? 'Manage Leave Application'
          : isReject
          ? 'Reject Leave Application'
          : 'Approve Leave Application'
      }
      subtitle={`Application Ref: ${request.id} · ${request.name || request.employeeName}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 py-2 text-xs">
        <div className="p-3.5 rounded-lg bg-[#f8fafc] border border-[#e3eef2] space-y-2">
          <div className="flex justify-between">
            <span className="text-[#628097]">Employee:</span>
            <span className="font-bold text-[#092a32]">
              {request.name || request.employeeName} ({request.employeeId})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#628097]">Department:</span>
            <span className="font-medium text-[#092a32]">{request.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#628097]">Window:</span>
            <span className="font-medium text-[#092a32]">
              {request.startDate} to {request.endDate} ({request.daysRequested} days)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#628097]">Current Status:</span>
            <span className="font-bold text-[#087f6d]">{request.status}</span>
          </div>
          <div className="pt-2 border-t border-[#edf3f6]">
            <span className="text-[#628097] block mb-1">Reason provided:</span>
            <p className="italic text-[#092a32] bg-white p-2 rounded border border-[#edf3f6]">
              "{request.reason || 'None provided'}"
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Administrative Decision Remarks
          </label>
          <textarea
            rows="2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Add decision comments or justification..."
            className="w-full p-2.5 text-xs rounded-lg border border-[#d6e4e8] bg-white focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <ModalActions>
          <Button variant="secondary" size="sm" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>

          {isPending ? (
            <div className="flex items-center gap-2">
              <Button
                variant="danger-outline"
                size="sm"
                type="button"
                disabled={saving}
                onClick={() => handleDecision('REJECTED')}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="button"
                disabled={saving}
                onClick={() => handleDecision('APPROVED')}
              >
                Approve
              </Button>
            </div>
          ) : (
            <Button
              variant={isReject ? 'danger' : 'primary'}
              size="sm"
              type="button"
              disabled={saving}
              onClick={() => handleDecision(status)}
            >
              Confirm {status}
            </Button>
          )}
        </ModalActions>
      </div>
    </Modal>
  );
}
