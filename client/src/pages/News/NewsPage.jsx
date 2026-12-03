import { useState, useMemo } from 'react';
import {
  Newspaper,
  Calendar,
  Clock,
  User,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  X,
  Share2,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchBar from '@/components/common/SearchBar';
import { useAdminSync } from '@/hooks/useAdminSync';
import { NEWS, NEWS_CATEGORIES } from '@/constants/data';
import { formatDateShort } from '@/utils/formatters/formatDate';
import { useLanguage } from '@/context/app/LanguageContext';

export default function NewsPage() {
  const { announcements: adminNews } = useAdminSync();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState(null);

  const mergedNews = useMemo(() => {
    const formattedAdmin = adminNews.map((a) => ({
      id: String(a.id),
      title: a.title,
      category: a.category || 'Announcement',
      date: a.date || '2026-10-22',
      author: a.postedBy || 'Zonal HR Command',
      readTime: a.readTime || '2 min read',
      excerpt: Array.isArray(a.content) ? a.content[0] : (typeof a.content === 'string' ? a.content : (a.excerpt || a.summary || '')),
      content: Array.isArray(a.content)
        ? a.content
        : typeof a.content === 'string'
        ? [a.content]
        : [a.excerpt || 'Official statement from Hadiya Zone Science and Technology Department.'],
    }));

    return [
      ...formattedAdmin,
      ...NEWS.filter((n) => !formattedAdmin.some((a) => a.id === String(n.id))),
    ];
  }, [adminNews]);

  const filteredNews = useMemo(() => {
    return mergedNews.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQuery =
        !query ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        (item.excerpt && item.excerpt.toLowerCase().includes(query.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [mergedNews, query, category]);

  const headerStats = [
    { label: 'Published Updates', value: `${mergedNews.length}`, subtext: 'Public Notices', icon: Newspaper },
    { label: 'Official Scope', value: 'Hadiya Zone', subtext: 'Zonal Office', icon: Sparkles },
    { label: 'Frequency', value: 'Real-time', subtext: 'Direct Sync', icon: Clock },
    { label: 'Access', value: 'Open', subtext: 'Citizen Transparency', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#f4faf7] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHeader
          icon={Newspaper}
          badge="News & Announcements"
          title="Official Department Press & Bulletins"
          description="Stay informed with official circulars, regional tech initiatives, policy updates, and recruitment notices directly from Hadiya Zone."
          breadcrumbs={[
            { label: t('navHome') || 'Home', href: '/' },
            { label: 'News & Updates', href: '/news' },
          ]}
          stats={headerStats}
        />

        {/* Filter & Search Bar — single row matching ServicesPage */}
        <div className="bg-white rounded-2xl p-5 border border-[#dbebe3] shadow-sm mb-8">
          <div className="flex items-center gap-3">
            {/* Category Dropdown */}
            <div className="relative shrink-0">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#0d6b52] pointer-events-none" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 pl-8 pr-8 text-xs font-bold text-[#0a4738] bg-white border border-[#dbebe3] rounded-lg appearance-none cursor-pointer hover:border-[#0d6b52]/40 focus:outline-none focus:ring-2 focus:ring-[#0d6b52]/20 focus:border-[#0d6b52] transition-colors"
              >
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7c988e] pointer-events-none"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Search Bar */}
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search news, circulars, announcements..."
              className="flex-1"
            />
          </div>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredNews.map((item) => (
            <article
              key={item.id}
              onClick={() => setActiveArticle(item)}
              className="bg-white border border-[#dbebe3] hover:border-[#0d6b52] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f7f1] text-[#0d6b52] uppercase">
                    {item.category}
                  </span>
                  <span className="text-xs text-[#7c988e] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#0d6b52]" />
                    {formatDateShort(item.date)}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#0a4738] group-hover:text-[#0d6b52] transition-colors mb-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#516d63] line-clamp-3 leading-relaxed mb-4">
                  {item.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-[#edf5f1] flex items-center justify-between text-xs text-[#0d6b52] font-semibold">
                <span>{item.author || 'Zonal Bureau'}</span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Detail Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveArticle(null)}
              className="absolute right-5 top-5 text-[#7c988e] hover:text-[#0a4738]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f7f1] text-[#0d6b52] uppercase">
                {activeArticle.category}
              </span>
              <span className="text-xs text-[#7c988e]">
                {formatDateShort(activeArticle.date)} · {activeArticle.readTime}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-[#0a4738] mb-3 leading-tight">
              {activeArticle.title}
            </h2>
            <p className="text-xs font-semibold text-[#516d63] mb-6">
              Published by {activeArticle.author} · Hadiya Zone Science & IT Bureau
            </p>

            <div className="space-y-4 text-xs text-[#36594d] leading-relaxed border-t border-[#edf5f1] pt-6">
              {activeArticle.content.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="mt-8 pt-4 border-t border-[#edf5f1] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#0d6b52] hover:bg-[#074533]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
