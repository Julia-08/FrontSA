
<template>
  <div class="pagina-instalacoes">
    <header class="topo">
      <div class="titulo-pagina">
        <button class="btn-voltar" @click="$router.push('/dashboard')">
          ← Voltar
        </button>

        <div>
          <h1>Instalações</h1>
          <p>Gerenciamento e controle de instalação das esquadrias.</p>
        </div>
      </div>

      <button
        v-if="perfil === 'ADM' && !mostrarFormulario"
        class="btn-principal"
        @click="abrirFormulario"
      >
        + Nova instalação
      </button>
    </header>

    <main class="conteudo">
      <!-- CADASTRO DE INSTALAÇÃO -->
      <section v-if="mostrarFormulario" class="painel formulario">
        <h2>Nova instalação</h2>

        <form @submit.prevent="salvarInstalacao">
          <div class="campo">
            <label>Obra</label>
            <select v-model="form.idObra" required>
              <option value="">Selecione uma obra</option>
              <option
                v-for="obra in obras"
                :key="obra.id"
                :value="obra.id"
              >
                {{ obra.nomeObra }}
              </option>
            </select>
          </div>

          <div class="campo">
            <label>Montador responsável</label>
            <select v-model="form.idMontador" required>
              <option value="">Selecione um montador</option>
              <option
                v-for="montador in montadores"
                :key="montador.id"
                :value="montador.id"
              >
                {{ montador.email }}
              </option>
            </select>
          </div>

          <div class="campos-datas">
            <div class="campo">
              <label>Data de início</label>
              <input type="date" v-model="form.dataInicio" required />
            </div>

            <div class="campo">
              <label>Data de término</label>
              <input type="date" v-model="form.dataTermino" required />
            </div>
          </div>

          <p v-if="mensagemFormulario" class="mensagem erro">
            {{ mensagemFormulario }}
          </p>

          <div class="botoes">
            <button
              type="button"
              class="btn-secundario"
              @click="fecharFormulario"
            >
              Cancelar
            </button>

            <button type="submit" class="btn-principal" :disabled="salvando">
              {{ salvando ? 'Salvando...' : 'Salvar instalação' }}
            </button>
          </div>
        </form>
      </section>

      <!-- LISTAGEM -->
      <section v-if="!instalacaoSelecionada" class="painel">
        <div class="cabecalho-painel">
          <div>
            <h2>Instalações cadastradas</h2>
            <p>Selecione uma instalação para consultar o controle.</p>
          </div>
        </div>

        <div v-if="carregando" class="mensagem">
          Carregando instalações...
        </div>

        <div v-else-if="erro" class="mensagem erro">
          {{ erro }}
        </div>

        <div v-else-if="instalacoes.length === 0" class="mensagem">
          Nenhuma instalação cadastrada.
        </div>

        <div v-else class="grade-cartoes">
          <article
            v-for="instalacao in instalacoes"
            :key="instalacao.id"
            class="cartao"
          >
            <div class="cartao-topo">
              <span class="icone-obra">⌂</span>
              <span class="status">Instalação</span>
            </div>

            <h3>{{ nomeObra(instalacao.idObra) }}</h3>

            <div class="informacoes">
              <p>
                <strong>Montador:</strong>
                {{ nomeMontador(instalacao.idMontador) }}
              </p>

              <p>
                <strong>Início:</strong>
                {{ formatarData(instalacao.dataInicio) }}
              </p>

              <p>
                <strong>Término:</strong>
                {{ formatarData(instalacao.dataTermino) }}
              </p>
            </div>

            <button
              class="btn-controle"
              @click="abrirControle(instalacao)"
            >
              Ver controle →
            </button>
          </article>
        </div>
      </section>

      <!-- CONTROLE DA INSTALAÇÃO -->
      <section v-if="instalacaoSelecionada" class="painel">
        <div class="cabecalho-controle">
          <div>
            <button class="btn-voltar-controle" @click="fecharControle">
              ← Voltar para instalações
            </button>

            <h2>{{ nomeObra(instalacaoSelecionada.idObra) }}</h2>

            <p>
              Montador: {{ nomeMontador(instalacaoSelecionada.idMontador) }}
            </p>
          </div>
        </div>

        <!-- FORMULÁRIO DE NOVO REGISTRO -->
        <div v-if="podeRegistrar" class="formulario registro-formulario">
          <h3>Novo registro de instalação</h3>

          <form @submit.prevent="salvarRegistro">
            <div class="campo">
              <label>Tipo de problema</label>

              <select v-model="registro.tipoProblema" required>
                <option value="">Selecione uma opção</option>
                <option>Nenhum problema</option>
                <option>Problema na instalação</option>
                <option>Peça danificada</option>
                <option>Medida incorreta</option>
                <option>Problema estrutural</option>
                <option>Falta de material</option>
                <option>Outro</option>
              </select>
            </div>

            <div class="campo">
              <label>Observações gerais</label>
              <textarea
                v-model="registro.obsGerais"
                rows="3"
                placeholder="Digite as observações da instalação..."
              ></textarea>
            </div>

            <div class="campo">
              <label>Descrição do problema</label>
              <textarea
                v-model="registro.descricaoProblema"
                rows="4"
                placeholder="Descreva o problema encontrado, se houver..."
              ></textarea>
            </div>

            <p v-if="mensagemRegistro" class="mensagem erro">
              {{ mensagemRegistro }}
            </p>

            <div class="botoes">
              <button
                type="submit"
                class="btn-principal"
                :disabled="salvandoRegistro"
              >
                {{ salvandoRegistro ? 'Salvando...' : 'Salvar novo registro' }}
              </button>
            </div>
          </form>
        </div>

        <div v-else class="aviso">
          Você pode consultar os registros desta instalação, mas não pode
          adicionar novos registros com seu perfil.
        </div>

        <!-- HISTÓRICO -->
        <div class="historico">
          <h3>Histórico de instalação</h3>

          <div v-if="carregandoRegistros" class="mensagem">
            Carregando histórico...
          </div>

          <div v-else-if="registros.length === 0" class="mensagem">
            Nenhum registro realizado nesta instalação.
          </div>

          <div v-else class="lista-registros">
            <article
              v-for="item in registrosOrdenados"
              :key="item.id"
              class="registro-card"
            >
              <div class="registro-cabecalho">
                <div>
                  <span class="numero-registro">
                    Registro #{{ item.id }}
                  </span>
                  <h4>{{ item.tipoProblema }}</h4>
                </div>

                <span class="data-registro">
                  {{ formatarData(item.dataRegistro) }}
                </span>
              </div>

              <div class="detalhe-registro">
                <strong>Observações gerais</strong>
                <p>{{ item.observacoesGerais || 'Nenhuma observação.' }}</p>
              </div>

              <div class="detalhe-registro">
                <strong>Descrição do problema</strong>
                <p>{{ item.descricaoProblema || 'Nenhuma descrição.' }}</p>
              </div>

              <div
                v-if="item.fotos && item.fotos.length"
                class="fotos-registro"
              >
                <strong>Fotos deste registro</strong>

                <div class="lista-fotos">
                  <a
                    v-for="foto in item.fotos"
                    :key="foto.id"
                    :href="urlFoto(foto.caminhoArquivo)"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ foto.caminhoArquivo }}
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import API_URL from '@/services/api'

