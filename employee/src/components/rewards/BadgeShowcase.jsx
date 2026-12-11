import React from 'react';
import { Trophy, Star, ShieldCheck } from 'lucide-react';

export default function BadgeShowcase() {
  return (
    <div className="p-4 bg-white border border-[#dbebe3] rounded-2xl shadow-sm space-y-3">
      <h4 className="text-xs font-bold text-[#0a4738] flex items-center gap-1.5">
        <Trophy className="w-4 h-4 text-[#a36b0d]" /> Department Badges
      </h4>
      <div className="flex gap-2">
        <div className="p-2.5 rounded-xl bg-[#e6f7f1] text-[#0d6b52] text-center flex-1">
          <Star className="w-4 h-4 mx-auto mb-1" />
          <span className="text-[10px] font-bold block">Security Star</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#fff5dd] text-[#a36b0d] text-center flex-1">
          <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
          <span className="text-[10px] font-bold block">Excellence</span>
        </div>
      </div>
    </div>
  );
}

