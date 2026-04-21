// ============================================================
//  AKÁSSIO AUTO CENTER
//  js/modules.js — Dashboard, Caixa, Vendas
// ============================================================

/* ─── DASHBOARD ─────────────────────────────────────────── */
const Dashboard = {
  render() {
    const { vendas, estoque, caixa } = APP.data;

    const totalVendas   = vendas.reduce((s, v) => s + v.total, 0);
    const totalMovs     = caixa.movimentos;
    const totalEntradas = totalMovs.filter(m => m.tipo === 'entrada').reduce((s,m) => s+m.valor, 0);
    const totalSaidas   = totalMovs.filter(m => m.tipo === 'saida').reduce((s,m) => s+m.valor, 0);
    const saldoCaixa    = totalEntradas - totalSaidas;
    const itensAlerta   = estoque.filter(i => i.quantidade <= i.min).length;

    document.getElementById('kpi-vendas').textContent      = Utils.formatMoney(totalVendas);
    document.getElementById('kpi-caixa').textContent       = Utils.formatMoney(saldoCaixa);
    document.getElementById('kpi-estoque').textContent     = estoque.length + ' itens';
    document.getElementById('kpi-alerta').textContent      = itensAlerta + ' itens';

    // Últimas vendas
    const tbody = document.getElementById('dash-vendas-list');
    tbody.innerHTML = [...vendas].reverse().slice(0, 5).map(v => `
      <tr>
        <td class="bold">#${String(v.id).padStart(3,'0')}</td>
        <td>${Utils.escapeHtml(v.cliente)}</td>
        <td>${Utils.formatDate(v.data)}</td>
        <td class="bold text-accent">${Utils.formatMoney(v.total)}</td>
        <td>${v.formaPagamento}</td>
        <td><span class="badge badge-green">${v.status}</span></td>
      </tr>
    `).join('');

    // Alertas de estoque
    const alertList = document.getElementById('dash-alert-list');
    const alerts = estoque.filter(i => i.quantidade <= i.min);
    alertList.innerHTML = alerts.length
      ? alerts.map(i => `
          <div class="flow-entry">
            <div>
              <div class="flow-desc bold">${Utils.escapeHtml(i.nome)}</div>
              <div class="text-muted" style="font-size:11px">${i.codigo}</div>
            </div>
            <span class="badge ${i.quantidade === 0 ? 'badge-red' : 'badge-yellow'}">
              ${i.quantidade} ${i.unidade}
            </span>
          </div>
        `).join('')
      : '<div style="color:var(--text-muted);font-size:13px;padding:8px 0">✅ Todos os itens em nível adequado</div>';
  }
};

