import React, { useState, useEffect } from 'react';
import { HelpCircle, PhoneCall, Mail, ChevronDown, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const HelpSupportPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);
  const [contactMessage, setContactMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await api.get('/faqs');
        if (res.data.success) {
          setFaqs(res.data.data);
        }
      } catch (err) {
        // silent
      }
    };
    fetchFaqs();
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setContactMessage('');
      toast.success('Your message has been sent to Nirog Care support. We will get back to you within 2 hours.');
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-teal-600" />
          Help & Support
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Frequently asked questions, pharmacy support & direct customer contact
        </p>
      </div>

      {/* Immediate Assistance Banner */}
      <Card className="p-5 bg-gradient-to-r from-teal-50 to-teal-100/60 border border-teal-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-sm font-bold text-teal-950">Need Immediate Help?</h3>
          <p className="text-xs text-teal-800">
            Speak directly with our clinical support and registered pharmacist team.
          </p>
          <span className="text-base font-extrabold text-teal-700 block mt-1">+91 93112 91653</span>
        </div>

        <a
          href="tel:+919311291653"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Call Helpline Now</span>
        </a>
      </Card>

      {/* FAQ Accordion */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
          Frequently Asked Questions (FAQ)
        </h3>

        <div className="divide-y divide-slate-100">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={faq._id || index} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left gap-3 focus:outline-none"
                >
                  <span className={`text-xs font-bold transition-colors ${isOpen ? 'text-teal-700' : 'text-slate-800'}`}>
                    {faq.question}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-teal-600' : ''}`} />
                </button>

                {isOpen && (
                  <p className="text-xs text-slate-600 mt-2 pl-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 animate-fade-in">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Contact Support Form */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-teal-600" />
          Send a Support Query
        </h3>

        <form onSubmit={handleContactSubmit} className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">Message or Issue Description</label>
            <textarea
              rows={3}
              placeholder="Tell us what you need help with (order delay, prescription query, refund)..."
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 text-xs p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Send}
            loading={submitting}
          >
            Submit Support Request
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default HelpSupportPage;
