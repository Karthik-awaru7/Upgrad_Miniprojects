// validationService.js
// Updated for Mini Project 2.
// Client-side validation unchanged.
// Added mapServerErrors() to translate API 409 Conflict into field errors.

var validationService = {

    // Validate employee add/edit form (client-side, runs before API call)
    validateEmployeeForm: function (data, editId) {
        var errors = {};

        if (!data.firstName || data.firstName.trim() === "")
            errors.firstName = "First name is required.";

        if (!data.lastName || data.lastName.trim() === "")
            errors.lastName = "Last name is required.";

        if (!data.email || data.email.trim() === "") {
            errors.email = "Email is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.email = "Please enter a valid email address.";
        }

        if (!data.phone || data.phone.trim() === "") {
            errors.phone = "Phone number is required.";
        } else if (!/^\d{10}$/.test(data.phone.trim())) {
            errors.phone = "Phone number must be exactly 10 digits.";
        }

        if (!data.department || data.department === "")
            errors.department = "Please select a department.";

        if (!data.designation || data.designation.trim() === "")
            errors.designation = "Designation is required.";

        if (!data.salary && data.salary !== 0) {
            errors.salary = "Salary is required.";
        } else if (isNaN(data.salary) || Number(data.salary) <= 0) {
            errors.salary = "Salary must be a positive number.";
        }

        if (!data.joinDate || data.joinDate === "")
            errors.joinDate = "Join date is required.";

        if (!data.status || data.status === "")
            errors.status = "Please select a status.";

        return errors;
    },

    // Validate login/signup form
    validateAuthForm: function (data, isSignup) {
        var errors = {};

        if (!data.username || data.username.trim() === "")
            errors.username = "Username is required.";

        if (!data.password || data.password.trim() === "") {
            errors.password = "Password is required.";
        } else if (isSignup && data.password.length < 6) {
            errors.password = "Password must be at least 6 characters.";
        }

        if (isSignup) {
            if (!data.confirmPassword || data.confirmPassword.trim() === "") {
                errors.confirmPassword = "Please confirm your password.";
            } else if (data.password !== data.confirmPassword) {
                errors.confirmPassword = "Passwords do not match.";
            }
        }

        return errors;
    },

    // Translate API 409 Conflict / server errors into field-level errors
    mapServerErrors: function (apiError) {
        var errors = {};
        if (apiError && apiError.status === 409) {
            var msg = (apiError.message || "").toLowerCase();
            if (msg.indexOf("email") !== -1) {
                errors.email = "This email is already used by another employee.";
            }
        }
        return errors;
    }

};
