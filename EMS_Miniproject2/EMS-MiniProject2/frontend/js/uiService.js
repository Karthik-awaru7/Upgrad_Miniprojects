// uiService.js
// Updated for Mini Project 2.
// renderEmployeeTable() now accepts a paged result object and renders pagination.
// applyRoleUI() shows/hides write buttons based on Admin/Viewer role.

var uiService = {

    // Generate initials avatar
    getAvatar: function (emp) {
        var initials = emp.firstName[0] + emp.lastName[0];
        var colors = ["#2d6cdf","#28a745","#dc3545","#f4b400","#17a2b8","#6f42c1","#fd7e14","#20c997"];
        var color  = colors[emp.id % colors.length];
        return '<div class="emp-avatar" style="background:' + color + '">' + initials.toUpperCase() + '</div>';
    },

    // Department badge
    getDeptBadge: function (dept) {
        var classMap = {
            "Engineering": "badge-engineering",
            "Marketing":   "badge-marketing",
            "HR":          "badge-hr",
            "Finance":     "badge-finance",
            "Operations":  "badge-operations"
        };
        return '<span class="dept-badge ' + (classMap[dept] || "") + '">' + dept + '</span>';
    },

    // Status badge
    getStatusBadge: function (status) {
        if (status === "Active") return '<span class="badge-status-active">Active</span>';
        return '<span class="badge-status-inactive">Inactive</span>';
    },

    // Format salary (Indian locale)
    formatSalary: function (salary) {
        return "₹" + Number(salary).toLocaleString("en-IN");
    },

    // Format date YYYY-MM-DD → DD Mon YYYY
    formatDate: function (dateStr) {
        var d = new Date(dateStr);
        var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
        return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
    },

    // ── Render employee table (accepts PagedResult from API) ──────────────────
    renderEmployeeTable: function (paged) {
        var list       = paged.data       || [];
        var totalCount = paged.totalCount || 0;
        var page       = paged.page       || 1;
        var pageSize   = paged.pageSize   || PAGE_SIZE;
        var totalPages = paged.totalPages || 1;

        var isAdmin = authService.isAdmin();
        var html = "";

        if (list.length === 0) {
            html = '<tr><td colspan="10" class="text-center py-4 text-muted">' +
                   '<i class="bi bi-search fs-4 d-block mb-2"></i>No employees found.</td></tr>';
            $("#employeeTableBody").html(html);
            $("#employeeCount").text("Showing 0 of " + totalCount + " employees");
            $("#paginationBar").html("");
            return;
        }

        for (var i = 0; i < list.length; i++) {
            var e = list[i];
            html += '<tr>';
            html += '<td class="text-muted fw-semibold">#' + e.id + '</td>';
            html += '<td>' + this.getAvatar(e) + '</td>';
            html += '<td class="fw-semibold">' + e.firstName + ' ' + e.lastName + '</td>';
            html += '<td class="text-muted small">' + e.email + '</td>';
            html += '<td>' + this.getDeptBadge(e.department) + '</td>';
            html += '<td class="small">' + e.designation + '</td>';
            html += '<td class="fw-semibold">' + this.formatSalary(e.salary) + '</td>';
            html += '<td class="small text-muted">' + this.formatDate(e.joinDate) + '</td>';
            html += '<td>' + this.getStatusBadge(e.status) + '</td>';
            html += '<td>';
            html += '<button class="btn btn-action btn-view viewBtn" data-id="' + e.id + '" title="View"><i class="bi bi-eye"></i></button> ';
            if (isAdmin) {
                html += '<button class="btn btn-action btn-edit editBtn" data-id="' + e.id + '" title="Edit"><i class="bi bi-pencil"></i></button> ';
                html += '<button class="btn btn-action btn-delete deleteBtn" data-id="' + e.id + '" title="Delete"><i class="bi bi-trash"></i></button>';
            }
            html += '</td>';
            html += '</tr>';
        }

        $("#employeeTableBody").html(html);

        // Record count label: "Showing X–Y of Z employees"
        var from = (page - 1) * pageSize + 1;
        var to   = Math.min(page * pageSize, totalCount);
        $("#employeeCount").text("Showing " + from + "–" + to + " of " + totalCount + " employees");

        // ── Pagination bar ────────────────────────────────────────────────────
        this.renderPagination(page, totalPages, totalCount);
    },

    // Render Bootstrap pagination bar
    renderPagination: function (page, totalPages, totalCount) {
        if (totalPages <= 1) {
            $("#paginationBar").html("");
            return;
        }

        var html = '<nav aria-label="Employee pagination"><ul class="pagination pagination-sm mb-0 flex-wrap">';

        // Previous
        html += '<li class="page-item' + (page === 1 ? ' disabled' : '') + '">';
        html += '<a class="page-link page-nav" data-page="' + (page - 1) + '" href="#">&laquo; Prev</a></li>';

        // Page numbers (show window around current page)
        var start = Math.max(1, page - 2);
        var end   = Math.min(totalPages, page + 2);

        if (start > 1) {
            html += '<li class="page-item"><a class="page-link page-nav" data-page="1" href="#">1</a></li>';
            if (start > 2) html += '<li class="page-item disabled"><span class="page-link">…</span></li>';
        }

        for (var i = start; i <= end; i++) {
            html += '<li class="page-item' + (i === page ? ' active' : '') + '">';
            html += '<a class="page-link page-nav" data-page="' + i + '" href="#">' + i + '</a></li>';
        }

        if (end < totalPages) {
            if (end < totalPages - 1) html += '<li class="page-item disabled"><span class="page-link">…</span></li>';
            html += '<li class="page-item"><a class="page-link page-nav" data-page="' + totalPages + '" href="#">' + totalPages + '</a></li>';
        }

        // Next
        html += '<li class="page-item' + (page === totalPages ? ' disabled' : '') + '">';
        html += '<a class="page-link page-nav" data-page="' + (page + 1) + '" href="#">Next &raquo;</a></li>';

        html += '</ul></nav>';
        $("#paginationBar").html(html);
    },

    // ── Role-based UI: show/hide Admin-only controls ──────────────────────────
    applyRoleUI: function () {
        var isAdmin = authService.isAdmin();

        // Navbar Add Employee button
        if (isAdmin) {
            $("#navAddEmployee").removeClass("d-none");
            $("#viewerNotice").addClass("d-none");
            $("#addEmpBtn").removeClass("d-none");
        } else {
            $("#navAddEmployee").addClass("d-none");
            $("#viewerNotice").removeClass("d-none");
            $("#addEmpBtn").addClass("d-none");
        }

        // Role badge in navbar
        var role = authService.getRole() || "Viewer";
        $("#roleBadge")
            .text(role)
            .removeClass("badge-admin badge-viewer")
            .addClass(role === "Admin" ? "badge-admin" : "badge-viewer");
    },

    // Render dashboard KPI cards
    renderDashboardCards: function (summary) {
        $("#statTotal")   .text(summary.total);
        $("#statActive")  .text(summary.active);
        $("#statInactive").text(summary.inactive);
        $("#statDepts")   .text(summary.departments);
    },

    // Render department breakdown table
    renderDepartmentBreakdown: function (breakdown) {
        var colorMap = {
            "Engineering": "#2d6cdf",
            "Marketing":   "#f4b400",
            "HR":          "#17a2b8",
            "Finance":     "#28a745",
            "Operations":  "#6c757d"
        };
        var html = "";
        for (var i = 0; i < breakdown.length; i++) {
            var d = breakdown[i];
            var color = colorMap[d.department] || "#aaa";
            html += '<tr>';
            html += '<td>' + this.getDeptBadge(d.department) + '</td>';
            html += '<td class="fw-semibold">' + d.count + '</td>';
            html += '<td style="width:160px"><div class="progress" style="height:8px">';
            html += '<div class="progress-bar" style="width:' + d.percentage + '%;background:' + color + '"></div>';
            html += '</div></td>';
            html += '<td class="text-muted small">' + d.percentage + '%</td>';
            html += '</tr>';
        }
        $("#deptBreakdownBody").html(html);
    },

    // Render recent employees panel
    renderRecentEmployees: function (list) {
        var html = "";
        for (var i = 0; i < list.length; i++) {
            var e = list[i];
            html += '<div class="recent-emp-item d-flex align-items-center justify-content-between">';
            html += '<div class="d-flex align-items-center gap-3">';
            html += this.getAvatar(e);
            html += '<div><div class="fw-semibold small">' + e.firstName + ' ' + e.lastName + '</div>';
            html += '<div class="text-muted" style="font-size:12px">' + e.designation + '</div></div>';
            html += '</div>';
            html += '<div class="d-flex gap-1">' + this.getDeptBadge(e.department) + ' ' + this.getStatusBadge(e.status) + '</div>';
            html += '</div>';
        }
        $("#recentEmployeesList").html(html);
    },

    // Populate form for edit mode
    populateForm: function (emp) {
        $("#empFirstName") .val(emp.firstName);
        $("#empLastName")  .val(emp.lastName);
        $("#empEmail")     .val(emp.email);
        $("#empPhone")     .val(emp.phone);
        $("#empDepartment").val(emp.department);
        $("#empDesignation").val(emp.designation);
        $("#empSalary")    .val(emp.salary);
        $("#empJoinDate")  .val(emp.joinDate);
        $("#empStatus")    .val(emp.status);
    },

    // Clear form
    clearForm: function () {
        $("#empForm")[0].reset();
        $("#editEmpId").val("");
    },

    // Show inline errors on employee form
    showFormErrors: function (errors) {
        this.clearFormErrors();
        var fieldMap = {
            firstName:   "#empFirstName",
            lastName:    "#empLastName",
            email:       "#empEmail",
            phone:       "#empPhone",
            department:  "#empDepartment",
            designation: "#empDesignation",
            salary:      "#empSalary",
            joinDate:    "#empJoinDate",
            status:      "#empStatus"
        };
        for (var field in errors) {
            var $el = $(fieldMap[field]);
            if ($el.length) {
                $el.addClass("is-invalid");
                $el.next(".invalid-feedback").text(errors[field]);
            }
        }
    },

    // Clear form errors
    clearFormErrors: function () {
        $("#empForm .is-invalid").removeClass("is-invalid");
        $("#empForm .invalid-feedback").text("");
    },

    // Show auth errors
    showAuthErrors: function (errors, formPrefix) {
        this.clearAuthErrors(formPrefix);
        if (errors.username)       $("#" + formPrefix + "Username").addClass("is-invalid").next(".invalid-feedback").text(errors.username);
        if (errors.password)       $("#" + formPrefix + "Password").addClass("is-invalid").next(".invalid-feedback").text(errors.password);
        if (errors.confirmPassword) $("#signupConfirmPassword").addClass("is-invalid").next(".invalid-feedback").text(errors.confirmPassword);
    },

    // Clear auth errors
    clearAuthErrors: function (formPrefix) {
        $("#" + formPrefix + "Form .is-invalid").removeClass("is-invalid");
        $("#" + formPrefix + "Form .invalid-feedback").text("");
        $("#" + formPrefix + "ErrorMsg").addClass("d-none").text("");
    },

    // Toast notification
    showToast: function (message, type) {
        type = type || "success";
        var icons = {
            success: "bi-check-circle-fill",
            danger:  "bi-x-circle-fill",
            warning: "bi-exclamation-triangle-fill"
        };
        var $toast = $("#appToast");
        $toast.find(".toast-body").html('<i class="bi ' + (icons[type] || icons.success) + ' me-2"></i>' + message);
        $toast.removeClass("text-bg-success text-bg-danger text-bg-warning").addClass("text-bg-" + type);
        var toastEl = new bootstrap.Toast($toast[0]);
        toastEl.show();
    },

    // Fill department dropdown (fixed list, always same 5)
    fillDeptFilter: function () {
        var depts = employeeService.getDepartments();
        $("#deptFilter").find("option:not(:first)").remove();
        for (var i = 0; i < depts.length; i++) {
            $("#deptFilter").append('<option value="' + depts[i] + '">' + depts[i] + '</option>');
        }
    },

    // View modal
    showViewModal: function (emp) {
        var colors  = ["#2d6cdf","#28a745","#dc3545","#f4b400","#17a2b8","#6f42c1","#fd7e14","#20c997"];
        var color   = colors[emp.id % colors.length];
        var initials = (emp.firstName[0] + emp.lastName[0]).toUpperCase();

        var html  = '<div class="text-center mb-3">';
        html += '<div class="view-avatar mx-auto" style="background:' + color + '">' + initials + '</div>';
        html += '<h5 class="mt-2 mb-1 fw-bold">' + emp.firstName + ' ' + emp.lastName + '</h5>';
        html += this.getDeptBadge(emp.department);
        html += '</div>';
        html += '<div class="row g-3 mt-1">';
        html += '<div class="col-6"><div class="view-label">EMAIL</div><div class="view-value">' + emp.email + '</div></div>';
        html += '<div class="col-6"><div class="view-label">PHONE</div><div class="view-value">' + emp.phone + '</div></div>';
        html += '<div class="col-6"><div class="view-label">DESIGNATION</div><div class="view-value">' + emp.designation + '</div></div>';
        html += '<div class="col-6"><div class="view-label">ANNUAL SALARY</div><div class="view-value text-primary fw-bold">' + this.formatSalary(emp.salary) + '</div></div>';
        html += '<div class="col-6"><div class="view-label">JOIN DATE</div><div class="view-value">' + this.formatDate(emp.joinDate) + '</div></div>';
        html += '<div class="col-6"><div class="view-label">STATUS</div><div class="view-value">' + this.getStatusBadge(emp.status) + '</div></div>';
        html += '</div>';

        $("#viewModalBody").html(html);
        var modal = new bootstrap.Modal(document.getElementById("viewModal"));
        modal.show();
    }

};
