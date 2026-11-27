
<template>
  <div class="clientes-page">
<header class="topbar">
  <div class="titulo-pagina">
    <button class="btn-voltar" @click="$router.push('/dashboard')">
      ← Voltar
    </button>

    <div>
      <h1>Gerenciamento de Clientes</h1>
      <p>Cadastre e gerencie os clientes da S.A. Esquadrias.</p>
    </div>
  </div>
</header>

    <main class="content">
      <div class="section-title">
        <div>
          <h2>Clientes cadastrados</h2>
          <p>Consulte e mantenha os dados dos clientes.</p>
        </div>

        <button class="btn-primary" @click="abrirCadastro">
          + Novo cliente
        </button>
      </div>

      <p v-if="mensagem" class="success">{{ mensagem }}</p>
      <p v-if="erro" class="error">{{ erro }}</p>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Telefone</th>
              <th>CEP</th>
              <th>Cidade</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in clientes" :key="item.id">
              <td>{{ item.id }}</td>
              <td>{{ item.nome }}</td>
              <td>{{ item.email }}</td>
              <td>{{ item.telefone }}</td>
              <td>{{ item.cep }}</td>
              <td>{{ item.cidade }}</td>
              <td class="acoes">
                <button class="btn-editar" @click="abrirEdicao(item)">
                  Editar
                </button>

                <button
                  v-if="perfil === 'ADM'"
                  class="btn-excluir"
                  @click="excluirCliente(item.id)"
                >
                  Excluir
                </button>
              </td>
            </tr>

            <tr v-if="clientes.length === 0 && !carregando">
              <td colspan="7" class="vazio">
                Nenhum cliente cadastrado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="carregando" class="loading">
        Carregando clientes...
      </p>

      <div v-if="modalAberto" class="modal-overlay">
        <div class="modal">
          <h2>
            {{ editando ? 'Editar cliente' : 'Cadastrar cliente' }}
          </h2>

          <form @submit.prevent="salvarCliente">
            <div class="campo">
              <label for="nome">Nome completo</label>
              <input
                id="nome"
                type="text"
                v-model="form.nome"
                placeholder="Digite o nome do cliente"
                required
              />
            </div>

            <div class="campo">
              <label for="email">E-mail</label>
              <input
                id="email"
                type="email"
                v-model="form.email"
                placeholder="Digite o e-mail"
                required
              />
            </div>

            <div class="campo">
              <label for="telefone">Telefone</label>
              <input
                id="telefone"
                type="text"
                v-model="form.telefone"
                placeholder="Digite o telefone"
                required
              />
            </div>

            <div class="endereco-titulo">
              Endereço do cliente
            </div>

            <div class="campo">
              <label for="cep">CEP</label>
              <input
                id="cep"
                type="text"
                v-model="form.cep"
                @input="formatarCep"
                @blur="buscarCep"
                placeholder="00000-000"
                maxlength="9"
                required
              />
              <small v-if="buscandoCep" class="info">
                Consultando CEP...
              </small>
              <small v-if="erroCep" class="erro-cep">
                {{ erroCep }}
              </small>
            </div>

            <div class="campo">
              <label for="logradouro">Rua / Avenida</label>
              <input
                id="logradouro"
                type="text"
                v-model="form.logradouro"
                placeholder="Preenchido pelo CEP"
                required
              />
            </div>

            <div class="grid-endereco">
              <div class="campo">
                <label for="numero">Número</label>
                <input
                  id="numero"
                  type="text"
                  v-model="form.numero"
                  placeholder="Número"
                  required
                />
              </div>

              <div class="campo">
                <label for="complemento">Complemento</label>
                <input
                  id="complemento"
                  type="text"
                  v-model="form.complemento"
                  placeholder="Casa, apto..."
                />
              </div>
            </div>

            <div class="campo">
              <label for="bairro">Bairro</label>
              <input
                id="bairro"
                type="text"
                v-model="form.bairro"
                placeholder="Preenchido pelo CEP"
                required
              />
            </div>

            <div class="grid-endereco">
              <div class="campo">
                <label for="cidade">Cidade</label>
                <input
                  id="cidade"
                  type="text"
                  v-model="form.cidade"
                  placeholder="Cidade"
                  required
                />
              </div>

              <div class="campo">
                <label for="estado">Estado (UF)</label>
                <input
                  id="estado"
                  type="text"
                  v-model="form.estado"
                  placeholder="UF"
                  maxlength="2"
                  required
                />
              </div>
            </div>

            <div class="modal-actions">
              <button
                type="button"
                class="btn-cancelar"
                @click="fecharModal"
              >
                Cancelar
              </button>

              <button
                type="submit"
                class="btn-primary"
                :disabled="salvando || buscandoCep"
              >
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

const clientes = ref([])
const carregando = ref(false)
const salvando = ref(false)
const buscandoCep = ref(false)

const modalAberto = ref(false)
const editando = ref(false)
const idEdicao = ref(null)

const erro = ref('')
const mensagem = ref('')
const erroCep = ref('')

const usuarioSalvo = localStorage.getItem('usuario')
const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : {}
const perfil = usuario.perfil || ''

const form = ref({
  nome: '',
  email: '',
  telefone: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: ''
})

function obterHeaders() {
  const token = localStorage.getItem('token')

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
}

