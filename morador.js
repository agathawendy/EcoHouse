// ==================== VERIFICAÇÃO DE AUTENTICAÇÃO ====================
const user = checkAuth();
if (!user) {
  // Se não tiver usuário logado, redireciona para login
  window.location.href = 'index.html';
}

// Se quiser, pode usar a variável 'user' que já vem preenchida
console.log('Usuário logado:', user);

// ==================== INICIALIZAÇÃO ====================
let currentUser = user; // Usa o usuário da verificação

document.addEventListener('DOMContentLoaded', async () => {
  // Atualiza informações na tela
  document.getElementById('welcome-message').innerHTML = `Bem-vindo, ${currentUser.name}`;
  document.getElementById('user-unit').innerHTML = `Unidade: ${currentUser.unit || 'Não informada'}`;
  document.getElementById('current-date').innerHTML = new Date().toLocaleDateString('pt-BR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  // Carrega dados do usuário
  await loadUserData();
});

// ==================== CARREGAMENTO DE DADOS ====================
async function loadUserData() {
  // Simula carregamento de dados do SDK
  // Em produção, você buscaria do dataSdk
  
  // Dados mockados para exemplo
  document.getElementById('consumo-energia').innerHTML = '245 kWh';
  document.getElementById('consumo-agua').innerHTML = '12.5 m³';
}

// ==================== NAVEGAÇÃO ENTRE SEÇÕES ====================
function showSection(section) {
  // Esconde todas as seções
  const sections = ['dashboard', 'historico', 'alertas', 'comunicados'];
  sections.forEach(s => {
    const element = document.getElementById(`${s}-section`);
    if (element) element.classList.add('hidden');
  });
  
  // Mostra a seção selecionada
  const selectedSection = document.getElementById(`${section}-section`);
  if (selectedSection) selectedSection.classList.remove('hidden');
  
  // Atualiza título
  const titles = {
    'dashboard': 'Meu Dashboard',
    'historico': 'Histórico de Consumo',
    'alertas': 'Alertas',
    'comunicados': 'Comunicados'
  };
  document.getElementById('page-title').innerHTML = titles[section] || 'EcoHouse';
}

// ==================== LOGOUT ====================
function logout() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

// ==================== TOAST ====================
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = toast.querySelector('.toast-message');
  toastMessage.innerHTML = `<strong>${message}</strong>`;
  toast.classList.remove('hide');
  toast.classList.add('show');
  setTimeout(() => toast.classList.replace('show', 'hide'), 3000);
}

function closeToast() {
  const toast = document.getElementById('toast');
  toast.classList.remove('show');
  toast.classList.add('hide');
}

// Expõe funções globalmente
window.showSection = showSection;
window.logout = logout;
window.closeToast = closeToast;