/* ─── CAIXA ─────────────────────────────────────────────── */
const Caixa = {
  calcExpr: '',
  calcValue: '0',

  render() {
    this.updateDisplay();
    this.renderMovimentos();
    this.updateTotais();
  },

  updateDisplay() {
    const disp = document.getElementById('calc-display');
    if (disp) disp.textContent = this.calcValue;
  },

  calcPress(val) {
    if (val === 'C') {
      this.calcExpr = '';
      this.calcValue = '0';
    } else if (val === '⌫') {
      this.calcExpr = this.calcExpr.slice(0, -1);
      this.calcValue = this.calcExpr || '0';
    } else if (val === '=') {
      try {
        const expr = this.calcExpr.replace(/×/g, '*').replace(/÷/g, '/');
        const result = Function('"use strict"; return (' + expr + ')')();
        this.calcValue = isFinite(result) ? String(parseFloat(result.toFixed(4))) : 'Erro';
        this.calcExpr  = this.calcValue;
      } catch { this.calcValue = 'Erro'; }
    } else if (val === '%') {
      try {
        const expr = this.calcExpr.replace(/×/g, '*').replace(/÷/g, '/');
        const result = Function('"use strict"; return (' + expr + ')')();
        this.calcValue = String(parseFloat((result / 100).toFixed(6)));
        this.calcExpr  = this.calcValue;
      } catch { this.calcValue = 'Erro'; }
    } else {
      if (this.calcValue === '0' && '0123456789'.includes(val)) {
        this.calcExpr = val;
      } else {
        this.calcExpr += val;
      }
      this.calcValue = this.calcExpr;
    }
    this.updateDisplay();
  },

  registrarMovimento(tipo) {
    const descEl  = document.getElementById('caixa-desc');
    const valEl   = document.getElementById('caixa-valor');
    const desc    = descEl.value.trim();
    const valor   = parseFloat(valEl.value);

    if (!desc) { Utils.toast('Informe a descrição', 'error'); return; }
    if (!valor || valor <= 0) { Utils.toast('Informe um valor válido', 'error'); return; }

    const mov = {
      id: Utils.nextId(APP.data.caixa.movimentos),
      tipo, descricao: desc, valor,
      data: Utils.nowISO(),
      usuario: APP.currentUser.nome
    };

    APP.data.caixa.movimentos.push(mov);
    descEl.value = '';
    valEl.value = '';
    Utils.toast(tipo === 'entrada' ? '✅ Entrada registrada!' : '✅ Saída registrada!', 'success');
    this.renderMovimentos();
    this.updateTotais();
    Dashboard.render();
  },

  usarCalc() {
    const val = parseFloat(this.calcValue);
    if (isFinite(val) && val > 0) {
      document.getElementById('caixa-valor').value = val.toFixed(2);
      Utils.toast('Valor transferido para o campo ✓');
    }
  },

  updateTotais() {
    const movs = APP.data.caixa.movimentos;
    const entradas = movs.filter(m => m.tipo === 'entrada').reduce((s,m) => s+m.valor, 0);
    const saidas   = movs.filter(m => m.tipo === 'saida').reduce((s,m) => s+m.valor, 0);
    const saldo    = entradas - saidas;

    document.getElementById('caixa-total-entrada').textContent = Utils.formatMoney(entradas);
    document.getElementById('caixa-total-saida').textContent   = Utils.formatMoney(saidas);
    document.getElementById('caixa-saldo').textContent         = Utils.formatMoney(saldo);
    const saldoEl = document.getElementById('caixa-saldo');
    saldoEl.style.color = saldo >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  },

  renderMovimentos() {
    const list = document.getElementById('caixa-movimentos');
    const movs = [...APP.data.caixa.movimentos].reverse().slice(0, 20);
    list.innerHTML = movs.map(m => `
      <div class="flow-entry">
        <div>
          <div class="flow-desc bold">${Utils.escapeHtml(m.descricao)}</div>
          <div style="font-size:11px;color:var(--text-muted)">${Utils.formatDateTime(m.data)} • ${m.usuario}</div>
        </div>
        <span class="flow-val ${m.tipo}">
          ${m.tipo === 'entrada' ? '+' : '-'}${Utils.formatMoney(m.valor)}
        </span>
      </div>
    `).join('') || '<div style="color:var(--text-muted);font-size:13px">Nenhum movimento.</div>';
  }
};

