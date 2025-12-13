const KEYS = {
  CODE_VERIFIER: 'pkce_code_verifier',
  STATE: 'oauth_state',
  ACCESS_TOKEN: 'access_token',
  USER_INFO: 'user_info',
  SCOPES: 'granted_scopes'
};

export function saveCodeVerifier(verifier) {
  sessionStorage.setItem(KEYS.CODE_VERIFIER, verifier);
  console.log('Code verifier salvo com segurança');
}

export function getCodeVerifier() {
  const verifier = sessionStorage.getItem(KEYS.CODE_VERIFIER);
  if (!verifier) {
    console.warn('Code verifier não encontrado!');
  }
  return verifier;
}

export function clearCodeVerifier() {
  sessionStorage.removeItem(KEYS.CODE_VERIFIER);
  console.log('Code verifier removido');
}

export function saveState(state) {
  sessionStorage.setItem(KEYS.STATE, state);
  console.log('State salvo para proteção CSRF');
}

export function validateState(returnedState) {
  const savedState = sessionStorage.getItem(KEYS.STATE);
  if (!savedState) {
    console.error('State não encontrado! Possível ataque CSRF');
    return false;
  }
  if (savedState !== returnedState) {
    console.error('State não coincide! Possível ataque CSRF');
    return false;
  }
  console.log('State validado com sucesso');
  sessionStorage.removeItem(KEYS.STATE);
  return true;
}

export function saveAccessToken(token) {
  sessionStorage.setItem(KEYS.ACCESS_TOKEN, token);
  console.log('Access token salvo');
}

export function getAccessToken() {
  return sessionStorage.getItem(KEYS.ACCESS_TOKEN);
}

export function isAuthenticated() {
  const token = getAccessToken();
  return token !== null && token !== '';
}

export function saveUserInfo(userInfo) {
  sessionStorage.setItem(KEYS.USER_INFO, JSON.stringify(userInfo));
  console.log('Informações do usuário salvas');
}

export function getUserInfo() {
  const data = sessionStorage.getItem(KEYS.USER_INFO);
  return data ? JSON.parse(data) : null;
}

export function saveScopes(scopes) {
  const scopesString = Array.isArray(scopes) ? scopes.join(' ') : scopes;
  sessionStorage.setItem(KEYS.SCOPES, scopesString);
  console.log('Escopos salvos:', scopesString);
}

export function getScopes() {
  const scopes = sessionStorage.getItem(KEYS.SCOPES);
  return scopes ? scopes.split(' ') : [];
}

export function hasScope(requiredScope) {
  const scopes = getScopes();
  return scopes.includes(requiredScope);
}

export function clearSession() {
  sessionStorage.clear();
  console.log('Sessão limpa completamente');
}

export function generateState() {
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
