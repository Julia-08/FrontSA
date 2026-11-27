<template>
  <div class="app-shell">
    <div
      v-if="menuAberto"
      class="sidebar-backdrop"
      @click="menuAberto = false"
    />

    <aside class="sidebar" :class="{ aberto: menuAberto }">
      <div class="logo">
        <div class="logo-icon">SA</div>
        <div>
          <h2>S.A. ESQUADRIAS</h2>
          <span>Sistema de Gestão</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <p class="menu-title">MENU PRINCIPAL</p>

        <router-link
          to="/dashboard"
          class="menu-item"
          active-class="ativo"
          @click="menuAberto = false"
        >
          <span class="menu-icon">▦</span> Dashboard
        </router-link>

        <template v-if="usuario.perfil !== 'Montador'">
          <router-link
            to="/clientes"
            class="menu-item"
            active-class="ativo"
            @click="menuAberto = false"
          >
            <span class="menu-icon">♙</span> Clientes
          </router-link>

          <router-link
            to="/obras"
            class="menu-item"
            active-class="ativo"
            @click="menuAberto = false"
          >
            <span class="menu-icon">⌂</span> Obras
          </router-link>

          <router-link
            to="/medicoes"
            class="menu-item"
            active-class="ativo"
            @click="menuAberto = false"
          >
            <span class="menu-icon">▤</span> Medição de peças
          </router-link>
        </template>

        <router-link
          v-if="usuario.perfil === 'ADM' || usuario.perfil === 'Montador'"
          to="/instalacoes"
          class="menu-item"
          active-class="ativo"
          @click="menuAberto = false"
        >
          <span class="menu-icon">⚒</span> Instalações
        </router-link>

        <template v-if="usuario.perfil === 'ADM'">
          <p class="menu-title">ADMINISTRAÇÃO</p>

          <router-link
            to="/usuarios"
            class="menu-item"
            active-class="ativo"
            @click="menuAberto = false"
          >
            <span class="menu-icon">♙</span> Usuários
          </router-link>
        </template>
      </nav>

      <button class="logout" @click="sair">
        <span>↪</span> Sair do sistema
      </button>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="topbar-left">
          <button
            class="menu-button"
            aria-label="Abrir menu"
            @click="menuAberto = !menuAberto"
          >
            ☰
          </button>

          <div class="titulo-topbar">
            <h1>{{ title }}</h1>
            <p v-if="subtitle">{{ subtitle }}</p>
          </div>
        </div>

        <div class="user-info">
          <div class="avatar">
            {{ usuario.email ? usuario.email.charAt(0).toUpperCase() : 'U' }}
          </div>

          <div class="user-meta">
            <strong>{{ usuario.email || 'Usuário' }}</strong>
            <span>{{ usuario.perfil || 'Perfil não identificado' }}</span>
          </div>
        </div>
      </header>

      <section class="page-content">
        <slot />
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  }
})

const router = useRouter()
const menuAberto = ref(false)
const usuario = ref({
  email: '',
  perfil: ''
})

onMounted(() => {
  try {
    const salvo = localStorage.getItem('usuario')
    if (salvo) {
      usuario.value = JSON.parse(salvo)
    }
  } catch {
    usuario.value = { email: '', perfil: '' }
  }
})

function sair() {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  router.push('/')
}
</script>

<style scoped>
.app-shell {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: var(--bg-app);
  color: var(--text-primary);
  overflow-x: hidden;
}

.sidebar {
  position: sticky;
  top: 0;
  width: 250px;
  min-width: 250px;
  height: 100vh;
  background: var(--brand-navy);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  flex-shrink: 0;
  z-index: 30;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 28px;
}

.logo-icon {
  width: 42px;
  height: 42px;
  border: 2px solid #ffffff;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: var(--text-md);
  flex-shrink: 0;
}

.logo h2 {
  font-size: var(--text-base);
  font-weight: 700;
  margin: 0 0 4px;
  letter-spacing: 0.4px;
}

.logo span {
  font-size: var(--text-xs);
  color: #b9c7dc;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
}

.menu-title {
  color: var(--text-sidebar-muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  margin: 18px 10px 10px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text-sidebar);
  text-decoration: none;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 4px;
  transition: background-color 0.15s, color 0.15s;
}

.menu-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.menu-item:hover,
.menu-item.ativo {
  background: var(--brand-navy-hover);
  color: #ffffff;
}

.logout {
  margin-top: auto;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-sidebar);
  text-align: left;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: background-color 0.15s, color 0.15s;
}

.logout:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.main-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  width: 100%;
  min-height: 76px;
  background: var(--bg-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 32px;
  border-bottom: 1px solid var(--border-color);
  gap: 16px;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.menu-button {
  display: none;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 6px 10px;
  font-size: 18px;
  cursor: pointer;
  color: var(--text-primary);
}

.titulo-topbar h1 {
  font-size: var(--text-xl);
  font-weight: 700;
  margin: 0 0 2px;
  color: var(--text-primary);
}

.titulo-topbar p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--brand-navy);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.user-meta {
  display: flex;
  flex-direction: column;
}

.user-meta strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-meta span {
  font-size: 11px;
  color: var(--text-secondary);
}

.page-content {
  padding: 28px 32px;
  flex: 1;
}

.sidebar-backdrop {
  display: none;
}

@media (max-width: 900px) {
  .sidebar {
    position: fixed;
    left: -260px;
    transition: left 0.25s ease;
  }

  .sidebar.aberto {
    left: 0;
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    z-index: 25;
  }

  .menu-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .topbar {
    padding: 12px 18px;
  }

  .page-content {
    padding: 20px 18px;
  }

  .user-meta {
    display: none;
  }
}
</style>
