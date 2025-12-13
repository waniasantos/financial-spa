# Sistema Financeiro com OAuth 2.0 e PKCE

Esta Single Page Application (SPA) demonstra a implementação segura do fluxo **OAuth 2.0 Authorization Code com PKCE** para acesso a uma API Financeira.

---

## 1. Decisões de Segurança (Requisitos A, B e C)

### 1.1. Fluxo de Autenticação PKCE

O PKCE é utilizado para garantir a segurança da SPA (Cliente Público):
* **Proof Key for Code Exchange (PKCE):** Gera e usa o `code_verifier` (secreto) e o `code_challenge` (hash) para a troca de tokens, eliminando a necessidade de um `client_secret` no front-end.
* **Proteção CSRF (`state`):** Um `state` criptograficamente aleatório é gerado e validado em `sessionStorage`.

### 1.2. Segurança e Autorização

* **Controle de Autorização (Scopes):** A interface (`dashboard.html`) exibe funcionalidades de forma condicional (`Manager` vs. `Viewer`) com base nos escopos (`read:balance`, `write:transfer`) obtidos no `access_token`.
* **Prova de Uso:** O token de acesso é usado em todas as chamadas de API no cabeçalho `Authorization: Bearer`.
* **Armazenamento de Tokens:** O `access_token` é armazenado exclusivamente em `sessionStorage`, **NÃO** em `localStorage`, mitigando riscos de XSS.
* **Logout Seguro:** Limpa o token local (`sessionStorage`) e redireciona para o `end_session_endpoint` do Auth0 para encerrar a sessão remota.

### 1.3. Segurança de Credenciais e CI/CD

O projeto demonstra a prática de não hardcodear chaves, mesmo as públicas:

* **Injeção de Credenciais:** O `CLIENT_ID` e o `AUTH0_DOMAIN` são injetados no código-fonte em tempo de *build* pelo **GitHub Actions** (`deploy.yml`).
* **Gerenciamento de Segredo:** O `CLIENT_ID` é configurado como um **Secret** (`AUTH_CLIENT_ID`) no repositório GitHub.