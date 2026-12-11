import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, subtext, icon: Icon, color = 'green', onClick }) {
  const tones = {
    green: 'bg-[#e6f7f1] text-[#0d6b52]',
    amber: 'bg-[#fff5dd] text-[#a36b0d]',
    blue: 'bg-[#eaf2f7] text-[#4b8397]',
    red: 'bg-[#fee2e2] text-[#b91c1c]',
  };

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={onClick}
      className={`bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm flex flex-col justify-between overflow-hidden min-w-0 ${onClick ? 'cursor-pointer hover:border-[#b8dad3] transition-all' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-[#516d63] mb-2 font-semibold min-w-0">
        <span className="truncate">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tones[color] || tones.green}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <span className="text-2xl sm:text-3xl font-bold text-[#0a4738] truncate block">{value}</span>
      {subtext && <span className="text-[11px] text-[#7c988e] block mt-1 truncate">{subtext}</span>}
    </motion.div>
  );
}

