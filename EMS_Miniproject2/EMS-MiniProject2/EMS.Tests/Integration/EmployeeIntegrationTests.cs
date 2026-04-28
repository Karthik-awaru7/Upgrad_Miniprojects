using EMS.API.Data;
using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;
using Microsoft.EntityFrameworkCore;
using NUnit.Framework;

namespace EMS.Tests.Integration
{
    [TestFixture]
    public class EmployeeIntegrationTests
    {
        private AppDbContext _db = null!;
        private EmployeeRepository _repo = null!;
        private EmployeeService _service = null!;

        [SetUp]
        public void Setup()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _db      = new AppDbContext(options);
            _repo    = new EmployeeRepository(_db);
            _service = new EmployeeService(_repo);

            // Seed test employees
            _db.Employees.AddRange(
                new Employee { Id = 1, FirstName = "Priya",  LastName = "Prabhu",  Email = "priya@test.com",  Phone = "9876543210", Department = "Engineering", Designation = "Dev",      Salary = 850000, JoinDate = new DateTime(2021,3,15,0,0,0,DateTimeKind.Utc),  Status = "Active",   CreatedAt = new DateTime(2021,3,15,0,0,0,DateTimeKind.Utc),  UpdatedAt = new DateTime(2021,3,15,0,0,0,DateTimeKind.Utc) },
                new Employee { Id = 2, FirstName = "Arjun",  LastName = "Sharma",  Email = "arjun@test.com",  Phone = "9123456780", Department = "Marketing",   Designation = "Manager",  Salary = 620000, JoinDate = new DateTime(2020,7,1,0,0,0,DateTimeKind.Utc),   Status = "Active",   CreatedAt = new DateTime(2020,7,1,0,0,0,DateTimeKind.Utc),   UpdatedAt = new DateTime(2020,7,1,0,0,0,DateTimeKind.Utc) },
                new Employee { Id = 3, FirstName = "Neha",   LastName = "Kapoor",  Email = "neha@test.com",   Phone = "9988776655", Department = "HR",          Designation = "HR Exec",  Salary = 550000, JoinDate = new DateTime(2019,11,20,0,0,0,DateTimeKind.Utc), Status = "Inactive", CreatedAt = new DateTime(2019,11,20,0,0,0,DateTimeKind.Utc), UpdatedAt = new DateTime(2019,11,20,0,0,0,DateTimeKind.Utc) }
            );
            _db.SaveChanges();
        }

        [TearDown]
        public void TearDown() => _db.Dispose();

        // ── Add + Retrieve ────────────────────────────────────────────────────

        [Test]
        public async Task AddEmployee_PersistsAndIsRetrievable()
        {
            var dto = new EmployeeRequestDto
            {
                FirstName   = "Vikram",
                LastName    = "Raj",
                Email       = "vikram@test.com",
                Phone       = "9811223344",
                Department  = "Engineering",
                Designation = "Senior Dev",
                Salary      = 1100000,
                JoinDate    = new DateTime(2017, 9, 12, 0, 0, 0, DateTimeKind.Utc),
                Status      = "Active"
            };

            var (created, error) = await _service.CreateAsync(dto);

            Assert.That(error,   Is.Null);
            Assert.That(created, Is.Not.Null);

            var retrieved = await _service.GetByIdAsync(created!.Id);
            Assert.That(retrieved,           Is.Not.Null);
            Assert.That(retrieved!.FirstName, Is.EqualTo("Vikram"));
        }

        // ── Delete ────────────────────────────────────────────────────────────

        [Test]
        public async Task DeleteEmployee_RemovesRecord()
        {
            var error = await _service.DeleteAsync(1);
            Assert.That(error, Is.Null);

            var deleted = await _service.GetByIdAsync(1);
            Assert.That(deleted, Is.Null);
        }

        // ── Email Uniqueness ──────────────────────────────────────────────────

        [Test]
        public async Task CreateEmployee_DuplicateEmail_ReturnsConflict()
        {
            var dto = new EmployeeRequestDto
            {
                FirstName   = "Duplicate",
                LastName    = "User",
                Email       = "priya@test.com",   // already seeded
                Phone       = "9000000001",
                Department  = "HR",
                Designation = "Analyst",
                Salary      = 400000,
                JoinDate    = DateTime.UtcNow,
                Status      = "Active"
            };

            var (created, error) = await _service.CreateAsync(dto);

            Assert.That(error,   Is.EqualTo("email_conflict"));
            Assert.That(created, Is.Null);
        }

        // ── Dashboard Summary ─────────────────────────────────────────────────

        [Test]
        public async Task GetDashboard_ReturnsCorrectCounts()
        {
            var dashboard = await _service.GetDashboardAsync();

            Assert.That(dashboard.Total,       Is.EqualTo(3));
            Assert.That(dashboard.Active,      Is.EqualTo(2));
            Assert.That(dashboard.Inactive,    Is.EqualTo(1));
            Assert.That(dashboard.Departments, Is.EqualTo(3)); // Engineering, Marketing, HR
        }

        // ── Pagination ────────────────────────────────────────────────────────

        [Test]
        public async Task GetAll_WithPageSize1_ReturnsSingleRecord()
        {
            var result = await _service.GetAllAsync(new EmployeeQueryParams
            {
                Page     = 1,
                PageSize = 1
            });

            Assert.That(result.Data,       Has.Count.EqualTo(1));
            Assert.That(result.TotalCount, Is.EqualTo(3));
            Assert.That(result.TotalPages, Is.EqualTo(3));
            Assert.That(result.HasNextPage, Is.True);
            Assert.That(result.HasPrevPage, Is.False);
        }

        // ── Search ────────────────────────────────────────────────────────────

        [Test]
        public async Task GetAll_SearchByName_ReturnsMatchingEmployees()
        {
            var result = await _service.GetAllAsync(new EmployeeQueryParams
            {
                Search   = "priya",
                Page     = 1,
                PageSize = 10
            });

            Assert.That(result.TotalCount,        Is.EqualTo(1));
            Assert.That(result.Data[0].FirstName, Is.EqualTo("Priya"));
        }

        // ── Filter by Status ──────────────────────────────────────────────────

        [Test]
        public async Task GetAll_FilterByStatusInactive_ReturnsOnlyInactive()
        {
            var result = await _service.GetAllAsync(new EmployeeQueryParams
            {
                Status   = "Inactive",
                Page     = 1,
                PageSize = 10
            });

            Assert.That(result.TotalCount, Is.EqualTo(1));
            Assert.That(result.Data[0].Status, Is.EqualTo("Inactive"));
        }
    }
}
