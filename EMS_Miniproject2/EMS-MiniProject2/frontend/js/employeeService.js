// employeeService.js
// Updated for Mini Project 2.
// All methods are now async delegates to storageService.
// applyFilters() removed — filtering/sorting now happens server-side.
// Public interface unchanged so all callers need no architectural change.

var employeeService = {

    // Get paged employee list (with server-side search/filter/sort/pagination)
    getAll: async function (params) {
        return storageService.getAll(params);
    },

    // Get one employee by id
    getById: async function (id) {
        return storageService.getById(id);
    },

    // Add new employee
    add: async function (data) {
        return storageService.add(data);
    },

    // Update existing employee
    update: async function (id, data) {
        return storageService.update(id, data);
    },

    // Delete employee
    remove: async function (id) {
        return storageService.remove(id);
    },

    // Fixed department list (same as MP1 — always the canonical 5)
    getDepartments: function () {
        return ["Engineering", "Marketing", "HR", "Finance", "Operations"];
    }

};
