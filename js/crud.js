// ============================================================
//  AKÁSSIO AUTO CENTER
//  js/crud.js — Estoque, Fornecedores, Usuários
// ============================================================

/* ─── ESTOQUE ────────────────────────────────────────────── */
const Estoque = {
  filtro: '',
  editId: null,

  render() { this.renderTabela(); },

  renderTabela() {
    const items = APP.data.estoque.filter(i =>
      i.nome.toLowerCase().includes(this.filtro.toLowerCase()) ||
      i.codigo.toLowerCase().includes(this.filtro.toLowerCase()) ||
      i.categoria.toLowerCase().includes(this.filtro.toLowerCase())
    );

    const tbody = document.getElementById('estoque-tbody');
    tbody.innerHTML = items.map(i => {
      const status = i.quantidade === 0 ? ['badge-red', 'Sem Estoque']
                   : i.quantidade <= i.min ? ['badge-yellow', 'Baixo']
                   : ['badge-green', 'OK'];
      return `
        <tr>
          <td class="mono bold">${Utils.escapeHtml(i.codigo)}</td>
          <td class="bold">${Utils.escapeHtml(i.nome)}</td>
          <td>${Utils.escapeHtml(i.categoria)}</td>
          <td class="mono">${i.quantidade} ${i.unidade}</td>
          <td class="mono text-muted">${i.min}</td>
          <td class="mono">${Utils.formatMoney(i.custo)}</td>
          <td class="mono bold text-accent">${Utils.formatMoney(i.preco)}</td>
          <td><span class="badge ${status[0]}">${status[1]}</span></td>
          <td>
            <div style="display:flex;gap:6px">
              <button class="btn btn-outline btn-sm" onclick="Estoque.editar(${i.id})">✏️</button>
              <button class="btn btn-danger btn-sm" onclick="Estoque.excluir(${i.id})">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:32px">Nenhum item encontrado.</td></tr>';
  },

  abrirModal(id = null) {
    this.editId = id;
    const modal = document.getElementById('modal-estoque');
    const form  = document.getElementById('form-estoque');

    // Popular select de fornecedores
    const selForn = document.getElementById('item-fornecedor');
    selForn.innerHTML = '<option value="">Selecionar...</option>' +
      APP.data.fornecedores.map(f => `<option value="${f.id}">${Utils.escapeHtml(f.nome)}</option>`).join('');

    if (id) {
      const item = APP.data.estoque.find(i => i.id === id);
      if (!item) return;
      document.getElementById('item-codigo').value     = item.codigo;
      document.getElementById('item-nome').value       = item.nome;
      document.getElementById('item-categoria').value  = item.categoria;
      document.getElementById('item-unidade').value    = item.unidade;
      document.getElementById('item-quantidade').value = item.quantidade;
      document.getElementById('item-min').value        = item.min;
      document.getElementById('item-custo').value      = item.custo;
      document.getElementById('item-preco').value      = item.preco;
      selForn.value = item.fornecedorId || '';
      document.getElementById('modal-estoque-title').textContent = 'Editar Item';
    } else {
      form.reset();
      document.getElementById('modal-estoque-title').textContent = 'Novo Item';
    }
    modal.classList.add('open');
  },

  salvar() {
    const get = (id) => document.getElementById(id).value.trim();
    const codigo    = get('item-codigo');
    const nome      = get('item-nome');
    const categoria = get('item-categoria');
    const unidade   = get('item-unidade');
    const quantidade= parseFloat(get('item-quantidade'));
    const min       = parseFloat(get('item-min'));
    const custo     = parseFloat(get('item-custo'));
    const preco     = parseFloat(get('item-preco'));
    const fornId    = parseInt(document.getElementById('item-fornecedor').value) || null;

    if (!codigo || !nome || !categoria || isNaN(quantidade) || isNaN(preco)) {
      Utils.toast('Preencha os campos obrigatórios', 'error'); return;
    }

    if (this.editId) {
      const item = APP.data.estoque.find(i => i.id === this.editId);
      Object.assign(item, { codigo, nome, categoria, unidade, quantidade, min, custo, preco, fornecedorId: fornId });
      Utils.toast('✅ Item atualizado!');
    } else {
      APP.data.estoque.push({
        id: Utils.nextId(APP.data.estoque),
        codigo, nome, categoria, unidade, quantidade, min, custo, preco, fornecedorId: fornId
      });
      Utils.toast('✅ Item cadastrado!');
    }

    document.getElementById('modal-estoque').classList.remove('open');
    this.renderTabela();
  },

  editar(id) { this.abrirModal(id); },

  excluir(id) {
    if (!Utils.confirm('Excluir este item do estoque?')) return;
    APP.data.estoque = APP.data.estoque.filter(i => i.id !== id);
    Utils.toast('Item removido', 'error');
    this.renderTabela();
  }
};

/* ─── FORNECEDORES ───────────────────────────────────────── */
const Fornecedores = {
  filtro: '',
  editId: null,

  render() { this.renderTabela(); },

  renderTabela() {
    const lista = APP.data.fornecedores.filter(f =>
      f.nome.toLowerCase().includes(this.filtro.toLowerCase()) ||
      f.contato.toLowerCase().includes(this.filtro.toLowerCase()) ||
      f.categoria.toLowerCase().includes(this.filtro.toLowerCase())
    );

    const tbody = document.getElementById('forn-tbody');
    tbody.innerHTML = lista.map(f => `
      <tr>
        <td class="bold">${Utils.escapeHtml(f.nome)}</td>
        <td>${Utils.escapeHtml(f.contato)}</td>
        <td class="mono">${Utils.escapeHtml(f.telefone)}</td>
        <td>${Utils.escapeHtml(f.email)}</td>
        <td class="mono">${Utils.escapeHtml(f.cnpj)}</td>
        <td><span class="badge badge-blue">${Utils.escapeHtml(f.categoria)}</span></td>
        <td><span class="badge ${f.ativo ? 'badge-green' : 'badge-red'}">${f.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn btn-outline btn-sm" onclick="Fornecedores.editar(${f.id})">✏️</button>
            <button class="btn btn-danger btn-sm" onclick="Fornecedores.excluir(${f.id})">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:32px">Nenhum fornecedor.</td></tr>';
  },

  abrirModal(id = null) {
    this.editId = id;
    if (id) {
      const f = APP.data.fornecedores.find(f => f.id === id);
      if (!f) return;
      document.getElementById('forn-nome').value      = f.nome;
      document.getElementById('forn-contato').value   = f.contato;
      document.getElementById('forn-telefone').value  = f.telefone;
      document.getElementById('forn-email').value     = f.email;
      document.getElementById('forn-cnpj').value      = f.cnpj;
      document.getElementById('forn-categoria').value = f.categoria;
      document.getElementById('forn-ativo').value     = f.ativo ? '1' : '0';
      document.getElementById('modal-forn-title').textContent = 'Editar Fornecedor';
    } else {
      document.getElementById('form-fornecedor').reset();
      document.getElementById('modal-forn-title').textContent = 'Novo Fornecedor';
    }
    document.getElementById('modal-fornecedor').classList.add('open');
  },

  salvar() {
    const get = (id) => document.getElementById(id).value.trim();
    const nome     = get('forn-nome');
    const contato  = get('forn-contato');
    const telefone = get('forn-telefone');
    const email    = get('forn-email');
    const cnpj     = get('forn-cnpj');
    const categoria= get('forn-categoria');
    const ativo    = document.getElementById('forn-ativo').value === '1';

    if (!nome || !contato) { Utils.toast('Preencha nome e contato', 'error'); return; }

    if (this.editId) {
      const f = APP.data.fornecedores.find(f => f.id === this.editId);
      Object.assign(f, { nome, contato, telefone, email, cnpj, categoria, ativo });
      Utils.toast('✅ Fornecedor atualizado!');
    } else {
      APP.data.fornecedores.push({
        id: Utils.nextId(APP.data.fornecedores),
        nome, contato, telefone, email, cnpj, categoria, ativo
      });
      Utils.toast('✅ Fornecedor cadastrado!');
    }

    document.getElementById('modal-fornecedor').classList.remove('open');
    this.renderTabela();
  },

  editar(id) { this.abrirModal(id); },

  excluir(id) {
    if (!Utils.confirm('Excluir este fornecedor?')) return;
    APP.data.fornecedores = APP.data.fornecedores.filter(f => f.id !== id);
    Utils.toast('Fornecedor removido', 'error');
    this.renderTabela();
  }
};

/* ─── USUÁRIOS ───────────────────────────────────────────── */
const Usuarios = {
  editId: null,

  render() { this.renderTabela(); },

  renderTabela() {
    const tbody = document.getElementById('usuarios-tbody');
    tbody.innerHTML = APP.data.usuarios.map(u => `
      <tr>
        <td class="bold">${Utils.escapeHtml(u.nome)}</td>
        <td class="mono">${Utils.escapeHtml(u.usuario)}</td>
        <td><span class="badge ${u.perfil === 'Administrador' ? 'badge-yellow' : 'badge-blue'}">${u.perfil}</span></td>
        <td><span class="badge ${u.ativo ? 'badge-green' : 'badge-red'}">${u.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn btn-outline btn-sm" onclick="Usuarios.editar(${u.id})">✏️</button>
            ${u.id !== 1 ? `<button class="btn btn-danger btn-sm" onclick="Usuarios.excluir(${u.id})">🗑️</button>` : ''}
          </div>
        </td>
      </tr>
    `).join('');
  },

  abrirModal(id = null) {
    this.editId = id;
    if (id) {
      const u = APP.data.usuarios.find(u => u.id === id);
      if (!u) return;
      document.getElementById('usr-nome').value    = u.nome;
      document.getElementById('usr-usuario').value = u.usuario;
      document.getElementById('usr-senha').value   = '';
      document.getElementById('usr-perfil').value  = u.perfil;
      document.getElementById('usr-ativo').value   = u.ativo ? '1' : '0';
      document.getElementById('modal-usr-title').textContent = 'Editar Usuário';
    } else {
      document.getElementById('form-usuario').reset();
      document.getElementById('modal-usr-title').textContent = 'Novo Usuário';
    }
    document.getElementById('modal-usuario').classList.add('open');
  },

  salvar() {
    const get = (id) => document.getElementById(id).value.trim();
    const nome    = get('usr-nome');
    const usuario = get('usr-usuario');
    const senha   = get('usr-senha');
    const perfil  = get('usr-perfil');
    const ativo   = document.getElementById('usr-ativo').value === '1';

    if (!nome || !usuario) { Utils.toast('Preencha nome e usuário', 'error'); return; }

    if (this.editId) {
      const u = APP.data.usuarios.find(u => u.id === this.editId);
      u.nome = nome; u.usuario = usuario; u.perfil = perfil; u.ativo = ativo;
      if (senha) u.senha = senha;
      Utils.toast('✅ Usuário atualizado!');
    } else {
      if (!senha) { Utils.toast('Defina uma senha', 'error'); return; }
      const existe = APP.data.usuarios.find(u => u.usuario === usuario);
      if (existe) { Utils.toast('Usuário já existe', 'error'); return; }
      APP.data.usuarios.push({
        id: Utils.nextId(APP.data.usuarios), nome, usuario, senha, perfil, ativo
      });
      Utils.toast('✅ Usuário criado!');
    }

    document.getElementById('modal-usuario').classList.remove('open');
    this.renderTabela();
  },

  editar(id) { this.abrirModal(id); },

  excluir(id) {
    if (id === 1) { Utils.toast('Admin não pode ser removido', 'error'); return; }
    if (!Utils.confirm('Excluir este usuário?')) return;
    APP.data.usuarios = APP.data.usuarios.filter(u => u.id !== id);
    Utils.toast('Usuário removido', 'error');
    this.renderTabela();
  }
};
