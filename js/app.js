// ============================================================
//  AKASSIO AUTO CENTER - Sistema de Vendas
//  js/app.js - Core: State, Auth, Navigation, Data
// ============================================================

'use strict';

/* --- ESTADO GLOBAL ---------------------------------------- */
const APP = {
  currentUser: null,
  currentPage: 'dashboard',

  data: {
    usuarios: [
      { id: 1, nome: 'Administrador', usuario: 'admin', senha: 'admin123', perfil: 'Administrador', ativo: true }
    ],

    fornecedores: [],

    estoque: [],

    vendas: [],

    caixa: {
      saldoInicial: 0,
      movimentos: []
    }
  }
};

/* --- UTILITARIOS ------------------------------------------ */
const Utils = {
  formatMoney: (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
  formatDate: (d) => new Date(d).toLocaleDateString('pt-BR'),
  formatDateTime: (d) => new Date(d).toLocaleString('pt-BR'),
  nextId: (arr) => arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1,
  escapeHtml: (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),

  toast(msg, type) {
    type = type || 'success';
    const c = document.querySelector('.toast-container');
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  },

  confirm(msg) { return window.confirm(msg); },

  nowISO() { return new Date().toISOString(); }
};

/* --- AUTENTICACAO ----------------------------------------- */
const Auth = {
  login(usuario, senha) {
    const u = APP.data.usuarios.find(function(u) {
      return u.usuario === usuario && u.senha === senha && u.ativo;
    });
    if (u) { APP.currentUser = u; return true; }
    return false;
  },
  logout() {
    APP.currentUser = null;
    document.getElementById('app').classList.remove('visible');
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('login-error').textContent = '';
    document.getElementById('login-usuario').value = '';
    document.getElementById('login-senha').value = '';
  }
};

/* --- NAVEGACAO -------------------------------------------- */
const Nav = {
  go(page) {
    APP.currentPage = page;

    document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
    document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });

    const pageEl = document.getElementById('page-' + page);
    if (pageEl) {
      pageEl.classList.add('active');
      pageEl.querySelectorAll('.btn-primary, .btn-outline, .btn-danger, .btn-success').forEach(function(btn, i) {
        btn.style.animation = 'none';
        btn.style.opacity = '0';
        requestAnimationFrame(function() {
          btn.style.animation = 'slideInRight 0.4s ease ' + (0.1 + i * 0.07) + 's forwards';
        });
      });
    }

    const navEl = document.querySelector('.nav-item[data-page="' + page + '"]');
    if (navEl) navEl.classList.add('active');

    const titles = {
      dashboard:    ['Dashboard',    'Visao geral do sistema'],
      caixa:        ['Caixa Livre',  'Controle de entrada e saida'],
      vendas:       ['Vendas',       'Registro de vendas e pedidos'],
      estoque:      ['Estoque',      'Controle de itens'],
      fornecedores: ['Fornecedores', 'Cadastro de fornecedores'],
      usuarios:     ['Usuarios',     'Gerenciamento de acesso']
    };

    const info = titles[page] || [page, ''];
    document.querySelector('.topbar-left h2').textContent = info[0];
    document.querySelector('.topbar-left p').textContent  = info[1];

    if (page === 'dashboard')    Dashboard.render();
    if (page === 'caixa')        Caixa.render();
    if (page === 'estoque')      Estoque.render();
    if (page === 'fornecedores') Fornecedores.render();
    if (page === 'vendas')       Vendas.render();
    if (page === 'usuarios')     Usuarios.render();
  }
};

/* --- RELOGIO ---------------------------------------------- */
function startClock() {
  const el = document.getElementById('topbar-clock');
  if (!el) return;
  const tick = function() { el.textContent = new Date().toLocaleString('pt-BR'); };
  tick();
  setInterval(tick, 1000);
}

/* --- BOOTSTRAP -------------------------------------------- */
document.addEventListener('DOMContentLoaded', function() {

  document.getElementById('btn-login').addEventListener('click', function() {
    const u = document.getElementById('login-usuario').value.trim();
    const s = document.getElementById('login-senha').value;
    if (Auth.login(u, s)) {
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('app').classList.add('visible');
      document.querySelector('.u-name').textContent      = APP.currentUser.nome;
      document.querySelector('.u-role').textContent      = APP.currentUser.perfil;
      document.querySelector('.user-avatar').textContent = APP.currentUser.nome.charAt(0).toUpperCase();
      startClock();
      Nav.go('dashboard');
    } else {
      document.getElementById('login-error').textContent = 'Usuario ou senha incorretos.';
    }
  });

  document.getElementById('login-senha').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') document.getElementById('btn-login').click();
  });

  document.querySelectorAll('.nav-item[data-page]').forEach(function(el) {
    el.addEventListener('click', function() { Nav.go(el.dataset.page); });
  });

  document.getElementById('btn-logout').addEventListener('click', Auth.logout);
});
