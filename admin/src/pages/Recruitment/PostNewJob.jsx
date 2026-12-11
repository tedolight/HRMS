import React from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { ArrowLeft } from 'lucide-react';
import PostJobForm from '../../components/recruitment/PostJobForm';
import useAdminStore from '../../store';

export const PostNewJob = ({ onNavigate }) => {
  const addJob = useAdminStore((state) => state.addJob);

  const handleSubmit = (jobData) => {
    addJob(jobData);
    toast.success(`Published vacancy "${jobData.title || 'New Job'}"`);
    onNavigate?.('/recruitment');
  };

  return (
    <PageContainer className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate?.('/recruitment')}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Recruitment</span>
        </button>

        <h2 className="text-xl font-black text-slate-900 tracking-tight">
          Publish Civil Vacancy Announcement
        </h2>
      </div>

      <PostJobForm
        onSubmit={handleSubmit}
        onCancel={() => onNavigate?.('/recruitment')}
      />
    </PageContainer>
  );
};

export default PostNewJob;
