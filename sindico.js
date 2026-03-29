// ==================== ESTADO E CONFIGURAÇÃO ====================
let allData = [];
let dadosCarregados = false;

// ==================== DADOS MOCK PARA TESTE ====================
const USUARIOS_MOCK = [
  {
    email: 'conrrado@gmail.com',
    password: '123456',
    name: 'Conrrado',
    userType: 'morador',
    unit: 'Apt 101',
    condominio: 'Condomínio Teste'
  },
  {
    email: 'sindico@teste.com',
    password: '123456',
    name: 'Síndico Teste',
    userType: 'sindico',
    unit: '',
    condominio: 'Condomínio Teste'
  },
  {
    email: 'admin@teste.com',
    password: '123456',
    name: 'Admin Teste',
    userType: 'admin',
    unit: '',
    condominio: 'Condomínio Teste'
  }
];

// ==================== DADOS MOCK DE RESIDÊNCIAS ====================
const RESIDENCIAS_MOCK = [
  {
    id: 'res_001',
    condominio: 'Condomínio Teste',
    unidade: 'Apt 101',
    bloco: 'A',
    morador_nome: 'Conrrado',
    morador_email: 'conrrado@gmail.com',
    area_privativa: 75,
    area_total: 85,
    vagas_garagem: 1,
    status: 'ocupado',
    createdAt: new Date().toISOString()
  },
  {
    id: 'res_002',
    condominio: 'Condomínio Teste',
    unidade: 'Apt 102',
    bloco: 'A',
    morador_nome: '',
    morador_email: '',
    area_privativa: 75,
    area_total: 85,
    vagas_garagem: 1,
    status: 'disponivel',
    createdAt: new Date().toISOString()
  }
];

// ==================== FUNÇÃO PARA CARREGAR DADOS DO SDK ====================
async function carregarDados() {
  console.log('🔄 Carregando dados...');
  
  // SÓ USA MOCK SE NÃO TIVER DADOS NO ALLDATA
  if (allData.length > 0) {
    console.log('📦 allData já tem dados:', allData.length, 'registros');
    dadosCarregados = true;
    return allData;
  }
  
  if (window.dataSdk) {
    try {
      // Tenta pegar todos os dados do SDK
      const dados = await window.dataSdk.getAll();
      if (dados && dados.length > 0) {
        allData = dados;
        console.log('📦 Dados carregados do SDK:', allData.length, 'registros');
      } else {
        console.log('⚠️ SDK retornou vazio - usando dados mock');
        // SÓ USA MOCK SE NÃO TIVER NENHUM DADO
        if (allData.length === 0) {
          allData = [...USUARIOS_MOCK, ...RESIDENCIAS_MOCK.map(r => ({...r, type: 'residencia'}))];
        }
      }
    } catch (error) {
      console.error('❌ Erro ao carregar dados do SDK:', error);
      // SÓ USA MOCK SE NÃO TIVER NENHUM DADO
      if (allData.length === 0) {
        console.log('⚠️ Usando dados mock devido a erro');
        allData = [...USUARIOS_MOCK, ...RESIDENCIAS_MOCK.map(r => ({...r, type: 'residencia'}))];
      }
    }
  } else {
    console.warn('⚠️ SDK não encontrado');
    // SÓ USA MOCK SE NÃO TIVER NENHUM DADO
    if (allData.length === 0) {
      console.log('⚠️ Usando dados mock');
      allData = [...USUARIOS_MOCK, ...RESIDENCIAS_MOCK.map(r => ({...r, type: 'residencia'}))];
    }
  }
  
  dadosCarregados = true;
  console.log('📊 allData final:', allData.length, 'registros');
  return allData;
}

