import useAdminStore from '../../store';

export const useRecruitment = () => {
  const jobs = useAdminStore((state) => state.jobs);
  const applicants = useAdminStore((state) => state.applicants);
  const addJob = useAdminStore((state) => state.addJob);
  const updateJob = useAdminStore((state) => state.updateJob);
  const deleteJob = useAdminStore((state) => state.deleteJob);
  const updateApplicantStage = useAdminStore((state) => state.updateApplicantStage);
  const addApplicant = useAdminStore((state) => state.addApplicant);

  return {
    jobs,
    applicants,
    addJob,
    updateJob,
    deleteJob,
    updateApplicantStage,
    addApplicant,
  };
};

export default useRecruitment;
