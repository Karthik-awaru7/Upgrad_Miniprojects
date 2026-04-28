// app.js
// Updated for Mini Project 2.
// All data operations are async/await.
// Pagination state tracked alongside search/filter/sort.

// ── Application State ─────────────────────────────────────────────────────────
var _state = {
    search:      "",
    department:  "",
    status:      "",
    sortBy:      "name",
    sortDir:     "asc",
    page:        1,
    pageSize:    PAGE_SIZE,
    section:     "login"
};

var _searchDebounceTimer = null;

// ── Section Navigation ────────────────────────────────────────────────────────
function showSection(section) {
    _state.section = section;

    $("#loginSection, #signupSection, #dashboardSection, #employeeSection").addClass("d-none");

    if (section === "login" || section === "signup") {
        $("#mainNavbar").addClass("d-none");
    } else {
        $("#mainNavbar").removeClass("d-none");
    }

    if (section === "login") {
        $("#loginSection").removeClass("d-none");
    } else if (section === "signup") {
        $("#signupSection").removeClass("d-none");
    } else if (section === "dashboard") {
        $("#dashboardSection").removeClass("d-none");
        $("#navDashboard").addClass("active");
        $("#navEmployees").removeClass("active");
        refreshDashboard();
    } else if (section === "employees") {
        $("#employeeSection").removeClass("d-none");
        uiService.fillDeptFilter();
        _state.page = 1;
        refreshEmployeeList();
        $("#navEmployees").addClass("active");
        $("#navDashboard").removeClass("active");
    }
}

// ── Dashboard Refresh ─────────────────────────────────────────────────────────
async function refreshDashboard() {
    try {
        var data = await dashboardService.getSummary();
        uiService.renderDashboardCards(data);
        uiService.renderDepartmentBreakdown(data.departmentBreakdown || []);
        uiService.renderRecentEmployees(data.recentEmployees || []);
    } catch (err) {
        uiService.showToast("Failed to load dashboard: " + (err.message || "Server error."), "danger");
    }
}

// ── Employee List Refresh (with current state) ────────────────────────────────
async function refreshEmployeeList() {
    try {
        var paged = await employeeService.getAll({
            search:     _state.search,
            department: _state.department,
            status:     _state.status,
            sortBy:     _state.sortBy,
            sortDir:    _state.sortDir,
            page:       _state.page,
            pageSize:   _state.pageSize
        });
        uiService.renderEmployeeTable(paged);
    } catch (err) {
        uiService.showToast("Failed to load employees: " + (err.message || "Server error."), "danger");
    }
}

// ── Refresh Both ──────────────────────────────────────────────────────────────
async function refreshAll() {
    await refreshDashboard();
    if (_state.section === "employees") {
        await refreshEmployeeList();
    }
}

