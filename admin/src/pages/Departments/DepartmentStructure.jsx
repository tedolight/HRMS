import React from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import OrgChartTree from '../../components/departments/OrgChartTree';

export const DepartmentStructure = () => {
  return (
    <PageContainer className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Organizational Structure Tree
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Visual hierarchy of authority, public health wings, and departmental reporting
        </p>
      </div>

      <OrgChartTree />
    </PageContainer>
  );
};

export default DepartmentStructure;
