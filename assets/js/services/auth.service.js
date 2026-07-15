/**
 * Servicio de autenticación.
 * Gestiona sesión con localStorage.currentUser
 * Roles demo: Ciudadano, Funcionario, Administrador (simulados).
 */
const AuthService = (function () {
  'use strict';

  const KEY = 'currentUser';
  const REMEMBER_KEY = 'rememberUser';

  /* Usuarios embebidos — sincronizados con assets/data/users.json */
  const USERS = [
    {
      id: 'usr-admin',
      name: 'Sofía Martínez',
      email: 'admin@SCKsystems.com.co',
      password: 'Admin@2026!',
      role: 'administrador'
    },
    {
      id: 'usr-funcionario',
      name: 'Valentina Ospina Ríos',
      email: 'operador@SCKsystems.com.co',
      password: 'Oper@2026!',
      role: 'funcionario'
    },
    {
      id: 'usr-ciudadano',
      name: 'Carlos Pérez Ciudadano',
      email: 'ciudadano@SCKsystems.com.co',
      password: 'Ciudadano@2026!',
      role: 'ciudadano'
    },
    /* Compatibilidad con credenciales previas del demo */
    {
      id: 'usr-operador-legacy',
      name: 'Valentina Ospina Ríos',
      email: 'funcionario@SCKsystems.com.co',
      password: 'Funcionario@2026!',
      role: 'funcionario'
    },
    {
      id: 'usr-supervisor-legacy',
      name: 'Supervisor',
      email: 'supervisor@SCKsystems.com.co',
      password: 'Super@2026!',
      role: 'funcionario'
    }
  ];

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setCurrentUser(user, remember) {
    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    localStorage.setItem(KEY, JSON.stringify(session));

    if (remember) {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({
        email: user.email,
        remember: true
      }));
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
  }

  function clearSession() {
    localStorage.removeItem(KEY);
  }

  function isAuthenticated() {
    return getCurrentUser() !== null;
  }

  function isAdmin() {
    const user = getCurrentUser();
    return user !== null && user.role === 'administrador';
  }

  function isCiudadano() {
    const user = getCurrentUser();
    return user !== null && user.role === 'ciudadano';
  }

  function isFuncionario() {
    const user = getCurrentUser();
    return user !== null && (user.role === 'funcionario' || user.role === 'operador' || user.role === 'supervisor');
  }

  function getHomePage() {
    if (isAdmin()) return 'services.html';
    if (isCiudadano()) return 'fpqrs-form.html';
    return 'inbox.html';
  }

  function getRememberedEmail() {
    try {
      const raw = localStorage.getItem(REMEMBER_KEY);
      if (!raw) {
        return '';
      }
      const data = JSON.parse(raw);
      return data.remember ? data.email : '';
    } catch (error) {
      return '';
    }
  }

  function findUser(users, email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    return users.find(function (item) {
      return item.email.toLowerCase() === normalizedEmail && item.password === password;
    }) || null;
  }

  function normalizeRole(user) {
    if (!user) return null;
    if (user.role === 'operador' || user.role === 'supervisor') {
      return Object.assign({}, user, { role: 'funcionario' });
    }
    return user;
  }

  function login(email, password) {
    if (typeof StorageService !== 'undefined') {
      return StorageService.getUsers()
        .then(function (users) {
          return normalizeRole(findUser(users, email, password) || findUser(USERS, email, password));
        })
        .catch(function () {
          return normalizeRole(findUser(USERS, email, password));
        });
    }

    return Promise.resolve(normalizeRole(findUser(USERS, email, password)));
  }

  return {
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    clearSession: clearSession,
    isAuthenticated: isAuthenticated,
    isAdmin: isAdmin,
    isCiudadano: isCiudadano,
    isFuncionario: isFuncionario,
    getHomePage: getHomePage,
    getRememberedEmail: getRememberedEmail,
    login: login
  };
})();
