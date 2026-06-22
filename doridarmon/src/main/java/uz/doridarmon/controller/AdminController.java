package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.response.AdminStatsResponse;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.UserResponse;
import uz.doridarmon.entity.Role;
import uz.doridarmon.service.AdminService;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Panel", description = "Tizimni boshqarish (faqat Admin)")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    @Operation(summary = "Umumiy statistika")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getStats()));
    }

    @GetMapping("/users")
    @Operation(summary = "Barcha foydalanuvchilar")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllUsers(page, size)));
    }

    @PatchMapping("/users/{id}/role")
    @Operation(summary = "Foydalanuvchiga rol berish")
    public ResponseEntity<ApiResponse<UserResponse>> changeRole(
            @PathVariable Long id,
            @RequestParam Role role) {
        return ResponseEntity.ok(
                ApiResponse.ok("Rol o'zgartirildi", adminService.changeUserRole(id, role)));
    }

    @PatchMapping("/users/{id}/toggle-active")
    @Operation(summary = "Foydalanuvchini bloklash/blokdan chiqarish")
    public ResponseEntity<ApiResponse<UserResponse>> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.ok("Holat o'zgartirildi", adminService.toggleUserActive(id)));
    }

    @PatchMapping("/users/{id}/toggle-premium")
    @Operation(summary = "Premium berish/olish")
    public ResponseEntity<ApiResponse<UserResponse>> togglePremium(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.ok("Premium holati o'zgartirildi", adminService.togglePremium(id)));
    }
}
