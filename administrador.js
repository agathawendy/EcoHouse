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

// ==================== DADOS MOCK DE CONDOMÍNIOS ====================
const CONDOMINIOS_MOCK = [
  {
    id: 'cond_001',
    type: 'condominio',
    nome: 'Residencial Parque das Flores',
    endereco: 'Rua das Acácias, 123',
    cidade: 'São Paulo',
    estado: 'SP',
    blocos: 4,
    unidadesPorBloco: 12,
    sindicoId: null,
    dataCadastro: '2024-01-15'
  },
  {
    id: 'cond_002',
    type: 'condominio',
    nome: 'Condomínio Villagio',
    endereco: 'Av. dos Lagos, 500',
    cidade: 'São Paulo',
    estado: 'SP',
    blocos: 3,
    unidadesPorBloco: 15,
    sindicoId: null,
    dataCadastro: '2024-02-20'
  }
];

// ==================== DADOS MOCK DE SÍNDICOS ====================
const SINDICOS_MOCK = [
  {
    id: 'sind_001',
    type: 'user',
    name: 'João Silva',
    email: 'joao.silva@email.com',
    password: '123456',
    telefone: '(11) 99999-9999',
    cpf: '123.456.789-00',
    userType: 'sindico',
    condominioId: 'cond_001',
    status: 'ativo',
    dataCadastro: '2024-01-15'
  },
  {
    id: 'sind_002',
    type: 'user',
    name: 'Maria Oliveira',
    email: 'maria.oliveira@email.com',
    password: '123456',
    telefone: '(11) 98888-8888',
    cpf: '987.654.321-00',
    userType: 'sindico',
    condominioId: 'cond_002',
    status: 'ativo',
    dataCadastro: '2024-02-20'
  }
];

// ==================== DADOS MOCK DE RESIDÊNCIAS ====================
const RESIDENCIAS_MOCK = [
  {
    id: 'res_001',
    type: 'residencia',
    condominioId: 'cond_001',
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
    type: 'residencia',
    condominioId: 'cond_001',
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
  
  if (allData.length > 0) {
    console.log('📦 allData já tem dados:', allData.length, 'registros');
    dadosCarregados = true;
    return allData;
  }
  
  if (window.dataSdk) {
    try {
      const dados = await window.dataSdk.getAll();
      if (dados && dados.length > 0) {
        allData = dados;
        console.log('📦 Dados carregados do SDK:', allData.length, 'registros');
      } else {
        console.log('⚠️ SDK retornou vazio - usando dados mock');
        if (allData.length === 0) {
          allData = [
            ...USUARIOS_MOCK,
            ...CONDOMINIOS_MOCK,
            ...RESIDENCIAS_MOCK
          ];
        }
      }
    } catch (error) {
      console.error('❌ Erro ao carregar dados do SDK:', error);
      if (allData.length === 0) {
        console.log('⚠️ Usando dados mock devido a erro');
        allData = [
          ...USUARIOS_MOCK,
          ...CONDOMINIOS_MOCK,
          ...RESIDENCIAS_MOCK
        ];
      }
    }
  } else {
    console.warn('⚠️ SDK não encontrado');
    if (allData.length === 0) {
      console.log('⚠️ Usando dados mock');
      allData = [
        ...USUARIOS_MOCK,
        ...CONDOMINIOS_MOCK,
        ...RESIDENCIAS_MOCK
      ];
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
            allData.push({...user, type: 'user'});
          }
        });
        console.log('📦 Usuários carregados do backup:', backupUsers.length);
      }
    }
    
    // Carrega backup de condomínios
    const condominiosBackup = localStorage.getItem('condominios_backup');
    if (condominiosBackup) {
      const backupCondominios = JSON.parse(condominiosBackup);
      if (backupCondominios.length > 0) {
        backupCondominios.forEach(cond => {
          if (!allData.some(c => c.id === cond.id)) {
            allData.push({...cond, type: 'condominio'});
          }
        });
        console.log('🏢 Condomínios carregados do backup:', backupCondominios.length);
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
  
  // Inicializa a interface após carregar os dados
  if (window.currentUser) {
    document.getElementById('welcome-message').innerHTML = `Bem-vindo, ${window.currentUser.name}`;
    document.getElementById('user-role').innerHTML = 'Administrador';
    document.getElementById('current-date').innerHTML = new Date().toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }
  
  // Inicializa os dados
  atualizarDashboard();
  atualizarListaCondominios();
  atualizarListaSindicos();
  atualizarListaUsuarios();
  
  // Carrega selects
  carregarSelectCondominios('filtro-condominio-sindico');
  carregarSelectCondominios('condominio-usuario');
  carregarSelectCondominios('filtro-condominio-usuario');
}

// ==================== TOAST ====================
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  const toastMessage = toast.querySelector('.toast-message');
  const toastIcon = toast.querySelector('.toast-icon');
  
  toastMessage.innerHTML = `<strong>${message}</strong>`;
  toastIcon.textContent = isError ? '✗' : '✓';
  toastIcon.style.background = isError ? '#ef4444' : '#10b981';
  
  toast.classList.remove('hide');
  toast.classList.add('show');
  setTimeout(() => toast.classList.replace('show', 'hide'), 3000);
}

