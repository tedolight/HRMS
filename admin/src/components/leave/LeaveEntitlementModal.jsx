import React, { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';

export default function LeaveEntitlementModal({
  isOpen,
  onClose,
  employee,
  balance,
  onSave,
}) {
  const currentAccrued = balance?.accrued || 90;
  const [entitlement, setEntitlement] = useState(currentAccrued);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!employee) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a reason for adjusting the entitlement.');
      return;
    }
    onSave(employee.id, entitlement, reason);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Adjust Employee Leave Entitlement"
      subtitle={`Staff: ${employee.name || `${employee.firstName} ${employee.lastName}`} (${employee.id})`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
        <div className="p-3 bg-[#f8fafc] rounded-lg border border-[#e3eef2] space-y-1">
          <p className="text-[#628097]">
            Department: <strong className="text-[#092a32]">{employee.department}</strong>
          </p>
          <p className="text-[#628097]">
            Current Balance: <strong className="text-[#087f6d]">{balance?.remaining || currentAccrued} days</strong> (Used: {balance?.used || 0})
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            New Annual Entitlement (Days) *
          </label>
          <input
            type="number"
            min="1"
            max="120"
            required
            value={entitlement}
            onChange={(e) => setEntitlement(Number(e.target.value))}
            className="w-full h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
          <small className="text-[10px] text-[#628097] mt-1 block">
            Annual default is 90 days. Changing this updates this year's remaining balance.
          </small>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Reason for Adjustment *
          </label>
          <textarea
            rows="2"
            required
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError('');
            }}
            placeholder="e.g. Special civil entitlement extension approved by HR director"
            className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
          {error && <small className="text-[#b33450] block mt-1">{error}</small>}
        </div>

        <ModalActions>
          <Button variant="secondary" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit">
            Save Entitlement
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
