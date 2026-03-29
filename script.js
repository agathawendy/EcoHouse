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
          allData = [...USUARIOS_MOCK];
        }
      }
    } catch (error) {
      console.error('❌ Erro ao carregar dados do SDK:', error);
      // SÓ USA MOCK SE NÃO TIVER NENHUM DADO
      if (allData.length === 0) {
        console.log('⚠️ Usando dados mock devido a erro');
        allData = [...USUARIOS_MOCK];
      }
    }
  } else {
    console.warn('⚠️ SDK não encontrado');
    // SÓ USA MOCK SE NÃO TIVER NENHUM DADO
    if (allData.length === 0) {
      console.log('⚠️ Usando dados mock');
      allData = [...USUARIOS_MOCK];
    }
  }
  
  dadosCarregados = true;
  console.log('📊 allData final:', allData.length, 'registros');
  return allData;
}

// ==================== CARREGAR BACKUP AO INICIAR ====================
function carregarBackup() {
  try {
    const backup = localStorage.getItem('usuarios_backup');
    if (backup) {
      const backupUsers = JSON.parse(backup);
      if (backupUsers.length > 0) {
        // Adiciona usuários do backup que não estão no allData
        backupUsers.forEach(user => {
          if (!allData.some(u => u.email === user.email)) {
            allData.push(user);
          }
        });
        console.log('📦 Usuários carregados do backup:', backupUsers.length);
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
        window.location.href = 'administrador.html';
      } else {
        console.log('⚠️ Tipo desconhecido, indo para index');
        window.location.href = 'index.html';
      }
    }, 800);
  } else {
    console.log('❌ Usuário NÃO encontrado!');
    console.log('📧 Email procurado:', email);
    console.log('🔑 Senha procurada:', password);
    console.log('👥 Usuários disponíveis:', allData.map(u => ({ 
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

// Expõe funções globalmente
window.showLogin = showLogin;
window.showRegister = showRegister;
window.closeToast = closeToast;
window.checkAuth = checkAuth;