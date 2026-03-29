// ==================== propostas.js ====================
// Dados das propostas de melhoria

// Carregar propostas do localStorage ou iniciar array vazio
let propostas = JSON.parse(localStorage.getItem('ecohouse_propostas')) || [];

// Salvar propostas no localStorage
function salvarPropostas() {
    localStorage.setItem('ecohouse_propostas', JSON.stringify(propostas));
}

// ==================== MOTOR DE DECISÃO ====================
function avaliarProposta(proposta) {
    let status = "EM ANÁLISE";
    let prioridade = "MÉDIA";
    let justificativa = [];
    
    // Converter porte para custo estimado (para as regras)
    let custoEstimado = 0;
    if (proposta.porte === 'pequeno') custoEstimado = 2000;
    else if (proposta.porte === 'medio') custoEstimado = 8000;
    else if (proposta.porte === 'grande') custoEstimado = 20000;
    
    // REGRA 1: Impacto alto + risco baixo → APROVADO
    if (proposta.impacto >= 4 && proposta.risco <= 2) {
        status = "APROVADO";
        prioridade = "ALTA";
        justificativa.push("✅ Impacto alto com risco controlado");
    }
    
    // REGRA 2: Porte grande + risco alto → AGUARDAR COMITÊ
    if (proposta.porte === 'grande' && proposta.risco >= 4) {
        status = "AGUARDANDO COMITÊ";
        prioridade = "A DEFINIR";
        justificativa.push("🏛️ Projeto grande com risco elevado - requer análise do comitê");
    }
    
    // REGRA 3: Porte grande + impacto baixo → REPROVAR
    if (proposta.porte === 'grande' && proposta.impacto <= 2) {
        status = "REPROVADO";
        prioridade = "N/A";
        justificativa = ["❌ Projeto grande com impacto baixo - não justifica"];
    }
    
    // REGRA 4: Porte pequeno + impacto médio/alto → APROVAÇÃO RÁPIDA
    if (proposta.porte === 'pequeno' && proposta.impacto >= 3 && status !== "REPROVADO") {
        status = "APROVADO";
        prioridade = "RÁPIDA";
        justificativa.push("⚡ Melhoria simples com bom impacto - aprovação rápida");
    }
    
    // REGRA 5: Risco muito alto (5) → REPROVAR
    if (proposta.risco === 5 && proposta.impacto < 5) {
        status = "REPROVADO";
        prioridade = "N/A";
        justificativa = ["☣️ Risco muito alto para o negócio"];
    }
    
    // Se não tiver justificativa, coloca uma padrão
    if (justificativa.length === 0) {
        justificativa.push("📝 Proposta em análise padrão");
    }
    
    return {
        status,
        prioridade,
        justificativa: justificativa.join('. ')
    };
}

// ==================== CRIAR PROPOSTA ====================
function criarProposta(dados) {
    if (!window.currentUser) {
        alert('Erro: Usuário não está logado');
        return null;
    }
    
    const sindico = window.currentUser;
    
    const novaProposta = {
        id: Date.now(),
        titulo: dados.titulo,
        descricao: dados.descricao,
        porte: dados.porte,
        sindicoNome: sindico.name,
        sindicoEmail: sindico.email,
        impacto: dados.impacto,
        risco: dados.risco,
        dataEnvio: new Date().toLocaleDateString('pt-BR'),
        status: 'EM ANÁLISE',
        prioridade: 'MÉDIA',
        justificativa: '',
        visualizada: false
    };
    
    // Aplicar motor de decisão
    const avaliacao = avaliarProposta(novaProposta);
    novaProposta.status = avaliacao.status;
    novaProposta.prioridade = avaliacao.prioridade;
    novaProposta.justificativa = avaliacao.justificativa;
    
    propostas.push(novaProposta);
    salvarPropostas();
    
    console.log('✅ Proposta criada:', novaProposta);
    return novaProposta;
}

// ==================== FUNÇÕES PARA O ADMIN ====================
function getPropostas(filtro = 'todas') {
    if (filtro === 'todas') return propostas;
    if (filtro === 'aprovadas') return propostas.filter(p => p.status.includes('APROVADO'));
    if (filtro === 'reprovadas') return propostas.filter(p => p.status === 'REPROVADO');
    if (filtro === 'pendentes') return propostas.filter(p => 
        !p.status.includes('APROVADO') && p.status !== 'REPROVADO'
    );
    return propostas;
}

function aprovarProposta(id) {
    const proposta = propostas.find(p => p.id === id);
    if (proposta) {
        proposta.status = 'APROVADO';
        proposta.dataResposta = new Date().toLocaleDateString('pt-BR');
        salvarPropostas();
        return true;
    }
    return false;
}

function reprovarProposta(id) {
    const proposta = propostas.find(p => p.id === id);
    if (proposta) {
        proposta.status = 'REPROVADO';
        proposta.dataResposta = new Date().toLocaleDateString('pt-BR');
        salvarPropostas();
        return true;
    }
    return false;
}

// ==================== INDICADORES ====================
function getIndicadores() {
    const total = propostas.length;
    const aprovadas = propostas.filter(p => p.status.includes('APROVADO')).length;
    const reprovadas = propostas.filter(p => p.status === 'REPROVADO').length;
    const pendentes = propostas.filter(p => 
        !p.status.includes('APROVADO') && p.status !== 'REPROVADO'
    ).length;
    
    return {
        total,
        aprovadas,
        reprovadas,
        pendentes,
        taxaAprovacao: total > 0 ? ((aprovadas / total) * 100).toFixed(1) : 0
    };
}

// ==================== EXPORTAÇÃO ====================
// Torna as funções disponíveis globalmente
window.propostas = propostas;
window.criarProposta = criarProposta;
window.getPropostas = getPropostas;
window.aprovarProposta = aprovarProposta;
window.reprovarProposta = reprovarProposta;
window.getIndicadores = getIndicadores;

console.log('📦 propostas.js carregado!', propostas.length, 'propostas encontradas');