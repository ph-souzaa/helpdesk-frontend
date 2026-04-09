async function carregarDashboard() {
    try {
        const chamados = await api.chamados.listar();
        const total = chamados.length;
        const abertos = chamados.filter(c => c.status === 'aberto').length;
        const emAndamento = chamados.filter(c => c.status === 'em_andamento').length;
        const resolvidos = chamados.filter(c => c.status === 'resolvido').length;

        document.getElementById('metric-total').textContent = total;
        document.getElementById('metric-abertos').textContent = abertos;
        document.getElementById('metric-andamento').textContent = emAndamento;
        document.getElementById('metric-resolvidos').textContent = resolvidos;

        renderizarGraficoStatus(abertos, emAndamento, resolvidos, total);
        renderizarGraficoPrioridade(chamados, total);
    } catch (error) {
        showToast(error.message, 'error');
    }
}


function renderizarGraficoStatus(abertos, emAndamento, resolvidos, total) {
    const container = document.getElementById('chart-status');
    if (total === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><p>Sem dados para exibir</p></div>';
        return;
    }

    const dados = [
        { label: 'Abertos', valor: abertos, cor: 'var(--info)' },
        { label: 'Em Andamento', valor: emAndamento, cor: 'var(--warning)' },
        { label: 'Resolvidos', valor: resolvidos, cor: 'var(--success)' }
    ];

    container.innerHTML = dados.map(d => {
        const pct = Math.round((d.valor / total) * 100);
        return `
            <div class="chart-row">
                <span class="chart-label">${d.label}</span>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${d.cor}"></div>
                </div>
                <span class="chart-value">${d.valor} (${pct}%)</span>
            </div>`;
    }).join('');
}


function renderizarGraficoPrioridade(chamados, total) {
    const container = document.getElementById('chart-prioridade');
    if (total === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><p>Sem dados para exibir</p></div>';
        return;
    }

    const cores = {
        'baixa': 'var(--text-secondary)',
        'media': 'var(--info)',
        'alta': 'var(--warning)',
        'critica': 'var(--danger)'
    };

    const labels = {
        'baixa': 'Baixa',
        'media': 'Média',
        'alta': 'Alta',
        'critica': 'Crítica'
    };

    const dados = ['baixa', 'media', 'alta', 'critica'].map(p => ({
        label: labels[p],
        valor: chamados.filter(c => c.prioridade === p).length,
        cor: cores[p]
    }));

    container.innerHTML = dados.map(d => {
        const pct = Math.round((d.valor / total) * 100);
        return `
            <div class="chart-row">
                <span class="chart-label">${d.label}</span>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${d.cor}"></div>
                </div>
                <span class="chart-value">${d.valor} (${pct}%)</span>
            </div>`;
    }).join('');
}
