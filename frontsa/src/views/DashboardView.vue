
<template>
  <div class="dashboard">
    <aside class="sidebar" :class="{ aberto: menuAberto }">
      <div class="logo">
        <div class="logo-icon">SA</div>
        <div>
          <h2>S.A. ESQUADRIAS</h2>
          <span>Sistema de Gestão</span>
        </div>
      </div>

      <nav>
        <p class="menu-title">MENU PRINCIPAL</p>

        <router-link to="/dashboard" class="menu-item ativo">
          <span>▦</span> Dashboard
        </router-link>

        <router-link to="/clientes" class="menu-item">
          <span>♙</span> Clientes
        </router-link>

        <router-link to="/obras" class="menu-item">
          <span>⌂</span> Obras
        </router-link>

        <router-link to="/medicoes" class="menu-item">
          <span>▤</span> Medição de peças
        </router-link>

        <router-link to="/instalacoes" class="menu-item">
          <span>⚒</span> Instalações
        </router-link>

        <p class="menu-title">ADMINISTRAÇÃO</p>

        <router-link to="/usuarios" class="menu-item">
          <span>♙</span> Usuários
        </router-link>
      </nav>

      <button class="logout" @click="sair">
        <span>↪</span> Sair do sistema
      </button>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <button class="menu-button" @click="menuAberto = !menuAberto">
          ☰
        </button>

        <div>
          <h1>Dashboard</h1>
          <p>Visão geral do sistema</p>
        </div>

        <div class="user-info">
          <div class="avatar">U</div>
          <div>
            <strong>Usuário</strong>
            <span>Perfil</span>
          </div>
        </div>
      </header>

      <section class="content">
        <div class="welcome">
          <div>
            <h2>Bem-vindo ao sistema!</h2>
            <p>Acompanhe as informações da S.A. Esquadrias.</p>
          </div>
          <span class="welcome-icon">⌂</span>
        </div>

        <div class="section-heading">
          <h2>Resumo geral</h2>
          <span>Indicadores do sistema</span>
        </div>

        <div class="cards">
          <div class="card">
            <div class="card-icon azul">♙</div>
            <div>
              <span>Total de clientes</span>
              <strong>--</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon verde">⌂</div>
            <div>
              <span>Total de obras</span>
              <strong>--</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon roxo">▤</div>
            <div>
              <span>Instalações</span>
              <strong>--</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon laranja">◷</div>
            <div>
              <span>Pendências</span>
              <strong>--</strong>
            </div>
          </div>
        </div>

        <div class="section-heading">
          <h2>Atividades recentes</h2>
        </div>

        <div class="empty-state">
          <div class="empty-icon">▤</div>
          <h3>Nenhuma atividade encontrada</h3>
          <p>As informações cadastradas aparecerão aqui.</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const menuAberto = ref(false)

function sair() {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  window.location.href = '/'
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.dashboard {
  display: flex;
  min-height: 100vh;
  background: #f5f6f8;
  font-family: Arial, sans-serif;
  color: #252b36;
}

.sidebar {
  width: 255px;
  background: #172b4d;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 25px 16px;
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 35px;
}

.logo-icon {
  width: 43px;
  height: 43px;
  border: 2px solid white;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-weight: bold;
  font-size: 17px;
}

.logo h2 {
  font-size: 13px;
  margin: 0 0 5px;
}

.logo span {
  font-size: 11px;
  color: #b9c7dc;
}

.menu-title {
  color: #8fa4c2;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 1px;
  margin: 18px 10px 12px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 13px;
  color: #cbd5e1;
  text-decoration: none;
  padding: 13px 12px;
  border-radius: 7px;
  font-size: 13px;
  margin-bottom: 5px;
}

.menu-item span {
  font-size: 18px;
}

.menu-item:hover,
.menu-item.ativo {
  background: #29446d;
  color: white;
}

.logout {
  margin-top: auto;
  padding: 13px;
  border: none;
  background: transparent;
  color: #cbd5e1;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.topbar {
  height: 90px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 35px;
  border-bottom: 1px solid #e9edf2;
}

.topbar h1 {
  font-size: 21px;
  margin: 0 0 5px;
}

.topbar p {
  margin: 0;
  font-size: 12px;
  color: #8993a2;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 40px;
  height: 40px;
  background: #e8eef7;
  color: #172b4d;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: bold;
}

.user-info strong,
.user-info span {
  display: block;
  font-size: 12px;
}

.user-info span {
  color: #8993a2;
  margin-top: 4px;
}

.content {
  padding: 30px 35px;
}

.welcome {
  background: #203d67;
  color: white;
  padding: 27px;
  border-radius: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome h2 {
  font-size: 20px;
  margin: 0 0 9px;
}

.welcome p {
  color: #d4deed;
  font-size: 13px;
  margin: 0;
}

.welcome-icon {
  font-size: 45px;
  opacity: 0.7;
}

.section-heading {
  margin: 30px 0 17px;
}

.section-heading h2 {
  font-size: 16px;
  margin: 0 0 5px;
}

.section-heading span {
  color: #8993a2;
  font-size: 12px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
}

.card {
  background: white;
  padding: 22px 17px;
  border: 1px solid #edf0f4;
  border-radius: 9px;
  display: flex;
  align-items: center;
  gap: 13px;
}

.card-icon {
  width: 43px;
  height: 43px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: 20px;
}

.azul { background: #e7efff; color: #3974cf; }
.verde { background: #e3f6ec; color: #299b62; }
.roxo { background: #f0eaff; color: #8056c7; }
.laranja { background: #fff0df; color: #d98a32; }

.card span,
.card strong {
  display: block;
}

.card span {
  font-size: 11px;
  color: #8993a2;
  margin-bottom: 8px;
}

.card strong {
  font-size: 22px;
}

.empty-state {
  background: white;
  border: 1px solid #edf0f4;
  border-radius: 9px;
  padding: 45px 15px;
  text-align: center;
}

.empty-icon {
  font-size: 35px;
  color: #aab5c4;
}

.empty-state h3 {
  font-size: 14px;
  margin: 12px 0 7px;
}

.empty-state p {
  color: #8993a2;
  font-size: 12px;
  margin: 0;
}

.menu-button {
  display: none;
}

@media (max-width: 1100px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    z-index: 10;
    top: 0;
    bottom: 0;
    left: -260px;
    transition: left 0.25s;
  }

  .sidebar.aberto {
    left: 0;
  }

  .menu-button {
    display: block;
    border: none;
    background: transparent;
    font-size: 23px;
    cursor: pointer;
    margin-right: 12px;
  }

  .topbar {
    justify-content: flex-start;
    padding: 0 18px;
  }

  .user-info {
    margin-left: auto;
  }

  .content {
    padding: 22px 18px;
  }
}

@media (max-width: 480px) {
  .cards {
    grid-template-columns: 1fr;
  }

  .topbar {
    height: 75px;
  }

  .topbar h1 {
    font-size: 17px;
  }

  .user-info strong,
  .user-info span {
    display: none;
  }

  .welcome {
    padding: 20px;
  }

  .welcome h2 {
    font-size: 17px;
  }
}
</style>
