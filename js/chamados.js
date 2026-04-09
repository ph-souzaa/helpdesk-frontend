const ITENS_POR_PAGINA = 5;
let paginaAtual = 1;
let chamadosCache = [];


async function carregarChamados() {
    try {
        const status = document.getElementById('filtro-status').value;
        const prioridade = document.getElementById('filtro-prioridade').value;
        const busca = document.getElementById('campo-busca').value.trim();
        chamadosCache = await api.chamados.listar({ status, prioridade, busca });

        paginaAtual = 1;
        renderizarPagina();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function renderizarPagina() {
    const totalPaginas = Math.ceil(chamadosCache.length / ITENS_POR_PAGINA) || 1;
    if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    const paginados = chamadosCache.slice(inicio, inicio + ITENS_POR_PAGINA);

    renderizarTabelaChamados(paginados);
    renderizarPaginacao(totalPaginas);
}


function renderizarTabelaChamados(chamados) {
    const tbody = document.getElementById('tabela-chamados');

    if (chamadosCache.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>Nenhum chamado encontrado</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = chamados.map(c => `
        <tr class="clickable-row" onclick="abrirDetalhe(${c.id})">
            <td><strong>#${c.id}</strong></td>
            <td>${c.titulo}</td>
            <td><span class="badge badge-${c.status}">${formatarStatus(c.status)}</span></td>
            <td><span class="badge badge-${c.prioridade}">${formatarPrioridade(c.prioridade)}</span></td>
            <td>${c.categoria_nome}</td>
            <td>${renderizarSlaTabela(c)}</td>
            <td>${formatarData(c.created_at)}</td>
        </tr>
    `).join('');
}


function renderizarPaginacao(totalPaginas) {
    const container = document.getElementById('paginacao');

    if (chamadosCache.length <= ITENS_POR_PAGINA) {
        container.innerHTML = '';
        return;
    }

    let html = `
        <button class="btn btn-sm btn-outline" onclick="irParaPagina(${paginaAtual - 1})" ${paginaAtual === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>`;

    for (let i = 1; i <= totalPaginas; i++) {
        html += `<button class="btn btn-sm ${i === paginaAtual ? 'btn-primary' : 'btn-outline'}" onclick="irParaPagina(${i})">${i}</button>`;
    }

    html += `
        <button class="btn btn-sm btn-outline" onclick="irParaPagina(${paginaAtual + 1})" ${paginaAtual === totalPaginas ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>`;

    container.innerHTML = `<span class="pagination-info">${chamadosCache.length} chamado(s)</span>` + html;
}


function irParaPagina(pagina) {
    const totalPaginas = Math.ceil(chamadosCache.length / ITENS_POR_PAGINA);
    if (pagina < 1 || pagina > totalPaginas) return;
    paginaAtual = pagina;
    renderizarPagina();
}


function calcularSla(chamado) {
    if (!chamado.sla_horas) return null;

    const agora = chamado.status === 'resolvido' && chamado.resolved_at
        ? new Date(chamado.resolved_at)
        : new Date();

    const criado = new Date(chamado.created_at);
    const horasDecorridas = (agora - criado) / (1000 * 60 * 60);
    const slaHoras = chamado.sla_horas;
    const percentual = (horasDecorridas / slaHoras) * 100;

    let status;
    if (chamado.status === 'resolvido') {
        status = horasDecorridas <= slaHoras ? 'dentro' : 'estourado';
    } else if (percentual >= 100) {
        status = 'estourado';
    } else if (percentual >= 75) {
        status = 'atencao';
    } else {
        status = 'dentro';
    }

    const horasRestantes = slaHoras - horasDecorridas;

    return {
        slaHoras,
        horasDecorridas: Math.round(horasDecorridas * 10) / 10,
        percentual: Math.min(Math.round(percentual), 100),
        status,
        horasRestantes: Math.round(horasRestantes * 10) / 10
    };
}


function renderizarSlaTabela(chamado) {
    const sla = calcularSla(chamado);
    if (!sla) return '-';

    const icones = {
        'dentro': '<i class="fas fa-check-circle"></i>',
        'atencao': '<i class="fas fa-exclamation-triangle"></i>',
        'estourado': '<i class="fas fa-times-circle"></i>'
    };

    return `<span class="sla-badge sla-${sla.status}">${icones[sla.status]} ${sla.slaHoras}h</span>`;
}


function renderizarSlaDetalhe(chamado) {
    const sla = calcularSla(chamado);
    if (!sla) return '';

    const labels = {
        'dentro': 'Dentro do SLA',
        'atencao': 'SLA em risco',
        'estourado': 'SLA estourado'
    };

    let tempoTexto;
    if (chamado.status === 'resolvido') {
        tempoTexto = `Resolvido em ${formatarHoras(sla.horasDecorridas)} de ${sla.slaHoras}h`;
    } else if (sla.status === 'estourado') {
        tempoTexto = `Excedido em ${formatarHoras(Math.abs(sla.horasRestantes))}`;
    } else {
        tempoTexto = `${formatarHoras(sla.horasRestantes)} restantes de ${sla.slaHoras}h`;
    }

    return `
        <div class="sla-detail sla-detail-${sla.status}">
            <div class="sla-detail-header">
                <span class="sla-badge sla-${sla.status}">
                    <i class="fas fa-clock"></i> ${labels[sla.status]}
                </span>
                <span class="sla-time">${tempoTexto}</span>
            </div>
            <div class="sla-progress-bg">
                <div class="sla-progress-fill sla-fill-${sla.status}" style="width: ${sla.percentual}%"></div>
            </div>
        </div>`;
}


function formatarHoras(horas) {
    if (horas < 1) return `${Math.round(horas * 60)}min`;
    if (horas < 24) return `${Math.round(horas * 10) / 10}h`;
    const dias = Math.floor(horas / 24);
    const hrs = Math.round(horas % 24);
    return `${dias}d ${hrs}h`;
}


async function abrirDetalhe(id) {
    try {
        const chamado = await api.chamados.buscar(id);
        renderizarDetalhe(chamado);
        abrirModal('modal-detalhe');
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function renderizarDetalhe(chamado) {
    const container = document.getElementById('detalhe-chamado');

    const resolucaoHtml = chamado.resolucao ? `
        <div class="detail-resolucao">
            <label><i class="fas fa-wrench"></i> Resolução</label>
            <p>${chamado.resolucao}</p>
            ${chamado.resolved_at ? `<small>Resolvido em ${formatarData(chamado.resolved_at)}</small>` : ''}
        </div>` : '';

    container.innerHTML = `
        ${renderizarSlaDetalhe(chamado)}
        <div class="detail-grid">
            <div class="detail-item">
                <label>ID</label>
                <span>#${chamado.id}</span>
            </div>
            <div class="detail-item">
                <label>Status</label>
                <span class="badge badge-${chamado.status}">${formatarStatus(chamado.status)}</span>
            </div>
            <div class="detail-item">
                <label>Prioridade</label>
                <span class="badge badge-${chamado.prioridade}">${formatarPrioridade(chamado.prioridade)}</span>
            </div>
            <div class="detail-item">
                <label>Categoria</label>
                <span>${chamado.categoria_nome}</span>
            </div>
            <div class="detail-item">
                <label>Criado por</label>
                <span>${chamado.usuario_nome}</span>
            </div>
            <div class="detail-item">
                <label>Criado em</label>
                <span>${formatarData(chamado.created_at)}</span>
            </div>
        </div>
        <div class="detail-description">
            <label>Descrição</label>
            <p>${chamado.descricao}</p>
        </div>
        ${resolucaoHtml}
        <div class="detail-actions">
            ${gerarBotoesStatus(chamado)}
            <button class="btn btn-sm btn-danger" onclick="confirmarExclusao(${chamado.id})">
                <i class="fas fa-trash"></i> Excluir
            </button>
        </div>`;
}


function gerarBotoesStatus(chamado) {
    const transicoes = {
        'aberto': [
            { status: 'em_andamento', label: 'Iniciar Atendimento', classe: 'btn-warning' }
        ],
        'em_andamento': [
            { status: 'resolvido', label: 'Resolver', classe: 'btn-success', resolucao: true },
            { status: 'aberto', label: 'Reabrir', classe: 'btn-outline' }
        ],
        'resolvido': [
            { status: 'aberto', label: 'Reabrir', classe: 'btn-outline' }
        ]
    };

    return (transicoes[chamado.status] || []).map(t => {
        if (t.resolucao) {
            return `<button class="btn btn-sm ${t.classe}" onclick="abrirModalResolucao(${chamado.id})">
                <i class="fas fa-check"></i> ${t.label}
            </button>`;
        }
        return `<button class="btn btn-sm ${t.classe}" onclick="mudarStatus(${chamado.id}, '${t.status}')">
            ${t.label}
        </button>`;
    }).join('');
}


function abrirModalResolucao(chamadoId) {
    document.getElementById('resolucao-chamado-id').value = chamadoId;
    document.getElementById('campo-resolucao').value = '';
    abrirModal('modal-resolucao');
}


async function salvarResolucao(event) {
    event.preventDefault();

    const chamadoId = document.getElementById('resolucao-chamado-id').value;
    const resolucao = document.getElementById('campo-resolucao').value.trim();

    if (!resolucao) {
        showToast('Descreva o que foi feito para resolver', 'error');
        return;
    }

    try {
        await api.chamados.atualizarStatus(chamadoId, 'resolvido', resolucao);
        showToast('Chamado resolvido com sucesso', 'success');
        fecharModal('modal-resolucao');
        fecharModal('modal-detalhe');
        carregarChamados();
        carregarDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


async function mudarStatus(id, novoStatus) {
    try {
        await api.chamados.atualizarStatus(id, novoStatus);
        showToast('Status atualizado com sucesso', 'success');
        fecharModal('modal-detalhe');
        carregarChamados();
        carregarDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


async function confirmarExclusao(id) {
    if (!confirm('Tem certeza que deseja excluir este chamado?')) return;

    try {
        await api.chamados.deletar(id);
        showToast('Chamado excluído com sucesso', 'success');
        fecharModal('modal-detalhe');
        carregarChamados();
        carregarDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


async function abrirModalNovoChamado() {
    try {
        const [categorias, usuarios] = await Promise.all([
            api.categorias.listar(),
            api.usuarios.listar()
        ]);

        const selectCategoria = document.getElementById('campo-categoria');
        selectCategoria.innerHTML = '<option value="">Selecione...</option>' +
            categorias.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');

        const selectUsuario = document.getElementById('campo-usuario');
        selectUsuario.innerHTML = '<option value="">Selecione...</option>' +
            usuarios.map(u => `<option value="${u.id}">${u.nome}</option>`).join('');

        document.getElementById('form-chamado').reset();
        abrirModal('modal-novo-chamado');
    } catch (error) {
        showToast(error.message, 'error');
    }
}


async function salvarChamado(event) {
    event.preventDefault();

    const dados = {
        titulo: document.getElementById('campo-titulo').value.trim(),
        descricao: document.getElementById('campo-descricao').value.trim(),
        prioridade: document.getElementById('campo-prioridade').value,
        categoria_id: parseInt(document.getElementById('campo-categoria').value),
        criado_por: parseInt(document.getElementById('campo-usuario').value)
    };

    if (!dados.titulo || !dados.descricao || !dados.prioridade || !dados.categoria_id || !dados.criado_por) {
        showToast('Preencha todos os campos', 'error');
        return;
    }

    try {
        await api.chamados.criar(dados);
        showToast('Chamado criado com sucesso', 'success');
        fecharModal('modal-novo-chamado');
        carregarChamados();
        carregarDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function formatarStatus(status) {
    const map = {
        'aberto': 'Aberto',
        'em_andamento': 'Em Andamento',
        'resolvido': 'Resolvido'
    };
    return map[status] || status;
}


function formatarPrioridade(prioridade) {
    const map = {
        'baixa': 'Baixa',
        'media': 'Média',
        'alta': 'Alta',
        'critica': 'Crítica'
    };
    return map[prioridade] || prioridade;
}


function formatarData(dataStr) {
    if (!dataStr) return '-';
    const data = new Date(dataStr);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
