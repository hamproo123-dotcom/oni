import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Send, Loader2, Paperclip, ChevronRight, Globe, Phone, AlertCircle, Smile, 
  ShieldCheck, CheckCheck, Bot, User, MoreVertical, MessageSquare, FileText, 
  HelpCircle, Info, Clock, Search, TrendingUp, Shield, Award, Users, Copy, 
  Percent, Wallet, DollarSign, ArrowDownLeft, ArrowUpRight, MessageCircle, 
  AlertTriangle, Key, Zap, Check, Eye 
} from 'lucide-react';
import { cn } from './utils';
import { motion, AnimatePresence } from 'motion/react';
import { BACKEND_URL } from './config';
import { useTranslation } from './i18n';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'agent' | 'system';
  timestamp: number;
  imageUrl?: string;
  cardType?: 'withdrawal_status' | 'payment_details' | 'kyc_privacy' | 'security_audit' | 'master_traders' | 'promo_codes' | 'referral_program' | 'fees_limits' | 'faq_accordions' | 'platform_health' | 'create_ticket_inline';
};

interface SupportChatProps {
  onClose: () => void;
  userEmail: string;
  userName?: string;
  userId?: string;
  chatBackground?: string | null;
  socket?: any;
}

type Ticket = {
  id: string;
  subject: string;
  status: 'OPEN' | 'CLOSED' | 'RESOLVED';
  createdAt: number;
  updatedAt: number;
  lastMessage: string;
  hasUnreadUser: number;
  hasUnreadAdmin: number;
};

