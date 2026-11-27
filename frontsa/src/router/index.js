
import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import UsuariosView from '../views/UsuariosView.vue'
import ClientesView from '../views/ClientesView.vue'
import ObrasView from '../views/ObrasView.vue'
import MedicoesView from '../views/MedicoesView.vue'
import InstalacoesView from '../views/InstalacoesView.vue'

const routes = [
  {
    path: '/',
    name: 'login',
    component: LoginView
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { roles: ['ADM', 'Vendedor', 'Montador'] }
  },
  {
    path: '/usuarios',
    name: 'usuarios',
    component: UsuariosView,
    meta: { roles: ['ADM'] }
  },
  {
    path: '/clientes',
    name: 'clientes',
    component: ClientesView,
    meta: { roles: ['ADM', 'Vendedor'] }
  },
  {
    path: '/obras',
    name: 'obras',
    component: ObrasView,
    meta: { roles: ['ADM', 'Vendedor'] }
  },
  {
    path: '/medicoes',
    name: 'medicoes',
    component: MedicoesView,
    meta: { roles: ['ADM', 'Vendedor'] }
  },
  {
    path: '/instalacoes',
    name: 'instalacoes',
    component: InstalacoesView,
    meta: { roles: ['ADM', 'Montador'] }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const usuarioSalvo = localStorage.getItem('usuario')

  let usuario = null

  try {
    usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null
  } catch {
    usuario = null
  }

  if (!token || !usuario) {
    if (to.name !== 'login') {
      return { name: 'login' }
    }

    return true
  }

  if (to.name === 'login') {
    return { name: 'dashboard' }
  }

  const perfisPermitidos = to.meta.roles

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
