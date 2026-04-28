// storageService.js
// REPLACED for Mini Project 2.
// All methods now make real fetch() calls to the .NET 8 Web API.
// The public method signatures are identical to Mini Project 1 —
// only the implementation inside changed.

var storageService = (function () {

    // ── Auth header helper ────────────────────────────────────────────────────
    function _headers(withAuth) {
        if (withAuth === undefined) withAuth = true;
        var h = { "Content-Type": "application/json" };
        if (withAuth) {
            var token = authService.getToken ? authService.getToken() : null;
            if (token) h["Authorization"] = "Bearer " + token;
        }
        return h;
    }

    // ── Handle API responses ──────────────────────────────────────────────────
    async function _handle(resp) {
        if (resp.status === 401) throw { status: 401, message: "Unauthorised. Please log in again." };
        if (resp.status === 403) throw { status: 403, message: "Access denied. Admin role required." };
        if (resp.status === 404) throw { status: 404, message: "Record not found." };
        if (resp.status === 409) {
            var body = await resp.json().catch(function () { return {}; });
            throw { status: 409, message: body.message || "Conflict." };
        }
        if (!resp.ok) {
            var errBody = await resp.json().catch(function () { return {}; });
            throw { status: resp.status, message: errBody.message || "API error." };
        }
        // 204 No Content
        if (resp.status === 204) return null;
        return resp.json();
    }

    // ── Public API ────────────────────────────────────────────────────────────
    return {

        // GET /api/employees with query params
        getAll: async function (params) {
            var qs = new URLSearchParams();
            if (params) {
                if (params.search)     qs.set("search",     params.search);
                if (params.department) qs.set("department", params.department);
                if (params.status)     qs.set("status",     params.status);
                if (params.sortBy)     qs.set("sortBy",     params.sortBy);
                if (params.sortDir)    qs.set("sortDir",    params.sortDir);
                if (params.page)       qs.set("page",       params.page);
                if (params.pageSize)   qs.set("pageSize",   params.pageSize);
            }
            var url = API_BASE_URL + "/employees?" + qs.toString();
            var resp = await fetch(url, { headers: _headers() });
            return _handle(resp);
        },

        // GET /api/employees/{id}
        getById: async function (id) {
            var resp = await fetch(API_BASE_URL + "/employees/" + id, { headers: _headers() });
            return _handle(resp);
        },

        // POST /api/employees
        add: async function (data) {
            var resp = await fetch(API_BASE_URL + "/employees", {
                method:  "POST",
                headers: _headers(),
                body:    JSON.stringify(data)
            });
            return _handle(resp);
        },

        // PUT /api/employees/{id}
        update: async function (id, data) {
            var resp = await fetch(API_BASE_URL + "/employees/" + id, {
                method:  "PUT",
                headers: _headers(),
                body:    JSON.stringify(data)
            });
            return _handle(resp);
        },

        // DELETE /api/employees/{id}
        remove: async function (id) {
            var resp = await fetch(API_BASE_URL + "/employees/" + id, {
                method:  "DELETE",
                headers: _headers()
            });
            return _handle(resp);
        },

        // GET /api/employees/dashboard
        getDashboard: async function () {
            var resp = await fetch(API_BASE_URL + "/employees/dashboard", { headers: _headers() });
            return _handle(resp);
        }
    };

})();
