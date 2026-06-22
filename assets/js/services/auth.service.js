/**
 * Servicio de autenticación.
 * Gestiona sesión con localStorage.currentUser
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
      id: 'usr-operador',
      name: 'Valentina Ospina Ríos',
      email: 'operador@SCKsystems.com.co',
      password: 'Oper@2026!',
      role: 'operador'
    },
    {
      id: 'usr-supervisor',
      name: 'Supervisor',
      email: 'supervisor@SCKsystems.com.co',
      password: 'Super@2026!',
      role: 'supervisor'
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

  function getHomePage() {
    return isAdmin() ? 'services.html' : 'inbox.html';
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

  /**
   * Busca usuario por credenciales.
   * @param {Array} users
   * @param {string} email
   * @param {string} password
   * @returns {Object|null}
   */
  function findUser(users, email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    return users.find(function (item) {
      return item.email.toLowerCase() === normalizedEmail && item.password === password;
    }) || null;
  }

  /**
   * Valida credenciales contra users.json con respaldo local.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object|null>}
   */
  function login(email, password) {
    if (typeof StorageService !== 'undefined') {
      return StorageService.getUsers()
        .then(function (users) {
          return findUser(users, email, password) || findUser(USERS, email, password);
        })
        .catch(function () {
          return findUser(USERS, email, password);
        });
    }

    return Promise.resolve(findUser(USERS, email, password));
  }

  return {
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    clearSession: clearSession,
    isAuthenticated: isAuthenticated,
    isAdmin: isAdmin,
    getHomePage: getHomePage,
    getRememberedEmail: getRememberedEmail,
    login: login
  };
})();
