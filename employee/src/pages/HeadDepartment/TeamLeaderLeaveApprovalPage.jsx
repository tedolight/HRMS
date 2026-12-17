import React, { useCallback, useEffect, useState } from 'react';
import {
  loadHeadDepartmentLeaveRequests,
  decideHeadDepartmentLeaveRequest,
} from '../../services/headDepartment/headDepartmentService.js';
import LeaveApprovalQueue from '../../components/leave/LeaveApprovalQueue.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function TeamLeaderLeaveApprovalPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadHeadDepartmentLeaveRequests();
      setRequests(data?.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDecide(id, status, decisionReason) {
    const updated = await decideHeadDepartmentLeaveRequest(id, status, decisionReason);
    setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }

  return (
    <PageContainer>
      <PageItem>
        <LeaveApprovalQueue
          title="Team Leader Leave Permissions"
          subtitle="Approve or reject leave requests submitted by Team Leaders."
          emptyMessage="No Team Leader leave requests match this filter."
          requests={requests}
          loading={loading}
          onDecide={handleDecide}
        />
      </PageItem>
    </PageContainer>
  );
}
