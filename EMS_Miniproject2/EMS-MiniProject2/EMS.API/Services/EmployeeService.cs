using EMS.API.DTOs;
using EMS.API.Models;

namespace EMS.API.Services
{
    public class EmployeeService
    {
        private readonly IEmployeeRepository _repo;

        public EmployeeService(IEmployeeRepository repo)
        {
            _repo = repo;
        }

        public async Task<PagedResult<EmployeeResponseDto>> GetAllAsync(EmployeeQueryParams queryParams)
        {
            var paged = await _repo.GetAllAsync(queryParams);
            return new PagedResult<EmployeeResponseDto>
            {
                Data        = paged.Data.Select(MapToDto).ToList(),
                TotalCount  = paged.TotalCount,
                Page        = paged.Page,
                PageSize    = paged.PageSize,
                TotalPages  = paged.TotalPages,
                HasNextPage = paged.HasNextPage,
                HasPrevPage = paged.HasPrevPage
            };
        }

        public async Task<EmployeeResponseDto?> GetByIdAsync(int id)
        {
            var emp = await _repo.GetByIdAsync(id);
            return emp == null ? null : MapToDto(emp);
        }

        public async Task<(EmployeeResponseDto? dto, string? error)> CreateAsync(EmployeeRequestDto dto)
        {
            if (await _repo.EmailExistsAsync(dto.Email))
                return (null, "email_conflict");

            var emp = MapToEntity(dto);
            var created = await _repo.AddAsync(emp);
            return (MapToDto(created), null);
        }

        public async Task<(EmployeeResponseDto? dto, string? error)> UpdateAsync(int id, EmployeeRequestDto dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null) return (null, "not_found");

            if (await _repo.EmailExistsAsync(dto.Email, excludeId: id))
                return (null, "email_conflict");

            var updated = MapToEntity(dto);
            var result = await _repo.UpdateAsync(id, updated);
            return result == null ? (null, "not_found") : (MapToDto(result), null);
        }

        public async Task<string?> DeleteAsync(int id)
        {
            var deleted = await _repo.DeleteAsync(id);
            return deleted ? null : "not_found";
        }

        public async Task<DashboardSummaryDto> GetDashboardAsync()
            => await _repo.GetDashboardSummaryAsync();

        // ── Mapping Helpers ───────────────────────────────────────────────────
        private static EmployeeResponseDto MapToDto(Employee e) => new()
        {
            Id          = e.Id,
            FirstName   = e.FirstName,
            LastName    = e.LastName,
            Email       = e.Email,
            Phone       = e.Phone,
            Department  = e.Department,
            Designation = e.Designation,
            Salary      = e.Salary,
            JoinDate    = e.JoinDate.ToString("yyyy-MM-dd"),
            Status      = e.Status,
            CreatedAt   = e.CreatedAt,
            UpdatedAt   = e.UpdatedAt
        };

        private static Employee MapToEntity(EmployeeRequestDto dto) => new()
        {
            FirstName   = dto.FirstName.Trim(),
            LastName    = dto.LastName.Trim(),
            Email       = dto.Email.Trim(),
            Phone       = dto.Phone.Trim(),
            Department  = dto.Department,
            Designation = dto.Designation.Trim(),
            Salary      = dto.Salary,
            JoinDate    = DateTime.SpecifyKind(dto.JoinDate, DateTimeKind.Utc),
            Status      = dto.Status
        };
    }
}