// ==================== CARREGAR BACKUP AO INICIAR ====================
function carregarBackup() {
  try {
    // Carrega backup de usuários
    const backup = localStorage.getItem('usuarios_backup');
    if (backup) {
      const backupUsers = JSON.parse(backup);
      if (backupUsers.length > 0) {
        backupUsers.forEach(user => {
          if (!allData.some(u => u.email === user.email)) {
            allData.push(user);
          }
        });
        console.log('📦 Usuários carregados do backup:', backupUsers.length);
      }
    }
    
    // Carrega backup de residências
    const residenciasBackup = localStorage.getItem('residencias_backup');
    if (residenciasBackup) {
      const backupResidencias = JSON.parse(residenciasBackup);
      if (backupResidencias.length > 0) {
        backupResidencias.forEach(res => {
          if (!allData.some(r => r.id === res.id)) {
            allData.push({...res, type: 'residencia'});
          }
        });
        console.log('🏠 Residências carregadas do backup:', backupResidencias.length);
      }
    }
  } catch (e) {
    console.warn('Erro ao carregar backup:', e);
  }
}

// Inicialização
async function iniciar() {
  await carregarDados();
  carregarBackup();
  dadosCarregados = true;
}

iniciar();

// ==================== NAVEGAÇÃO ====================
function showLogin() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
}

function showRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
}

// Alternar campos de morador
document.getElementById('register-type')?.addEventListener('change', (e) => {
  const fields = document.getElementById('morador-fields');
  if (e.target.value === 'morador') {
    fields.classList.remove('hidden');
  } else {
    fields.classList.add('hidden');
  }
});

// ==================== TOAST ====================
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  const toastMessage = toast.querySelector('.toast-message');
  const toastIcon = toast.querySelector('.toast-icon');
  
  toastMessage.innerHTML = `<strong>${message}</strong>`;
  toastIcon.textContent = isError ? '✗' : '✓';
  
  toast.classList.remove('hide');
  toast.classList.add('show');
  setTimeout(() => toast.classList.replace('show', 'hide'), 2000);
}

function closeToast() {
  const toast = document.getElementById('toast');
  toast.classList.remove('show');
  toast.classList.add('hide');
}

// ==================== LOGIN ====================
document.getElementById('login-form-element')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const loginBtn = document.getElementById('login-btn');
  
  console.log('=================================');
  console.log('🔍 Tentando login com:', email);
  console.log('=================================');
  
  loginBtn.disabled = true;
  loginBtn.innerText = "Entrando...";

  // Aguarda dados carregarem
  if (!dadosCarregados) {
    console.log('⏳ Aguardando dados carregarem...');
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('📊 allData atual:', allData.length, 'registros');

  // Busca usuário no allData
  const user = allData.find(u => 
    u.email && u.password && 
    u.email.toLowerCase() === email.toLowerCase() && 
    u.password === password
  );

  if (user) {
    console.log('✅ Usuário encontrado:', user);
    console.log('📌 Tipo do usuário:', user.userType);
    
    // Salva na sessão
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    showToast(`Bem-vindo, ${user.name}!`);
    
    // Redireciona baseado no tipo
    setTimeout(() => {
      if (user.userType === 'sindico') {
        console.log('➡️ Indo para página do síndico: sindico.html');
        window.location.href = 'sindico.html';
      } else if (user.userType === 'morador') {
        console.log('➡️ Indo para página do morador: morador.html');
        window.location.href = 'morador.html';
      } else if (user.userType === 'admin') {
        console.log('➡️ Indo para página do admin: admin.html');
        window.location.href = 'admin.html';
      } else {
        console.log('⚠️ Tipo desconhecido, indo para index');
        window.location.href = 'index.html';
      }
    }, 800);
  } else {
    console.log('❌ Usuário NÃO encontrado!');
    console.log('📧 Email procurado:', email);
    console.log('🔑 Senha procurada:', password);
    console.log('👥 Usuários disponíveis:', allData.filter(u => u.userType).map(u => ({ 
      email: u.email, 
      senha: u.password, 
      tipo: u.userType 
    })));
    
    showToast("E-mail ou senha incorretos!", true);
    loginBtn.disabled = false;
    loginBtn.innerText = "Entrar";
  }
});

