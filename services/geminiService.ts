
import { GoogleGenAI, Type } from "@google/genai";
import { TransactionType, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      description: 'The type of transaction: INCOME or EXPENSE',
      enum: ['INCOME', 'EXPENSE']
    },
    category: {
      type: Type.STRING,
      description: 'The category of the transaction',
      enum: ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Educação', 'Lazer', 'Salário', 'Investimentos', 'Manutenção', 'Eventos', 'Locação', 'Outros']
    },
    amount: {
      type: Type.NUMBER,
      description: 'The monetary value of the transaction'
    },
    description: {
      type: Type.STRING,
      description: 'A brief description of the transaction. For Locação, use package names like "locação fotos (1)".'
    },
    accountId: {
      type: Type.STRING,
      description: 'Identify the account. If "casa amarela" is mentioned, use "casa_amarela". Otherwise, use "personal".',
      enum: ['personal', 'casa_amarela']
    }
  },
  required: ['type', 'category', 'amount', 'description', 'accountId']
};

export const parseFinancialMessage = async (message: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analise a seguinte mensagem de controle financeiro e extraia os dados estruturados: "${message}"`,
      config: {
        systemInstruction: `Você é um assistente financeiro inteligente especializado em gestão PJ (Casa Amarela) e Pessoal.
        
        REGRAS DE CONTA:
        1. Se o usuário mencionar "casa amarela", o accountId é "casa_amarela". Caso contrário, "personal".
        2. "Casa Amarela" é tratada como Pessoa Jurídica (foco em locação e eventos).
        
        REGRAS DE DESCRIÇÃO E CATEGORIA (ESPECÍFICO CASA AMARELA):
        - LOCAÇÃO: Se a mensagem for sobre aluguel de espaço, fotos ou ensaios, use a categoria 'Locação'. 
          * Se for uma locação padrão de fotos sem nome de pacote específico, o motivo (description) DEVE ser: "locação fotos (1)".
          * Se o usuário especificar outro nome de pacote (ex: "pacote ouro"), use o nome conforme escrito.
        - EVENTOS: Se for sobre lazer/eventos corporativos, identifique o nome do evento e use a categoria 'Eventos'.
        - MORADIA/PJ: Se for limpeza ou manutenção da casa, use a categoria 'Manutenção' e descreva o serviço (ex: "Limpeza", "Reparo elétrico").
        
        REGRAS GERAIS:
        - "recebi", "ganhei", "pix de", "locação paga" -> INCOME.
        - "gastei", "paguei", "fatura", "boleto", "reforma" -> EXPENSE.
        - Extraia o valor numérico com precisão.`,
        responseMimeType: "application/json",
        responseSchema: responseSchema
      },
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Error parsing message with Gemini:", error);
    return null;
  }
};
