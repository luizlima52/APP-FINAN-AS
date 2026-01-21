
import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { 
  Utensils, Car, Home, HeartPulse, GraduationCap, 
  Gamepad2, Banknote, LineChart, MoreHorizontal, Trash2,
  Wrench, Ticket, Camera, TrendingUp, TrendingDown, Wallet
} from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const CategoryIcon = ({ category }: { category: string }) => {
  switch (category) {
    case 'Alimentação': return <Utensils className="w-5 h-5" />;
    case 'Transporte': return <Car className="w-5 h-5" />;
    case 'Moradia': return <Home className="w-5 h-5" />;
    case 'Saúde': return <HeartPulse className="w-5 h-5" />;
    case 'Educação': return <GraduationCap className="w-5 h-5" />;
    case 'Lazer': return <Gamepad2 className="w-5 h-5" />;
    case 'Salário': return <Banknote className="w-5 h-5" />;
    case 'Investimentos': return <LineChart className="w-5 h-5" />;
    case 'Manutenção': return <Wrench className="w-5 h-5" />;
    case 'Eventos': return <Ticket className="w-5 h-5" />;
    case 'Locação': return <Camera className="w-5 h-5" />;
    default: return <MoreHorizontal className="w-5 h-5" />;
  }
};

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((acc, t) => acc + t.amount, 0);
    
    const expenses = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, t) => acc + t.amount, 0);

    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto pb-24 lg:pb-8 space-y-6">
      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3">
          <div className="p-2 bg-green-50 rounded-lg">
            <TrendingUp className="text-green-600 w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Entradas</p>
            <p className="text-lg font-bold text-green-600">
              R$ {stats.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3">
          <div className="p-2 bg-red-50 rounded-lg">
            <TrendingDown className="text-red-600 w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Saídas</p>
            <p className="text-lg font-bold text-red-600">
              R$ {stats.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Wallet className="text-blue-600 w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Saldo Líquido</p>
            <p className={`text-lg font-bold ${stats.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              R$ {stats.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900">Histórico de Transações</h2>
          <span className="bg-[#128c7e] text-white px-3 py-1 rounded-full text-xs font-bold">
            {transactions.length} registros
          </span>
        </div>
        
        {sortedTransactions.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-lg">Nenhuma transação encontrada.</p>
            <p className="text-sm">Use o chat para adicionar seus gastos e receitas!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {sortedTransactions.map((t) => (
              <div key={t.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${
                    t.type === TransactionType.INCOME ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    <CategoryIcon category={t.category} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t.description}</h4>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t.category}</span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-400">
                        {new Date(t.date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <span className={`text-lg font-bold ${
                    t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {t.type === TransactionType.INCOME ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <button 
                    onClick={() => onDelete(t.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionList;
