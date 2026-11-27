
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

        <template v-if="usuario.perfil !== 'Montador'">
          <router-link to="/clientes" class="menu-item">
            <span>♙</span> Clientes
          </router-link>

          <router-link to="/obras" class="menu-item">
            <span>⌂</span> Obras
          </router-link>

          <router-link to="/medicoes" class="menu-item">
            <span>▤</span> Medição de peças
          </router-link>
        </template>

        <router-link
          v-if="usuario.perfil === 'ADM' || usuario.perfil === 'Montador'"
          to="/instalacoes"
          class="menu-item"
        >
          <span>⚒</span> Instalações
        </router-link>

        <template v-if="usuario.perfil === 'ADM'">
          <p class="menu-title">ADMINISTRAÇÃO</p>

          <router-link to="/usuarios" class="menu-item">
            <span>♙</span> Usuários
          </router-link>
        </template>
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

        <div class="titulo-topbar">
          <h1>Dashboard</h1>
          <p>Visão geral do sistema</p>
        </div>

        <div class="user-info">
          <div class="avatar">
            {{ usuario.email ? usuario.email.charAt(0).toUpperCase() : 'U' }}
          </div>

          <div>
            <strong>{{ usuario.email || 'Usuário' }}</strong>
            <span>{{ usuario.perfil || 'Perfil não identificado' }}</span>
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

        <div v-if="carregando" class="aviso-carregamento">
          Carregando informações do sistema...
        </div>

        <div v-else-if="erro" class="aviso-erro">
          {{ erro }}
          <button @click="carregarDashboard">Tentar novamente</button>
        </div>

        <div class="cards">
          <div class="card">
            <div class="card-icon azul">♙</div>
            <div>
              <span>Total de clientes</span>
              <strong>{{ totalClientes }}</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon verde">⌂</div>
            <div>
              <span>Total de obras</span>
              <strong>{{ totalObras }}</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon roxo">▤</div>
            <div>
              <span>Instalações</span>
              <strong>{{ totalInstalacoes }}</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-icon laranja">◷</div>
            <div>
              <span>Pendências</span>
              <strong>{{ totalPendencias }}</strong>
            </div>
          </div>
        </div>

        <div class="section-heading">
          <h2>Atividades recentes</h2>
          <span>Últimas movimentações do sistema</span>
        </div>

        <div v-if="atividades.length === 0" class="empty-state">
          <div class="empty-icon">▤</div>
          <h3>Nenhuma atividade encontrada</h3>
          <p>As informações cadastradas aparecerão aqui.</p>
        </div>

        <div v-else class="lista-atividades">
          <div
            v-for="(atividade, index) in atividades"
            :key="index"
            class="atividade"
          >
            <div class="atividade-icon" :class="atividade.classe">
              {{ atividade.icone }}
            </div>

            <div class="atividade-info">
              <strong>{{ atividade.titulo }}</strong>
              <span>{{ atividade.descricao }}</span>
            </div>

            <span class="atividade-data">
              {{ formatarData(atividade.data) }}
            </span>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import API_URL from '@/services/api'

const menuAberto = ref(false)
const carregando = ref(false)
const erro = ref('')

const usuarioSalvo = localStorage.getItem('usuario')

const usuario = ref(
  usuarioSalvo ? JSON.parse(usuarioSalvo) : {}
)

const clientes = ref([])
const obras = ref([])
const instalacoes = ref([])
const registros = ref([])

const totalClientes = computed(() => {
  return usuario.value.perfil === 'Montador'
    ? '--'
    : clientes.value.length
})

const totalObras = computed(() => obras.value.length)

const totalInstalacoes = computed(() => instalacoes.value.length)

const totalPendencias = computed(() => {
  return registros.value.filter(registro => {
    const problema = (registro.tipoProblema || '')
      .trim()
      .toLowerCase()

    return problema !== '' && problema !== 'nenhum problema'
  }).length
})