// ==================== REGISTRO ====================
document.getElementById('register-form-element')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const btn = document.getElementById('register-btn');
  const email = document.getElementById('register-email').value;
  const name = document.getElementById('register-name').value;
  const password = document.getElementById('register-password').value;
  const userType = document.getElementById('register-type').value;
  const unit = document.getElementById('register-unit')?.value || '';
  const condominio = document.getElementById('register-condominio')?.value || '';

  console.log('=================================');
  console.log('📝 Dados do formulário:');
  console.log('📧 Email:', email);
  console.log('👤 Nome:', name);
  console.log('🔑 Senha:', password);
  console.log('📌 Tipo selecionado:', userType);
  console.log('🏠 Unidade:', unit);
  console.log('🏢 Condomínio:', condominio);
  console.log('=================================');

  if (!email || !name || !password || !userType) {
    showToast("Preencha todos os campos!", true);
    return;
  }

  btn.disabled = true;
  btn.innerText = "Cadastrando...";

  try {
    // Verifica se email já existe
    const existingUser = allData.find(u => 
      u.email && u.email.toLowerCase() === email.toLowerCase()
    );
    
    if (existingUser) {
      console.log('⚠️ Email já cadastrado:', email);
      showToast("E-mail já cadastrado!", true);
      btn.disabled = false;
      btn.innerText = "Criar conta";
      return;
    }

    // Cria o objeto do usuário
    const newUser = {
      type: 'user',
      name: name,
      email: email,
      password: password,
      userType: userType,
      unit: unit,
      condominio: condominio,
      createdAt: new Date().toISOString()
    };

    console.log('💾 Salvando usuário:', newUser);

    // Tenta salvar no SDK
    if (window.dataSdk) {
      try {
        await window.dataSdk.create(newUser);
        console.log('✅ Usuário salvo no SDK');
      } catch (err) {
        console.warn('⚠️ Erro ao salvar no SDK:', err);
      }
    }
    
    // Adiciona ao allData local
    allData.push(newUser);
    console.log('✅ Usuário adicionado ao allData local. Total:', allData.length);
    
    // Salva no localStorage como backup
    try {
      const backup = JSON.parse(localStorage.getItem('usuarios_backup') || '[]');
      backup.push(newUser);
      localStorage.setItem('usuarios_backup', JSON.stringify(backup));
      console.log('✅ Backup salvo no localStorage');
    } catch (e) {
      console.warn('Erro ao salvar backup:', e);
    }
    
    showToast("Cadastro realizado com sucesso! Faça login.");
    
    // Limpa formulário
    e.target.reset();
    document.getElementById('morador-fields')?.classList.add('hidden');

    // VOLTA PARA TELA DE LOGIN
    console.log('➡️ Voltando para tela de login');
    
    setTimeout(() => {
      // Mostra o formulário de login
      showLogin();
      
      // Habilita o botão novamente
      btn.disabled = false;
      btn.innerText = "Criar conta";
      
      // Limpa os campos de login
      document.getElementById('login-email').value = '';
      document.getElementById('login-password').value = '';
      
    }, 1000);

  } catch (err) {
    console.error('❌ Erro no cadastro:', err);
    showToast("Erro no cadastro. Tente novamente.", true);
    btn.disabled = false;
    btn.innerText = "Criar conta";
  }
});

// ==================== FUNÇÕES PARA RESIDÊNCIAS ====================