/* ─── VENDAS ─────────────────────────────────────────────── */
const Vendas = {
  carrinho: [],
  filtro: '',

  render() {
    this.renderTabela();
  },

  renderTabela() {
    const vendas = APP.data.vendas.filter(v =>
      v.cliente.toLowerCase().includes(this.filtro.toLowerCase()) ||
      String(v.id).includes(this.filtro)
    );

    const tbody = document.getElementById('vendas-tbody');
    tbody.innerHTML = [...vendas].reverse().map(v => `
      <tr>
        <td class="bold mono">#${String(v.id).padStart(3,'0')}</td>
        <td class="bold">${Utils.escapeHtml(v.cliente)}</td>
        <td>${Utils.formatDate(v.data)}</td>
        <td>${v.itens.length} item(s)</td>
        <td class="bold text-accent">${Utils.formatMoney(v.total)}</td>
        <td>${v.formaPagamento}</td>
        <td><span class="badge badge-green">${v.status}</span></td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="Vendas.verDetalhes(${v.id})">👁 Ver</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:32px">Nenhuma venda encontrada.</td></tr>';
  },

  abrirNovaVenda() {
    this.carrinho = [];
    document.getElementById('venda-cliente').value = '';
    document.getElementById('venda-pagamento').value = 'Dinheiro';
    this.renderCarrinho();
    document.getElementById('modal-nova-venda').classList.add('open');
  },

  adicionarItem() {
    const sel = document.getElementById('venda-item-sel');
    const qty = parseInt(document.getElementById('venda-item-qty').value) || 1;
    const id  = parseInt(sel.value);
    if (!id) { Utils.toast('Selecione um item', 'error'); return; }
    const item = APP.data.estoque.find(i => i.id === id);
    if (!item) return;
    if (qty > item.quantidade) { Utils.toast('Estoque insuficiente', 'error'); return; }
    const exist = this.carrinho.find(c => c.id === id);
    if (exist) { exist.qty += qty; }
    else { this.carrinho.push({ id: item.id, nome: item.nome, qty, preco: item.preco }); }
    this.renderCarrinho();
    sel.value = '';
    document.getElementById('venda-item-qty').value = 1;
  },

  removerItem(id) {
    this.carrinho = this.carrinho.filter(c => c.id !== id);
    this.renderCarrinho();
  },

  renderCarrinho() {
    const tbody = document.getElementById('carrinho-tbody');
    const total = this.carrinho.reduce((s, c) => s + c.qty * c.preco, 0);
    tbody.innerHTML = this.carrinho.map(c => `
      <tr>
        <td class="bold">${Utils.escapeHtml(c.nome)}</td>
        <td class="mono">${c.qty}</td>
        <td class="mono">${Utils.formatMoney(c.preco)}</td>
        <td class="bold text-accent mono">${Utils.formatMoney(c.qty * c.preco)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="Vendas.removerItem(${c.id})">✕</button></td>
      </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:16px">Carrinho vazio</td></tr>';
    document.getElementById('carrinho-total').textContent = Utils.formatMoney(total);
  },

  finalizarVenda() {
    const cliente = document.getElementById('venda-cliente').value.trim();
    const pagamento = document.getElementById('venda-pagamento').value;
    if (!cliente) { Utils.toast('Informe o nome do cliente', 'error'); return; }
    if (!this.carrinho.length) { Utils.toast('Adicione itens ao carrinho', 'error'); return; }

    const total = this.carrinho.reduce((s, c) => s + c.qty * c.preco, 0);

    // Baixa estoque
    this.carrinho.forEach(c => {
      const item = APP.data.estoque.find(i => i.id === c.id);
      if (item) item.quantidade -= c.qty;
    });

    // Registra venda
    const venda = {
      id: Utils.nextId(APP.data.vendas),
      data: new Date().toISOString().split('T')[0],
      cliente, itens: [...this.carrinho], total, formaPagamento: pagamento, status: 'Concluída'
    };
    APP.data.vendas.push(venda);

    // Caixa
    APP.data.caixa.movimentos.push({
      id: Utils.nextId(APP.data.caixa.movimentos),
      tipo: 'entrada',
      descricao: `Venda #${String(venda.id).padStart(3,'0')} — ${cliente}`,
      valor: total,
      data: Utils.nowISO(),
      usuario: APP.currentUser.nome
    });

    document.getElementById('modal-nova-venda').classList.remove('open');
    Utils.toast(`✅ Venda #${String(venda.id).padStart(3,'0')} finalizada — ${Utils.formatMoney(total)}`, 'success');
    this.render();
    Dashboard.render();
  },

  verDetalhes(id) {
    const v = APP.data.vendas.find(v => v.id === id);
    if (!v) return;
    const body = document.getElementById('modal-detalhes-body');
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
        <div><div class="text-muted" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">Venda</div><div class="bold mono">#${String(v.id).padStart(3,'0')}</div></div>
        <div><div class="text-muted" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">Data</div><div class="bold">${Utils.formatDate(v.data)}</div></div>
        <div><div class="text-muted" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">Cliente</div><div class="bold">${Utils.escapeHtml(v.cliente)}</div></div>
        <div><div class="text-muted" style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">Pagamento</div><div class="bold">${v.formaPagamento}</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Item</th><th>Qtd</th><th>Unit.</th><th>Total</th></tr></thead>
          <tbody>
            ${v.itens.map(i => `<tr><td class="bold">${Utils.escapeHtml(i.nome)}</td><td class="mono">${i.qty}</td><td class="mono">${Utils.formatMoney(i.preco)}</td><td class="bold text-accent mono">${Utils.formatMoney(i.qty*i.preco)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div style="text-align:right;margin-top:16px;font-family:'Rajdhani',sans-serif;font-size:22px;font-weight:700;color:var(--accent)">
        Total: ${Utils.formatMoney(v.total)}
      </div>
    `;
    document.getElementById('modal-detalhes').classList.add('open');
  }
};
