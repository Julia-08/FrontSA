
<template>
  <div class="pagina-obras">
    <header class="topo">
      <div class="titulo-pagina">
        <button class="btn-voltar" @click="$router.push('/dashboard')">
          ← Voltar
        </button>

        <div>
          <h1>Obras</h1>
          <p>Gerencie as obras cadastradas no sistema.</p>
        </div>
      </div>

      <button v-if="podeCadastrar" class="btn-principal" @click="abrirCadastro">
        + Nova obra
      </button>
    </header>

    <div v-if="mensagem" class="mensagem" :class="tipoMensagem">
      {{ mensagem }}
    </div>

    <section class="filtros">
      <input v-model="busca" type="text" placeholder="Buscar obra ou endereço..." />

      <select v-model="filtroStatus">
        <option value="">Todos os status</option>
        <option v-for="status in statusDisponiveis" :key="status" :value="status">
          {{ status }}
        </option>
      </select>
    </section>

    <section class="tabela-container">
      <div v-if="carregando" class="estado">
        Carregando obras...
      </div>

      <div v-else-if="obrasFiltradas.length === 0" class="estado">
        Nenhuma obra encontrada.
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>Obra</th>
            <th>Cliente</th>
            <th>Endereço</th>
            <th>Status</th>
            <th>Valor da obra</th>
            <th v-if="podeEditar">Ações</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="obra in obrasFiltradas" :key="obra.id">
            <td>{{ obra.nomeObra }}</td>
            <td>{{ nomeCliente(obra.idCliente) }}</td>
            <td>{{ obra.endereco }}</td>
            <td>
              <span class="status" :class="classeStatus(obra.statusObra)">
                {{ obra.statusObra }}
              </span>
            </td>
            <td>{{ formatarValor(obra.valorObra) }}</td>
            <td v-if="podeEditar" class="acoes">
              <button class="btn-editar" @click="editarObra(obra)">
                Editar
              </button>

              <button class="btn-pdf" @click="gerarPdf(obra.id)">
                Gerar PDF
              </button>

              <button
                v-if="perfil === 'ADM'"
                class="btn-excluir"
                @click="excluirObra(obra.id)"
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
            <h2>{{ obraEditando ? 'Editar obra' : 'Nova obra' }}</h2>
            <p>Preencha os dados da obra.</p>
          </div>

          <button class="fechar" @click="fecharModal">×</button>
        </div>

        <form @submit.prevent="salvarObra">
          <label>Nome da obra</label>
          <input
            v-model="form.nomeObra"
            type="text"
            placeholder="Ex.: Residência Alphaville"
            required
          />

          <label>Cliente</label>
          <select v-model.number="form.idCliente" required>
            <option value="" disabled>Selecione um cliente</option>
            <option v-for="cliente in clientes" :key="cliente.id" :value="cliente.id">
              {{ cliente.nome }}
            </option>
          </select>

          <div v-if="perfil === 'ADM'">
            <label>Vendedor responsável</label>
            <select v-model.number="form.idVendedor" required>
              <option value="" disabled>Selecione um vendedor</option>
              <option v-for="vendedor in vendedores" :key="vendedor.id" :value="vendedor.id">
                {{ vendedor.email }}
              </option>
            </select>
          </div>

          <label>Status da obra</label>
          <select v-model="form.statusObra" required>
            <option value="" disabled>Selecione o status</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Concluída">Concluída</option>
            <option value="Pendente">Pendente</option>
          </select>

          <label>Endereço da obra</label>
          <input
            v-model="form.endereco"
            type="text"
            placeholder="Endereço completo da obra"
            required
          />

          <label>Valor da obra (R$)</label>
          <input
            v-model.number="form.valorObra"
            type="number"
            min="0"
            step="0.01"
            placeholder="Ex.: 15000,00"
            required
          />

          <label>Observações gerais</label>
          <textarea
            v-model="form.obsGerais"
            placeholder="Observações sobre a obra..."
            rows="4"
          ></textarea>

          <div class="modal-acoes">
            <button type="button" class="btn-cancelar" @click="fecharModal">
              Cancelar
            </button>

            <button type="submit" class="btn-principal" :disabled="salvando">
              {{ salvando ? 'Salvando...' : 'Salvar obra' }}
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
  name: 'ObrasView',

  data() {
    return {
      obras: [],
      clientes: [],
      vendedores: [],
      busca: '',
      filtroStatus: '',
      carregando: false,
      salvando: false,
      modalAberto: false,
      obraEditando: null,
      mensagem: '',
      tipoMensagem: '',
      perfil: '',
      form: {
        idCliente: '',
        idVendedor: '',
        nomeObra: '',
        statusObra: '',
        endereco: '',
        valorObra: 0,
        obsGerais: ''
      }
    }
  },

  computed: {
    podeCadastrar() {
      return this.perfil === 'ADM' || this.perfil === 'VENDEDOR'
    },

    podeEditar() {
      return this.podeCadastrar
    },

    statusDisponiveis() {
      return [...new Set(this.obras.map(o => o.statusObra).filter(Boolean))]
    },

    obrasFiltradas() {
      return this.obras.filter(obra => {
        const termo = this.busca.toLowerCase()

        const correspondeBusca =
          (obra.nomeObra || '').toLowerCase().includes(termo) ||
          (obra.endereco || '').toLowerCase().includes(termo) ||
          this.nomeCliente(obra.idCliente).toLowerCase().includes(termo)

        const correspondeStatus =
          !this.filtroStatus || obra.statusObra === this.filtroStatus

        return correspondeBusca && correspondeStatus
      })
    }
  },

  async mounted() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')
    this.perfil = (usuario.perfil || '').toUpperCase()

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
        const [resObras, resClientes] = await Promise.all([
          fetch(`${API_URL}/Obra`, { headers: this.cabecalho() }),
          fetch(`${API_URL}/Cliente`, { headers: this.cabecalho() })
        ])

        if (!resObras.ok || !resClientes.ok) {
          throw new Error('Não foi possível carregar as informações.')
        }

        this.obras = await resObras.json()
        this.clientes = await resClientes.json()

        if (this.perfil === 'ADM') {
          const resUsuarios = await fetch(`${API_URL}/Usuario`, {
            headers: this.cabecalho()
          })

          if (!resUsuarios.ok) {
            throw new Error('Não foi possível carregar os vendedores.')
          }

          const usuarios = await resUsuarios.json()

          this.vendedores = usuarios.filter(
            usuario => (usuario.perfil || '').trim().toUpperCase() === 'VENDEDOR'
          )
        }
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      } finally {
        this.carregando = false
      }
    },

    nomeCliente(id) {
      const cliente = this.clientes.find(c => c.id === id)
      return cliente ? cliente.nome : `Cliente #${id}`
    },

    abrirCadastro() {
      this.obraEditando = null
      this.limparFormulario()
      this.modalAberto = true
    },

    editarObra(obra) {
      this.obraEditando = obra.id

      this.form = {
        idCliente: obra.idCliente,
        idVendedor: obra.idVendedor,
        nomeObra: obra.nomeObra,
        statusObra: obra.statusObra,
        endereco: obra.endereco,
        valorObra: Number(obra.valorObra || 0),
        obsGerais: obra.obsGerais || ''
      }

      this.modalAberto = true
    },

    limparFormulario() {
      this.form = {
        idCliente: '',
        idVendedor: '',
        nomeObra: '',
        statusObra: '',
        endereco: '',
        valorObra: 0,
        obsGerais: ''
      }
    },

    fecharModal() {
      this.modalAberto = false
      this.obraEditando = null
      this.limparFormulario()
    },

    async salvarObra() {
      this.salvando = true

      try {
        const dados = {
          idCliente: Number(this.form.idCliente),
          idVendedor: Number(this.form.idVendedor || 0),
          nomeObra: this.form.nomeObra,
          statusObra: this.form.statusObra,
          endereco: this.form.endereco,
          valorObra: Number(this.form.valorObra),
          obsGerais: this.form.obsGerais || null
        }

        const url = this.obraEditando
          ? `${API_URL}/Obra/${this.obraEditando}`
          : `${API_URL}/Obra`

        const resposta = await fetch(url, {
          method: this.obraEditando ? 'PUT' : 'POST',
          headers: this.cabecalho(),
          body: JSON.stringify(dados)
        })

        if (!resposta.ok) {
          const erro = await resposta.text()
          throw new Error(erro || 'Erro ao salvar a obra.')
        }

        this.fecharModal()
        await this.carregarDados()
        this.mostrarMensagem('Obra salva com sucesso!', 'sucesso')
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      } finally {
        this.salvando = false
      }
    },

    async gerarPdf(id) {
      try {
        const resposta = await fetch(`${API_URL}/Obra/${id}/pdf`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })

        if (!resposta.ok) {
          throw new Error(await resposta.text() || 'Erro ao gerar PDF.')
        }

        const arquivo = await resposta.blob()
        const url = window.URL.createObjectURL(arquivo)
        const link = document.createElement('a')

        link.href = url
        link.download = `Obra-${id}.pdf`
        document.body.appendChild(link)
        link.click()
        link.remove()

        window.URL.revokeObjectURL(url)
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      }
    },

    async excluirObra(id) {
      if (!confirm('Tem certeza que deseja excluir esta obra?')) return

      try {
        const resposta = await fetch(`${API_URL}/Obra/${id}`, {
          method: 'DELETE',
          headers: this.cabecalho()
        })

        if (!resposta.ok) {
          throw new Error(await resposta.text() || 'Erro ao excluir a obra.')
        }

        await this.carregarDados()
        this.mostrarMensagem('Obra excluída com sucesso!', 'sucesso')
      } catch (erro) {
        this.mostrarMensagem(erro.message, 'erro')
      }
    },

    formatarValor(valor) {
      return Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      })
    },

    classeStatus(status) {
      const valor = (status || '').toLowerCase()

      if (valor.includes('conclu')) return 'concluida'
      if (valor.includes('pend')) return 'pendente'
      return 'andamento'
    },

    mostrarMensagem(texto, tipo) {
      this.mensagem = texto
      this.tipoMensagem = tipo
    }
  }
}
</script>

<style scoped>
.pagina-obras {
  padding: 32px;
  color: #263244;
  font-family: var(--font-sans);
}

.pagina-obras button,
.pagina-obras input,
.pagina-obras select,
.pagina-obras textarea {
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

.topo p,
.modal-topo p {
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
  min-width: 650px;
}

th,
td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #edf0f4;
}

th {
  color: #667085;
  background: #f8f9fb;
  font-size: var(--text-sm);
}

td {
  font-size: var(--text-base);
}

.status {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: var(--text-sm);
  font-weight: 600;
}

.andamento {
  background: #e8f1ff;
  color: #245b9e;
}

.concluida {
  background: #e5f6eb;
  color: #267344;
}

.pendente {
  background: #fff2df;
  color: #986019;
}

.acoes {
  white-space: nowrap;
}

.btn-editar,
.btn-excluir,
.btn-pdf {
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

.btn-pdf {
  background: #e5f6eb;
  color: #267344;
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

  .pagina-obras {
    padding: 18px;
  }

  .topo {
    align-items: flex-start;
    flex-direction: column;
  }

  .filtros {
    flex-direction: column;
  }

  .modal {
    padding: 20px;
  }
}
</style>