// ── App Start ─────────────────────────────────────────────────────────────────
$(document).ready(function () {

    showSection("login");

    // ── NAVBAR ────────────────────────────────────────────────────────────────
    $("#navDashboard").on("click", function () { showSection("dashboard"); });
    $("#navEmployees").on("click", function () { showSection("employees"); });

    // Add Employee (navbar)
    $("#navAddEmployee, #dashAddBtn").on("click", function () {
        uiService.clearForm();
        uiService.clearFormErrors();
        $("#empModalLabel").text("Add Employee");
        $("#saveEmpBtn").text("Save Employee");
        $("#editEmpId").val("");
        new bootstrap.Modal(document.getElementById("empModal")).show();
    });

    // Logout
    $("#logoutBtn").on("click", function () {
        authService.logout();
        $("#loginForm")[0].reset();
        uiService.clearAuthErrors("login");
        showSection("login");
    });

    // ── LOGIN ─────────────────────────────────────────────────────────────────
    $("#loginForm").on("submit", async function (e) {
        e.preventDefault();

        var username = $("#loginUsername").val();
        var password = $("#loginPassword").val();
        var errors   = validationService.validateAuthForm({ username: username, password: password }, false);

        uiService.clearAuthErrors("login");

        if (Object.keys(errors).length > 0) {
            uiService.showAuthErrors(errors, "login");
            return;
        }

        var result = await authService.login(username, password);

        if (result.success) {
            $("#navbarUsername").text(authService.getCurrentUser());
            uiService.applyRoleUI();
            showSection("dashboard");
        } else {
            $("#loginErrorMsg").removeClass("d-none").text(result.message || "Invalid username or password.");
        }
    });

    // Go to signup
    $("#goToSignup").on("click", function () {
        $("#signupForm")[0].reset();
        uiService.clearAuthErrors("signup");
        showSection("signup");
    });

    // ── SIGNUP ────────────────────────────────────────────────────────────────
    $("#signupForm").on("submit", async function (e) {
        e.preventDefault();

        var username        = $("#signupUsername").val();
        var password        = $("#signupPassword").val();
        var confirmPassword = $("#signupConfirmPassword").val();
        var role            = $("#signupRole").val() || "Viewer";

        var errors = validationService.validateAuthForm(
            { username: username, password: password, confirmPassword: confirmPassword },
            true
        );
        uiService.clearAuthErrors("signup");

        if (Object.keys(errors).length > 0) {
            uiService.showAuthErrors(errors, "signup");
            return;
        }

        var result = await authService.signup(username, password, role);

        if (result.success) {
            uiService.showToast("Account created! Please login.", "success");
            setTimeout(function () { showSection("login"); }, 1200);
        } else {
            $("#signupErrorMsg").removeClass("d-none").text(result.error || "Registration failed.");
        }
    });

    // Back to login
    $("#goToLogin").on("click", function () {
        $("#loginForm")[0].reset();
        uiService.clearAuthErrors("login");
        showSection("login");
    });

    // ── SEARCH (debounced 350ms) ───────────────────────────────────────────────
    $("#searchInput").on("input", function () {
        var val = $(this).val();
        clearTimeout(_searchDebounceTimer);
        _searchDebounceTimer = setTimeout(function () {
            _state.search = val;
            _state.page   = 1;
            refreshEmployeeList();
        }, 350);
    });

    // ── DEPARTMENT FILTER ─────────────────────────────────────────────────────
    $("#deptFilter").on("change", function () {
        _state.department = $(this).val();
        _state.page = 1;
        refreshEmployeeList();
    });

    // ── STATUS FILTER ─────────────────────────────────────────────────────────
    $("#statusAll").on("click", function () {
        _state.status = "";
        _state.page   = 1;
        $("#statusAll, #statusActive, #statusInactive").removeClass("active");
        $(this).addClass("active");
        refreshEmployeeList();
    });

    $("#statusActive").on("click", function () {
        _state.status = "Active";
        _state.page   = 1;
        $("#statusAll, #statusActive, #statusInactive").removeClass("active");
        $(this).addClass("active");
        refreshEmployeeList();
    });

    $("#statusInactive").on("click", function () {
        _state.status = "Inactive";
        _state.page   = 1;
        $("#statusAll, #statusActive, #statusInactive").removeClass("active");
        $(this).addClass("active");
        refreshEmployeeList();
    });

    // ── SORT BY COLUMN ────────────────────────────────────────────────────────
    $(document).on("click", ".sortable", function () {
        var field = $(this).data("sort");

        if (_state.sortBy === field) {
            _state.sortDir = _state.sortDir === "asc" ? "desc" : "asc";
        } else {
            _state.sortBy  = field;
            _state.sortDir = "asc";
        }
        _state.page = 1;

        $(".sortable .sort-icon").html('<i class="bi bi-arrow-down-up text-muted"></i>');
        if (_state.sortDir === "asc") {
            $(this).find(".sort-icon").html('<i class="bi bi-arrow-up text-primary"></i>');
        } else {
            $(this).find(".sort-icon").html('<i class="bi bi-arrow-down text-primary"></i>');
        }

        refreshEmployeeList();
    });

    // ── PAGINATION ────────────────────────────────────────────────────────────
    $(document).on("click", ".page-nav", function (e) {
        e.preventDefault();
        var newPage = parseInt($(this).data("page"), 10);
        if (!isNaN(newPage) && newPage >= 1) {
            _state.page = newPage;
            refreshEmployeeList();
        }
    });

    // ── ADD EMPLOYEE BUTTON (list page) ───────────────────────────────────────
    $("#addEmpBtn").on("click", function () {
        uiService.clearForm();
        uiService.clearFormErrors();
        $("#empModalLabel").text("Add Employee");
        $("#saveEmpBtn").text("Save Employee");
        $("#editEmpId").val("");
        new bootstrap.Modal(document.getElementById("empModal")).show();
    });

    // ── SAVE EMPLOYEE (add or edit) ───────────────────────────────────────────
    $("#saveEmpBtn").on("click", async function () {
        var editId = $("#editEmpId").val() || null;

        var data = {
            firstName:   $("#empFirstName")  .val().trim(),
            lastName:    $("#empLastName")   .val().trim(),
            email:       $("#empEmail")      .val().trim(),
            phone:       $("#empPhone")      .val().trim(),
            department:  $("#empDepartment") .val(),
            designation: $("#empDesignation").val().trim(),
            salary:      Number($("#empSalary").val()),
            joinDate:    $("#empJoinDate")   .val(),
            status:      $("#empStatus")     .val()
        };

        var errors = validationService.validateEmployeeForm(data, editId);
        if (Object.keys(errors).length > 0) {
            uiService.showFormErrors(errors);
            return;
        }

        try {
            if (editId) {
                await employeeService.update(Number(editId), data);
                uiService.showToast(data.firstName + " " + data.lastName + " updated successfully.", "success");
            } else {
                await employeeService.add(data);
                uiService.showToast(data.firstName + " " + data.lastName + " added successfully.", "success");
            }

            bootstrap.Modal.getInstance(document.getElementById("empModal")).hide();
            uiService.fillDeptFilter();
            await refreshAll();

        } catch (err) {
            if (err && err.status === 409) {
                var serverErrors = validationService.mapServerErrors(err);
                if (Object.keys(serverErrors).length > 0) {
                    uiService.showFormErrors(serverErrors);
                } else {
                    uiService.showToast(err.message || "Conflict error.", "danger");
                }
            } else {
                uiService.showToast((err && err.message) || "Server error. Please try again.", "danger");
            }
        }
    });

    // Clear errors on field input
    $("#empForm").on("input change", ".form-control, .form-select", function () {
        $(this).removeClass("is-invalid");
    });

    // ── VIEW EMPLOYEE ─────────────────────────────────────────────────────────
    $(document).on("click", ".viewBtn", async function () {
        var id = $(this).data("id");
        try {
            var emp = await employeeService.getById(id);
            if (emp) uiService.showViewModal(emp);
        } catch (err) {
            uiService.showToast("Could not load employee.", "danger");
        }
    });

    // ── EDIT EMPLOYEE ─────────────────────────────────────────────────────────
    $(document).on("click", ".editBtn", async function () {
        var id = $(this).data("id");
        try {
            var emp = await employeeService.getById(id);
            if (emp) {
                uiService.clearFormErrors();
                uiService.populateForm(emp);
                $("#editEmpId").val(emp.id);
                $("#empModalLabel").text("Edit Employee");
                $("#saveEmpBtn").text("Update Employee");
                new bootstrap.Modal(document.getElementById("empModal")).show();
            }
        } catch (err) {
            uiService.showToast("Could not load employee for editing.", "danger");
        }
    });

    // ── DELETE EMPLOYEE ───────────────────────────────────────────────────────
    $(document).on("click", ".deleteBtn", async function () {
        var id = $(this).data("id");
        try {
            var emp = await employeeService.getById(id);
            if (emp) {
                $("#deleteEmpName").text(emp.firstName + " " + emp.lastName);
                $("#confirmDeleteBtn").data("id", emp.id);
                new bootstrap.Modal(document.getElementById("deleteModal")).show();
            }
        } catch (err) {
            uiService.showToast("Could not load employee.", "danger");
        }
    });

    $("#confirmDeleteBtn").on("click", async function () {
        var id   = $(this).data("id");
        var name = $("#deleteEmpName").text() || "Employee";

        try {
            await employeeService.remove(id);
            bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
            uiService.showToast(name + " deleted successfully.", "danger");

            // Navigate back to page 1 if last record on current page was deleted
            if (_state.page > 1) _state.page--;

            uiService.fillDeptFilter();
            await refreshAll();
        } catch (err) {
            uiService.showToast((err && err.message) || "Delete failed.", "danger");
        }
    });

}); // end document.ready
