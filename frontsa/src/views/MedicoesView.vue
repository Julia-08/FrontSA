
<template>
  <div class="pagina-medicoes">
    <header class="topo">
  <div class="titulo-pagina">
    <button class="btn-voltar" @click="$router.push('/dashboard')">
      ← Voltar
    </button>

    <div>
      <h1>Medições de Peças</h1>
      <p>Cadastre e acompanhe as medidas das esquadrias de cada obra.</p>
    </div>
  </div>

  <button
    v-if="podeCadastrar"
    class="btn-principal"
    @click="abrirCadastro"
  >
    + Nova medição
  </button>
</header>

    <div v-if="mensagem" class="mensagem" :class="tipoMensagem">
      {{ mensagem }}
    </div>

    <section class="filtros">
      <input
        v-model="busca"
        type="text"
        placeholder="Buscar por tag, peça ou obra..."
      />

      <select v-model="filtroObra">
        <option value="">Todas as obras</option>
        <option
          v-for="obra in obras"
          :key="obra.id"
          :value="String(obra.id)"
        >
          {{ obra.nomeObra }}
        </option>
      </select>
    </section>

    <section class="tabela-container">
      <div v-if="carregando" class="estado">
        Carregando medições...
      </div>

      <div v-else-if="medicoesFiltradas.length === 0" class="estado">
        Nenhuma medição encontrada.
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>Tag</th>
            <th>Obra</th>
            <th>Tipo de esquadria</th>
            <th>Localização</th>
            <th>Largura</th>
            <th>Altura</th>
            <th>Data</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="medicao in medicoesFiltradas" :key="medicao.id">
            <td><strong>{{ medicao.tag }}</strong></td>
            <td>{{ nomeObra(medicao.idObra) }}</td>
            <td>{{ medicao.tipoEsquadria }}</td>
            <td>{{ medicao.localizacao }}</td>
            <td>{{ formatarMedida(medicao.larguraNominal) }} mm</td>
            <td>{{ formatarMedida(medicao.alturaNominal) }} mm</td>
            <td>{{ formatarData(medicao.dataMedicao) }}</td>

            <td class="acoes">
              <button
                v-if="podeEditar(medicao)"
                class="btn-editar"
                @click="editarMedicao(medicao)"
              >
                Editar
              </button>

              <button
                v-if="perfil === 'ADM'"
                class="btn-excluir"
                @click="excluirMedicao(medicao.id)"
              >
                Excluir
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <div v-if="modalAberto" class="modal-fundo">
      <div class="modal">
        <div class="modal-topo">
          <div>
            <h2>{{ medicaoEditando ? 'Editar medição' : 'Nova medição' }}</h2>
            <p>Informe os dados da peça.</p>
          </div>

          <button class="fechar" @click="fecharModal">×</button>
        </div>

        <form @submit.prevent="salvarMedicao">
          <label>Obra</label>
          <select v-model.number="form.idObra" required>
            <option value="" disabled>Selecione a obra</option>
            <option
              v-for="obra in obras"
              :key="obra.id"
              :value="obra.id"
            >
              {{ obra.nomeObra }}
            </option>
          </select>

          <label>Data da medição</label>
          <input v-model="form.dataMedicao" type="date" required />

          <label>Tag</label>
          <input
            v-model="form.tag"
            type="text"
            placeholder="Ex.: Janela J-01"
            required
          />

          <label>Tipo de esquadria</label>
          <select v-model="form.tipoEsquadria" required>
            <option value="" disabled>Selecione o tipo</option>
            <option>Janela</option>
            <option>Porta</option>
            <option>Portão</option>
            <option>Maxim-ar</option>
            <option>Veneziana</option>
            <option>Fachada</option>
            <option>Outro</option>
          </select>

          <label>Localização</label>
          <input
            v-model="form.localizacao"
            type="text"
            placeholder="Ex.: Cozinha"
            required
          />

          <div class="medidas">
            <div>
              <label>Largura nominal (mm)</label>
              <input
                v-model.number="form.larguraNominal"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Ex.: 1200"
                required
              />
            </div>

            <div>
              <label>Altura nominal (mm)</label>
              <input
                v-model.number="form.alturaNominal"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Ex.: 1500"
                required
              />
            </div>
          </div>

          <label>Observações técnicas / acabamento</label>
          <textarea
            v-model="form.obsTecnicas"
            rows="4"
            placeholder="Detalhes da peça, acabamento, cor..."
          ></textarea>

          <div class="modal-acoes">
            <button
              type="button"
              class="btn-cancelar"
              @click="fecharModal"
            >
              Cancelar
            </button>

            <button
              type="submit"
              class="btn-principal"
              :disabled="salvando"
            >
              {{ salvando ? 'Salvando...' : 'Salvar medição' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import API_URL from '../services/api'

export default {
  name: 'MedicoesView',

  data() {
    return {
      medicoes: [],
      obras: [],
      busca: '',
      filtroObra: '',
      carregando: false,
      salvando: false,
      modalAberto: false,
      medicaoEditando: null,
      mensagem: '',
      tipoMensagem: '',
      perfil: '',
      usuarioId: null,

      form: {
        idObra: '',
        dataMedicao: '',
        tag: '',
        tipoEsquadria: '',
        localizacao: '',
        larguraNominal: '',
        alturaNominal: '',
        obsTecnicas: ''
      }
    }
  },

  computed: {
    podeCadastrar() {
      return this.perfil === 'ADM' || this.perfil === 'VENDEDOR'
    },

    medicoesFiltradas() {
      return this.medicoes.filter(medicao => {
        const termo = this.busca.toLowerCase()

        const correspondeBusca =
          (medicao.tag || '').toLowerCase().includes(termo) ||
          (medicao.tipoEsquadria || '').toLowerCase().includes(termo) ||
          (medicao.localizacao || '').toLowerCase().includes(termo) ||
          this.nomeObra(medicao.idObra).toLowerCase().includes(termo)

        const correspondeObra =
          !this.filtroObra ||
          String(medicao.idObra) === this.filtroObra

        return correspondeBusca && correspondeObra
      })
    }
  },

  async mounted() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

    this.perfil = (usuario.perfil || '').toUpperCase()
    this.usuarioId = usuario.id

    await this.carregarDados()
  },

  methods: {
    cabecalho() {
      return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    },

    async carregarDados() {
      this.carregando = true

      try {
        const [resMedicoes, resObras] = await Promise.all([
          fetch(`${API_URL}/Medicao`, {
            headers: this.cabecalho()
          }),

          fetch(`${API_URL}/Obra`, {
            headers: this.cabecalho()
          })
        ])

        if (!resMedicoes.ok || !resObras.ok) {
          throw new Error('Não foi possível carregar as medições e obras.')
        }

        this.medicoes = await resMedicoes.json()
        this.obras = await resObras.json()
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      } finally {
        this.carregando = false
      }
    },

    nomeObra(id) {
      const obra = this.obras.find(o => o.id === id)
      return obra ? obra.nomeObra : `Obra #${id}`
    },

    podeEditar(medicao) {
      if (this.perfil === 'ADM') return true

      return (
        this.perfil === 'VENDEDOR' &&
        medicao.idVendedor === this.usuarioId
      )
    },

    abrirCadastro() {
      this.medicaoEditando = null

      this.limparFormulario()

      this.modalAberto = true
    },

    editarMedicao(medicao) {
      this.medicaoEditando = medicao.id

      this.form = {
        idObra: medicao.idObra,
        dataMedicao: medicao.dataMedicao
          ? medicao.dataMedicao.substring(0, 10)
          : '',
        tag: medicao.tag,
        tipoEsquadria: medicao.tipoEsquadria,
        localizacao: medicao.localizacao,
        larguraNominal: medicao.larguraNominal,
        alturaNominal: medicao.alturaNominal,
        obsTecnicas: medicao.obsTecnicas || ''
      }

      this.modalAberto = true
    },

    limparFormulario() {
      this.form = {
        idObra: '',
        dataMedicao: new Date().toLocaleDateString('en-CA'),
        tag: '',
        tipoEsquadria: '',
        localizacao: '',
        larguraNominal: '',
        alturaNominal: '',
        obsTecnicas: ''
      }
    },

    fecharModal() {
      this.modalAberto = false
      this.medicaoEditando = null
      this.limparFormulario()
    },

    async salvarMedicao() {
      this.salvando = true

      try {
        const dados = {
          idObra: Number(this.form.idObra),
          idVendedor: Number(this.usuarioId || 0),
          dataMedicao: new Date(
            `${this.form.dataMedicao}T12:00:00`
          ).toISOString(),
          tag: this.form.tag,
          tipoEsquadria: this.form.tipoEsquadria,
          localizacao: this.form.localizacao,
          larguraNominal: Number(this.form.larguraNominal),
          alturaNominal: Number(this.form.alturaNominal),
          obsTecnicas: this.form.obsTecnicas || null
        }

        const url = this.medicaoEditando
          ? `${API_URL}/Medicao/${this.medicaoEditando}`
          : `${API_URL}/Medicao`

        const resposta = await fetch(url, {
          method: this.medicaoEditando ? 'PUT' : 'POST',
          headers: this.cabecalho(),
          body: JSON.stringify(dados)
        })

        if (!resposta.ok) {
          throw new Error(
            await resposta.text() || 'Erro ao salvar a medição.'
          )
        }

        this.fecharModal()

        await this.carregarDados()

        this.mostrarMensagem('Medição salva com sucesso!', 'sucesso')
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      } finally {
        this.salvando = false
      }
    },

    async excluirMedicao(id) {
      if (!confirm('Tem certeza que deseja excluir esta medição?')) {
        return
      }

      try {
        const resposta = await fetch(`${API_URL}/Medicao/${id}`, {
          method: 'DELETE',
          headers: this.cabecalho()
        })

        if (!resposta.ok) {
          throw new Error(
            await resposta.text() || 'Erro ao excluir a medição.'
          )
        }

        await this.carregarDados()

        this.mostrarMensagem('Medição excluída com sucesso!', 'sucesso')
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      }
    },

    formatarData(data) {
      if (!data) return '-'

      return new Date(data).toLocaleDateString('pt-BR', {
        timeZone: 'UTC'
      })
    },

    formatarMedida(valor) {
      return Number(valor).toLocaleString('pt-BR')
    },

    mostrarMensagem(texto, tipo) {
      this.mensagem = texto
      this.tipoMensagem = tipo
    }
  }
}
</script>

<style scoped>
.pagina-medicoes {
  padding: 32px;
  color: #263244;
  font-family: var(--font-sans);
}

.pagina-medicoes button,
.pagina-medicoes input,
.pagina-medicoes select,
.pagina-medicoes textarea {
  font-family: inherit;
}

.topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.topo h1 {
  margin: 0 0 6px;
  font-size: var(--text-xl);
}

.topo p {
  margin: 0;
  color: #7b8492;
}

.btn-principal {
  background: #263b59;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-principal:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.filtros {
  display: flex;
  gap: 14px;
  margin-bottom: 20px;
}

.filtros input,
.filtros select {
  padding: 12px;
  border: 1px solid #dce1e8;
  border-radius: 8px;
  background: white;
}

.filtros input {
  flex: 1;
}

.tabela-container {
  overflow-x: auto;
  background: white;
  border: 1px solid #e5e9ef;
  border-radius: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 950px;
}

th,
td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #edf0f4;
  font-size: var(--text-base);
}

