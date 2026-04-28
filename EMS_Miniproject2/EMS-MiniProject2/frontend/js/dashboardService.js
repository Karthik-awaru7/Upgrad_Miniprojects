// dashboardService.js
// Updated for Mini Project 2.
// getSummary() makes ONE call to /api/employees/dashboard which returns
// KPIs, department breakdown, and recent employees all together.

var dashboardService = {

    // Fetch all dashboard data in a single API call
    getSummary: async function () {
        return storageService.getDashboard();
    }

};