function closeToast() {
  const toast = document.getElementById('toast');
  toast.classList.remove('show');
  toast.classList.add('hide');
}

// ==================== NAVEGAÇÃO ====================
function showSection(section) {
  const sections = ['dashboard', 'condominios', 'sindicos', 'usuarios', 'relatorios'];
  sections.forEach(s => {
    const element = document.getElementById(`${s}-section`);
    if (element) element.classList.add('hidden');
  });
  
  const selectedSection = document.getElementById(`${section}-section`);
  if (selectedSection) selectedSection.classList.remove('hidden');
  
  const titles = {
    'dashboard': 'Dashboard Administrativo',
    'condominios': 'Gerenciar Condomínios',
    'sindicos': 'Gerenciar Síndicos',
    'usuarios': 'Gerenciar Usuários',
    'relatorios': 'Relatórios Gerenciais'
  };
  document.getElementById('page-title').innerHTML = titles[section] || 'EcoHouse Admin';
  
  // Atualiza dados quando a seção é mostrada
  if (section === 'dashboard') atualizarDashboard();
  else if (section === 'condominios') atualizarListaCondominios();
  else if (section === 'sindicos') {
    carregarSelectCondominios('filtro-condominio-sindico');
    atualizarListaSindicos();
  }
  else if (section === 'usuarios') {
    carregarSelectCondominios('condominio-usuario');
    carregarSelectCondominios('filtro-condominio-usuario');
    atualizarListaUsuarios();
  }
}

function logout() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

// ==================== FUNÇÕES DO DASHBOARD ====================
function atualizarDashboard() {
  const condominios = allData.filter(item => item.type === 'condominio');
  const sindicos = allData.filter(item => item.userType === 'sindico');
  const usuarios = allData.filter(item => item.type === 'user');
  const residencias = allData.filter(item => item.type === 'residencia');
  
  document.getElementById('total-condominios').textContent = condominios.length;
  document.getElementById('total-sindicos').textContent = sindicos.length;
  document.getElementById('total-usuarios').textContent = usuarios.length;
  document.getElementById('total-unidades').textContent = residencias.length;
  
  // Últimos condomínios
  const ultimosCondominios = document.getElementById('ultimos-condominios');
  ultimosCondominios.innerHTML = condominios.slice(-3).reverse().map(c => `
    <div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
      <div>
        <p class="font-medium">${c.nome}</p>
        <p class="text-xs text-slate-500">${c.cidade}, ${c.estado}</p>
      </div>
      <span class="text-xs text-slate-400">${c.blocos * c.unidadesPorBloco} unidades</span>
    </div>
  `).join('');
  
  // Últimos síndicos
  const ultimosSindicos = document.getElementById('ultimos-sindicos');
  ultimosSindicos.innerHTML = sindicos.slice(-3).reverse().map(s => {
    const condominio = condominios.find(c => c.id === s.condominioId);
    return `
      <div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
        <div>
          <p class="font-medium">${s.name}</p>
          <p class="text-xs text-slate-500">${condominio ? condominio.nome : 'Sem condomínio'}</p>
        </div>
        <span class="px-2 py-1 ${s.status === 'ativo' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} rounded-full text-xs">
          ${s.status || 'ativo'}
        </span>
      </div>
    `;
  }).join('');
}

