document.addEventListener('DOMContentLoaded', () => {
    navegarPara('dashboard');
    inicializarEventos();
});


function inicializarEventos() {
    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navegarPara(link.dataset.page);
        });
    });

    document.getElementById('btn-novo-chamado').addEventListener('click', abrirModalNovoChamado);
    document.getElementById('form-chamado').addEventListener('submit', salvarChamado);
    document.getElementById('form-resolucao').addEventListener('submit', salvarResolucao);
    document.getElementById('form-usuario').addEventListener('submit', salvarUsuario);
    document.getElementById('filtro-status').addEventListener('change', carregarChamados);
    document.getElementById('filtro-prioridade').addEventListener('change', carregarChamados);

    let buscaTimeout;
    document.getElementById('campo-busca').addEventListener('input', () => {
        clearTimeout(buscaTimeout);
        buscaTimeout = setTimeout(carregarChamados, 300);
    });

    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) fecharModal(modal.id);
        });
    });
}


function navegarPara(pagina) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section-${pagina}`).classList.add('active');

    document.querySelectorAll('[data-page]').forEach(link => {
        link.classList.toggle('active', link.dataset.page === pagina);
    });

    const acoes = {
        'dashboard': carregarDashboard,
        'chamados': carregarChamados,
        'usuarios': carregarUsuarios,
        'sla': carregarSla
    };

    if (acoes[pagina]) acoes[pagina]();
}


async function carregarUsuarios() {
    try {
        const usuarios = await api.usuarios.listar();
        renderizarUsuarios(usuarios);
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function renderizarUsuarios(usuarios) {
    const container = document.getElementById('lista-usuarios');

    if (usuarios.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>Nenhum usuário cadastrado</p>
            </div>`;
        return;
    }

    container.innerHTML = usuarios.map(u => `
        <div class="user-card">
            <div class="user-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="user-info">
                <h4>${u.nome}</h4>
                <p>${u.email}</p>
            </div>
        </div>
    `).join('');
}


async function salvarUsuario(event) {
    event.preventDefault();

    const nome = document.getElementById('campo-nome-usuario').value.trim();
    const email = document.getElementById('campo-email-usuario').value.trim();

    if (!nome || !email) {
        showToast('Preencha todos os campos', 'error');
        return;
    }

    try {
        await api.usuarios.criar({ nome, email });
        showToast('Usuário criado com sucesso', 'success');
        fecharModal('modal-novo-usuario');
        document.getElementById('form-usuario').reset();
        carregarUsuarios();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


async function carregarSla() {
    try {
        const configs = await api.sla.listar();
        renderizarSla(configs);
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function renderizarSla(configs) {
    const container = document.getElementById('lista-sla');

    const labels = {
        'critica': { nome: 'Crítica', icone: 'fa-bolt', cor: 'var(--danger)' },
        'alta': { nome: 'Alta', icone: 'fa-arrow-up', cor: 'var(--warning)' },
        'media': { nome: 'Média', icone: 'fa-equals', cor: 'var(--info)' },
        'baixa': { nome: 'Baixa', icone: 'fa-arrow-down', cor: 'var(--text-secondary)' }
    };

    container.innerHTML = configs.map(s => {
        const info = labels[s.prioridade] || {};
        return `
            <div class="sla-config-card">
                <div class="sla-config-icon" style="background-color: ${info.cor}15; color: ${info.cor}">
                    <i class="fas ${info.icone}"></i>
                </div>
                <div class="sla-config-info">
                    <h4>${info.nome}</h4>
                    <p>Prazo atual: <strong>${s.horas}h</strong></p>
                </div>
                <div class="sla-config-edit">
                    <input type="number" class="form-control sla-input" id="sla-${s.prioridade}"
                           value="${s.horas}" min="1" max="720">
                    <span class="sla-unit">horas</span>
                    <button class="btn btn-sm btn-primary" onclick="salvarSla('${s.prioridade}')">
                        <i class="fas fa-save"></i>
                    </button>
                </div>
            </div>`;
    }).join('');
}


async function salvarSla(prioridade) {
    const input = document.getElementById(`sla-${prioridade}`);
    const horas = parseInt(input.value);

    if (!horas || horas < 1) {
        showToast('O prazo deve ser no mínimo 1 hora', 'error');
        return;
    }

    try {
        await api.sla.atualizar(prioridade, horas);
        showToast('SLA atualizado com sucesso', 'success');
        carregarSla();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function abrirModal(id) {
    document.getElementById(id).classList.add('active');
}


function fecharModal(id) {
    document.getElementById(id).classList.remove('active');
}


function showToast(mensagem, tipo = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    toast.innerHTML = `
        <i class="fas fa-${tipo === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${mensagem}`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
