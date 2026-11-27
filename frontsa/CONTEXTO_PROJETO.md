# Contexto Atual do Projeto — S.A. Esquadrias (FrontSA)

## 1. Visão Geral
- **Nome:** FrontSA (`frontsa`)
- **Framework:** Vue 3 (`^3.5.42`) + Vite (`^8.2.2`) + Vue Router (`^5.3.1`)
- **Idioma / Título:** `pt-BR` — *S.A. Esquadrias — Sistema de Gestão*
- **Tipografia Padrão:** `Inter` (carregada via Google Fonts em `index.html`, com fallback para `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
- **Escala Tipográfica Padronizada:** `--text-xs` (11px), `--text-sm` (12px), `--text-base` (14px), `--text-md` (16px), `--text-lg` (18px), `--text-xl` (20px), `--text-2xl` (24px), `--text-3xl` (28px)
- **Design System Global:** `src/assets/styles/global.css` (variáveis CSS de tipografia, cores da marca, superfícies, bordas, estados, raios, sombras e classes utilitárias `.btn`, `.aviso-carregamento`, `.aviso-erro`)
- **Componente de Layout Base:** `src/components/AppLayout.vue` (Sidebar responsiva, Topbar com título/subtítulo e informações do usuário, controle de menu mobile e logout)

## 2. Telas e Arquivos Alterados
1. **`index.html`**
   - Definido `lang="pt-BR"` e título `S.A. Esquadrias — Sistema de Gestão`.
   - Adicionado carregamento da fonte `Inter` (pesos 400, 500, 600, 700) via Google Fonts.
2. **`src/main.js`**
   - Importado `src/assets/styles/global.css` globalmente.
3. **`src/assets/styles/global.css`** *(novo)*
   - Criado sistema de design tokens (`--font-sans`, `--brand-navy`, `--brand-accent`, `--bg-app`, `--bg-surface`, `--text-primary`, `--text-secondary`, etc.) e estilos base.
4. **`src/components/AppLayout.vue`** *(novo)*
   - Criado componente reutilizável de layout autenticado (Sidebar + Topbar + Slot de conteúdo + responsividade).
5. **`src/views/LoginView.vue`**
   - Removida referência à fonte não carregada `'Montserrat', sans-serif` e padronizada para `var(--font-sans)` e `var(--bg-surface)`.
6. **`src/views/DashboardView.vue`**, **`ClientesView.vue`**, **`ObrasView.vue`**, **`MedicoesView.vue`**, **`InstalacoesView.vue`**, **`UsuariosView.vue`**
   - Substituída a fonte `Arial, sans-serif` por `var(--font-sans)` e alinhadas as cores base de fundo/texto com os tokens globais.
   - Padronizados todos os tamanhos de fonte (`font-size`) para os tokens da escala tipográfica (`--text-xs` a `--text-3xl`).
   - Padronização semântica entre telas: títulos principais `h1` unificados em `var(--text-xl)` (20px), subtítulos de seção `h2` em `var(--text-lg)` (18px), cabeçalhos de tabela `th` e labels de formulário em `var(--text-sm)` (12px).

## 3. Fluxo de Telas e Permissões (RBAC)
O roteamento é gerenciado em `src/router/index.js` com guarda global (`router.beforeEach`) baseada em `token` e `usuario.perfil` armazenados no `localStorage`:

```mermaid
flowchart TD
    Login["/ (LoginView)"] -->|Autenticado| Dashboard["/dashboard (DashboardView)<br/>Perfis: ADM, Vendedor, Montador"]
    Dashboard -->|ADM, Vendedor| Clientes["/clientes (ClientesView)"]
    Dashboard -->|ADM, Vendedor| Obras["/obras (ObrasView)"]
    Dashboard -->|ADM, Vendedor| Medicoes["/medicoes (MedicoesView)"]
    Dashboard -->|ADM, Montador| Instalacoes["/instalacoes (InstalacoesView)"]
    Dashboard -->|ADM| Usuarios["/usuarios (UsuariosView)"]
    Dashboard -->|Sair| Login
```

### Regras de Acesso
- **Sem autenticação (`!token` ou `!usuario`):** redireciona para `/` (`LoginView`).
- **Já autenticado acessando `/`:** redireciona para `/dashboard`.
- **Perfil sem permissão na rota (`!meta.roles.includes(usuario.perfil)`):** redireciona para `/dashboard`.

## 4. Validação
- Build de produção executado via `npm.cmd run build` com sucesso (`✓ built in 381ms`, 40 módulos transformados, sem erros).