export default {
  name: 'InstalacoesView',

  data() {
    return {
      instalacoes: [],
      obras: [],
      usuarios: [],
      registros: [],

      perfil: '',
      usuarioId: null,

      carregando: false,
      carregandoRegistros: false,
      salvando: false,
      salvandoRegistro: false,

      erro: '',
      mensagemFormulario: '',
      mensagemRegistro: '',

      mostrarFormulario: false,
      instalacaoSelecionada: null,

      form: {
        idObra: '',
        idMontador: '',
        dataInicio: '',
        dataTermino: ''
      },

      registro: {
        tipoProblema: '',
        obsGerais: '',
        descricaoProblema: ''
      }
    }
  },

  computed: {
    montadores() {
      return this.usuarios.filter(
        usuario => usuario.perfil?.toLowerCase() === 'montador'
      )
    },

    podeRegistrar() {
      return this.perfil === 'ADM' || this.perfil === 'Montador'
    },

    registrosOrdenados() {
      return [...this.registros].sort((a, b) => {
        return new Date(b.dataRegistro) - new Date(a.dataRegistro)
      })
    }
  },

  async mounted() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

    this.perfil = usuario.perfil || ''
    this.usuarioId = usuario.id

    await this.carregarDados()
  },

  methods: {
    headers() {
      return {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    },

    async carregarDados() {
      this.carregando = true
      this.erro = ''

      try {
        const respostaInstalacoes = await fetch(
          `${API_URL}/Instalacoes`,
          { headers: this.headers() }
        )

        if (!respostaInstalacoes.ok) {
          throw new Error('Não foi possível carregar as instalações.')
        }

        this.instalacoes = await respostaInstalacoes.json()

        const respostaObras = await fetch(
          `${API_URL}/Obra`,
          { headers: this.headers() }
        )

        if (!respostaObras.ok) {
          throw new Error('Não foi possível carregar as obras.')
        }

        this.obras = await respostaObras.json()

        if (this.perfil === 'ADM') {
          const respostaUsuarios = await fetch(
            `${API_URL}/Usuario`,
            { headers: this.headers() }
          )

          if (respostaUsuarios.ok) {
            this.usuarios = await respostaUsuarios.json()
          }
        }
      } catch (error) {
        this.erro = error.message || 'Erro ao carregar os dados.'
      } finally {
        this.carregando = false
      }
    },

    async abrirFormulario() {
      this.mensagemFormulario = ''
      this.mostrarFormulario = true
    },

    fecharFormulario() {
      this.mostrarFormulario = false
      this.mensagemFormulario = ''

      this.form = {
        idObra: '',
        idMontador: '',
        dataInicio: '',
        dataTermino: ''
      }
    },

    async salvarInstalacao() {
      if (this.form.dataTermino < this.form.dataInicio) {
        this.mensagemFormulario =
          'A data de término não pode ser anterior à data de início.'
        return
      }

      this.salvando = true
      this.mensagemFormulario = ''

      try {
        const resposta = await fetch(`${API_URL}/Instalacoes`, {
          method: 'POST',
          headers: {
            ...this.headers(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            idObra: Number(this.form.idObra),
            idMontador: Number(this.form.idMontador),
            dataInicio: `${this.form.dataInicio}T00:00:00`,
            dataTermino: `${this.form.dataTermino}T00:00:00`
          })
        })

        if (!resposta.ok) {
          const mensagem = await resposta.text()
          throw new Error(mensagem || 'Erro ao cadastrar instalação.')
        }

        alert('Instalação cadastrada com sucesso!')

        this.fecharFormulario()
        await this.carregarDados()
      } catch (error) {
        this.mensagemFormulario = error.message
      } finally {
        this.salvando = false
      }
    },

    nomeObra(id) {
      const obra = this.obras.find(o => o.id === id)
      return obra ? obra.nomeObra : `Obra #${id}`
    },

    nomeMontador(id) {
      if (this.perfil === 'Montador' && Number(id) === Number(this.usuarioId)) {
        const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')
        return usuario.email || `Montador #${id}`
      }

      const montador = this.usuarios.find(u => u.id === id)
      return montador ? montador.email : `Montador #${id}`
    },

    formatarData(data) {
      if (!data) return '-'

      return new Date(data).toLocaleDateString('pt-BR', {
        timeZone: 'UTC'
      })
    },

    async abrirControle(instalacao) {
      this.instalacaoSelecionada = instalacao
      this.registros = []
      this.mensagemRegistro = ''

      if (!this.podeRegistrar) return

      await this.carregarRegistros(instalacao.id)
    },

    async carregarRegistros(idInstalacao) {
      this.carregandoRegistros = true

      try {
        const resposta = await fetch(
          `${API_URL}/RegistroInstalacao`,
          { headers: this.headers() }
        )

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar o histórico.')
        }

        const todosRegistros = await resposta.json()

        this.registros = todosRegistros.filter(
          item => item.idInstalacao === idInstalacao
        )
      } catch (error) {
        this.mensagemRegistro = error.message
      } finally {
        this.carregandoRegistros = false
      }
    },

    fecharControle() {
      this.instalacaoSelecionada = null
      this.registros = []
      this.registro = {
        tipoProblema: '',
        obsGerais: '',
        descricaoProblema: ''
      }
    },

    async salvarRegistro() {
      if (!this.instalacaoSelecionada) return

      this.salvandoRegistro = true
      this.mensagemRegistro = ''

      try {
        const resposta = await fetch(`${API_URL}/RegistroInstalacao`, {
          method: 'POST',
          headers: {
            ...this.headers(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            idInstalacao: this.instalacaoSelecionada.id,
            tipoProblema: this.registro.tipoProblema,
            obsGerais: this.registro.obsGerais,
            descricaoProblema: this.registro.descricaoProblema
          })
        })

        if (!resposta.ok) {
          const mensagem = await resposta.text()
          throw new Error(mensagem || 'Erro ao salvar o registro.')
        }

        alert('Novo registro salvo com sucesso!')

        this.registro = {
          tipoProblema: '',
          obsGerais: '',
          descricaoProblema: ''
        }

        await this.carregarRegistros(this.instalacaoSelecionada.id)
      } catch (error) {
        this.mensagemRegistro = error.message
      } finally {
        this.salvandoRegistro = false
      }
    },

    urlFoto(caminho) {
      if (!caminho) return '#'

      if (caminho.startsWith('http://') || caminho.startsWith('https://')) {
        return caminho
      }

      return caminho.startsWith('/')
        ? caminho
        : `/${caminho}`
    }
  }
}
</script>

