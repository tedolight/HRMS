import React, { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';
import useAdminStore from '../../store';

export default function LeaveRequestModal({
  isOpen,
  onClose,
  onSave,
}) {
  const employees = useAdminStore((state) => state.employees || []);
  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('Official annual leave');

  const selectedEmp = employees.find((e) => String(e.id) === String(selectedEmpId));

  const calculateDays = () => {
    try {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const diffTime = Math.abs(e - s);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return isNaN(diffDays) ? 1 : diffDays;
    } catch {
      return 1;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedEmp) return;

    onSave({
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name || `${selectedEmp.firstName} ${selectedEmp.lastName}`,
      name: selectedEmp.name || `${selectedEmp.firstName} ${selectedEmp.lastName}`,
      department: selectedEmp.department,
      startDate,
      endDate,
      daysRequested: calculateDays(),
      reason,
      status: 'PENDING',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit New Leave Request"
      subtitle="Register an employee absence or annual leave application"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Select Employee *
          </label>
          <select
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            className="w-full h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name || `${emp.firstName} ${emp.lastName}`} ({emp.id}) — {emp.department}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#092a32] mb-1">
              Start Date *
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#092a32] mb-1">
              End Date *
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-[#087f6d]">
            Total duration: {calculateDays()} calendar days
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Reason / Purpose *
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Official annual leave"
            className="w-full h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <ModalActions>
          <Button variant="secondary" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit">
            Submit Request
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
