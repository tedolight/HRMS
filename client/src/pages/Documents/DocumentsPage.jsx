import { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  HardDrive,
  FileDown,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchBar from '@/components/common/SearchBar';
import { useAdminSync } from '@/hooks/useAdminSync';
import { DOCUMENTS } from '@/constants/data';
import { formatDateShort } from '@/utils/formatters/formatDate';
import { useLanguage } from '@/context/app/LanguageContext';
import { toast } from 'sonner';

export default function DocumentsPage() {
  const { documents: adminDocs } = useAdminSync();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [downloadNotice, setDownloadNotice] = useState(null);

  const mergedDocs = useMemo(() => {
    const list = adminDocs.length ? adminDocs : DOCUMENTS;
    return list.map((d) => ({
      id: d.id,
      name: d.name || d.title || 'Official Department Regulation',
      category: d.category || 'Policies',
      year: d.year || '2026',
      size: d.size || d.fileSize || '1.8 MB',
      date: d.date || '2026-10-24',
      downloads: d.downloads || 1200,
      fileName: d.fileName || '',
      fileDataUrl: d.fileDataUrl || '',
      description: d.description || 'Statutory guidelines and administrative compliance standards for civil servants.',
    }));
  }, [adminDocs]);

  const categories = useMemo(() => {
    const cats = new Set(mergedDocs.map((d) => d.category));
    return ['All', ...Array.from(cats)];
  }, [mergedDocs]);

  const filteredDocs = useMemo(() => {
    return mergedDocs.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQuery =
        !query ||
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [mergedDocs, query, category]);

  const handleDownload = (doc) => {
    if (doc.fileDataUrl && doc.fileDataUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = doc.fileDataUrl;
      link.download = doc.fileName || doc.name || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadNotice(doc.name);
      toast.success(`Downloading ${doc.fileName || doc.name}`);
      setTimeout(() => setDownloadNotice(null), 3500);
      return;
    }
    const filename = `${(doc.name || 'document').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
    const content = [
      `HADIYA ZONE SCIENCE & IT DEPARTMENT — OFFICIAL PUBLICATION`,
      `=========================================================`,
      `Document: ${doc.name}`,
      `Category: ${doc.category}`,
      `Year: ${doc.year}`,
      `Published: ${doc.date}`,
      `Summary: ${doc.description}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadNotice(doc.name);
    toast.success(`Downloading ${doc.name}`);
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  const headerStats = [
    { label: 'Official Documents', value: `${mergedDocs.length}`, subtext: 'Civil Service Archive', icon: FileText },
    { label: 'Public Format', value: 'PDF / Digital', subtext: 'Accessible Copies', icon: HardDrive },
    { label: 'Authenticity', value: 'Verified', subtext: 'Zonal Authority Stamp', icon: ShieldCheck },
    { label: 'Access License', value: 'Free Public', subtext: 'Open Citizen Download', icon: Download },
  ];

  return (
    <div className="min-h-screen bg-[#f4faf7] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHeader
          icon={FileText}
          badge="Official Publications"
          title="Civil Service Documents, Policies & Forms"
          description="Download verified regulations, service delivery charters, employee forms, and administrative directives of Hadiya Zone."
          breadcrumbs={[
            { label: t('navHome') || 'Home', href: '/' },
            { label: 'Documents & Forms', href: '/documents' },
          ]}
          stats={headerStats}
        />

        {downloadNotice && (
          <div className="mb-6 p-4 bg-[#e6f7f1] border border-[#b2e2d3] rounded-xl text-xs text-[#0a4738] flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0d6b52]" />
              Download initiated for: <span className="font-bold">{downloadNotice}</span>
            </span>
            <span className="text-[11px] text-[#516d63]">Saved to your local device</span>
          </div>
        )}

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
                {categories.map((cat) => (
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
              placeholder="Search documents, directives, forms..."
              className="flex-1"
            />
          </div>
        </div>

        {/* Documents Table */}
        <div className="bg-white border border-[#dbebe3] rounded-2xl shadow-sm overflow-hidden mb-16">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#f4faf7] border-b border-[#dbebe3] text-[#0a4738] font-bold">
                  <th className="py-4 px-6">Document Title</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Published Date</th>
                  <th className="py-4 px-4">File Size</th>
                  <th className="py-4 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf5f1]">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0 mt-0.5">
                          <FileDown className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#0a4738] leading-snug">{doc.name}</p>
                          <p className="text-[11px] text-[#516d63] mt-0.5 line-clamp-1">{doc.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e6f7f1] text-[#0d6b52] uppercase">
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[#7c988e]">{formatDateShort(doc.date)}</td>
                    <td className="py-4 px-4 font-mono text-[#516d63]">{doc.size}</td>
                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