th {
  color: #667085;
  background: #f8f9fb;
}

.acoes {
  white-space: nowrap;
}

.btn-editar,
.btn-excluir {
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-right: 6px;
}

.btn-editar {
  background: #e8eff8;
  color: #263b59;
}

.btn-excluir {
  background: #fdeaea;
  color: #bd3434;
}

.estado {
  padding: 35px;
  text-align: center;
  color: #7b8492;
}

.modal-fundo {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
}

.modal {
  width: 100%;
  max-width: 560px;
  background: white;
  border-radius: 14px;
  padding: 26px;
  margin: auto;
}

.modal-topo {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 22px;
}

.modal-topo h2 {
  margin: 0 0 6px;
}

.modal-topo p {
  margin: 0;
  color: #7b8492;
}

.fechar {
  border: none;
  background: transparent;
  font-size: var(--text-3xl);
  cursor: pointer;
  color: #667085;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal label {
  font-size: var(--text-sm);
  font-weight: 600;
  font-weight: 600;
  margin-top: 5px;
}

.modal input,
.modal select,
.modal textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #dce1e8;
  border-radius: 8px;
  font: inherit;
}

.modal textarea {
  resize: vertical;
}

.medidas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.medidas > div {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-acoes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.btn-cancelar {
  padding: 12px 18px;
  border: 1px solid #dce1e8;
  background: white;
  border-radius: 8px;
  cursor: pointer;
}

.mensagem {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 18px;
}

.mensagem.sucesso {
  background: #e5f6eb;
  color: #267344;
}

.mensagem.erro {
  background: #fdeaea;
  color: #bd3434;
}

.titulo-pagina {
  display: flex;
  align-items: center;
  gap: 18px;
}

.btn-voltar {
  background: white;
  color: #263b59;
  border: 1px solid #dce1e8;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
}

.btn-voltar:hover {
  background: #f1f4f8;
}

@media (max-width: 650px) {
  .titulo-pagina {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 650px) {
  .pagina-medicoes {
    padding: 18px;
  }

  .topo {
    align-items: flex-start;
    flex-direction: column;
  }

  .filtros {
    flex-direction: column;
  }

  .medidas {
    grid-template-columns: 1fr;
  }

  .modal {
    padding: 20px;
  }
}
</style>