<style scoped>
.pagina-instalacoes {
  min-height: 100vh;
  padding: 30px;
  background: #f5f6fa;
  color: #263445;
  font-family: var(--font-sans);
}

.pagina-instalacoes button,
.pagina-instalacoes input,
.pagina-instalacoes select,
.pagina-instalacoes textarea {
  font-family: inherit;
}

.topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 35px;
}

.titulo-pagina {
  display: flex;
  align-items: center;
  gap: 20px;
}

.btn-voltar,
.btn-principal,
.btn-secundario,
.btn-controle,
.btn-voltar-controle {
  padding: 11px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-voltar,
.btn-secundario,
.btn-voltar-controle {
  background: white;
  border: 1px solid #d7dce3;
  color: #263445;
}

.btn-principal,
.btn-controle {
  background: #263b55;
  color: white;
  border: none;
}

.btn-principal:hover,
.btn-controle:hover {
  background: #1b2d43;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

h1 {
  margin: 0 0 6px;
  font-size: var(--text-xl);
}

.topo p,
.cabecalho-painel p,
.cabecalho-controle p {
  margin: 0;
  color: #7b8492;
}

.conteudo {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.painel {
  padding: 25px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.cabecalho-painel {
  margin-bottom: 25px;
}

.cabecalho-painel h2,
.cabecalho-controle h2 {
  margin: 0 0 8px;
}

.formulario {
  padding: 25px;
  border: 1px solid #e5e9ef;
  border-radius: 10px;
  background: #fafbfd;
}

.formulario h2,
.formulario h3 {
  margin: 0 0 25px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.campo label {
  font-size: var(--text-sm);
  font-weight: 600;
  font-weight: 600;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #d7dce3;
  border-radius: 8px;
  background: white;
  font: inherit;
  box-sizing: border-box;
}

.campo textarea {
  resize: vertical;
}

.campos-datas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.botoes {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.mensagem {
  padding: 25px;
  text-align: center;
  color: #7b8492;
}

.erro {
  color: #c0392b;
}

.grade-cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.cartao {
  padding: 22px;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  background: white;
}

.cartao-topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.icone-obra {
  font-size: var(--text-3xl);
  color: #263b55;
}

.status {
  padding: 6px 10px;
  border-radius: 20px;
  background: #edf2f8;
  color: #263b55;
  font-size: var(--text-sm);
  font-weight: 600;
}

.cartao h3 {
  margin: 0 0 18px;
}

.informacoes {
  margin-bottom: 20px;
}

.informacoes p {
  margin: 9px 0;
  color: #667386;
  font-size: var(--text-base);
}

.btn-controle {
  width: 100%;
}

.cabecalho-controle {
  margin-bottom: 25px;
}

.btn-voltar-controle {
  margin-bottom: 20px;
}

.registro-formulario {
  margin-bottom: 35px;
}

.aviso {
  padding: 18px;
  margin-bottom: 30px;
  border-radius: 8px;
  background: #f5f6fa;
  color: #667386;
}

.historico h3 {
  margin: 0 0 20px;
}

.lista-registros {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.registro-card {
  padding: 22px;
  border: 1px solid #e5e9ef;
  border-radius: 10px;
}

.registro-cabecalho {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 20px;
}

.numero-registro {
  color: #7b8492;
  font-size: var(--text-sm);
}

.registro-cabecalho h4 {
  margin: 7px 0 0;
  font-size: var(--text-lg);
}

.data-registro {
  color: #7b8492;
  font-size: var(--text-base);
}

.detalhe-registro {
  margin-top: 15px;
}

.detalhe-registro strong,
.fotos-registro strong {
  font-size: var(--text-base);
  color: #526174;
}

.detalhe-registro p {
  margin: 7px 0 0;
  color: #667386;
  white-space: pre-wrap;
}

.lista-fotos {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.lista-fotos a {
  color: #263b55;
  overflow-wrap: anywhere;
}

@media (max-width: 650px) {
  .pagina-instalacoes {
    padding: 18px;
  }

  .topo {
    align-items: flex-start;
    flex-direction: column;
  }

  .titulo-pagina {
    align-items: flex-start;
    flex-direction: column;
  }

  .campos-datas {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .registro-cabecalho {
    flex-direction: column;
  }
}
</style>