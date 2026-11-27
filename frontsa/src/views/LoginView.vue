
<template>
  <main class="login-page">
    <section class="image-side">
      <img src="/logo.png" alt="Fachada da S.A. Esquadrias" />
    </section>

    <section class="form-side">
      <div class="login-card">

        <div class="logo">
          <div class="logo-symbol">
            <img src="/logo2.png" alt="Logo S.A. Esquadrias" />
          </div>

          <h1>S.A - ESQUADRIAS DE ALUMÍNIO</h1>
          <p>Acesso ao sistema</p>
        </div>

        <form @submit.prevent="entrar">
          <div class="field">
            <label for="email">E-mail:</label>
            <input
              id="email"
              type="email"
              v-model="email"
              placeholder="Digite seu e-mail"
              autocomplete="username"
              required
            />
          </div>

          <div class="field">
            <label for="senha">Senha:</label>
            <input
              id="senha"
              type="password"
              v-model="senha"
              placeholder="Digite sua senha"
              autocomplete="current-password"
              required
            />
          </div>

          <label class="remember">
            <input type="checkbox" v-model="lembrar" />
            Lembrar e-mail neste terminal
          </label>

          <p v-if="erro" class="error-message">
            {{ erro }}
          </p>

          <button type="submit" :disabled="carregando">
            {{ carregando ? 'Entrando...' : 'Entrar ↪' }}
          </button>
        </form>

      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import API_URL from '../services/api'

const router = useRouter()

const email = ref('')
const senha = ref('')
const lembrar = ref(false)
const carregando = ref(false)
const erro = ref('')

onMounted(() => {
  const emailSalvo = localStorage.getItem('emailLembrado')

  if (emailSalvo) {
    email.value = emailSalvo
    lembrar.value = true
  }
})

async function entrar() {
  erro.value = ''
  carregando.value = true

  try {
    const resposta = await fetch(`${API_URL}/Usuario/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        senha: senha.value
      })
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(
        typeof dados === 'string'
          ? dados
          : 'E-mail ou senha incorretos.'
      )
    }

    localStorage.setItem('token', dados.token)
    localStorage.setItem('usuario', JSON.stringify(dados.usuario))

    if (lembrar.value) {
      localStorage.setItem('emailLembrado', email.value)
    } else {
      localStorage.removeItem('emailLembrado')
    }

    await router.push('/dashboard')

  } catch (error) {
    console.error('Erro no login:', error)

    erro.value = error.message.includes('Failed to fetch')
      ? 'Não foi possível conectar à API. Verifique se ela está funcionando.'
      : error.message

  } finally {
    carregando.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap');

* {
  box-sizing: border-box;
}

.login-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  background: var(--bg-surface);
  font-family: var(--font-sans);
}

.image-side {
  width: 56%;
  min-height: 100vh;
  overflow: hidden;
}

.image-side img {
  width: 100%;
  height: 100%;
  min-height: 100vh;
  display: block;
  object-fit: cover;
  object-position: center;
}

.form-side {
  width: 44%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #ffffff;
}

.login-card {
  width: 100%;
  max-width: 410px;
  padding: 38px 30px;
  border: 1px solid #e8edf3;
  border-radius: 13px;
  background: #ffffff;
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 13px;
  margin-bottom: 38px;
  text-align: center;
}

.logo-symbol {
  width: 90px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.logo-symbol img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo h1 {
  color: #14283c;
  font-size: var(--text-base);
  font-weight: 700;
  letter-spacing: 0.8px;
  line-height: 1.5;
}

.logo p {
  color: #7b8794;
  font-size: var(--text-sm);
  font-weight: 400;
}

.field {
  width: 100%;
  margin-bottom: 24px;
}

.field label {
  display: block;
  margin-bottom: 9px;
  color: #26384a;
  font-size: var(--text-sm);
  font-weight: 600;
}

.field input {
  width: 100%;
  padding: 13px 8px;
  border: none;
  border-bottom: 1px solid #dfe5eb;
  outline: none;
  color: #26384a;
  font-family: inherit;
  font-size: var(--text-base);
  transition: border-color 0.2s;
}

.field input:focus {
  border-bottom-color: #006b9f;
}

.field input::placeholder {
  color: #a5afb9;
}

.remember {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 22px 0;
  color: #687583;
  font-size: var(--text-xs);
  line-height: 1.5;
}

.remember input {
  accent-color: #006b9f;
}

.error-message {
  color: #c62828;
  font-size: var(--text-sm);
  margin: 0 0 15px;
  line-height: 1.5;
}

button {
  width: 100%;
  padding: 14px;
  background: #006b9f;
  color: #ffffff;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-family: inherit;
  font-size: var(--text-base);
  font-weight: 600;
  transition: background 0.2s;
}

button:hover {
  background: #00547e;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 1024px) {
  .image-side {
    width: 50%;
  }

  .form-side {
    width: 50%;
    padding: 25px;
  }

  .login-card {
    padding: 32px 24px;
  }
}

@media (max-width: 768px) {
  .login-page {
    flex-direction: column;
  }

  .image-side {
    width: 100%;
    min-height: 0;
    height: 35vh;
  }

  .image-side img {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: cover;
  }

  .form-side {
    width: 100%;
    min-height: 65vh;
    padding: 30px 20px;
  }

  .login-card {
    max-width: 450px;
    padding: 30px 25px;
  }

  .logo-symbol {
    width: 80px;
    height: 80px;
  }
}

@media (max-width: 480px) {
  .image-side {
    height: 27vh;
  }

  .form-side {
    min-height: 73vh;
    padding: 22px 16px;
    align-items: flex-start;
  }

  .login-card {
    max-width: 100%;
    padding: 25px 20px;
    border-radius: 10px;
  }

  .logo {
    margin-bottom: 30px;
    gap: 10px;
  }

  .logo-symbol {
    width: 70px;
    height: 70px;
  }

  .logo h1 {
    font-size: var(--text-sm);
    letter-spacing: 0.5px;
  }

  .field {
    margin-bottom: 20px;
  }

  .remember {
    font-size: var(--text-xs);
  }

  button {
    padding: 13px;
  }
}

@media (max-width: 360px) {
  .image-side {
    height: 23vh;
  }

  .form-side {
    padding: 18px 12px;
  }

  .login-card {
    padding: 22px 16px;
  }

  .logo h1 {
    font-size: var(--text-xs);
  }

  .field input {
    font-size: var(--text-sm);
  }
}
</style>
