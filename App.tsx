
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, TransactionType, Account } from './types';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import TransactionList from './components/TransactionList';
import { LayoutDashboard, MessageCircle, List, PieChart, Home, User, ChevronDown } from 'lucide-react';

const ACCOUNTS: Account[] = [
  { id: 'personal', name: 'Pessoais', color: 'bg-blue-500' },
  { id: 'casa_amarela', name: 'Casa Amarela', color: 'bg-yellow-500' }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'history'>('chat');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('personal');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('financezap_transactions');
    return saved ? JSON.parse(saved) : [
      {
        id: '1',
        accountId: 'personal',
        type: TransactionType.INCOME,
        category: 'Salário',
        amount: 5000,
        description: 'Salário Mensal',
        date: new Date().toISOString()
      },
      {
        id: '2',
        accountId: 'personal',
        type: TransactionType.EXPENSE,
        category: 'Alimentação',
        amount: 250,
        description: 'Mercado Mensal',
        date: new Date().toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('financezap_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const activeAccount = useMemo(() => 
    ACCOUNTS.find(a => a.id === selectedAccountId) || ACCOUNTS[0], 
    [selectedAccountId]
  );

  const filteredTransactions = useMemo(() => 
    transactions.filter(t => t.accountId === selectedAccountId),
    [transactions, selectedAccountId]
  );

  const addTransaction = (data: Omit<Transaction, 'id' | 'date' | 'accountId'>, targetAccountId: string = selectedAccountId) => {
    const newTransaction: Transaction = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      accountId: targetAccountId,
      date: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleSwitchAccount = (id: string) => {
    setSelectedAccountId(id);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f0f2f5]">
      {/* Sidebar Navigation (Desktop) */}
      <nav className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-200 h-screen sticky top-0 p-6">
        <div className="flex items-center space-x-3 mb-10">
          <div className="bg-[#128c7e] p-2 rounded-xl shadow-inner transition-transform hover:scale-110">
            <PieChart className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">FinanceZap</h1>
        </div>

        {/* Account Selector */}
        <div className="mb-8">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 px-2">Alternar Conta</p>
          <div className="space-y-2">
            {ACCOUNTS.map(account => (
              <button
                key={account.id}
                onClick={() => setSelectedAccountId(account.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all border-2 ${
                  selectedAccountId === account.id 
                    ? 'border-[#128c7e] bg-green-50' 
                    : 'border-transparent hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-1.5 rounded-lg ${account.color} text-white`}>
                    {account.id === 'personal' ? <User className="w-4 h-4" /> : <Home className="w-4 h-4" />}
                  </div>
                  <span className={`text-sm font-bold ${selectedAccountId === account.id ? 'text-gray-900' : 'text-gray-500'}`}>
                    {account.name}
                  </span>
                </div>
                {selectedAccountId === account.id && (
                  <div className="w-2 h-2 rounded-full bg-[#128c7e]"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 px-2">Menu</p>
        <div className="space-y-1 flex-1">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'chat' ? 'bg-[#128c7e] text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-semibold">Conversar</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'dashboard' ? 'bg-[#128c7e] text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-semibold">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'history' ? 'bg-[#128c7e] text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <List className="w-5 h-5" />
            <span className="font-semibold">Histórico</span>
          </button>
        </div>

        <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#128c7e] to-green-400 flex items-center justify-center text-white font-bold">
              U
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900 leading-none">Usuário Pro</p>
              <p className="text-[10px] text-green-600 font-medium">Conta Verificada</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {/* Mobile Header Account Switcher */}
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center space-x-2">
            <div className="bg-[#128c7e] p-1.5 rounded-lg">
              <PieChart className="text-white w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold text-gray-800">FinanceZap</h1>
          </div>
          <select 
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="bg-gray-100 border-none rounded-lg text-xs font-bold py-2 pl-3 pr-8 focus:ring-2 focus:ring-[#128c7e] appearance-none"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
          >
            {ACCOUNTS.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        {activeTab === 'chat' && (
          <div className="h-full">
            <ChatInterface 
              onAddTransaction={addTransaction} 
              activeAccount={activeAccount} 
              onSwitchAccount={handleSwitchAccount}
            />
          </div>
        )}
        {activeTab === 'dashboard' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Dashboard transactions={filteredTransactions} />
          </div>
        )}
        {activeTab === 'history' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <TransactionList transactions={filteredTransactions} onDelete={deleteTransaction} />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-8 py-3 flex justify-between items-center z-50 pb-safe shadow-lg">
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center space-y-1 transition-colors ${activeTab === 'chat' ? 'text-[#128c7e]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <MessageCircle className="w-6 h-6" />
          <span className="text-[10px] font-bold">Chat</span>
        </button>
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center space-y-1 transition-colors ${activeTab === 'dashboard' ? 'text-[#128c7e]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-[10px] font-bold">Resumo</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center space-y-1 transition-colors ${activeTab === 'history' ? 'text-[#128c7e]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <List className="w-6 h-6" />
          <span className="text-[10px] font-bold">Lista</span>
        </button>
      </div>
    </div>
  );
};

export default App;