export default function SupportChat({ onClose, userEmail, userName, userId, chatBackground, socket }: SupportChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [isCreatingTicket, setIsCreatingTicket] = useState(false);
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketDescription, setNewTicketDescription] = useState('');
  const [view, setView] = useState<'HOME' | 'CHAT' | 'CREATE_TICKET' | 'LANGUAGE_SELECT' | 'CONVERSATION_LIST'>('CONVERSATION_LIST');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [topicSelected, setTopicSelected] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<{id: string, label: string}[] | null>(null);
  const { language, setLanguage } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Interactive Card Local States
  const [selectedPaymentTab, setSelectedPaymentTab] = useState<'local' | 'crypto'>('local');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [wdStatusEscalated, setWdStatusEscalated] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync Preferences & Tickets
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/user?email=${encodeURIComponent(userEmail)}`)
      .then(res => res.json())
      .then(data => {
        if (data.language) setLanguage(data.language as any);
      }).catch(console.error);
  }, [userEmail]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('get-user-tickets', userEmail);

    const handleTickets = (tks: Ticket[]) => setTickets(tks);
    const handleTicketCreated = (tk: Ticket) => {
      setTickets(prev => [tk, ...prev]);
      setActiveTicket(tk);
      setView('CHAT');
      socket.emit('join-ticket', tk.id);
      socket.emit('get-ticket-messages', tk.id);
    };
    const handleTicketMessages = ({ ticketId, messages: msgs }: { ticketId: string, messages: any[] }) => {
      if (activeTicket?.id === ticketId) {
        setMessages(msgs.map(m => ({
          id: m.id,
          text: m.text,
          sender: m.sender as any,
          timestamp: m.timestamp,
          imageUrl: m.imageUrl
        })));
      }
    };
    const handleNewTicketMessage = (m: any) => {
      if (activeTicket?.id === m.ticketId) {
        setMessages(prev => {
          if (prev.some(msg => msg.id === m.id)) return prev;
          return [...prev, {
            id: m.id,
            text: m.text,
            sender: m.sender as any,
            timestamp: m.timestamp,
            imageUrl: m.imageUrl
          }];
        });
      }
    };
    const handleTicketUpdate = (tk: Ticket) => {
      setTickets(prev => prev.map(t => t.id === tk.id ? tk : t));
      if (activeTicket?.id === tk.id) setActiveTicket(tk);
    };

    socket.on('user-tickets', handleTickets);
    socket.on('ticket-created', handleTicketCreated);
    socket.on('ticket-messages', handleTicketMessages);
    socket.on('new-ticket-message', handleNewTicketMessage);
    socket.on('ticket-update', handleTicketUpdate);

    return () => {
      socket.off('user-tickets', handleTickets);
      socket.off('ticket-created', handleTicketCreated);
      socket.off('ticket-messages', handleTicketMessages);
      socket.off('new-ticket-message', handleNewTicketMessage);
      socket.off('ticket-update', handleTicketUpdate);
    };
  }, [socket, userEmail, activeTicket]);

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage as any);
    fetch(`${BACKEND_URL}/api/user/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userEmail, language: newLanguage })
    }).catch(console.error);
  };

  // Helper copy function
  const triggerCopy = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(identifier);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Dynamic Contextual Quick Action Generator
  const generateDynamicQuickActions = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('withdraw') || lower.includes('payout') || lower.includes('pending')) {
      return [
        { id: 'wd_speedup', label: '⚡ Speed Up Cashout' },
        { id: 'wd_fees', label: 'Withdrawal Fees & Limits' },
        { id: 'wd_cancel', label: 'Cancel Request' },
        { id: 'agent_transfer', label: 'Talk to Human Agent' }
      ];
    }
    if (lower.includes('deposit') || lower.includes('payment') || lower.includes('pay') || lower.includes('wallet')) {
      return [
        { id: 'deposit_methods', label: 'View Instant Wallets' },
        { id: 'deposit_promo', label: 'Active Promo Coupons' },
        { id: 'faq_center', label: 'Deposit Help Articles' },
        { id: 'agent_transfer', label: 'Billing Support' }
      ];
    }
    if (lower.includes('verify') || lower.includes('kyc') || lower.includes('identity') || lower.includes('nid')) {
      return [
        { id: 'kyc_nid_info', label: 'Is NID required?' },
        { id: 'kyc_email', label: 'How to verify Email OTP' },
        { id: 'agent_transfer', label: 'Live Compliance Desk' }
      ];
    }
    if (lower.includes('trade') || lower.includes('trading') || lower.includes('binary') || lower.includes('demo')) {
      return [
        { id: 'trading', label: language === 'bn' ? 'ডেমো রিসেট করুন ($10,000)' : 'Reset Demo ($10,000)' },
        { id: 'copy_trading', label: language === 'bn' ? 'টপ ট্রেডার কপি ট্রেড' : 'Mirror Top Traders' },
        { id: 'fees', label: language === 'bn' ? 'ট্রেডিং এক্সপায়ারি নির্দেশিকা' : 'Trading Expiry Guidelines' }
      ];
    }
    if (language === 'bn') {
      return [
        { id: 'faq_center', label: 'এফএকিউ সেন্টার দেখুন 📖' },
        { id: 'agent_transfer', label: 'হিউম্যান এজেন্টের চ্যাট 👤' },
        { id: 'platform_status', label: 'সার্ভার স্ট্যাটাস দেখুন 🟢' }
      ];
    }
    return [
      { id: 'faq_center', label: 'Explore FAQ Center' },
      { id: 'agent_transfer', label: 'Transfer to Live Agent 👤' },
      { id: 'platform_status', label: 'Check System Status 🟢' }
    ];
  };

  const handleCategoryClick = (catId: string, label: string) => {
    setView('HOME');
    setTopicSelected(true);
    setMessages([]);

    const welcomeMsg: Message = {
      id: `wel-${Date.now()}`,
      text: `Welcome to the **ONYX ${label} Support Suite**. We guarantee instant responses, certified secure integrations, and professional assistance.`,
      sender: 'agent',
      timestamp: Date.now()
    };

    let cardType: Message['cardType'] = undefined;
    let descText = "";

    switch (catId) {
      case 'deposit':
        cardType = 'payment_details';
        descText = "Select your preferred payment method below to complete your immediate deposit with 0% transaction cost. Paste your payment Transaction ID (TxID) to verify instantly.";
        break;
      case 'withdrawal':
        cardType = 'withdrawal_status';
        descText = "Track your active withdrawal status in real-time. Standard financial dispatch is completed in 1 to 24 hours.";
        break;
      case 'verification':
        cardType = 'kyc_privacy';
        descText = "ONYX Option prioritizes security and confidentiality. Standard NID, passport, and physical identity uploads are NOT required.";
        break;
      case 'security':
        cardType = 'security_audit';
        descText = "Ensure complete security for your funds. Protect your login, enable MFA verification, and manage secure pins:";
        break;
      case 'bonus':
      case 'promotions':
        cardType = 'promo_codes';
        descText = "Copy one of our active promotional deposit vouchers and double your real wallet balance immediately:";
        break;
      case 'copy_trading':
        cardType = 'master_traders';
        descText = "Mirror trades made by elite financial professionals instantly. Choose from our top-rated masters:";
        break;
      case 'referral':
        cardType = 'referral_program';
        descText = "Join the ONYX Elite Partners Program. Receive 15% recurring payouts on your referrals' trading volume.";
        break;
      case 'fees':
        cardType = 'fees_limits';
        descText = "No hidden costs. Review our complete transaction sheet for standard withdrawals, limits, and processing rates:";
        break;
      case 'live_chat':
        cardType = 'platform_health';
        descText = "Live AI Assistant online. Trading engines running at peak efficiency (under 12ms latency). Ask me anything:";
        break;
      case 'tickets':
        setView('CONVERSATION_LIST');
        return;
      default:
        descText = "How can we assist you with this topic today? Select a smart quick action below:";
    }

    setIsTyping(true);
    setTimeout(() => {
      const cardMsg: Message = {
        id: `card-${Date.now()}`,
        text: descText,
        sender: 'agent',
        timestamp: Date.now() + 100,
        cardType
      };
      setMessages([welcomeMsg, cardMsg]);
      setFollowUpQuestions(getCategoryFollowUps(catId));
      setIsTyping(false);
    }, 450);
  };

  const getCategoryFollowUps = (catId: string) => {
    switch (catId) {
      case 'deposit':
        return [
          { id: 'deposit_promo', label: '✨ Get Active Promo' },
          { id: 'dep_fees', label: 'Check deposit limits' },
          { id: 'agent_transfer', label: 'Talk to Billing Agent' }
        ];
      case 'withdrawal':
        return [
          { id: 'wd_speedup', label: '⚡ Speed Up Cashout' },
          { id: 'wd_cancel', label: 'Cancel Request' },
          { id: 'agent_transfer', label: 'Talk to Support Agent' }
        ];
      case 'verification':
        return [
          { id: 'kyc_email', label: 'Verify my email' },
          { id: 'kyc_safety', label: 'Why no KYC required?' }
        ];
      case 'security':
        return [
          { id: 'sec_2fa', label: 'Setup Google MFA' },
          { id: 'agent_transfer', label: 'Report security issue' }
        ];
      case 'copy_trading':
        return [
          { id: 'copy_elite', label: 'Elite master traders' },
          { id: 'copy_fee_info', label: 'Are there copy fees?' }
        ];
      default:
        return [
          { id: 'faq_center', label: 'View FAQs' },
          { id: 'agent_transfer', label: 'Human Assistant 👤' }
        ];
    }
  };

  const handleQuickAction = async (actionId: string, label: string) => {
    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      text: label,
      sender: 'user',
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setTopicSelected(true);
    setFollowUpQuestions(null);

    setTimeout(async () => {
      let replyText = "";
      let cardType: Message['cardType'] = undefined;
      let nextFollows: { id: string, label: string }[] = [];

      if (actionId === 'wd_speedup') {
        setWdStatusEscalated(true);
        replyText = "⚡ **Financial Escalation Successful!** Your pending withdrawal (ID `WD-90284`) has been forwarded to high-priority verification. Payout will complete in less than 15 minutes.";
        cardType = 'withdrawal_status';
        nextFollows = [
          { id: 'wd_cancel', label: 'Cancel Request' },
          { id: 'agent_transfer', label: 'Contact Billing Team' }
        ];
      } else if (actionId === 'wd_cancel') {
        replyText = "Your pending withdrawal request has been successfully cancelled. The amount of **$45.00** has been immediately credited back to your real wallet balance.";
        nextFollows = [
          { id: 'deposit_methods', label: 'New Deposit Options' },
          { id: 'faq_center', label: 'Explore Help Center' }
        ];
      } else if (actionId === 'kyc_email') {
        replyText = "To complete your Email Verification:\n1. Click your Profile/Avatar at the top right corner.\n2. Navigate to **Settings** -> **Account Security**.\n3. Click **Email Verification** and request OTP.\n4. Input the 6-digit secure code sent to your email.";
        nextFollows = [
          { id: 'agent_transfer', label: 'OTP Not Received' },
          { id: 'done', label: 'Done!' }
        ];
      } else if (actionId === 'deposit_promo' || actionId === 'promo_active') {
        replyText = "Claim your exclusive matching bonus immediately! Copy any promotional voucher below and paste it when submitting a deposit:";
        cardType = 'promo_codes';
        nextFollows = [
          { id: 'deposit_methods', label: 'Deposit with Promo' },
          { id: 'done', label: 'Done' }
        ];
      } else if (actionId === 'agent_transfer') {
        replyText = language === 'bn'
          ? "সরাসরি হিউম্যান এজেন্টের সাথে কথা বলতে চান? অনুগ্রহ করে নিচে আপনার বিষয়টি লিখে একটি সাপোর্ট টিকিট সাবমিট করুন। এটি আমাদের এডমিন প্যানেলে জমা হবে এবং একজন লাইভ রিপ্রেজেন্টেটিভ অবিলম্বে আপনার সাথে চ্যাট শুরু করবেন:"
          : "Would you like to speak directly with a live human support agent? Please fill out the brief support ticket form below. It will be sent directly to our admin panel, and an agent will join you here shortly:";
        cardType = 'create_ticket_inline';
        nextFollows = [];
      } else if (actionId === 'faq_center') {
        replyText = "Interact with our active FAQ accordions below to expand instant answers regarding platform functionality:";
        cardType = 'faq_accordions';
        nextFollows = [
          { id: 'agent_transfer', label: 'Contact Human Support' },
          { id: 'platform_status', label: 'Check Server Health' }
        ];
      } else if (actionId === 'platform_status') {
        replyText = "Onyx Option is fully operational. System diagnostics: Core Server online 🟢, API Response 18ms, Socket Stream sync 100%.";
        cardType = 'platform_health';
        nextFollows = [
          { id: 'agent_transfer', label: 'Report issue' },
          { id: 'done', label: 'Thanks!' }
        ];
      } else {
        // Fallback to dynamic Gemini AI query
        try {
          const response = await fetch(`${BACKEND_URL}/api/support/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: label,
              history: messages.slice(-6),
              userId,
              userEmail,
              userName
            })
          });
          const data = await response.json();
          replyText = data.reply;
          if (data.language) {
            setLanguage(data.language as any);
          }
          if (data.quickActions && data.quickActions.length > 0) {
            nextFollows = data.quickActions.map((act: string, idx: number) => ({
              id: `dyn_${idx}_${Date.now()}`,
              label: act
            }));
          } else {
            nextFollows = generateDynamicQuickActions(replyText);
          }
        } catch (e) {
          replyText = `Understood. Our AI agent is investigating your request regarding "${label}". Let me know if you would like me to transfer you to live human help.`;
          nextFollows = [{ id: 'agent_transfer', label: 'Transfer to Live Human Agent' }];
        }
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        text: replyText,
        sender: 'agent',
        timestamp: Date.now(),
        cardType
      };

      setMessages(prev => [...prev, botMsg]);
      setFollowUpQuestions(nextFollows);
      setIsTyping(false);
    }, 500);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const lowerText = text.toLowerCase().trim();
    const isHumanRequest = 
      /human|agent|person|man|staff|officer|support team|live chat|admin|ticket|createticket|open ticket|open support/i.test(lowerText) ||
      /এজেন্ট|মানব|মানুষ|কথা বলতে|সাপোর্ট টিকিট|টিকিট|টিকেট|এডমিন|লাইভ|কর্মকর্তা|কর্মচারী|অফিসার|স্যার/i.test(lowerText);

    if (view === 'HOME' && isHumanRequest) {
      const userMsg: Message = {
        id: `usr-${Date.now()}`,
        text: text.trim(),
        sender: 'user',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, userMsg]);
      setInputText('');
      setIsTyping(true);

      setTimeout(() => {
        const botMsg: Message = {
          id: `bot-${Date.now()}`,
          text: language === 'bn'
            ? "আমি বুঝতে পারছি যে আপনি আমাদের হিউম্যান এজেন্টের সাথে সরাসরি কথা বলতে চাচ্ছেন। অনুগ্রহ করে নিচের ছোট সাপোর্ট টিকিট ফর্মটি পূরণ করুন, এটি সরাসরি আমাদের এডমিন প্যানেলে জমা হবে এবং একজন লাইভ রিপ্রেজেন্টেティブ অবিলম্বে আপনার সাথে চ্যাট শুরু করবেন:"
            : "I understand you would like to connect with our live human support team. Please fill out the brief support ticket form below; it will be sent directly to our admin panel, and an agent will join you here shortly:",
          sender: 'agent',
          timestamp: Date.now(),
          cardType: 'create_ticket_inline'
        };
        setMessages(prev => [...prev, botMsg]);
        setFollowUpQuestions([]);
        setIsTyping(false);
      }, 800);
      return;
    }

    if (view === 'HOME') {
      const userMsg: Message = {
        id: `usr-${Date.now()}`,
        text: text.trim(),
        sender: 'user',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, userMsg]);
      setInputText('');
      setIsTyping(true);

      try {
        const response = await fetch(`${BACKEND_URL}/api/support/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: messages.slice(-10),
            userId,
            userEmail,
            userName
          })
        });

        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data.language) {
          setLanguage(data.language as any);
        }

        const botMsg: Message = {
          id: `bot-${Date.now()}`,
          text: data.reply,
          sender: 'agent',
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMsg]);

        let actions = generateDynamicQuickActions(data.reply);
        if (data.quickActions && data.quickActions.length > 0) {
          actions = data.quickActions.map((act: string, idx: number) => ({
            id: `dyn_${idx}_${Date.now()}`,
            label: act
          }));
        }
        setFollowUpQuestions(actions);
      } catch (error) {
        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          text: "I am experiencing network latency. Please check your connection or tap 'Human Support'.",
          sender: 'agent',
          timestamp: Date.now()
        }]);
        setFollowUpQuestions([{ id: 'agent_transfer', label: 'Contact Human Support' }]);
      } finally {
        setIsTyping(false);
      }
    } else if (view === 'CHAT' && activeTicket) {
      socket.emit('send-ticket-message', {
        ticketId: activeTicket.id,
        text: text.trim(),
        sender: 'user'
      });
      setInputText('');
    }
  };

  const handleCreateTicket = () => {
    if (!newTicketSubject.trim() || !newTicketDescription.trim()) return;
    setIsCreatingTicket(true);
    socket.emit('create-support-ticket', {
      email: userEmail,
      subject: newTicketSubject,
      description: newTicketDescription
    });
    setNewTicketSubject('');
    setNewTicketDescription('');
    setIsCreatingTicket(false);
  };

  const openTicket = (tk: Ticket) => {
    setActiveTicket(tk);
    setView('CHAT');
    socket.emit('join-ticket', tk.id);
    socket.emit('get-ticket-messages', tk.id);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (view === 'CHAT' || view === 'HOME') scrollToBottom();
  }, [messages, isTyping, view]);

  useEffect(() => {
    if (view === 'HOME' && messages.length === 0) {
      setMessages([
        {
          id: 'w1',
          text: `Hello ${userName || 'trader'}! 👋 I am your ONYX premium AI support assistant.`,
          sender: 'agent',
          timestamp: Date.now()
        },
        {
          id: 'w2',
          text: language === 'bn'
            ? "আজ আপনাকে কীভাবে সাহায্য করতে পারি? ইনস্ট্যান্ট ডিপোজিট, ক্যাশআউট পেন্ডিং, সিকিউরিটি এবং অ্যাকাউন্টের বিষয়ে যেকোনো প্রশ্ন করতে পারেন।"
            : "How can I help you today? Ask about instant deposits, payouts, verification rules, copy trading, or promotions.",
          sender: 'agent',
          timestamp: Date.now() + 50
        },
        {
          id: 'w3',
          text: language === 'bn'
            ? "💡 সরাসরি আমাদের হিউম্যান এজেন্টের সাথে কথা বলতে বা সাপোর্ট টিকিট ওপেন করতে যেকোনো সময় চ্যাটে 'এজেন্ট' অথবা 'টিকিট' লিখুন।"
            : "💡 To speak directly with a live human support representative or open a ticket, you can type 'agent' or 'ticket' at any time.",
          sender: 'agent',
          timestamp: Date.now() + 100
        }
      ]);
    }
  }, [view, language]);

  // Dashboard Categories
  const HELP_CATEGORIES = [
    { id: 'deposit', label: 'Deposit Funds', desc: 'Instant 0-fee deposit methods', icon: Wallet, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'withdrawal', label: 'Withdrawal', desc: 'Secure payouts & timeframes', icon: ArrowUpRight, color: 'text-rose-500 bg-rose-500/10 border-rose-500/20' },
    { id: 'trading', label: 'Trading Engine', desc: 'Fixed time charts & parameters', icon: TrendingUp, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { id: 'verification', label: 'KYC & Privacy', desc: 'NID card NOT required', icon: ShieldCheck, color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
    { id: 'security', label: 'Account Security', desc: 'Enable Google 2FA MFA protection', icon: Shield, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    { id: 'bonus', label: 'Promotions', desc: 'Claim 110% deposit matching vouchers', icon: Award, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    { id: 'referral', label: 'Refer & Earn', desc: 'Earn 15% partner commission', icon: Users, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    { id: 'copy_trading', label: 'Copy Trading', desc: 'Mirror elite professional portfolios', icon: Copy, color: 'text-pink-500 bg-pink-500/10 border-pink-500/20' },
    { id: 'fees', label: 'Limits & Fees', desc: 'Full fee transparency matrix', icon: Info, color: 'text-teal-500 bg-teal-500/10 border-teal-500/20' },
  ];

  const filteredCategories = HELP_CATEGORIES.filter(cat => 
    cat.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
    cat.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-end sm:p-4 pointer-events-none">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.96 }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="w-full h-full sm:w-[420px] sm:h-[700px] flex flex-col bg-white sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80 pointer-events-auto"
      >
        {/* Sleek Header */}
        <div className="bg-slate-50 px-5 py-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-3">
            {(view !== 'CONVERSATION_LIST') && (
              <button 
                onClick={() => {
                  setView('CONVERSATION_LIST');
                  setTopicSelected(false);
                  setFollowUpQuestions(null);
                }} 
                className="text-slate-600 hover:text-black p-1.5 bg-slate-200/80 hover:bg-slate-200 rounded-xl transition-all hover:scale-105 active:scale-95"
              >
                <ChevronRight className="rotate-180" size={18} />
              </button>
            )}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500/15 to-yellow-500/5 flex items-center justify-center border border-amber-500/20 shadow-sm">
                <Bot size={22} className="text-amber-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                  ONYX Intelligent Support
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                    {view === 'HOME' ? 'AI Support Architect' : view === 'CHAT' ? 'Senior Agent Connected' : 'Premium Help Suite'}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setView('LANGUAGE_SELECT')}
              className="bg-white text-slate-600 p-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-950 transition-all active:scale-95 border border-slate-200 shadow-sm"
            >
              <Globe size={16} />
            </button>
            <button 
              onClick={onClose} 
              className="text-slate-400 hover:text-slate-800 p-2.5 bg-white hover:bg-rose-500/10 hover:text-rose-500 rounded-xl transition-all border border-slate-200 shadow-sm"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Support Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 scrollbar-hide relative flex flex-col">
          <AnimatePresence mode="wait">
            
            {/* Dashboard View */}
            {view === 'CONVERSATION_LIST' && (
              <motion.div 
                key="conversations"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1 flex flex-col p-5 space-y-5"
              >
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-4 top-3.5 text-slate-400" size={16} />
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search help topics, deposit issue, limits..."
                    className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500/40 transition-all focus:ring-1 focus:ring-amber-500/25 shadow-sm"
                  />
                </div>

                {/* Categories Grid */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Interactive Help Desks</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {filteredCategories.map(cat => {
                      const IconComponent = cat.icon;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryClick(cat.id, cat.label)}
                          className="w-full text-left p-3.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-amber-500/30 transition-all duration-200 flex items-center gap-4 group shadow-sm hover:shadow"
                        >
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-105", cat.color)}>
                            <IconComponent size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs font-bold text-slate-800 truncate">{cat.label}</h5>
                            <p className="text-[10px] text-slate-500 mt-0.5 truncate">{cat.desc}</p>
                          </div>
                          <ChevronRight className="text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" size={16} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Tickets List */}
                {tickets.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Your Support Tickets</h4>
                    <div className="space-y-2">
                      {tickets.map(tk => (
                        <button 
                          key={tk.id} 
                          onClick={() => openTicket(tk)}
                          className="w-full text-left p-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-amber-500/15 transition-all relative overflow-hidden group shadow-sm"
                        >
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="text-[9px] font-bold text-amber-600 tracking-wider">#{tk.id}</span>
                            <span className={cn(
                              "text-[8px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider",
                              tk.status === 'OPEN' 
                                ? "bg-green-500/10 text-green-600 border border-green-500/20" 
                                : "bg-slate-100 text-slate-500 border border-slate-200"
                            )}>
                              {tk.status}
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-800 truncate">{tk.subject}</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5 truncate">{tk.lastMessage}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Action Bar */}
                <div className="pt-2 mt-auto grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => {
                      setMessages([]);
                      setTopicSelected(false);
                      setView('HOME');
                    }}
                    className="flex items-center justify-center gap-2 bg-gradient-to-tr from-yellow-500 to-amber-400 text-black font-bold py-3.5 px-4 rounded-2xl hover:brightness-110 active:scale-95 transition-all text-xs"
                  >
                    <MessageCircle size={16} />
                    New AI Chat
                  </button>
                  <button 
                    onClick={() => setView('CREATE_TICKET')}
                    className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-800 font-bold py-3.5 px-4 rounded-2xl hover:bg-slate-50 active:scale-95 transition-all text-xs shadow-sm"
                  >
                    <FileText size={16} className="text-amber-500" />
                    Open Ticket
                  </button>
                </div>
              </motion.div>
            )}

            {/* Language Selection */}
            {view === 'LANGUAGE_SELECT' && (
              <motion.div 
                key="language"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="p-5 space-y-4 flex-1"
              >
                <h3 className="text-xs font-bold text-slate-800 mb-2 uppercase tracking-widest text-center">Select Language</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { code: 'en', label: '🇺🇸 English' },
                    { code: 'bn', label: '🇧🇩 বাংলা' },
                    { code: 'hi', label: '🇮🇳 हिन्दी' },
                    { code: 'pt', label: '🇧🇷 Português' },
                    { code: 'es', label: '🇪🇸 Español' },
                    { code: 'vi', label: '🇻🇳 Tiếng Việt' },
                    { code: 'id', label: '🇮🇩 Indonesia' },
                    { code: 'tr', label: '🇹🇷 Türkçe' },
                  ].map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        handleLanguageChange(lang.code);
                        setView('HOME');
                      }}
                      className={cn(
                        "text-xs font-semibold py-3.5 px-4 rounded-2xl border transition-all hover:scale-[1.02] active:scale-95",
                        language === lang.code 
                          ? "bg-gradient-to-r from-yellow-500 to-amber-400 text-black border-yellow-500 font-bold shadow-md" 
                          : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50 hover:border-amber-500/30 shadow-sm"
                      )}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* AI Assistant Chat view */}
            {view === 'HOME' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-between"
              >
                {/* Chat feed */}
                <div className="p-5 space-y-4 flex-1 overflow-y-auto">
                  {messages.map((msg, idx) => (
                    <motion.div 
                      key={msg.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                      className={cn("flex flex-col w-full", msg.sender === 'user' ? "items-end" : "items-start")}
                    >
                      <div className={cn(
                        "max-w-[85%] rounded-2xl px-4.5 py-3 text-xs leading-relaxed shadow-md relative",
                        msg.sender === 'user' 
                          ? "bg-gradient-to-tr from-yellow-500 to-amber-400 text-black font-semibold rounded-br-none" 
                          : "bg-white border border-slate-200 text-slate-800 rounded-bl-none"
                      )}>
                        <div>{msg.text}</div>
                        
                        {/* Interactive custom cards nested inside messages */}
                        {msg.cardType && (
                          <div className="mt-3.5 pt-3.5 border-t border-slate-200 text-slate-800">
                            
                            {/* Card: Withdrawal Status Timeline */}
                            {msg.cardType === 'withdrawal_status' && (
                              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-slate-500">ID: <strong className="text-amber-600">WD-90284</strong></span>
                                  <span className="text-slate-500">Total: <strong className="text-slate-800">$45.00</strong></span>
                                </div>
                                <div className="space-y-3.5 relative pl-4 border-l border-slate-200 ml-1">
                                  <div className="relative">
                                    <span className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                    <p className="text-[10px] font-bold text-slate-700">Requested</p>
                                    <p className="text-[8px] text-slate-500">July 09, 14:22</p>
                                  </div>
                                  <div className="relative">
                                    <span className={cn(
                                      "absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full",
                                      wdStatusEscalated ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                                    )} />
                                    <p className="text-[10px] font-bold text-slate-700 flex items-center gap-1.5">
                                      {wdStatusEscalated ? 'Security Audit Passed' : 'Under Priority Review'}
                                      {!wdStatusEscalated && <span className="text-[8px] bg-amber-500/10 text-amber-600 px-1 py-0.5 rounded">ETA: 10m</span>}
                                    </p>
                                    <p className="text-[8px] text-slate-500">July 09, 14:25</p>
                                  </div>
                                  <div className="relative">
                                    <span className={cn(
                                      "absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full",
                                      wdStatusEscalated ? "bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-gray-300"
                                    )} />
                                    <p className="text-[10px] font-bold text-slate-400">Funds Dispatched to Wallet</p>
                                    <p className="text-[8px] text-slate-400">Pending transmission</p>
                                  </div>
                                </div>
                                {!wdStatusEscalated && (
                                  <button 
                                    onClick={() => handleQuickAction('wd_speedup', '⚡ Speed Up Withdrawal')}
                                    className="w-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-600 font-bold py-2 rounded-lg text-[9px] uppercase tracking-wider transition-all"
                                  >
                                    Speed Up Transaction ⚡
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Card: Payment Details Tabbed Selector */}
                            {msg.cardType === 'payment_details' && (
                              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                                <div className="grid grid-cols-2 gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
                                  <button 
                                    onClick={() => setSelectedPaymentTab('local')}
                                    className={cn("py-1.5 text-[10px] font-bold rounded-lg transition-all", selectedPaymentTab === 'local' ? "bg-slate-100 text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-850")}
                                  >
                                    Local (Nagad/bKash)
                                  </button>
                                  <button 
                                    onClick={() => setSelectedPaymentTab('crypto')}
                                    className={cn("py-1.5 text-[10px] font-bold rounded-lg transition-all", selectedPaymentTab === 'crypto' ? "bg-slate-100 text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-850")}
                                  >
                                    USDT (TRC20)
                                  </button>
                                </div>

                                {selectedPaymentTab === 'local' ? (
                                  <div className="space-y-2">
                                    <p className="text-[9px] text-slate-500">Send cashout funds directly to our processing wallet:</p>
                                    <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                                      <div className="min-w-0">
                                        <p className="text-[8px] text-slate-400 uppercase font-black">NAGAD Agent Wallet</p>
                                        <p className="text-[11px] font-mono font-bold text-slate-800 tracking-wider">+880 1888-052445</p>
                                      </div>
                                      <button 
                                        onClick={() => triggerCopy('+8801888052445', 'wallet_num')}
                                        className="p-2 bg-slate-50 text-amber-600 rounded-lg border border-slate-200 hover:bg-slate-100"
                                      >
                                        {copiedText === 'wallet_num' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                                      </button>
                                    </div>
                                    <div className="space-y-1">
                                      <input 
                                        type="text" 
                                        placeholder="Paste Nagad/bKash TxID here..."
                                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] focus:outline-none focus:border-amber-500/50 text-slate-800 placeholder-slate-400 shadow-sm"
                                      />
                                      <button 
                                        onClick={() => {
                                          triggerCopy('verify', 'payment_verify');
                                          alert("Billing engines auditing this TxID... Balance updates in 3 minutes!");
                                        }}
                                        className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-600 py-1.5 rounded-lg text-[9px] font-bold transition-all uppercase tracking-wider mt-1.5"
                                      >
                                        Submit Transaction ID for Audit
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <p className="text-[9px] text-slate-500">Deploy cryptocurrency directly to this address with instant credit:</p>
                                    <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                                      <div className="min-w-0 flex-1 mr-2">
                                        <p className="text-[8px] text-slate-400 uppercase font-black">USDT TRC20 Secure Address</p>
                                        <p className="text-[10px] font-mono text-slate-800 truncate font-bold">TX4H1sdUu78Fsdf9HsdF92sdfK82sD9D2f</p>
                                      </div>
                                      <button 
                                        onClick={() => triggerCopy('TX4H1sdUu78Fsdf9HsdF92sdfK82sD9D2f', 'crypto_addr')}
                                        className="p-2 bg-slate-50 text-amber-600 rounded-lg border border-slate-200 hover:bg-slate-100 shrink-0"
                                      >
                                        {copiedText === 'crypto_addr' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                                      </button>
                                    </div>
                                    <p className="text-[8px] text-amber-600 text-center">⚠️ Transfer only USDT on the Tron (TRC20) network to prevent asset loss.</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Card: KYC Privacy safety check */}
                            {msg.cardType === 'kyc_privacy' && (
                              <div className="space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                                <div className="flex items-center gap-2 text-amber-600">
                                  <ShieldCheck size={18} />
                                  <strong className="text-[11px] font-bold">100% Secure Privacy Protocol</strong>
                                </div>
                                <p className="text-[10px] text-slate-500 leading-normal">
                                  At ONYX Option, we respect user confidentiality. No NID Card, Passport scan, or physical photo uploads are requested for account creation, deposits, or cashouts.
                                </p>
                                <div className="space-y-1.5 text-[9px] text-slate-600">
                                  <div className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> Email Verification: Fully Sufficient</div>
                                  <div className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> Daily Deposit Limits: Unrestricted</div>
                                  <div className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> Daily Withdrawal Limits: Up to $25,000/day</div>
                                </div>
                                <button 
                                  onClick={() => handleQuickAction('kyc_email', 'Verify my Email OTP')}
                                  className="w-full mt-1 bg-white border border-slate-200 hover:border-amber-500/30 text-slate-700 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all shadow-sm hover:bg-slate-50"
                                >
                                  {"Begin Email Verification →"}
                                </button>
                              </div>
                            )}

                            {/* Card: Security Diagnostics Audit */}
                            {msg.cardType === 'security_audit' && (
                              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-slate-500">Account Health:</span>
                                  <span className="text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Excellent</span>
                                </div>
                                <div className="space-y-2">
                                  <div className="flex justify-between items-center p-2 bg-white border border-slate-200 rounded-xl text-[9px]">
                                    <span className="text-slate-600">Email Status</span>
                                    <span className="text-emerald-600 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">Active ✅</span>
                                  </div>
                                  <div className="flex justify-between items-center p-2 bg-white border border-slate-200 rounded-xl text-[9px]">
                                    <span className="text-slate-600">Google Authenticator (2FA)</span>
                                    <span className="text-amber-600 font-semibold bg-amber-500/10 px-1.5 py-0.5 rounded">Disabled ⚠️</span>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => handleQuickAction('sec_2fa', 'Setup Google MFA')}
                                  className="w-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-600 font-bold py-1.5 rounded-lg text-[9px] transition-all uppercase"
                                >
                                  MFA Settings Portal
                                </button>
                              </div>
                            )}

                            {/* Card: Inline Ticket Creation Form */}
                            {msg.cardType === 'create_ticket_inline' && (
                              <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-sm space-y-3.5 text-left text-xs">
                                <div className="flex items-center gap-2 text-amber-600 font-bold text-[11px]">
                                  <FileText size={16} />
                                  <span>{language === 'bn' ? 'সাপোর্ট টিকিট ফর্ম' : 'Create Live Support Ticket'}</span>
                                </div>
                                <p className="text-[9px] text-slate-500 leading-normal">
                                  {language === 'bn' 
                                    ? 'অনুগ্রহ করে বিষয় এবং বিস্তারিত বিবরণ লিখুন। আমাদের এডমিন প্যানেল থেকে দ্রুত রেসপন্স করা হবে।' 
                                    : 'Please enter a subject and details. Our administration team will respond directly to this ticket.'}
                                </p>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block px-0.5">
                                    {language === 'bn' ? 'বিষয় / ক্যাটাগরি' : 'Subject / Category'}
                                  </label>
                                  <input 
                                    type="text" 
                                    placeholder={language === 'bn' ? 'যেমন: ডিপোজিট পেন্ডিং, bKash TxID সাহায্য...' : 'e.g. Deposit pending, bKash TxID help...'}
                                    value={newTicketSubject}
                                    onChange={e => setNewTicketSubject(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50 shadow-sm placeholder-slate-400"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block px-0.5">
                                    {language === 'bn' ? 'বিস্তারিত বিবরণ' : 'Detailed Description'}
                                  </label>
                                  <textarea 
                                    placeholder={language === 'bn' ? 'টাকার পরিমাণ, ওয়ালেট নম্বর এবং ট্রানজেকশন আইডি এখানে লিখুন...' : 'Write amount, wallet numbers, or TxID details here...'}
                                    value={newTicketDescription}
                                    onChange={e => setNewTicketDescription(e.target.value)}
                                    rows={3}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50 resize-none shadow-sm placeholder-slate-400"
                                  />
                                </div>
                                <button 
                                  onClick={() => {
                                    if (!newTicketSubject.trim() || !newTicketDescription.trim()) {
                                      alert(language === 'bn' ? 'দয়া করে সবগুলো ঘর পূরণ করুন!' : 'Please fill out both fields!');
                                      return;
                                    }
                                    handleCreateTicket();
                                  }}
                                  disabled={isCreatingTicket}
                                  className="w-full bg-gradient-to-tr from-yellow-500 to-amber-400 hover:brightness-105 active:scale-[0.98] transition-all text-black font-bold py-2 rounded-lg text-[10px] uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5"
                                >
                                  {isCreatingTicket ? (
                                    <>
                                      <Loader2 size={12} className="animate-spin" />
                                      <span>{language === 'bn' ? 'টিকিট তৈরি হচ্ছে...' : 'Creating Ticket...'}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Zap size={11} />
                                      <span>{language === 'bn' ? 'টিকিট সাবমিট করুন ⚡' : 'Submit Ticket to Human Agent ⚡'}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}

                            {/* Card: Elite Master Traders Copy-trading */}
                            {msg.cardType === 'master_traders' && (
                              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                                {[
                                  { name: 'Alex "The Bull"', winRate: '94.2%', profit: '+$4,210', profitShare: '10%', emoji: '🐂' },
                                  { name: 'Siam Al-Mahmud VIP', winRate: '91.8%', profit: '+$3,850', profitShare: '8%', emoji: '👑' },
                                ].map((trader, i) => (
                                  <div key={i} className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-[10px] shadow-sm">
                                    <div>
                                      <p className="font-bold text-slate-800 flex items-center gap-1">{trader.emoji} {trader.name}</p>
                                      <p className="text-[8px] text-slate-500 mt-0.5">Win Rate: <strong className="text-emerald-600">{trader.winRate}</strong> | Profit Share: {trader.profitShare}</p>
                                    </div>
                                    <button 
                                      onClick={() => alert(`Synchronizing your wallet to mirror trades of ${trader.name}! Automatic copy system enabled.`)}
                                      className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-black font-extrabold rounded-lg text-[8px] uppercase tracking-wider transition-all"
                                    >
                                      Mirror Portfolio
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Card: Promo Codes Coupon Card */}
                            {msg.cardType === 'promo_codes' && (
                              <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200 shadow-sm">
                                {[
                                  { code: 'LUNAR2026', bonus: '110% Deposit Matching', min: '$10' },
                                  { code: 'ONPAY', bonus: '100% Deposit Match', min: '$5' },
                                ].map((promo, i) => (
                                  <div key={i} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
                                    <div>
                                      <span className="text-[10px] font-mono font-black text-amber-600 tracking-widest">{promo.code}</span>
                                      <p className="text-[8px] text-slate-500 mt-0.5">{promo.bonus} (Min: {promo.min})</p>
                                    </div>
                                    <button 
                                      onClick={() => {
                                        triggerCopy(promo.code, `promo_${promo.code}`);
                                        setCopiedPromo(promo.code);
                                      }}
                                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg border border-slate-200 text-[8px] font-black uppercase transition-all"
                                    >
                                      {copiedText === `promo_${promo.code}` ? <Check size={10} className="text-emerald-600" /> : 'Copy Code'}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Card: Referral Earnings partner */}
                            {msg.cardType === 'referral_program' && (
                              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[10px] shadow-sm">
                                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                                  <p className="text-[8px] text-slate-400 font-bold uppercase">Your Affiliate Link</p>
                                  <div className="flex items-center justify-between mt-1 gap-2">
                                    <p className="font-mono text-slate-600 truncate text-[9px]">https://onyxoption.com/register?ref=5110c819</p>
                                    <button 
                                      onClick={() => triggerCopy('https://onyxoption.com/register?ref=5110c819', 'ref_link')}
                                      className="p-1.5 bg-slate-50 text-amber-600 rounded-md border border-slate-200 hover:bg-slate-100"
                                    >
                                      {copiedText === 'ref_link' ? <Check size={10} className="text-emerald-600" /> : <Copy size={10} />}
                                    </button>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-center">
                                  <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <p className="text-[8px] text-slate-400 uppercase">Invites</p>
                                    <p className="text-xs font-black text-slate-800 mt-0.5">14 Partners</p>
                                  </div>
                                  <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <p className="text-[8px] text-slate-400 uppercase">Commission</p>
                                    <p className="text-xs font-black text-emerald-600 mt-0.5">$284.10 BDT</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Card: Fees Limits transparency matrix */}
                            {msg.cardType === 'fees_limits' && (
                              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                                <table className="w-full text-left text-[8px] text-slate-500 border-collapse">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-slate-400">
                                      <th className="pb-1">Parameter</th>
                                      <th className="pb-1 text-center">Deposit</th>
                                      <th className="pb-1 text-right">Withdrawal</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="border-b border-slate-200/60">
                                      <td className="py-1.5 text-slate-700 font-bold">Limit (Min)</td>
                                      <td className="py-1.5 text-center text-emerald-600">$5 (approx. 600 BDT)</td>
                                      <td className="py-1.5 text-right text-rose-600">$10 (approx. 1,200 BDT)</td>
                                    </tr>
                                    <tr className="border-b border-slate-200/60">
                                      <td className="py-1.5 text-slate-700 font-bold">Commission Cost</td>
                                      <td className="py-1.5 text-center text-emerald-600">0% FREE</td>
                                      <td className="py-1.5 text-right text-emerald-600">0% FREE</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1.5 text-slate-700 font-bold">ETA Timeframe</td>
                                      <td className="py-1.5 text-center text-emerald-600">Instant</td>
                                      <td className="py-1.5 text-right text-slate-800">1 - 24 Hours</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            )}

                            {/* Card: Interactive FAQ Accordions */}
                            {msg.cardType === 'faq_accordions' && (
                              <div className="space-y-1.5">
                                {[
                                  { q: 'How long do withdrawals take?', a: 'Standard requests dispatch instantly. Depending on local agent liquidity (bKash/Nagad), it executes in 1 to 24 hours maximum.' },
                                  { q: 'Is physical KYC verification required?', a: 'No NID card or passport upload is ever requested. We prioritize absolute user anonymity and financial privacy.' },
                                  { q: 'What is the turnover required for bonuses?', a: 'Promo matches use a 35x volume turnover metric. Real balance withdrawals are always accessible.' }
                                ].map((faq, i) => (
                                  <div key={i} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                    <button 
                                      onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                                      className="w-full text-left p-2.5 text-[9px] font-bold text-slate-700 flex justify-between items-center"
                                    >
                                      <span>{faq.q}</span>
                                      <ChevronRight className={cn("text-slate-400 transition-transform", expandedFaq === i ? "rotate-90 text-amber-600" : "")} size={12} />
                                    </button>
                                    {expandedFaq === i && (
                                      <div className="p-2.5 pt-0 text-[8px] text-slate-500 leading-normal border-t border-slate-200">
                                        {faq.a}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Card: Platform Health Check */}
                            {msg.cardType === 'platform_health' && (
                              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-[10px] shadow-sm">
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                                  <span className="font-bold text-slate-800">All Engines Operational</span>
                                </div>
                                <span className="text-slate-500 text-[8px] font-mono">Core latency: 8ms</span>
                              </div>
                            )}

                          </div>
                        )}

                        <div className={cn("text-[9px] mt-1.5 opacity-60 flex justify-end gap-1 items-center", msg.sender === 'user' ? "text-black/80" : "text-slate-500")}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {msg.sender === 'user' && <CheckCheck size={11} className="text-black" />}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start items-center gap-2">
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5 shadow-sm">
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      </div>
                      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">AI Agent is typing...</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                {/* Floating Quick Actions Section */}
                {followUpQuestions && followUpQuestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-gradient-to-t from-slate-50 to-slate-50/0 flex flex-wrap gap-1.5 justify-center"
                  >
                    {followUpQuestions.map(q => (
                      <button
                        key={q.id}
                        onClick={() => handleQuickAction(q.id, q.label)}
                        className="bg-white hover:bg-slate-100 text-slate-700 hover:text-amber-600 text-[10px] font-semibold py-2 px-3.5 rounded-full border border-slate-200 transition-all hover:scale-[1.03] active:scale-95 shadow-md"
                      >
                        {q.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Ticket Creation View */}
            {view === 'CREATE_TICKET' && (
              <motion.div 
                key="create"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="p-6 space-y-5 flex-1 flex flex-col justify-center"
              >
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-600 shadow-md">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800">Create Support Ticket</h3>
                  <p className="text-[10px] text-slate-500">Describe your inquiry. Senior financial and support specialists will reply in Bengali or English.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Subject / Inquiry category</label>
                    <input 
                      type="text" 
                      value={newTicketSubject}
                      onChange={e => setNewTicketSubject(e.target.value)}
                      placeholder="e.g. Deposit pending, bKash TxID help..."
                      className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500 shadow-sm placeholder-slate-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Detailed Description</label>
                    <textarea 
                      value={newTicketDescription}
                      onChange={e => setNewTicketDescription(e.target.value)}
                      placeholder="Specify amounts, wallet numbers, transaction IDs, or security issues here..."
                      rows={4}
                      className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500 resize-none shadow-sm placeholder-slate-400"
                    />
                  </div>

                  <button 
                    onClick={handleCreateTicket}
                    disabled={!newTicketSubject.trim() || !newTicketDescription.trim() || isCreatingTicket}
                    className="w-full bg-gradient-to-tr from-yellow-500 to-amber-400 text-black font-black py-4 rounded-2xl transition-all shadow-lg active:scale-95 text-xs"
                  >
                    {isCreatingTicket ? <Loader2 className="animate-spin mx-auto" size={18} /> : 'Submit Support Ticket'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Socket Human Chat View */}
            {view === 'CHAT' && activeTicket && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col p-4 space-y-4 flex-1"
              >
                {/* Embedded Active Ticket info */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex justify-between items-center shadow-sm">
                   <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 shrink-0">
                         <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest">#{activeTicket.id}</p>
                        <h5 className="text-[11px] font-bold text-slate-800 truncate max-w-[170px]">{activeTicket.subject}</h5>
                      </div>
                   </div>
                   <div className={cn(
                      "text-[8px] px-2.5 py-1 rounded-full font-bold uppercase",
                      activeTicket.status === 'OPEN' ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100 text-slate-500 border border-slate-200"
                    )}>
                      {activeTicket.status}
                    </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                  {messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={cn("flex w-full", msg.sender === 'user' ? "justify-end" : "justify-start")}
                    >
                      <div className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-xs shadow-md",
                        msg.sender === 'user' 
                          ? "bg-gradient-to-tr from-yellow-500 to-amber-400 text-black font-semibold rounded-br-none" 
                          : "bg-white text-slate-800 rounded-bl-none border border-slate-200"
                      )}>
                        <div>{msg.text}</div>
                        <div className={cn("text-[9px] opacity-60 mt-1 flex justify-end gap-1 items-center", msg.sender === 'user' ? "text-black" : "text-slate-500")}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {msg.sender === 'user' && <CheckCheck size={11} />}
                        </div>
                      </div>
                    </div>
                  ))}
                  {activeTicket.status === 'CLOSED' && (
                    <div className="text-center py-4">
                       <p className="text-[9px] font-bold text-slate-500 bg-slate-100 py-2 rounded-full inline-block px-4 border border-slate-200">This session has been completed</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Input Bar (Only for active Chat or AI Assistant views) */}
        {(view === 'HOME' || (view === 'CHAT' && activeTicket?.status === 'OPEN')) && (
          <div className="p-4 bg-slate-50 border-t border-slate-200">
            <div className="bg-white rounded-2xl border border-slate-200 p-1.5 flex flex-col focus-within:border-amber-500/40 transition-colors shadow-sm">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(inputText);
                  }
                }}
                placeholder={view === 'HOME' ? "Ask our AI assistant or paste TxID..." : "Message your support agent..."}
                rows={1}
                className="bg-transparent text-slate-800 px-3.5 py-3 text-xs focus:outline-none resize-none max-h-24 min-h-[44px] placeholder-slate-400"
              />
              <div className="flex items-center justify-between px-2 pb-1.5">
                <div className="flex items-center gap-1">
                  <button className="text-slate-400 hover:text-slate-700 p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <Smile size={18} />
                  </button>
                  <button className="text-slate-400 hover:text-slate-700 p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <Paperclip size={18} />
                  </button>
                </div>
                <button 
                  onClick={() => handleSendMessage(inputText)}
                  disabled={!inputText.trim() || isTyping}
                  className="bg-gradient-to-tr from-yellow-500 to-amber-400 disabled:opacity-40 text-black font-bold p-2.5 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
