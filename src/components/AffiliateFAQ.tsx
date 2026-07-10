import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils';

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "What is the commission structure?",
    answer: "We offer a tiered Revenue Share system ranging from 25% up to 55% based on your active depositor count. We also provide competitive CPA (Cost Per Acquisition) models for high-volume partners."
  },
  {
    question: "When are payouts processed?",
    answer: "Payout requests are processed promptly, typically within 24-48 hours. We support multiple methods including USDT (TRC20/ERC20), Bank Transfers, and various local payment gateways."
  },
  {
    question: "How do I use my referral link?",
    answer: "You can copy your unique link from the Dashboard and share it on social media, trading communities, blogs, or directly with friends. Your link uses advanced tracking to ensure every registration is attributed to you."
  },
  {
    question: "Is there a limit to how many referrals I can have?",
    answer: "No, there are no limits. The more active traders you bring to the platform, the higher your commission percentage climbs according to our tiered progression system."
  }
];

export const AffiliateFAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-[#12161a] border border-[#20262d] rounded-2xl p-6 shadow-md">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <HelpCircle className="text-blue-500" size={20} />
        Frequently Asked Questions
      </h3>
      <div className="space-y-3">
        {faqData.map((item, index) => (
          <div key={index} className="border border-[#20262d] rounded-xl overflow-hidden bg-[#161a1f]">
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-[#20262d]"
            >
              <span className="text-sm font-semibold text-white">{item.question}</span>
              <ChevronDown 
                size={16} 
                className={cn("text-gray-400 transition-transform duration-200", openIndex === index && "rotate-180")} 
              />
            </button>
            <AnimatePresence>
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="p-4 pt-0 text-xs text-gray-400 leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};
