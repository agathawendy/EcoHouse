// ==================== auth.js - GERENCIADOR DE AUTENTICAÇÃO ====================

// Verifica se usuário está logado e redireciona baseado no tipo
function requireAuth(allowedTypes = []) {
  const userData = sessionStorage.getItem('currentUser');
  
  if (!userData) {
    // Não está logado - redireciona para login
    window.location.href = 'index.html';
    return null;
  }
  
  try {
    const user = JSON.parse(userData);
    
    // Se especificou tipos permitidos, verifica
    if (allowedTypes.length > 0 && !allowedTypes.includes(user.userType)) {
      // Tipo não permitido - redireciona para página apropriada
      redirectToUserPage(user);
      return null;
    }
    
    return user;
  } catch (e) {
    console.error('Erro ao processar usuário:', e);
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
    return null;
  }
}

// Função de redirecionamento baseado no tipo
function redirectToUserPage(user) {
  if (!user) {
    window.location.href = 'index.html';
    return;
  }
  
  const pages = {
    'sindico': 'sindicoco.html',
    'morador': 'morador.html',
    'admin': 'admin.html'
  };
  
  const targetPage = pages[user.userType] || 'index.html';
  
  // Redirecionamento IMEDIATO - sem setTimeout
  if (window.location.pathname.includes(targetPage)) {
    return; // Já está na página correta
  }
  
  window.location.href = targetPage;
}

// Versão otimizada do login
async function loginUser(email, password) {
  console.log('🔍 Tentando login:', { email });
  
  // Busca usuário no allData
  const user = allData.find(u => u.email === email && u.password === password);
  
  if (user) {
    // Salva na sessão
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    
    // Redireciona IMEDIATAMENTE
    redirectToUserPage(user);
    return true;
  }
  
  return false;
}

// Versão otimizada do registro
async function registerUser(userData) {
  try {
    // Verifica se email já existe
    const existing = allData.find(u => u.email === userData.email);
    if (existing) {
      return { success: false, message: "E-mail já cadastrado!" };
    }
    
    // Cria usuário
    const newUser = {
      type: 'user',
      ...userData,
      createdAt: new Date().toISOString()
    };
    
    // Salva no SDK
    const result = await window.dataSdk.create(newUser);
    
    if (result) {
      // Login automático
      sessionStorage.setItem('currentUser', JSON.stringify(newUser));
      
      // Redireciona IMEDIATAMENTE
      redirectToUserPage(newUser);
      return { success: true, user: newUser };
    }
    
    return { success: false, message: "Erro ao cadastrar" };
  } catch (err) {
    console.error('Erro no registro:', err);
    return { success: false, message: "Erro no servidor" };
  }
}

// Logout
function logoutUser() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

// Expõe funções globalmente
window.auth = {
  require: requireAuth,
  redirect: redirectToUserPage,
  login: loginUser,
  register: registerUser,
  logout: logoutUser
};