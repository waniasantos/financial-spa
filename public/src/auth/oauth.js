import { generatePKCEPair } from './pkce.js';
import { 
  saveCodeVerifier, 
  getCodeVerifier, 
  clearCodeVerifier,
  saveState,
  validateState,
  generateState,
  saveAccessToken,
  saveUserInfo,
  saveScopes,
  clearSession
} from '../utils/storage.js';

const CONFIG = {
  domain: '',
  clientId: '',
  authorizationEndpoint: '',
  tokenEndpoint: '',
  userInfoEndpoint: '',
  redirectUri: window.location.origin + '/callback.html',
  audience: 'https://financial-api.example.com',
  scopes: [
    'openid',
    'profile',
    'email',
    'read:balance',
    'write:transfer'
  ]
};

export function setConfig(domain, clientId) {
  CONFIG.domain = domain;
  CONFIG.clientId = clientId;
  CONFIG.authorizationEndpoint = `https://${domain}/authorize`;
  CONFIG.tokenEndpoint = `https://${domain}/oauth/token`;
  CONFIG.userInfoEndpoint = `https://${domain}/userinfo`;
  console.log('Auth0 configurado');
  console.log('Domain:', domain);
}

export function setClientId(clientId) {
  CONFIG.clientId = clientId;
}

export async function startOAuthFlow() {
  console.log('Iniciando fluxo OAuth com PKCE...');
  
  if (!CONFIG.domain || !CONFIG.clientId) {
    throw new Error('Auth0 não configurado! Chame setConfig() primeiro.');
  }
  
  try {
    console.log('Gerando PKCE...');
    const { verifier, challenge } = await generatePKCEPair();
    saveCodeVerifier(verifier);
    const state = generateState();
    saveState(state);
    const authUrl = buildAuthorizationUrl(challenge, state);
    console.log('Redirecionando para Auth0...');
    console.log('URL:', authUrl);
    window.location.href = authUrl;
  } catch (error) {
    console.error('Erro ao iniciar fluxo OAuth:', error);
    throw error;
  }
}

function buildAuthorizationUrl(codeChallenge, state) {
  const params = new URLSearchParams({
    client_id: CONFIG.clientId,
    redirect_uri: CONFIG.redirectUri,
    response_type: 'code',
    scope: CONFIG.scopes.join(' '),
    state: state,
    audience: CONFIG.audience,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });
  
  return `${CONFIG.authorizationEndpoint}?${params.toString()}`;
}

export async function handleCallback() {
  console.log('Processando callback...');
  
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const returnedState = params.get('state');
    const error = params.get('error');
    const errorDescription = params.get('error_description');
    
    if (error) {
      throw new Error(`Erro na autorização: ${errorDescription || error}`);
    }
    
    if (!code) {
      throw new Error('Código de autorização não encontrado');
    }
    
    if (!validateState(returnedState)) {
      throw new Error('Validação de state falhou! Possível ataque CSRF.');
    }
    
    console.log('State validado');
    
    const tokenData = await exchangeCodeForToken(code);
    saveAccessToken(tokenData.access_token);
    const userInfo = await fetchUserInfo(tokenData.access_token);
    saveUserInfo(userInfo);
    
    if (tokenData.scope) {
      saveScopes(tokenData.scope);
    }
    
    console.log('Autenticação concluída com PKCE!');
    return userInfo;
  } catch (error) {
    console.error('Erro no callback:', error);
    throw error;
  }
}

async function exchangeCodeForToken(code) {
  console.log('Trocando código por token (PKCE)...');
  
  const codeVerifier = getCodeVerifier();
  
  if (!codeVerifier) {
    throw new Error('Code verifier não encontrado! Sessão pode ter expirado.');
  }
  
  const bodyData = {
    grant_type: 'authorization_code',
    client_id: CONFIG.clientId,
    code: code,
    code_verifier: codeVerifier,
    redirect_uri: CONFIG.redirectUri
  };
  
  console.log('Dados da requisição:');
  console.log('- grant_type:', bodyData.grant_type);
  console.log('- client_id:', bodyData.client_id.substring(0, 20) + '...');
  console.log('- code_verifier:', bodyData.code_verifier.substring(0, 20) + '...');
  console.log('- redirect_uri:', bodyData.redirect_uri);
  console.log('Usando PKCE - NÃO enviando client_secret!');
  
  try {
    const response = await fetch(CONFIG.tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bodyData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Erro do Auth0:', errorData);
      throw new Error(`Erro ao trocar token: ${errorData.error_description || errorData.error}`);
    }
    
    const tokenData = await response.json();
    console.log('Token recebido com PKCE!');
    clearCodeVerifier();
    return tokenData;
  } catch (error) {
    console.error('Erro na troca de token:', error);
    throw error;
  }
}

async function fetchUserInfo(accessToken) {
  console.log('Buscando informações do usuário...');
  
  try {
    const response = await fetch(CONFIG.userInfoEndpoint, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Erro ao buscar informações do usuário');
    }
    
    const userInfo = await response.json();
    console.log('Informações recebidas:', userInfo);
    return userInfo;
  } catch (error) {
    console.error('Erro ao buscar user info:', error);
    throw error;
  }
}

export function logout() {
  console.log('Fazendo logout...');
  
  if (!CONFIG.domain || !CONFIG.clientId) {
    console.warn('Auth0 não configurado, fazendo logout local apenas');
    clearSession();
    window.location.href = '/';
    return;
  }
  
  clearSession();
  
  const returnUrl = encodeURIComponent(window.location.origin);
  const logoutUrl = `https://${CONFIG.domain}/v2/logout?client_id=${CONFIG.clientId}&returnTo=${returnUrl}`;
  
  console.log('Redirecionando para logout do Auth0...');
  window.location.href = logoutUrl;
}