// ==================== FUNÇÕES DE CONDOMÍNIOS ====================

function abrirModalCondominio() {
  document.getElementById('modal-condominio').classList.remove('hidden');
  document.getElementById('form-condominio').reset();
  document.getElementById('condominio-id').value = '';
  carregarSelectSindicos();
}

function fecharModalCondominio() {
  document.getElementById('modal-condominio').classList.add('hidden');
}

function carregarSelectSindicos() {
  const select = document.getElementById('sindico-condominio');
  const sindicos = allData.filter(item => item.userType === 'sindico');
  
  select.innerHTML = '<option value="">Selecione um síndico</option>';
  sindicos.forEach(s => {
    select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
  });
}

async function salvarCondominio(event) {
  event.preventDefault();
  
  const id = document.getElementById('condominio-id').value;
  const condominio = {
    id: id || 'cond_' + Date.now(),
    type: 'condominio',
    nome: document.getElementById('nome-condominio').value,
    endereco: document.getElementById('endereco').value,
    cidade: document.getElementById('cidade').value,
    estado: document.getElementById('estado').value,
    blocos: parseInt(document.getElementById('blocos').value),
    unidadesPorBloco: parseInt(document.getElementById('unidades-por-bloco').value),
    sindicoId: document.getElementById('sindico-condominio').value || null,
    dataCadastro: new Date().toISOString().split('T')[0]
  };
  
  try {
    if (window.dataSdk) {
      try {
        if (id) {
          await window.dataSdk.update(id, condominio);
        } else {
          await window.dataSdk.create(condominio);
        }
      } catch (err) {
        console.warn('⚠️ Erro ao salvar no SDK:', err);
      }
    }
    
    if (id) {
      const index = allData.findIndex(c => c.id === id);
      if (index !== -1) allData[index] = condominio;
      showToast('Condomínio atualizado com sucesso!');
    } else {
      allData.push(condominio);
      
      // Salva no backup
      try {
        const backup = JSON.parse(localStorage.getItem('condominios_backup') || '[]');
        backup.push(condominio);
        localStorage.setItem('condominios_backup', JSON.stringify(backup));
      } catch (e) {
        console.warn('Erro ao salvar backup:', e);
      }
      
      showToast('Condomínio cadastrado com sucesso!');
    }
    
    fecharModalCondominio();
    atualizarListaCondominios();
    atualizarDashboard();
    
  } catch (err) {
    console.error('❌ Erro:', err);
    showToast('Erro ao salvar condomínio', true);
  }
}

function editarCondominio(id) {
  const condominio = allData.find(c => c.id === id && c.type === 'condominio');
  if (condominio) {
    document.getElementById('condominio-id').value = condominio.id;
    document.getElementById('nome-condominio').value = condominio.nome;
    document.getElementById('endereco').value = condominio.endereco;
    document.getElementById('cidade').value = condominio.cidade;
    document.getElementById('estado').value = condominio.estado;
    document.getElementById('blocos').value = condominio.blocos;
    document.getElementById('unidades-por-bloco').value = condominio.unidadesPorBloco;
    
    carregarSelectSindicos();
    setTimeout(() => {
      document.getElementById('sindico-condominio').value = condominio.sindicoId || '';
    }, 100);
    
    abrirModalCondominio();
  }
}

async function excluirCondominio(id) {
  if (confirm('Tem certeza que deseja excluir este condomínio?')) {
    try {
      if (window.dataSdk) {
        try {
          await window.dataSdk.delete(id);
        } catch (err) {
          console.warn('⚠️ Erro ao excluir no SDK:', err);
        }
      }
      
      allData = allData.filter(c => c.id !== id);
      
      // Remove do backup
      try {
        const backup = JSON.parse(localStorage.getItem('condominios_backup') || '[]');
        const novoBackup = backup.filter(c => c.id !== id);
        localStorage.setItem('condominios_backup', JSON.stringify(novoBackup));
      } catch (e) {
        console.warn('Erro ao atualizar backup:', e);
      }
      
      atualizarListaCondominios();
      atualizarDashboard();
      showToast('Condomínio excluído com sucesso!');
    } catch (err) {
      console.error('❌ Erro:', err);
      showToast('Erro ao excluir condomínio', true);
    }
  }
}

