
<template>
  <div class="usuarios-page">
    <header class="topbar">
  <div class="titulo-pagina">
    <button class="btn-voltar" @click="$router.push('/dashboard')">
      ← Voltar
    </button>

    <div>
      <h1>Gerenciamento de Usuários</h1>
      <p>Cadastre e gerencie os acessos ao sistema.</p>
    </div>
  </div>
</header>

    <main class="content">
      <div class="section-title">
        <div>
          <h2>Usuários cadastrados</h2>
          <p>Gerencie os usuários da S.A. Esquadrias.</p>
        </div>

        <button class="btn-primary" @click="abrirCadastro">
          + Novo usuário
        </button>
      </div>

      <p v-if="mensagem" class="success">{{ mensagem }}</p>
      <p v-if="erro" class="error">{{ erro }}</p>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in usuarios" :key="item.id">
              <td>{{ item.id }}</td>
              <td>{{ item.email }}</td>
              <td>
                <span class="perfil" :class="item.perfil.toLowerCase()">
                  {{ item.perfil }}
                </span>
              </td>
              <td class="acoes">
                <button class="btn-editar" @click="abrirEdicao(item)">
                  Editar
                </button>

                <button class="btn-excluir" @click="excluirUsuario(item.id)">
                  Excluir
                </button>
              </td>
            </tr>

            <tr v-if="usuarios.length === 0 && !carregando">
              <td colspan="4" class="vazio">
                Nenhum usuário encontrado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="carregando" class="loading">
        Carregando usuários...
      </p>

      <div v-if="modalAberto" class="modal-overlay">
        <div class="modal">
          <h2>{{ editando ? 'Editar usuário' : 'Cadastrar usuário' }}</h2>

          <form @submit.prevent="salvarUsuario">
            <div class="campo">
              <label for="email">E-mail</label>
              <input
                id="email"
                type="email"
                v-model="form.email"
                placeholder="Digite o e-mail"
                autocomplete="off"
                required
              />
            </div>

            <div class="campo">
              <label for="senha">
                {{ editando ? 'Nova senha (opcional)' : 'Senha' }}
              </label>

              <input
                id="senha"
                type="password"
                v-model="form.senha"
                :required="!editando"
                placeholder="Digite a senha"
                autocomplete="new-password"
              />
            </div>

            <div class="campo">
              <label for="perfil">Perfil</label>

              <select id="perfil" v-model="form.perfil" required>
                <option value="">Selecione um perfil</option>
                <option value="ADM">ADM</option>
                <option value="Vendedor">Vendedor</option>
                <option value="Montador">Montador</option>
              </select>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cancelar" @click="fecharModal">
                Cancelar
              </button>

              <button type="submit" class="btn-primary" :disabled="salvando">
                {{ salvando ? 'Salvando...' : 'Salvar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import API_URL from '../services/api'

const usuarios = ref([])
const carregando = ref(false)
const salvando = ref(false)
const modalAberto = ref(false)
const editando = ref(false)
const idEdicao = ref(null)
const erro = ref('')
const mensagem = ref('')

const form = ref({
  email: '',
  senha: '',
  perfil: ''
})

function obterHeaders() {
  const token = localStorage.getItem('token')

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
}

async function carregarUsuarios() {
  carregando.value = true
  erro.value = ''

  try {
    const resposta = await fetch(`${API_URL}/Usuario`, {
      headers: obterHeaders()
    })

    if (!resposta.ok) {
      throw new Error('Não foi possível carregar os usuários.')
    }

    usuarios.value = await resposta.json()
  } catch (error) {
    erro.value = error.message
  } finally {
    carregando.value = false
  }
}

function abrirCadastro() {
  editando.value = false
  idEdicao.value = null

  form.value = {
    email: '',
    senha: '',
    perfil: ''
  }

  mensagem.value = ''
  erro.value = ''
  modalAberto.value = true
}

function abrirEdicao(item) {
  editando.value = true
  idEdicao.value = item.id

  form.value = {
    email: item.email,
    senha: '',
    perfil: item.perfil
  }

  mensagem.value = ''
  erro.value = ''
  modalAberto.value = true
}

function fecharModal() {
  modalAberto.value = false
}

async function salvarUsuario() {
  salvando.value = true
  erro.value = ''
  mensagem.value = ''

  try {
    const url = editando.value
      ? `${API_URL}/Usuario/${idEdicao.value}`
      : `${API_URL}/Usuario`

    const metodo = editando.value ? 'PUT' : 'POST'

    const resposta = await fetch(url, {
      method: metodo,
      headers: obterHeaders(),
      body: JSON.stringify(form.value)
    })

    if (!resposta.ok) {
      const texto = await resposta.text()
      throw new Error(texto || 'Não foi possível salvar o usuário.')
    }

    fecharModal()
    mensagem.value = editando.value
      ? 'Usuário atualizado com sucesso!'
      : 'Usuário cadastrado com sucesso!'

    await carregarUsuarios()
  } catch (error) {
    erro.value = error.message
  } finally {
    salvando.value = false
  }
}

async function excluirUsuario(id) {
  const confirmar = window.confirm(
    'Tem certeza que deseja excluir este usuário?'
  )

  if (!confirmar) return

  erro.value = ''
  mensagem.value = ''

  try {
    const resposta = await fetch(`${API_URL}/Usuario/${id}`, {
      method: 'DELETE',
      headers: obterHeaders()
    })

    if (!resposta.ok) {
      throw new Error('Não foi possível excluir o usuário.')
    }

    mensagem.value = 'Usuário excluído com sucesso!'
    await carregarUsuarios()
  } catch (error) {
    erro.value = error.message
  }
}

onMounted(() => {
  carregarUsuarios()
})
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.usuarios-page {
  min-height: 100vh;
  background: var(--bg-app);
  font-family: var(--font-sans);
  color: var(--text-primary);
}

.topbar {
  background: white;
  padding: 25px 35px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e9edf2;
}

.titulo-pagina {
  display: flex;
  align-items: center;
  gap: 20px;
}

.btn-voltar {
  background: #e8edf3;
  color: #26384a;
  padding: 10px 15px;
  border-radius: 6px;
  font-size: var(--text-sm);
  font-weight: bold;
}

.btn-voltar:hover {
  background: #dce4ed;
}

.topbar h1 {
  font-size: var(--text-xl);
  margin: 0 0 7px;
}

.topbar p,
.section-title p {
  color: #8993a2;
  font-size: var(--text-sm);
  margin: 0;
}

.content {
  padding: 30px 35px;
}

.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.section-title h2 {
  font-size: var(--text-lg);
  margin: 0 0 7px;
}

button {
  border: none;
  cursor: pointer;
  border-radius: 6px;
  padding: 11px 16px;
  font-size: var(--text-sm);
  font-weight: bold;
}

.btn-primary {
  background: #006b9f;
  color: white;
}

.btn-primary:hover {
  background: #00547e;
}

.btn-voltar,
.btn-cancelar {
  background: #e8edf3;
  color: #26384a;
}

.table-container {
  background: white;
  border: 1px solid #edf0f4;
  border-radius: 9px;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 550px;
}

th,
td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #edf0f4;
}

th {
  background: #f9fafc;
  color: #687583;
  font-size: var(--text-sm);
}

td {
  font-size: var(--text-base);
}

.perfil {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: var(--text-xs);
  font-weight: bold;
  background: #e7efff;
  color: #3974cf;
}

.perfil.adm {
  background: #f0eaff;
  color: #8056c7;
}

.perfil.montador {
  background: #e3f6ec;
  color: #299b62;
}

.acoes {
  display: flex;
  gap: 8px;
}

.btn-editar {
  background: #e7efff;
  color: #3974cf;
}

.btn-excluir {
  background: #ffebeb;
  color: #c62828;
}

.vazio {
  text-align: center;
  color: #8993a2;
  padding: 30px;
}

.loading {
  color: #687583;
  font-size: var(--text-sm);
}

.success,
.error {
  padding: 12px;
  border-radius: 6px;
  font-size: var(--text-sm);
  margin-bottom: 15px;
}

.success {
  background: #e3f6ec;
  color: #299b62;
}

.error {
  background: #ffebeb;
  color: #c62828;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  z-index: 20;
}

.modal {
  width: 100%;
  max-width: 430px;
  background: white;
  padding: 28px;
  border-radius: 10px;
}

.modal h2 {
  font-size: var(--text-lg);
  margin: 0 0 25px;
}

.campo {
  margin-bottom: 18px;
}

.campo label {
  display: block;
  margin-bottom: 8px;
  font-size: var(--text-sm);
  font-weight: bold;
}

.campo input,
.campo select {
  width: 100%;
  padding: 12px;
  border: 1px solid #dfe5eb;
  border-radius: 5px;
  outline: none;
  font-size: var(--text-base);
}

.campo input:focus,
.campo select:focus {
  border-color: #006b9f;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 25px;
}

@media (max-width: 600px) {
  .topbar,
  .section-title,
  .titulo-pagina {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .content {
    padding: 22px 16px;
  }

  .topbar {
    padding: 22px 16px;
  }
}
</style>
