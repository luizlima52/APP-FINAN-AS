
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, DollarSign, CheckCircle2, Info, ArrowLeftRight } from 'lucide-react';
import { Message, Transaction, Account } from '../types';
import { parseFinancialMessage } from '../services/geminiService';

interface ChatInterfaceProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date' | 'accountId'>, accountId: string) => void;
  onSwitchAccount: (id: string) => void;
  activeAccount: Account;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onAddTransaction, onSwitchAccount, activeAccount }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Olá! Eu sou seu assistente FinanceZap. Estou no modo "${activeAccount.name}". Se você disser "casa amarela", eu mudo de conta automaticamente!`,
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Call Gemini to parse
    const parsedData = await parseFinancialMessage(inputValue);

    if (parsedData && parsedData.amount) {
      const targetAccountId = parsedData.accountId;
      const accountChanged = targetAccountId !== activeAccount.id;

      if (accountChanged) {
        onSwitchAccount(targetAccountId);
        const switchNotice: Message = {
          id: (Date.now() + 0.5).toString(),
          text: `🔄 Alterando contexto para: **${targetAccountId === 'casa_amarela' ? 'Casa Amarela' : 'Pessoais'}**`,
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, switchNotice]);
      }

      onAddTransaction({
        type: parsedData.type,
        category: parsedData.category,
        amount: parsedData.amount,
        description: parsedData.description
      }, targetAccountId);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Feito! Registrei ${parsedData.type === 'INCOME' ? 'uma entrada' : 'uma saída'} de R$ ${parsedData.amount.toLocaleString('pt-BR')} na conta **${targetAccountId === 'casa_amarela' ? 'Casa Amarela' : 'Pessoais'}**.`,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } else {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Não entendi os valores. Tente algo como: "Gastei 50 na casa amarela com luz" ou "Ganhei 100 de bônus".',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] lg:h-[calc(100vh-32px)] bg-gray-100 max-w-4xl mx-auto shadow-xl rounded-t-3xl overflow-hidden mt-4">
      {/* Chat Header */}
      <div className="bg-[#075e54] text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">FinanceZap</h2>
            <p className="text-xs text-green-200">Contexto: {activeAccount.name}</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${activeAccount.color} bg-opacity-20 border border-white/20`}>
          {activeAccount.name}
        </div>
      </div>

      <div className="bg-yellow-50 border-b border-yellow-100 p-2 text-[11px] text-yellow-700 flex items-center justify-center gap-2">
        <Info className="w-3 h-3" />
        Fale "Casa Amarela" para trocar de conta automaticamente.
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#e5ddd5] bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] px-4 py-2 rounded-lg shadow-sm relative ${
              msg.sender === 'user' 
                ? 'bg-[#dcf8c6] text-gray-800 rounded-tr-none' 
                : 'bg-white text-gray-800 rounded-tl-none border-l-4 border-l-[#128c7e]'
            }`}>
              <p className="text-sm md:text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              <div className="text-[10px] text-gray-500 mt-1 flex justify-end items-center gap-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {msg.sender === 'user' && <CheckCircle2 className="w-3 h-3 text-blue-500" />}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm rounded-tl-none flex items-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin text-green-600" />
              <span className="text-sm text-gray-500 italic">Analisando sua mensagem...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-50 border-t flex items-center space-x-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ex: Gastei 30 reais na casa amarela..."
            className="w-full bg-white border border-gray-300 rounded-full px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#128c7e] text-white rounded-full flex items-center justify-center hover:bg-[#075e54] transition-all active:scale-95 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
