const API_URL = 'http://localhost:5000';


async function request(endpoint, options = {}) {
    const config = {
        headers: { 'Content-Type': 'application/json' },
        ...options
    };

    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.erro || 'Erro na requisição');
    }

    return data;
}


const api = {
    chamados: {
        listar(filtros = {}) {
            const params = new URLSearchParams();
            if (filtros.status) params.append('status', filtros.status);
            if (filtros.prioridade) params.append('prioridade', filtros.prioridade);
            if (filtros.busca) params.append('busca', filtros.busca);
            const query = params.toString();
            return request(`/chamados${query ? '?' + query : ''}`);
        },

        buscar(id) {
            return request(`/chamados/${id}`);
        },

        criar(dados) {
            return request('/chamados', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        },

        atualizarStatus(id, status, resolucao = null) {
            const payload = { status };
            if (resolucao) payload.resolucao = resolucao;
            return request(`/chamados/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify(payload)
            });
        },

        deletar(id) {
            return request(`/chamados/${id}`, {
                method: 'DELETE'
            });
        }
    },

    usuarios: {
        listar() {
            return request('/usuarios');
        },

        criar(dados) {
            return request('/usuarios', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        }
    },

    categorias: {
        listar() {
            return request('/categorias');
        }
    },

    sla: {
        listar() {
            return request('/sla');
        },

        atualizar(prioridade, horas) {
            return request(`/sla/${prioridade}`, {
                method: 'PUT',
                body: JSON.stringify({ horas })
            });
        }
    }
};