// Função para cadastrar nova residência (para ser chamada da página do síndico)
async function cadastrarResidencia(dadosResidencia) {
  console.log('🏠 Cadastrando nova residência:', dadosResidencia);
  
  // Valida campos obrigatórios
  if (!dadosResidencia.condominio || !dadosResidencia.unidade) {
    showToast("Condomínio e unidade são obrigatórios!", true);
    return null;
  }
  
  // Gera ID único
  const id = 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  
  // Cria objeto da residência
  const novaResidencia = {
    id: id,
    type: 'residencia',
    condominio: dadosResidencia.condominio,
    unidade: dadosResidencia.unidade,
    bloco: dadosResidencia.bloco || '',
    morador_nome: dadosResidencia.morador_nome || '',
    morador_email: dadosResidencia.morador_email || '',
    area_privativa: dadosResidencia.area_privativa || 0,
    area_total: dadosResidencia.area_total || 0,
    vagas_garagem: dadosResidencia.vagas_garagem || 0,
    status: dadosResidencia.morador_nome ? 'ocupado' : 'disponivel',
    observacoes: dadosResidencia.observacoes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  try {
    // Tenta salvar no SDK
    if (window.dataSdk) {
      try {
        await window.dataSdk.create(novaResidencia);
        console.log('✅ Residência salva no SDK');
      } catch (err) {
        console.warn('⚠️ Erro ao salvar residência no SDK:', err);
      }
    }
    
    // Adiciona ao allData local
    allData.push(novaResidencia);
    
    // Salva no localStorage como backup
    try {
      const backup = JSON.parse(localStorage.getItem('residencias_backup') || '[]');
      backup.push(novaResidencia);
      localStorage.setItem('residencias_backup', JSON.stringify(backup));
      console.log('✅ Backup de residência salvo no localStorage');
    } catch (e) {
      console.warn('Erro ao salvar backup de residência:', e);
    }
    
    showToast("Residência cadastrada com sucesso!");
    return novaResidencia;
    
  } catch (err) {
    console.error('❌ Erro ao cadastrar residência:', err);
    showToast("Erro ao cadastrar residência.", true);
    return null;
  }
}

// Função para listar residências de um condomínio
function listarResidencias(condominio = null) {
  const residencias = allData.filter(item => item.type === 'residencia');
  
  if (condominio) {
    return residencias.filter(r => r.condominio === condominio);
  }
  
  return residencias;
}

// Função para buscar residência por unidade
function buscarResidenciaPorUnidade(condominio, unidade) {
  return allData.find(item => 
    item.type === 'residencia' && 
    item.condominio === condominio && 
    item.unidade === unidade
  );
}

// Função para buscar residência por morador
function buscarResidenciaPorMorador(email) {
  return allData.find(item => 
    item.type === 'residencia' && 
    item.morador_email === email
  );
}

// Função para atualizar residência
async function atualizarResidencia(id, dadosAtualizados) {
  console.log('🔄 Atualizando residência:', id, dadosAtualizados);
  
  const index = allData.findIndex(item => item.id === id);
  
  if (index === -1) {
    showToast("Residência não encontrada!", true);
    return null;
  }
  
  // Atualiza os dados
  const residenciaAtualizada = {
    ...allData[index],
    ...dadosAtualizados,
    updatedAt: new Date().toISOString()
  };
  
  // Atualiza status baseado no morador
  if (dadosAtualizados.morador_nome !== undefined) {
    residenciaAtualizada.status = residenciaAtualizada.morador_nome ? 'ocupado' : 'disponivel';
  }
  
  try {
    // Tenta atualizar no SDK
    if (window.dataSdk) {
      try {
        await window.dataSdk.update(id, residenciaAtualizada);
        console.log('✅ Residência atualizada no SDK');
      } catch (err) {
        console.warn('⚠️ Erro ao atualizar residência no SDK:', err);
      }
    }
    
    // Atualiza no allData local
    allData[index] = residenciaAtualizada;
    
    // Atualiza no backup
    try {
      const backup = JSON.parse(localStorage.getItem('residencias_backup') || '[]');
      const backupIndex = backup.findIndex(r => r.id === id);
      if (backupIndex !== -1) {
        backup[backupIndex] = residenciaAtualizada;
        localStorage.setItem('residencias_backup', JSON.stringify(backup));
      }
      console.log('✅ Backup de residência atualizado');
    } catch (e) {
      console.warn('Erro ao atualizar backup de residência:', e);
    }
    
    showToast("Residência atualizada com sucesso!");
    return residenciaAtualizada;
    
  } catch (err) {
    console.error('❌ Erro ao atualizar residência:', err);
    showToast("Erro ao atualizar residência.", true);
    return null;
  }
}

// Função para excluir residência (caso necessário)
async function excluirResidencia(id) {
  console.log('🗑️ Excluindo residência:', id);
  
  const index = allData.findIndex(item => item.id === id);
  
  if (index === -1) {
    showToast("Residência não encontrada!", true);
    return false;
  }
  
  try {
    // Tenta excluir no SDK
    if (window.dataSdk) {
      try {
        await window.dataSdk.delete(id);
        console.log('✅ Residência excluída do SDK');
      } catch (err) {
        console.warn('⚠️ Erro ao excluir residência do SDK:', err);
      }
    }
    
    // Remove do allData local
    allData.splice(index, 1);
    
    // Remove do backup
    try {
      const backup = JSON.parse(localStorage.getItem('residencias_backup') || '[]');
      const novoBackup = backup.filter(r => r.id !== id);
      localStorage.setItem('residencias_backup', JSON.stringify(novoBackup));
      console.log('✅ Backup de residência atualizado');
    } catch (e) {
      console.warn('Erro ao atualizar backup de residência:', e);
    }
    
    showToast("Residência excluída com sucesso!");
    return true;
    
  } catch (err) {
    console.error('❌ Erro ao excluir residência:', err);
    showToast("Erro ao excluir residência.", true);
    return false;
  }
}

// ==================== FUNÇÃO DE VERIFICAÇÃO ====================
function checkAuth() {
  const userData = sessionStorage.getItem('currentUser');
  if (!userData) return null;
  try {
    return JSON.parse(userData);
  } catch (e) {
    return null;
  }
}


//==================== FUNÇÃO DE VISUALIZAÇÃO DE RELATÓRIO ====================

function visualizarRelatorio() {
  alert(`
RELATÓRIO MENSAL

Água Total: 420 m³
Energia Total: 4.200 kWh
Receita: R$ 8.750,00
Inadimplência: 20%
  `);
}

//==================== FUNÇÃO DE EXPORTAÇÃO DE PDF ====================
async function exportarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("RELATÓRIO MENSAL - ECOHOUSE", 20, 20);

  doc.setFontSize(12);
  doc.text("Água Total: 420 m³", 20, 40);
  doc.text("Energia Total: 4.200 kWh", 20, 50);
  doc.text("Receita: R$ 8.750,00", 20, 60);
  doc.text("Inadimplência: 20%", 20, 70);

  doc.save("relatorio_mensal.pdf");

  mostrarToast("PDF gerado com sucesso!");
}


