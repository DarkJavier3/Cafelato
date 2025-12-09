// auth.js - Gestor de autenticación simplificado para 4 páginas
class AuthManager {
  constructor() {
    this.protectedPages = ['cart.html']; // Solo carrito requiere login
    this.authPages = ['login.html', 'register.html'];
    this.init();
  }
  
  init() {
    const currentPage = this.getCurrentPage();
    
    // 1. Si está en login/registro y YA está logueado → redirigir a home
    if (this.isAuthPage(currentPage) && this.isLoggedIn()) {
      this.redirectTo('index.html');
      return;
    }
    
    // 2. Si está en carrito y NO está logueado → redirigir a login
    if (this.isProtectedPage(currentPage) && !this.isLoggedIn()) {
      this.redirectTo('login.html');
      return;
    }
    
    // 3. Prevenir retroceso en login/registro
    if (this.isAuthPage(currentPage)) {
      this.preventBackNavigation();
    }
  }
  
  getCurrentPage() {
    return window.location.pathname.split('/').pop() || 'index.html';
  }
  
  isAuthPage(page) {
    return this.authPages.includes(page);
  }
  
  isProtectedPage(page) {
    return this.protectedPages.includes(page);
  }
  
  isLoggedIn() {
    // Verificación simple - ajusta según tu implementación
    const userLoggedIn = localStorage.getItem('userLoggedIn') === 'true';
    const userToken = localStorage.getItem('userToken');
    
    // Verificar si hay token y no ha expirado (ejemplo simple)
    if (userLoggedIn && userToken) {
      const loginTime = localStorage.getItem('loginTime');
      if (loginTime) {
        const hoursSinceLogin = (Date.now() - parseInt(loginTime)) / (1000 * 60 * 60);
        // Sesión expira después de 24 horas
        if (hoursSinceLogin > 24) {
          this.logout();
          return false;
        }
      }
      return true;
    }
    return false;
  }
  
  preventBackNavigation() {
    // Eliminar historial anterior
    window.history.replaceState(null, null, window.location.href);
    
    // Agregar nuevo estado
    window.history.pushState(null, null, window.location.href);
    
    // Interceptar el botón "back"
    window.onpopstate = () => {
      // Volver a agregar el estado actual
      window.history.pushState(null, null, window.location.href);
      
      // Redirigir a home si intentan retroceder
      if (this.isAuthPage(this.getCurrentPage())) {
        setTimeout(() => this.redirectTo('index.html'), 50);
      }
    };
  }
  
  login(userData) {
    // Guardar datos de sesión
    localStorage.setItem('userLoggedIn', 'true');
    localStorage.setItem('userToken', this.generateToken());
    localStorage.setItem('loginTime', Date.now().toString());
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Limpiar historial y redirigir
    this.redirectTo('index.html');
  }
  
  logout() {
    // Limpiar datos de sesión
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userToken');
    localStorage.removeItem('loginTime');
    localStorage.removeItem('userData');
    
    // Redirigir a home
    this.redirectTo('index.html');
  }
  
  redirectTo(page) {
    // Usar replace para no guardar en historial
    window.history.replaceState(null, null, page);
    window.location.replace(page);
  }
  
  generateToken() {
    // Generar un token simple
    return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
  }
  
  getCurrentUser() {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  }
}

// Crear instancia global
const auth = new AuthManager();

export default auth;