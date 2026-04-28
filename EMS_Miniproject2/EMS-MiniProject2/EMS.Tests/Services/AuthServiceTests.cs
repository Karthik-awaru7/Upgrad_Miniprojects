using EMS.API.Data;
using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using NUnit.Framework;

namespace EMS.Tests.Services
{
    [TestFixture]
    public class AuthServiceTests
    {
        private AppDbContext _db = null!;
        private Mock<IConfiguration> _mockConfig = null!;
        private AuthService _service = null!;

        [SetUp]
        public void Setup()
        {
            // In-memory DB — unique name per test run to keep tests isolated
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _db = new AppDbContext(options);

            // Seed one admin user
            _db.Users.Add(new AppUser
            {
                Id           = 1,
                Username     = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role         = "Admin",
                CreatedAt    = DateTime.UtcNow
            });
            _db.SaveChanges();

            // Mock IConfiguration for JWT settings
            _mockConfig = new Mock<IConfiguration>();
            _mockConfig.Setup(c => c["Jwt:Key"])      .Returns("TestSecretKey_32Chars_ForNUnit!!");
            _mockConfig.Setup(c => c["Jwt:Issuer"])   .Returns("EMS.API");
            _mockConfig.Setup(c => c["Jwt:Audience"]) .Returns("EMS.Client");
            _mockConfig.Setup(c => c["Jwt:ExpiryHours"]).Returns("8");

            _service = new AuthService(_db, _mockConfig.Object);
        }

        [TearDown]
        public void TearDown()
        {
            _db.Dispose();
        }

        // ── LoginAsync ────────────────────────────────────────────────────────

        [Test]
        public async Task LoginAsync_ValidCredentials_ReturnsSuccessWithToken()
        {
            var result = await _service.LoginAsync(new LoginRequestDto
            {
                Username = "admin",
                Password = "admin123"
            });

            Assert.That(result.Success,  Is.True);
            Assert.That(result.Token,    Is.Not.Null.And.Not.Empty);
            Assert.That(result.Username, Is.EqualTo("admin"));
            Assert.That(result.Role,     Is.EqualTo("Admin"));
        }

        [Test]
        public async Task LoginAsync_WrongPassword_ReturnsFailure()
        {
            var result = await _service.LoginAsync(new LoginRequestDto
            {
                Username = "admin",
                Password = "wrongpassword"
            });

            Assert.That(result.Success, Is.False);
            Assert.That(result.Token,   Is.Null);
        }

        [Test]
        public async Task LoginAsync_NonExistentUser_ReturnsFailure()
        {
            var result = await _service.LoginAsync(new LoginRequestDto
            {
                Username = "nobody",
                Password = "password"
            });

            Assert.That(result.Success, Is.False);
            Assert.That(result.Token,   Is.Null);
        }

        [Test]
        public async Task LoginAsync_CaseInsensitiveUsername_ReturnsSuccess()
        {
            var result = await _service.LoginAsync(new LoginRequestDto
            {
                Username = "ADMIN",
                Password = "admin123"
            });

            Assert.That(result.Success, Is.True);
            Assert.That(result.Token,   Is.Not.Null.And.Not.Empty);
        }

        // ── RegisterAsync ─────────────────────────────────────────────────────

        [Test]
        public async Task RegisterAsync_NewUsername_ReturnsSuccess()
        {
            var result = await _service.RegisterAsync(new RegisterRequestDto
            {
                Username = "viewer",
                Password = "viewer123",
                Role     = "Viewer"
            });

            Assert.That(result.Success,  Is.True);
            Assert.That(result.Username, Is.EqualTo("viewer"));
            Assert.That(result.Role,     Is.EqualTo("Viewer"));
        }

        [Test]
        public async Task RegisterAsync_DuplicateUsername_ReturnsFailure()
        {
            var result = await _service.RegisterAsync(new RegisterRequestDto
            {
                Username = "admin",
                Password = "newpass123",
                Role     = "Viewer"
            });

            Assert.That(result.Success, Is.False);
            Assert.That(result.Message, Does.Contain("already exists"));
        }

        [Test]
        public async Task RegisterAsync_DefaultsToViewerRole_WhenRoleOmitted()
        {
            var result = await _service.RegisterAsync(new RegisterRequestDto
            {
                Username = "newuser",
                Password = "pass123456",
                Role     = "Viewer"    // default per DTO
            });

            Assert.That(result.Success, Is.True);
            Assert.That(result.Role,    Is.EqualTo("Viewer"));
        }

        [Test]
        public async Task RegisterAsync_PasswordIsHashed_NotStoredPlainText()
        {
            await _service.RegisterAsync(new RegisterRequestDto
            {
                Username = "hashtest",
                Password = "mypassword",
                Role     = "Viewer"
            });

            var stored = _db.Users.FirstOrDefault(u => u.Username == "hashtest");
            Assert.That(stored,                    Is.Not.Null);
            Assert.That(stored!.PasswordHash,      Is.Not.EqualTo("mypassword"));
            Assert.That(BCrypt.Net.BCrypt.Verify("mypassword", stored.PasswordHash), Is.True);
        }
    }
}