function filtrarCondominios() {
  atualizarListaCondominios();
}

function atualizarListaCondominios() {
  const tbody = document.getElementById('lista-condominios');
  const busca = document.getElementById('busca-condominio')?.value?.toLowerCase() || '';
  
  let condominios = allData.filter(item => item.type === 'condominio');
  
  if (busca) {
    condominios = condominios.filter(c => 
      c.nome.toLowerCase().includes(busca) || 
      c.endereco.toLowerCase().includes(busca)
    );
  }
  
  if (condominios.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-slate-500">Nenhum condomínio cadastrado</td></tr>';
    return;
  }
  
  tbody.innerHTML = condominios.map(c => {
    const sindico = allData.find(s => s.id === c.sindicoId && s.userType === 'sindico');
    return `
      <tr>
        <td class="p-4">${c.nome}</td>
        <td class="p-4">${c.endereco}, ${c.cidade}-${c.estado}</td>
        <td class="p-4">${c.blocos}</td>
        <td class="p-4">${c.blocos * c.unidadesPorBloco}</td>
        <td class="p-4">${sindico ? sindico.name : 'Não atribuído'}</td>
        <td class="p-4">
          <button onclick="editarCondominio('${c.id}')" class="text-indigo-600 hover:text-indigo-800 mr-2">✏️</button>
          <button onclick="excluirCondominio('${c.id}')" class="text-red-600 hover:text-red-800">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ==================== FUNÇÕES DE SÍNDICOS ====================

function abrirModalSindico() {
  document.getElementById('modal-sindico').classList.remove('hidden');
  document.getElementById('form-sindico').reset();
  document.getElementById('sindico-id').value = '';
}

function fecharModalSindico() {
  document.getElementById('modal-sindico').classList.add('hidden');
}

async function salvarSindico(event) {
  event.preventDefault();
  
  const senha = document.getElementById('senha-sindico').value;
  const confirmarSenha = document.getElementById('confirmar-senha-sindico').value;
  
  if (senha !== confirmarSenha) {
    showToast('As senhas não coincidem!', true);
    return;
  }
  
  const id = document.getElementById('sindico-id').value;
  const sindico = {
    id: id || 'sind_' + Date.now(),
    type: 'user',
    name: document.getElementById('nome-sindico').value,
    email: document.getElementById('email-sindico').value,
    password: senha,
    telefone: document.getElementById('telefone-sindico').value,
    cpf: document.getElementById('cpf-sindico').value,
    userType: 'sindico',
    status: 'ativo',
    condominioId: null,
    dataCadastro: new Date().toISOString().split('T')[0]
  };
  
  try {
    if (window.dataSdk) {
      try {
        if (id) {
          await window.dataSdk.update(id, sindico);
        } else {
          await window.dataSdk.create(sindico);
        }
      } catch (err) {
        console.warn('⚠️ Erro ao salvar no SDK:', err);
      }
    }
    
    if (id) {
      const index = allData.findIndex(s => s.id === id);
      if (index !== -1) allData[index] = sindico;
      showToast('Síndico atualizado com sucesso!');
    } else {
      allData.push(sindico);
      
      // Salva no backup
      try {
        const backup = JSON.parse(localStorage.getItem('usuarios_backup') || '[]');
        backup.push(sindico);
        localStorage.setItem('usuarios_backup', JSON.stringify(backup));
      } catch (e) {
        console.warn('Erro ao salvar backup:', e);
      }
      
      showToast('Síndico cadastrado com sucesso!');
    }
    
    fecharModalSindico();
    atualizarListaSindicos();
    atualizarDashboard();
    
  } catch (err) {
    console.error('❌ Erro:', err);
    showToast('Erro ao salvar síndico', true);
  }
}

function editarSindico(id) {
  const sindico = allData.find(s => s.id === id && s.userType === 'sindico');
  if (sindico) {
    document.getElementById('sindico-id').value = sindico.id;
    document.getElementById('nome-sindico').value = sindico.name;
    document.getElementById('email-sindico').value = sindico.email;
    document.getElementById('telefone-sindico').value = sindico.telefone;
    document.getElementById('cpf-sindico').value = sindico.cpf;
    document.getElementById('senha-sindico').value = sindico.password;
    document.getElementById('confirmar-senha-sindico').value = sindico.password;
    abrirModalSindico();
  }
}

async function excluirSindico(id) {
  if (confirm('Tem certeza que deseja excluir este síndico?')) {
    try {
      if (window.dataSdk) {
        try {
          await window.dataSdk.delete(id);
        } catch (err) {
          console.warn('⚠️ Erro ao excluir no SDK:', err);
        }
      }
      
      allData = allData.filter(s => s.id !== id);
      
      // Remove do backup
      try {
        const backup = JSON.parse(localStorage.getItem('usuarios_backup') || '[]');
        const novoBackup = backup.filter(s => s.id !== id);
        localStorage.setItem('usuarios_backup', JSON.stringify(novoBackup));
      } catch (e) {
        console.warn('Erro ao atualizar backup:', e);
      }
      
      atualizarListaSindicos();
      atualizarListaUsuarios();
      atualizarDashboard();
      showToast('Síndico excluído com sucesso!');
    } catch (err) {
      console.error('❌ Erro:', err);
      showToast('Erro ao excluir síndico', true);
    }
  }
}

function filtrarSindicos() {
  atualizarListaSindicos();
}

function carregarSelectCondominios(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;
  
  const condominios = allData.filter(item => item.type === 'condominio');
  
  select.innerHTML = '<option value="">Todos os Condomínios</option>';
  condominios.forEach(c => {
    select.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
  });
}

function atualizarListaSindicos() {
  const tbody = document.getElementById('lista-sindicos');
  const filtroCondominio = document.getElementById('filtro-condominio-sindico')?.value || '';
  const busca = document.getElementById('busca-sindico')?.value?.toLowerCase() || '';
  
  let sindicos = allData.filter(item => item.userType === 'sindico');
  
  if (filtroCondominio) {
    sindicos = sindicos.filter(s => s.condominioId === filtroCondominio);
  }
  
  if (busca) {
    sindicos = sindicos.filter(s => 
      s.name.toLowerCase().includes(busca) || 
      s.email.toLowerCase().includes(busca)
    );
  }
  
  if (sindicos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-slate-500">Nenhum síndico cadastrado</td></tr>';
    return;
  }
  
  tbody.innerHTML = sindicos.map(s => {
    const condominio = allData.find(c => c.id === s.condominioId && c.type === 'condominio');
    return `
      <tr>
        <td class="p-4">${s.name}</td>
        <td class="p-4">${s.email}</td>
        <td class="p-4">${s.telefone || '—'}</td>
        <td class="p-4">${condominio ? condominio.nome : 'Não atribuído'}</td>
        <td class="p-4">
          <span class="px-2 py-1 ${s.status === 'ativo' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} rounded-full text-xs">
            ${s.status || 'ativo'}
          </span>
        </td>
        <td class="p-4">
          <button onclick="editarSindico('${s.id}')" class="text-indigo-600 hover:text-indigo-800 mr-2">✏️</button>
          <button onclick="excluirSindico('${s.id}')" class="text-red-600 hover:text-red-800">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ==================== FUNÇÕES DE USUÁRIOS ====================

function abrirModalUsuario() {
  document.getElementById('modal-usuario').classList.remove('hidden');
  document.getElementById('form-usuario').reset();
  document.getElementById('usuario-id').value = '';
  carregarSelectCondominios('condominio-usuario');
}

function fecharModalUsuario() {
  document.getElementById('modal-usuario').classList.add('hidden');
}

async function salvarUsuario(event) {
  event.preventDefault();
  
  const id = document.getElementById('usuario-id').value;
  const tipo = document.getElementById('tipo-usuario').value;
  
  const usuario = {
    id: id || 'user_' + Date.now(),
    type: 'user',
    name: document.getElementById('nome-usuario').value,
    email: document.getElementById('email-usuario').value,
    password: document.getElementById('senha-usuario').value,
    userType: tipo,
    condominioId: document.getElementById('condominio-usuario').value || null,
    status: 'ativo',
    dataCadastro: new Date().toISOString().split('T')[0]
  };
  
  try {
    if (window.dataSdk) {
      try {
        if (id) {
          await window.dataSdk.update(id, usuario);
        } else {
          await window.dataSdk.create(usuario);
        }
      } catch (err) {
        console.warn('⚠️ Erro ao salvar no SDK:', err);
      }
    }
    
    if (id) {
      const index = allData.findIndex(u => u.id === id);
      if (index !== -1) allData[index] = usuario;
      showToast('Usuário atualizado com sucesso!');
    } else {
      allData.push(usuario);
      
      // Salva no backup
      try {
        const backup = JSON.parse(localStorage.getItem('usuarios_backup') || '[]');
        backup.push(usuario);
        localStorage.setItem('usuarios_backup', JSON.stringify(backup));
      } catch (e) {
        console.warn('Erro ao salvar backup:', e);
      }
      
      showToast('Usuário cadastrado com sucesso!');
    }
    
    fecharModalUsuario();
    atualizarListaUsuarios();
    atualizarDashboard();
    
  } catch (err) {
    console.error('❌ Erro:', err);
    showToast('Erro ao salvar usuário', true);
  }
}

function editarUsuario(id) {
  const usuario = allData.find(u => u.id === id && u.type === 'user');
  if (usuario) {
    document.getElementById('usuario-id').value = usuario.id;
    document.getElementById('nome-usuario').value = usuario.name;
    document.getElementById('email-usuario').value = usuario.email;
    document.getElementById('tipo-usuario').value = usuario.userType;
    document.getElementById('senha-usuario').value = usuario.password;
    
    carregarSelectCondominios('condominio-usuario');
    setTimeout(() => {
      document.getElementById('condominio-usuario').value = usuario.condominioId || '';
    }, 100);
    
    abrirModalUsuario();
  }
}

async function excluirUsuario(id) {
  if (confirm('Tem certeza que deseja excluir este usuário?')) {
    try {
      if (window.dataSdk) {
        try {
          await window.dataSdk.delete(id);
        } catch (err) {
          console.warn('⚠️ Erro ao excluir no SDK:', err);
        }
      }
      
      allData = allData.filter(u => u.id !== id);
      
      // Remove do backup
      try {
        const backup = JSON.parse(localStorage.getItem('usuarios_backup') || '[]');
        const novoBackup = backup.filter(u => u.id !== id);
        localStorage.setItem('usuarios_backup', JSON.stringify(novoBackup));
      } catch (e) {
        console.warn('Erro ao atualizar backup:', e);
      }
      
      atualizarListaUsuarios();
      atualizarDashboard();
      showToast('Usuário excluído com sucesso!');
    } catch (err) {
      console.error('❌ Erro:', err);
      showToast('Erro ao excluir usuário', true);
    }
  }
}

function filtrarUsuarios() {
  atualizarListaUsuarios();
}

function atualizarListaUsuarios() {
  const tbody = document.getElementById('lista-usuarios');
  const filtroTipo = document.getElementById('filtro-tipo-usuario')?.value || '';
  const filtroCondominio = document.getElementById('filtro-condominio-usuario')?.value || '';
  const busca = document.getElementById('busca-usuario')?.value?.toLowerCase() || '';
  
  let usuarios = allData.filter(item => item.type === 'user');
  
  if (filtroTipo) {
    usuarios = usuarios.filter(u => u.userType === filtroTipo);
  }
  
  if (filtroCondominio) {
    usuarios = usuarios.filter(u => u.condominioId === filtroCondominio);
  }
  
  if (busca) {
    usuarios = usuarios.filter(u => 
      u.name.toLowerCase().includes(busca) || 
      u.email.toLowerCase().includes(busca)
    );
  }
  
  if (usuarios.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-slate-500">Nenhum usuário encontrado</td></tr>';
    return;
  }
  
  tbody.innerHTML = usuarios.map(u => {
    const condominio = allData.find(c => c.id === u.condominioId && c.type === 'condominio');
    return `
      <tr>
        <td class="p-4">${u.name}</td>
        <td class="p-4">${u.email}</td>
        <td class="p-4">
          <span class="px-2 py-1 ${u.userType === 'admin' ? 'bg-purple-100 text-purple-600' : u.userType === 'sindico' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'} rounded-full text-xs">
            ${u.userType === 'admin' ? 'Administrador' : u.userType === 'sindico' ? 'Síndico' : 'Morador'}
          </span>
        </td>
        <td class="p-4">${condominio ? condominio.nome : '—'}</td>
        <td class="p-4">
          <span class="px-2 py-1 ${u.status === 'ativo' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} rounded-full text-xs">
            ${u.status || 'ativo'}
          </span>
        </td>
        <td class="p-4">
          <button onclick="editarUsuario('${u.id}')" class="text-indigo-600 hover:text-indigo-800 mr-2">✏️</button>
          <button onclick="excluirUsuario('${u.id}')" class="text-red-600 hover:text-red-800">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ==================== FUNÇÕES DE RELATÓRIOS ====================

function gerarRelatorio(tipo) {
  const relatoriosRecentes = document.getElementById('relatorios-recentes');
  const data = new Date().toLocaleDateString('pt-BR');
  
  const relatorio = document.createElement('div');
  relatorio.className = 'flex items-center justify-between p-3 bg-slate-50 rounded-lg';
  
  if (tipo === 'condominios') {
    const condominios = allData.filter(item => item.type === 'condominio');
    const totalUnidades = condominios.reduce((acc, c) => acc + (c.blocos * c.unidadesPorBloco), 0);
    
    relatorio.innerHTML = `
      <div>
        <p class="font-medium">Relatório de Condomínios</p>
        <p class="text-xs text-slate-500">Total: ${condominios.length} condomínios | ${totalUnidades} unidades</p>
      </div>
      <span class="text-xs text-slate-400">${data}</span>
    `;
  } else if (tipo === 'usuarios') {
    const usuarios = allData.filter(item => item.type === 'user');
    const admins = usuarios.filter(u => u.userType === 'admin').length;
    const sindicos = usuarios.filter(u => u.userType === 'sindico').length;
    const moradores = usuarios.filter(u => u.userType === 'morador').length;
    
    relatorio.innerHTML = `
      <div>
        <p class="font-medium">Relatório de Usuários</p>
        <p class="text-xs text-slate-500">Admins: ${admins} | Síndicos: ${sindicos} | Moradores: ${moradores}</p>
      </div>
      <span class="text-xs text-slate-400">${data}</span>
    `;
  } else if (tipo === 'consumo') {
    const residencias = allData.filter(item => item.type === 'residencia');
    const ocupadas = residencias.filter(r => r.status === 'ocupado').length;
    
    relatorio.innerHTML = `
      <div>
        <p class="font-medium">Relatório de Consumo</p>
        <p class="text-xs text-slate-500">Total de unidades: ${residencias.length} | Ocupadas: ${ocupadas}</p>
      </div>
      <span class="text-xs text-slate-400">${data}</span>
    `;
  }
  
  relatoriosRecentes.prepend(relatorio);
  
  // Mantém apenas os 5 mais recentes
  while (relatoriosRecentes.children.length > 5) {
    relatoriosRecentes.removeChild(relatoriosRecentes.lastChild);
  }
  
  showToast(`Relatório de ${tipo} gerado com sucesso!`);
}

// ==================== INICIALIZAÇÃO ====================

document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Página do administrador carregada');
  iniciar();
});

// Expõe funções globalmente
window.showSection = showSection;
window.logout = logout;
window.closeToast = closeToast;

// Condomínios
window.abrirModalCondominio = abrirModalCondominio;
window.fecharModalCondominio = fecharModalCondominio;
window.salvarCondominio = salvarCondominio;
window.editarCondominio = editarCondominio;
window.excluirCondominio = excluirCondominio;
window.filtrarCondominios = filtrarCondominios;

// Síndicos
window.abrirModalSindico = abrirModalSindico;
window.fecharModalSindico = fecharModalSindico;
window.salvarSindico = salvarSindico;
window.editarSindico = editarSindico;
window.excluirSindico = excluirSindico;
window.filtrarSindicos = filtrarSindicos;

// Usuários
window.abrirModalUsuario = abrirModalUsuario;
window.fecharModalUsuario = fecharModalUsuario;
window.salvarUsuario = salvarUsuario;
window.editarUsuario = editarUsuario;
window.excluirUsuario = excluirUsuario;
window.filtrarUsuarios = filtrarUsuarios;

// Relatórios
window.gerarRelatorio = gerarRelatorio;