using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;
using Moq;
using NUnit.Framework;

namespace EMS.Tests.Services
{
    [TestFixture]
    public class EmployeeServiceTests
    {
        private Mock<IEmployeeRepository> _repoMock = null!;
        private EmployeeService _service = null!;

        [SetUp]
        public void Setup()
        {
            _repoMock = new Mock<IEmployeeRepository>();
            _service  = new EmployeeService(_repoMock.Object);
        }

        // ── GetByIdAsync ──────────────────────────────────────────────────────

        [Test]
        public async Task GetByIdAsync_ValidId_ReturnsMappedDto()
        {
            // Arrange
            var fakeEmployee = new Employee
            {
                Id          = 1,
                FirstName   = "Priya",
                LastName    = "Prabhu",
                Email       = "priya.prabhu@hexacore.com",
                Phone       = "9876543210",
                Department  = "Engineering",
                Designation = "Software Engineer",
                Salary      = 850000,
                JoinDate    = new DateTime(2021, 3, 15, 0, 0, 0, DateTimeKind.Utc),
                Status      = "Active",
                CreatedAt   = DateTime.UtcNow,
                UpdatedAt   = DateTime.UtcNow
            };

            _repoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(fakeEmployee);

            // Act
            var result = await _service.GetByIdAsync(1);

            // Assert
            Assert.That(result, Is.Not.Null);
            Assert.That(result!.FirstName,  Is.EqualTo("Priya"));
            Assert.That(result.LastName,    Is.EqualTo("Prabhu"));
            Assert.That(result.Department,  Is.EqualTo("Engineering"));
            Assert.That(result.Status,      Is.EqualTo("Active"));
            _repoMock.Verify(r => r.GetByIdAsync(1), Times.Once);
        }

        [Test]
        public async Task GetByIdAsync_NonExistentId_ReturnsNull()
        {
            _repoMock.Setup(r => r.GetByIdAsync(9999)).ReturnsAsync((Employee?)null);

            var result = await _service.GetByIdAsync(9999);

            Assert.That(result, Is.Null);
            _repoMock.Verify(r => r.GetByIdAsync(9999), Times.Once);
        }

        // ── CreateAsync ───────────────────────────────────────────────────────

        [Test]
        public async Task CreateAsync_NewEmail_CallsAddAsyncOnRepo()
        {
            // Arrange
            var dto = new EmployeeRequestDto
            {
                FirstName   = "Rahul",
                LastName    = "Verma",
                Email       = "rahul.verma@test.com",
                Phone       = "9001234567",
                Department  = "Finance",
                Designation = "Financial Analyst",
                Salary      = 720000,
                JoinDate    = new DateTime(2022, 1, 10, 0, 0, 0, DateTimeKind.Utc),
                Status      = "Active"
            };

            _repoMock.Setup(r => r.EmailExistsAsync(dto.Email, null)).ReturnsAsync(false);
            _repoMock.Setup(r => r.AddAsync(It.IsAny<Employee>()))
                     .ReturnsAsync((Employee e) => { e.Id = 16; return e; });

            // Act
            var (created, error) = await _service.CreateAsync(dto);

            // Assert
            Assert.That(error,   Is.Null);
            Assert.That(created, Is.Not.Null);
            Assert.That(created!.FirstName, Is.EqualTo("Rahul"));
            _repoMock.Verify(r => r.AddAsync(It.IsAny<Employee>()), Times.Once);
        }

        [Test]
        public async Task CreateAsync_DuplicateEmail_ReturnsEmailConflictError()
        {
            var dto = new EmployeeRequestDto
            {
                FirstName   = "Test",
                LastName    = "User",
                Email       = "existing@hexacore.com",
                Phone       = "9000000001",
                Department  = "HR",
                Designation = "Analyst",
                Salary      = 500000,
                JoinDate    = DateTime.UtcNow,
                Status      = "Active"
            };

            _repoMock.Setup(r => r.EmailExistsAsync(dto.Email, null)).ReturnsAsync(true);

            var (created, error) = await _service.CreateAsync(dto);

            Assert.That(error,   Is.EqualTo("email_conflict"));
            Assert.That(created, Is.Null);
            _repoMock.Verify(r => r.AddAsync(It.IsAny<Employee>()), Times.Never);
        }

        // ── UpdateAsync ───────────────────────────────────────────────────────

        [Test]
        public async Task UpdateAsync_NonExistentId_ReturnsNotFoundError()
        {
            _repoMock.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((Employee?)null);

            var dto = new EmployeeRequestDto
            {
                FirstName   = "Ghost",
                LastName    = "Employee",
                Email       = "ghost@hexacore.com",
                Phone       = "9000000002",
                Department  = "HR",
                Designation = "Analyst",
                Salary      = 500000,
                JoinDate    = DateTime.UtcNow,
                Status      = "Active"
            };

            var (updated, error) = await _service.UpdateAsync(999, dto);

            Assert.That(error,   Is.EqualTo("not_found"));
            Assert.That(updated, Is.Null);
        }

        // ── DeleteAsync ───────────────────────────────────────────────────────

        [Test]
        public async Task DeleteAsync_ValidId_ReturnsNull()
        {
            _repoMock.Setup(r => r.DeleteAsync(1)).ReturnsAsync(true);

            var error = await _service.DeleteAsync(1);

            Assert.That(error, Is.Null);
            _repoMock.Verify(r => r.DeleteAsync(1), Times.Once);
        }

        [Test]
        public async Task DeleteAsync_InvalidId_ReturnsNotFoundError()
        {
            _repoMock.Setup(r => r.DeleteAsync(999)).ReturnsAsync(false);

            var error = await _service.DeleteAsync(999);

            Assert.That(error, Is.EqualTo("not_found"));
        }

        // ── GetAllAsync ───────────────────────────────────────────────────────

        [Test]
        public async Task GetAllAsync_ReturnsPagedResult()
        {
            var fakeEmployees = new List<Employee>
            {
                new() { Id = 1, FirstName = "Priya", LastName = "Prabhu", Email = "p@h.com",
                        Phone = "9876543210", Department = "Engineering", Designation = "Dev",
                        Salary = 850000, JoinDate = DateTime.UtcNow, Status = "Active",
                        CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow }
            };

            var queryParams = new EmployeeQueryParams { Page = 1, PageSize = 10 };
            var pagedResult = new PagedResult<Employee>
            {
                Data        = fakeEmployees,
                TotalCount  = 1,
                Page        = 1,
                PageSize    = 10,
                TotalPages  = 1,
                HasNextPage = false,
                HasPrevPage = false
            };

            _repoMock.Setup(r => r.GetAllAsync(It.IsAny<EmployeeQueryParams>()))
                     .ReturnsAsync(pagedResult);

            var result = await _service.GetAllAsync(queryParams);

            Assert.That(result,            Is.Not.Null);
            Assert.That(result.TotalCount, Is.EqualTo(1));
            Assert.That(result.Data,       Has.Count.EqualTo(1));
            Assert.That(result.Data[0].FirstName, Is.EqualTo("Priya"));
        }
    }
}
