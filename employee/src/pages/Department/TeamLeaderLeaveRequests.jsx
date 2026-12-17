import React, { useCallback, useEffect, useState } from 'react';
import {
  loadDepartmentLeaveRequests,
  decideDepartmentLeaveRequest,
} from '../../services/department/departmentService.js';
import LeaveApprovalQueue from '../../components/leave/LeaveApprovalQueue.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function TeamLeaderLeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [departmentName, setDepartmentName] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadDepartmentLeaveRequests();
      setRequests(data?.requests || []);
      setDepartmentName(data?.department?.name || '');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDecide(id, status, decisionReason) {
    const updated = await decideDepartmentLeaveRequest(id, status, decisionReason);
    setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }

  return (
    <PageContainer>
      <PageItem>
        <LeaveApprovalQueue
          title="Employee Leave Requests"
          subtitle={
            departmentName
              ? `Review and approve leave requests from employees in ${departmentName}.`
              : 'Review and approve leave requests from employees in your department.'
          }
          emptyMessage="No employee leave requests match this filter."
          requests={requests}
          loading={loading}
          onDecide={handleDecide}
        />
      </PageItem>
    </PageContainer>
  );
}
