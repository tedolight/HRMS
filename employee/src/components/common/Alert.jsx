import React from 'react';

export default function Alert({ type = 'info', message, children }) {
  const styles = {
    info: 'bg-[#eaf2f7] text-[#4b8397] border-[#dbebe3]',
    success: 'bg-[#e6f7f1] text-[#0d6b52] border-[#c1e8df]',
    warning: 'bg-[#fff5dd] text-[#a36b0d] border-[#fde68a]',
    error: 'bg-[#fee2e2] text-[#b91c1c] border-[#fca5a5]',
  };

  return (
    <div className={`p-3.5 rounded-xl border text-xs font-semibold ${styles[type] || styles.info}`}>
      {message || children}
    </div>
  );
}

