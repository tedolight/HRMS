import { useEffect, useState } from 'react';
import { Send, CheckCircle2, Copy, Check, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getDepartments } from '@/services/public/publicService';
import { submitEnquiry } from '@/services/public/enquiryService';
import { useLanguage } from '@/context/app/LanguageContext';

const GENERAL_ENQUIRY = 'general';
const EMPTY_FORM = { name: '', email: '', phone: '', departmentId: '', subject: '', message: '' };

export default function ContactForm() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const linkedDepartmentId = searchParams.get('department') || '';
  const [receipt, setReceipt] = useState(null);
  const [departmentResult, setDepartmentResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState(() => ({ ...EMPTY_FORM, departmentId: linkedDepartmentId }));

  useEffect(() => {
    const controller = new AbortController();
    getDepartments({ signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setDepartmentResult(result);
    });
    return () => controller.abort();
  }, []);

  const departments = departmentResult?.data ?? [];
  const selectedDepartment = departments.find(({ id }) => String(id) === formData.departmentId);
  const destination = (selectedDepartment || formData.departmentId === GENERAL_ENQUIRY) ? formData.departmentId : '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !destination) return;
    setSubmitError('');
    setIsSubmitting(true);
    const result = await submitEnquiry({
      fullName: formData.name,
      email: formData.email,
      phone: formData.phone,
      departmentId: selectedDepartment?.id,
      subject: formData.subject.trim() || 'Official Citizen Enquiry',
      message: formData.message,
    });
    setIsSubmitting(false);
    if (!result.success || !result.data?.ticketId) {
      setSubmitError(result.error || 'Unable to confirm your enquiry. Please try again.');
      return;
    }
    setReceipt(result.data);
  };

  const handleCopyTicket = async () => {
    try {
      await navigator.clipboard.writeText(receipt.ticketId);
      setCopied(true);
    } catch {
      toast.error('Could not copy the ticket. You can select and copy it manually.');
    }
  };

  if (receipt) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-[#dbebe3] shadow-sm text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-[#00b887]" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6f7f1] text-[#0d6b52] text-xs font-bold mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00b887]" />
          <span>Official Enquiry Logged</span>
        </span>
        <h3 className="text-xl font-bold text-[#0a4738] mb-2">{t('messageDispatched')}</h3>
        <p className="text-xs text-[#516d63] leading-relaxed mb-6 max-w-sm mx-auto">
          {receipt.targetHeadId ? (
            <>
              Your enquiry was sent to the head of <strong>{receipt.department}</strong>
              {receipt.targetHeadName && <> (<strong>{receipt.targetHeadName}</strong>)</>}.
            </>
          ) : 'Your enquiry was sent to the public service desk.'}
        </p>

        {/* Tracking Ticket Box */}
        <div className="p-4 rounded-2xl bg-[#f4faf7] border border-[#dbebe3] max-w-sm mx-auto mb-6 flex items-center justify-between">
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-[#7c988e] block">Tracking Ticket Reference</span>
            <span className="text-base font-bold text-[#0d6b52] font-mono [overflow-wrap:anywhere]">{receipt.ticketId}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyTicket}
            className="p-2.5 rounded-xl bg-white border border-[#dbebe3] hover:bg-[#e6f7f1] text-[#0d6b52] transition-colors"
            aria-label={copied ? 'Ticket reference copied' : 'Copy ticket reference'}
          >
            {copied ? <Check className="w-4 h-4 text-[#00b887]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <button
          onClick={() => {
            setReceipt(null);
            setCopied(false);
            setFormData({ ...EMPTY_FORM, departmentId: linkedDepartmentId });
          }}
          className="px-6 py-2.5 rounded-xl bg-[#0d6b52] text-white text-xs font-bold hover:bg-[#074533] transition-all shadow-md shadow-[#0d6b52]/15"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-8 border border-[#dbebe3] shadow-sm">
      <h3 className="text-xl font-bold text-[#0a4738] mb-2">{t('sendEnquiryTitle')}</h3>
      <p className="text-xs text-[#516d63] mb-6">
        Submit direct inquiries, partnership proposals, or service feedback to our team.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enquiry-name" className="block text-xs font-bold text-[#0a4738] mb-1.5">
              Full Name *
            </label>
            <input
              id="enquiry-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Abera Bekele"
              className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
            />
          </div>

          <div>
            <label htmlFor="enquiry-phone" className="block text-xs font-bold text-[#0a4738] mb-1.5">
              Phone Number (Optional)
            </label>
            <input
              id="enquiry-phone"
              type="tel"
              maxLength={40}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+251 911 000 000"
              className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enquiry-email" className="block text-xs font-bold text-[#0a4738] mb-1.5">
              Email Address *
            </label>
            <input
              id="enquiry-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="abera@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
            />
          </div>

          <div>
            <label htmlFor="enquiry-department" className="block text-xs font-bold text-[#0a4738] mb-1.5">
              Target Department *
            </label>
            <select
              id="enquiry-department"
              required
              disabled={!departmentResult}
              value={destination}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52] bg-white"
            >
              <option value="" disabled>{departmentResult ? 'Choose a department' : 'Loading departments…'}</option>
              <option value={GENERAL_ENQUIRY}>General enquiry</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {departmentResult?.error && (
              <p role="status" className="mt-1.5 text-xs text-[#516d63]">
                Departments are unavailable. Reload the page to try again or choose General enquiry.
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="enquiry-subject" className="block text-xs font-bold text-[#0a4738] mb-1.5">
            Subject
          </label>
          <input
            id="enquiry-subject"
            type="text"
            minLength={3}
            maxLength={150}
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="e.g. Inquiry regarding digital training session"
            className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>

        <div>
          <label htmlFor="enquiry-message" className="block text-xs font-bold text-[#0a4738] mb-1.5">
            Your Message *
          </label>
          <textarea
            id="enquiry-message"
            rows={5}
            required
            minLength={10}
            maxLength={2000}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Please detail your request or message with as much clarity as possible…"
            className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>

        {submitError && <p role="alert" className="text-xs font-medium text-rose-700">{submitError}</p>}
        <button
          type="submit"
          disabled={isSubmitting || !departmentResult}
          className="w-full py-3 rounded-xl bg-[#0d6b52] hover:bg-[#074533] disabled:opacity-60 text-white text-xs font-bold transition-all shadow-md shadow-[#0d6b52]/15 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{isSubmitting ? 'Transmitting Official Enquiry…' : 'Send Message'}</span>
        </button>
      </form>
    </div>
  );
}