const atividades = computed(() => {
  const lista = []

  instalacoes.value.forEach(instalacao => {
    lista.push({
      titulo: 'Instalação cadastrada',
      descricao: `Obra: ${nomeObra(instalacao.idObra)}`,
      data: instalacao.dataInicio,
      icone: '⌂',
      classe: 'atividade-verde'
    })
  })

  registros.value.forEach(registro => {
    const instalacao = instalacoes.value.find(
      item => item.id === registro.idInstalacao
    )

    const nome = instalacao
      ? nomeObra(instalacao.idObra)
      : `Instalação #${registro.idInstalacao}`

    lista.push({
      titulo: 'Novo registro de instalação',
      descricao: `${nome} - ${registro.tipoProblema || 'Registro realizado'}`,
      data: registro.dataRegistro,
      icone: '▤',
      classe: 'atividade-roxa'
    })
  })

  return lista
    .filter(item => item.data)
    .sort((a, b) => new Date(b.data) - new Date(a.data))
    .slice(0, 8)
})

onMounted(() => {
  carregarDashboard()
})

async function buscarDados(url) {
  const token = localStorage.getItem('token')

  const resposta = await fetch(`${API_URL}${url}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!resposta.ok) {
    throw new Error(`Não foi possível carregar ${url}.`)
  }

  return await resposta.json()
}

async function carregarDashboard() {
  carregando.value = true
  erro.value = ''

  const perfil = usuario.value.perfil

  try {
    const tarefas = [
      buscarDados('/Obra'),
      buscarDados('/Instalacoes')
    ]

    if (perfil === 'ADM' || perfil === 'Vendedor') {
      tarefas.push(buscarDados('/Cliente'))
    }

    if (perfil === 'ADM' || perfil === 'Montador') {
      tarefas.push(buscarDados('/RegistroInstalacao'))
    }

    const resultados = await Promise.all(tarefas)

    obras.value = resultados[0] || []
    instalacoes.value = resultados[1] || []

    let indice = 2

    if (perfil === 'ADM' || perfil === 'Vendedor') {
      clientes.value = resultados[indice] || []
      indice++
    }

    if (perfil === 'ADM' || perfil === 'Montador') {
      registros.value = resultados[indice] || []
    }
  } catch (error) {
    erro.value = error.message || 'Erro ao carregar o Dashboard.'
  } finally {
    carregando.value = false
  }
}

function nomeObra(id) {
  const obra = obras.value.find(item => item.id === id)

  return obra ? obra.nomeObra : `Obra #${id}`
}

function formatarData(data) {
  if (!data) return 'Data não informada'

  return new Date(data).toLocaleDateString('pt-BR', {
    timeZone: 'UTC'
  })
}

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
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  background: var(--bg-app);
  font-family: var(--font-sans);
  color: var(--text-primary);
  overflow-x: hidden;
  align-items: stretch;
}

.sidebar {
  position: relative;
  width: 250px;
  min-width: 250px;
  height: 100vh;
  min-height: 100vh;
  background: #172b4d;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 25px 16px;
  flex-shrink: 0;
  align-self: stretch;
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
  font-size: var(--text-lg);
  flex-shrink: 0;
}

.logo h2 {
  font-size: var(--text-base);
  margin: 0 0 5px;
}

.logo span {
  font-size: var(--text-xs);
  color: #b9c7dc;
}

.menu-title {
  color: #8fa4c2;
  font-size: var(--text-xs);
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
  font-size: var(--text-base);
  margin-bottom: 5px;
}

.menu-item span {
  font-size: var(--text-lg);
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
  font-size: var(--text-base);
  font-family: inherit;
}

.main-content {
  flex: 1;
  min-width: 0;
  width: calc(100% - 250px);
}

.topbar {
  width: 100%;
  min-height: 82px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 38px;
  border-bottom: 1px solid #e9edf2;
}

.titulo-topbar h1 {
  font-size: var(--text-xl);
  margin: 0 0 5px;
}

.titulo-topbar p {
  margin: 0;
  font-size: var(--text-sm);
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
  flex-shrink: 0;
}

.user-info strong,
.user-info span {
  display: block;
  font-size: var(--text-sm);
}

.user-info span {
  color: #8993a2;
  margin-top: 4px;
}

.content {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 32px 38px;
}

