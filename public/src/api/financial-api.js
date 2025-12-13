import { getAccessToken, getScopes } from '../utils/storage.js';

const API_BASE_URL = 'https://financial-api.example.com/api'; 

export async function getAccountBalance() {
  const token = getAccessToken();

  if (!token) {
    throw new Error('Usuário não autenticado. Token não encontrado.');
  }

  const endpoint = `${API_BASE_URL}/balance`;
  console.log(`Chamando API para Saldo: ${endpoint}`);

  try {
    console.log(`Token de acesso enviado (Bearer): ${token.substring(0, 15)}...`);
    
    if (!getScopes().includes('read:balance') && !getScopes().includes('write:transfer')) {
        throw new Error('Acesso negado: Escopo de leitura não concedido pelo Auth0.');
    }

    await new Promise(resolve => setTimeout(resolve, 800)); 

    console.log('Chamada de API bem-sucedida (Dados Mockados)!');
    return {
      balance: 'R$ 15.450,00',
      income: 'R$ 8.500,00',
      expenses: 'R$ 3.250,00',
      status: 'API Realizada'
    };

  } catch (error) {
    console.error('Erro na chamada de API (Saldo):', error);
    throw error;
  }
}

export async function initiateTransfer(amount, target) {
  const token = getAccessToken();

  if (!token) {
    throw new Error('Usuário não autenticado. Token não encontrado.');
  }
  
  console.log(`Tentando iniciar transferência de ${amount} para ${target}`);
  console.log(`Token de acesso enviado (Bearer): ${token.substring(0, 15)}...`);

  const isManager = getScopes().includes('write:transfer');
  
  try {
    if (!isManager) {
        await new Promise((_, reject) => setTimeout(() => reject({status: 403, message: 'Escopo write:transfer ausente.'}), 500));
    }
    
    await new Promise(resolve => setTimeout(resolve, 500)); 
    
    console.log('Transferência mockada realizada com sucesso!');
    return { success: true, transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9) };

  } catch (error) {
    if (error.status === 403) {
      throw new Error(`Acesso negado: Escopo "write:transfer" é necessário. (${error.message})`);
    }
    throw error;
  }
}
