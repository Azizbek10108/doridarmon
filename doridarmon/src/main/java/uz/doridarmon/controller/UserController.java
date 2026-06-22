package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.request.UserProfileUpdateRequest;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.UserResponse;
import uz.doridarmon.service.UserService;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "Foydalanuvchi", description = "Profil boshqaruvi")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @Operation(summary = "Mening profilim")
    public ResponseEntity<ApiResponse<UserResponse>> getMyProfile() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getMyProfile()));
    }

    @PutMapping("/me")
    @Operation(summary = "Profilni yangilash")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @RequestBody UserProfileUpdateRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Profil yangilandi", userService.updateProfile(request)));
    }

    @PostMapping("/me/accept-disclaimer")
    @Operation(summary = "Tibbiy ogohlantirishni qabul qilish")
    public ResponseEntity<ApiResponse<UserResponse>> acceptDisclaimer() {
        return ResponseEntity.ok(
                ApiResponse.ok("Ogohlantirish qabul qilindi", userService.acceptDisclaimer()));
    }
}
