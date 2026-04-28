// authService.js
// Handles login, register, logout, and JWT token storage (in-memory only).
// Exposes getToken() so storageService can attach Bearer on every request.

var authService = (function () {

    // ── In-memory session (never stored in localStorage) ─────────────────────
    var _session = null; // { username, role, token }

    // ── Public API ────────────────────────────────────────────────────────────

    return {

        // Login — calls POST /api/auth/login
        login: async function (username, password) {
            try {
                var resp = await fetch(API_BASE_URL + "/auth/login", {
                    method:  "POST",
                    headers: { "Content-Type": "application/json" },
                    body:    JSON.stringify({ username: username, password: password })
                });

                var data = await resp.json();

                if (resp.ok && data.success) {
                    _session = {
                        username: data.username,
                        role:     data.role,
                        token:    data.token
                    };
                    return { success: true };
                }

                return { success: false, message: data.message || "Invalid credentials." };
            } catch (err) {
                return { success: false, message: "Cannot connect to server. Is the API running?" };
            }
        },

        // Signup — calls POST /api/auth/register
        signup: async function (username, password, role) {
            try {
                var resp = await fetch(API_BASE_URL + "/auth/register", {
                    method:  "POST",
                    headers: { "Content-Type": "application/json" },
                    body:    JSON.stringify({ username: username, password: password, role: role || "Viewer" })
                });

                var data = await resp.json();

                if (resp.ok && data.success) {
                    return { success: true };
                }

                return { success: false, error: data.message || "Registration failed." };
            } catch (err) {
                return { success: false, error: "Cannot connect to server. Is the API running?" };
            }
        },

        // Logout — clear in-memory session
        logout: function () {
            _session = null;
        },

        // Check if logged in
        isLoggedIn: function () {
            return _session !== null;
        },

        // Get the JWT token (used by storageService)
        getToken: function () {
            return _session ? _session.token : null;
        },

        // Get current username
        getCurrentUser: function () {
            return _session ? _session.username : null;
        },

        // Get current role
        getRole: function () {
            return _session ? _session.role : null;
        },

        // Is current user an Admin?
        isAdmin: function () {
            return _session && _session.role === "Admin";
        }
    };

})();