function formatarCep() {
  const numeros = form.value.cep.replace(/\D/g, '').slice(0, 8)

  if (numeros.length > 5) {
    form.value.cep = numeros.replace(/^(\d{5})(\d{1,3})$/, '$1-$2')
  } else {
    form.value.cep = numeros
  }

  erroCep.value = ''
}

async function buscarCep() {
  const cep = form.value.cep.replace(/\D/g, '')

  if (cep.length === 0) return

  if (cep.length !== 8) {
    erroCep.value = 'Digite um CEP válido com 8 números.'
    return
  }

  buscandoCep.value = true
  erroCep.value = ''

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`)

    if (!resposta.ok) {
      throw new Error('Não foi possível consultar o CEP.')
    }

    const dados = await resposta.json()

    if (dados.erro) {
      throw new Error('CEP não encontrado.')
    }

    form.value.logradouro = dados.logradouro || ''
    form.value.bairro = dados.bairro || ''
    form.value.cidade = dados.localidade || ''
    form.value.estado = dados.uf || ''

  } catch (error) {
    erroCep.value = error.message
  } finally {
    buscandoCep.value = false
  }
}

async function carregarClientes() {
  carregando.value = true
  erro.value = ''

  try {
    const resposta = await fetch(`${API_URL}/Cliente`, {
      headers: obterHeaders()
    })

    if (!resposta.ok) {
      throw new Error('Não foi possível carregar os clientes.')
    }

    clientes.value = await resposta.json()
  } catch (error) {
    erro.value = error.message
  } finally {
    carregando.value = false
  }
}

function limparFormulario() {
  form.value = {
    nome: '',
    email: '',
    telefone: '',
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: ''
  }

  erroCep.value = ''
}

function abrirCadastro() {
  editando.value = false
  idEdicao.value = null

  limparFormulario()

  erro.value = ''
  mensagem.value = ''
  modalAberto.value = true
}

function abrirEdicao(item) {
  editando.value = true
  idEdicao.value = item.id

  form.value = {
    nome: item.nome || '',
    email: item.email || '',
    telefone: item.telefone || '',
    cep: item.cep || '',
    logradouro: item.logradouro || '',
    numero: item.numero || '',
    complemento: item.complemento || '',
    bairro: item.bairro || '',
    cidade: item.cidade || '',
    estado: item.estado || ''
  }

  erroCep.value = ''
  erro.value = ''
  mensagem.value = ''
  modalAberto.value = true
}

function fecharModal() {
  modalAberto.value = false
}

async function salvarCliente() {
  salvando.value = true
  erro.value = ''
  mensagem.value = ''

  try {
    const url = editando.value
      ? `${API_URL}/Cliente/${idEdicao.value}`
      : `${API_URL}/Cliente`

    const metodo = editando.value ? 'PUT' : 'POST'

    const resposta = await fetch(url, {
      method: metodo,
      headers: obterHeaders(),
      body: JSON.stringify(form.value)
    })

    if (!resposta.ok) {
      const texto = await resposta.text()
      throw new Error(texto || 'Não foi possível salvar o cliente.')
    }

    fecharModal()

    mensagem.value = editando.value
      ? 'Cliente atualizado com sucesso!'
      : 'Cliente cadastrado com sucesso!'

    await carregarClientes()
  } catch (error) {
    erro.value = error.message
  } finally {
    salvando.value = false
  }
}

async function excluirCliente(id) {
  if (perfil !== 'ADM') {
    erro.value = 'Você não tem permissão para excluir clientes.'
    return
  }

  const confirmar = window.confirm(
    'Tem certeza que deseja excluir este cliente?'
  )

  if (!confirmar) return

  erro.value = ''
  mensagem.value = ''

  try {
    const resposta = await fetch(`${API_URL}/Cliente/${id}`, {
      method: 'DELETE',
      headers: obterHeaders()
    })

    if (!resposta.ok) {
      throw new Error('Não foi possível excluir o cliente.')
    }

    mensagem.value = 'Cliente excluído com sucesso!'
    await carregarClientes()
  } catch (error) {
    erro.value = error.message
  }
}

onMounted(() => {
  carregarClientes()
})
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.clientes-page {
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

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
  min-width: 850px;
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
  overflow-y: auto;
}

.modal {
  width: 100%;
  max-width: 480px;
  background: white;
  padding: 28px;
  border-radius: 10px;
  margin: auto;
}

.modal h2 {
  font-size: var(--text-lg);
  margin: 0 0 25px;
}

.endereco-titulo {
  font-size: var(--text-base);
  font-weight: bold;
  color: #006b9f;
  margin: 25px 0 18px;
  padding-bottom: 10px;
  border-bottom: 1px solid #edf0f4;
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

.campo input {
  width: 100%;
  padding: 12px;
  border: 1px solid #dfe5eb;
  border-radius: 5px;
  outline: none;
  font-size: var(--text-base);
}

.campo input:focus {
  border-color: #006b9f;
}

.grid-endereco {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.info,
.erro-cep {
  display: block;
  font-size: var(--text-xs);
  margin-top: 6px;
}

.info {
  color: #006b9f;
}

.erro-cep {
  color: #c62828;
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

@media (max-width: 400px) {
  .grid-endereco {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
