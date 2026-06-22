package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.request.ReminderRequest;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.ReminderResponse;
import uz.doridarmon.service.ReminderService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reminders")
@RequiredArgsConstructor
@Tag(name = "Eslatmalar", description = "Dori ichish eslatmalari")
@SecurityRequirement(name = "bearerAuth")
public class ReminderController {

    private final ReminderService reminderService;

    @GetMapping
    @Operation(summary = "Mening eslatmalarim")
    public ResponseEntity<ApiResponse<List<ReminderResponse>>> getMyReminders() {
        return ResponseEntity.ok(ApiResponse.ok(reminderService.getMyReminders()));
    }

    @PostMapping
    @Operation(summary = "Yangi eslatma qo'shish")
    public ResponseEntity<ApiResponse<ReminderResponse>> create(
            @Valid @RequestBody ReminderRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Eslatma qo'shildi", reminderService.create(request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eslatmani o'chirish")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        reminderService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Eslatma o'chirildi", null));
    }

    @PatchMapping("/{id}/toggle")
    @Operation(summary = "Eslatmani yoqish/o'chirish")
    public ResponseEntity<ApiResponse<ReminderResponse>> toggle(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reminderService.toggleActive(id)));
    }
}