.welcome {
  background: #203d67;
  color: white;
  padding: 30px;
  border-radius: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 120px;
}

.welcome h2 {
  font-size: var(--text-xl);
  margin: 0 0 9px;
}

.welcome p {
  color: #d4deed;
  font-size: var(--text-base);
  margin: 0;
}

.welcome-icon {
  font-size: 45px;
  opacity: 0.7;
}

.section-heading {
  margin: 32px 0 18px;
}

.section-heading h2 {
  font-size: var(--text-lg);
  margin: 0 0 5px;
}

.section-heading span {
  color: #8993a2;
  font-size: var(--text-sm);
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  width: 100%;
}

.card {
  min-width: 0;
  min-height: 105px;
  background: white;
  padding: 22px 20px;
  border: 1px solid #edf0f4;
  border-radius: 9px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.card-icon {
  width: 46px;
  height: 46px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: var(--text-xl);
  flex-shrink: 0;
}

.azul {
  background: #e7efff;
  color: #3974cf;
}

.verde {
  background: #e3f6ec;
  color: #299b62;
}

.roxo {
  background: #f0eaff;
  color: #8056c7;
}

.laranja {
  background: #fff0df;
  color: #d98a32;
}

.card span,
.card strong {
  display: block;
}

.card span {
  font-size: var(--text-sm);
  color: #8993a2;
  margin-bottom: 8px;
}

.card strong {
  font-size: var(--text-2xl);
}

.aviso-carregamento,
.aviso-erro {
  padding: 15px;
  margin-bottom: 15px;
  background: white;
  border-radius: 9px;
  color: #667386;
  font-size: var(--text-base);
}

.aviso-erro {
  color: #c0392b;
}

.aviso-erro button {
  margin-left: 12px;
  padding: 7px 12px;
  border: none;
  border-radius: 6px;
  background: #203d67;
  color: white;
  cursor: pointer;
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
  font-size: var(--text-base);
  margin: 12px 0 7px;
}

.empty-state p {
  color: #8993a2;
  font-size: var(--text-sm);
  margin: 0;
}

.lista-atividades {
  width: 100%;
  background: white;
  border: 1px solid #edf0f4;
  border-radius: 9px;
  padding: 10px 20px;
}

.atividade {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 17px 5px;
  border-bottom: 1px solid #edf0f4;
}

.atividade:last-child {
  border-bottom: none;
}

.atividade-icon {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: var(--text-lg);
  flex-shrink: 0;
}

.atividade-verde {
  background: #e3f6ec;
  color: #299b62;
}

.atividade-roxa {
  background: #f0eaff;
  color: #8056c7;
}

.atividade-info {
  flex: 1;
  min-width: 0;
}

.atividade-info strong,
.atividade-info span {
  display: block;
}

.atividade-info strong {
  font-size: var(--text-base);
  margin-bottom: 5px;
}

.atividade-info span {
  font-size: var(--text-sm);
  color: #8993a2;
}

.atividade-data {
  font-size: var(--text-xs);
  color: #8993a2;
  white-space: nowrap;
}

.menu-button {
  display: none;
}

@media (max-width: 1100px) {
  .content {
    padding: 28px 25px;
  }

  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    z-index: 10;
    top: 0;
    bottom: 0;
    left: -260px;
    height: 100vh;
    transition: left 0.25s;
  }

  .sidebar.aberto {
    left: 0;
  }

  .main-content {
    width: 100%;
  }

  .menu-button {
    display: block;
    border: none;
    background: transparent;
    font-size: var(--text-2xl);
    cursor: pointer;
    margin-right: 12px;
    font-family: inherit;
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
    gap: 12px;
  }

  .topbar {
    min-height: 75px;
  }

  .titulo-topbar h1 {
    font-size: var(--text-lg);
  }

  .user-info strong,
  .user-info span {
    display: none;
  }

  .welcome {
    padding: 20px;
  }

  .welcome h2 {
    font-size: var(--text-lg);
  }

  .atividade {
    flex-wrap: wrap;
  }

  .atividade-data {
    margin-left: 55px;
  }
}
</style>
