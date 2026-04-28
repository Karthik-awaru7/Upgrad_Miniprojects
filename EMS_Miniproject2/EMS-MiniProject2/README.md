# Employee Management System — Mini Project 2

**Batch:** Batch 7  
**Name:** Chinha Ramakrishna  
**Project:** Full-Stack EMS — .NET 8 Web API + SQL Server + JWT + Bootstrap Frontend

---

## Project Structure

```
EMS-MiniProject2/
├── EMS.API/                        ← .NET 8 Web API
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── EmployeesController.cs
│   ├── Data/
│   │   └── AppDbContext.cs         ← EF Core DbContext + seed data
│   ├── DTOs/
│   │   └── EmployeeDtos.cs
│   ├── Models/
│   │   ├── Employee.cs
│   │   └── AppUser.cs
│   ├── Services/
│   │   ├── IEmployeeRepository.cs
│   │   ├── EmployeeRepository.cs
│   │   ├── EmployeeService.cs
│   │   └── AuthService.cs
│   ├── Program.cs
│   ├── appsettings.json
│   └── EMS.API.csproj
│
├── EMS.Tests/                      ← NUnit + Moq test project
│   ├── Services/
│   │   ├── EmployeeServiceTests.cs
│   │   └── AuthServiceTests.cs
│   ├── Integration/
│   │   └── EmployeeIntegrationTests.cs
│   └── EMS.Tests.csproj
│
└── frontend/                       ← Updated HTML/CSS/JS frontend
    ├── index.html
    ├── css/styles.css
    └── js/
        ├── config.js               ← NEW: API_BASE_URL constant
        ├── authService.js          ← UPDATED: JWT login/register
        ├── storageService.js       ← REPLACED: real fetch() calls
        ├── employeeService.js      ← UPDATED: async delegates
        ├── validationService.js    ← UPDATED: mapServerErrors()
        ├── dashboardService.js     ← UPDATED: single API call
        ├── uiService.js            ← UPDATED: pagination + role UI
        └── app.js                  ← UPDATED: async/await + pagination
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| .NET SDK | 8.0+ |
| SQL Server | 2022 (local) |
| dotnet-ef CLI | Latest |
| VS Code + Live Server | Any |

Install the EF CLI tool if you haven't already:
```
dotnet tool install --global dotnet-ef
```

---

## Step-by-Step Run Instructions

### Step 1 — Configure the connection string

Open `EMS.API/appsettings.json` and verify:

```json
"DefaultConnection": "Server=localhost;Database=EMSDashboard;Trusted_Connection=True;TrustServerCertificate=True;"
```

For SQL Server Express:
```json
"DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=EMSDashboard;Trusted_Connection=True;TrustServerCertificate=True;"
```

### Step 2 — Restore NuGet packages

```
cd EMS.API
dotnet restore
```

### Step 3 — Run EF Core migrations (creates DB + seeds data)

Using Package Manager Console in Visual Studio:
```
Add-Migration InitialCreate
Update-Database
```

Or using CLI from the `EMS.API` folder:
```
dotnet ef migrations add InitialCreate
dotnet ef database update
```

This creates the `EMSDashboard` database, creates the `Employees` and `Users` tables, and seeds all 15 employees and 2 default user accounts.

### Step 4 — Start the API

```
cd EMS.API
dotnet run
```

API will be available at: **http://localhost:5000**  
Swagger UI: **http://localhost:5000/swagger**

### Step 5 — Open the Frontend

In VS Code, right-click `frontend/index.html` → **Open with Live Server**  
(defaults to http://localhost:5500)

Or open `frontend/index.html` directly in Chrome.

---

## Default Login Accounts

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin (full CRUD) |
| viewer | viewer123 | Viewer (read-only) |

---

## Running Tests

```
cd EMS.Tests
dotnet test
```

Or in Visual Studio: **Test → Run All Tests**

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | None | Login, returns JWT |
| POST | /api/auth/register | None | Register new account |
| GET | /api/employees | Any | Paged list with search/filter/sort |
| GET | /api/employees/{id} | Any | Single employee |
| GET | /api/employees/dashboard | Any | KPIs + breakdown + recent |
| POST | /api/employees | Admin | Create employee |
| PUT | /api/employees/{id} | Admin | Update employee |
| DELETE | /api/employees/{id} | Admin | Delete employee |

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Backend | .NET 8 Web API |
| ORM | Entity Framework Core (Code First) |
| Database | SQL Server 2022 |
| Authentication | JWT Bearer tokens |
| Password Hashing | BCrypt.Net-Next v4.0.3 |
| API Docs | Swagger / Swashbuckle OpenAPI 3.0 |
| Frontend | HTML5, CSS3, Bootstrap 5, jQuery 3.x |
| Testing | NUnit 4.x + Moq 4.x + EF InMemory |