//==================== FUNÇÃO DE EXPORTAÇÃO DE EXCEL ====================
function exportarExcel() {
  const dados = [
    ["Indicador", "Valor"],
    ["Água Total", "420 m³"],
    ["Energia Total", "4.200 kWh"],
    ["Receita", "R$ 8.750,00"],
    ["Inadimplência", "20%"]
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(dados);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Relatório");

  XLSX.writeFile(workbook, "relatorio_mensal.xlsx");

  mostrarToast("Excel gerado com sucesso!");
}

//==================== FUNÇÃO DE GERAR COMPARATIVO ANUAL ====================
function gerarComparativoAnual() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("COMPARATIVO ANUAL - ECOHOUSE", 20, 20);

  doc.setFontSize(12);
  doc.text("2023 - Receita: R$ 85.000", 20, 40);
  doc.text("2024 - Receita: R$ 97.000", 20, 50);
  doc.text("Crescimento: 14%", 20, 60);

  doc.save("comparativo_anual.pdf");

  mostrarToast("Comparativo anual gerado!");
}

// Expõe funções globalmente
window.showLogin = showLogin;
window.showRegister = showRegister;
window.closeToast = closeToast;
window.checkAuth = checkAuth;
window.cadastrarResidencia = cadastrarResidencia;
window.listarResidencias = listarResidencias;
window.buscarResidenciaPorUnidade = buscarResidenciaPorUnidade;
window.buscarResidenciaPorMorador = buscarResidenciaPorMorador;
window.atualizarResidencia = atualizarResidencia;
window.excluirResidencia = excluirResidencia;

// RELATÓRIOS
window.visualizarRelatorio = visualizarRelatorio;
window.exportarPDF = exportarPDF;
window.exportarExcel = exportarExcel;
window.gerarComparativoAnual = gerarComparativoAnual;