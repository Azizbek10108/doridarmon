package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.request.MedicineRequest;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.MedicineAiResponse;
import uz.doridarmon.dto.response.MedicineResponse;
import uz.doridarmon.service.MedicineService;

@RestController
@RequestMapping("/api/v1/medicines")
@RequiredArgsConstructor
@Tag(name = "Dorilar", description = "Dori qidirish va boshqarish")
public class MedicineController {

    private final MedicineService medicineService;

    // ===== HAMMAGA OCHIQ =====

    @GetMapping("/search")
    @Operation(summary = "Dori qidirish (nomi bo'yicha)")
    public ResponseEntity<ApiResponse<Page<MedicineResponse>>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(medicineService.search(q, page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Dori ma'lumoti (ID bo'yicha)")
    public ResponseEntity<ApiResponse<MedicineResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(medicineService.getById(id)));
    }

    @GetMapping("/barcode/{barcode}")
    @Operation(summary = "Dori qidirish (barcode bo'yicha)")
    public ResponseEntity<ApiResponse<MedicineResponse>> getByBarcode(
            @PathVariable String barcode) {
        return ResponseEntity.ok(ApiResponse.ok(medicineService.getByBarcode(barcode)));
    }

    // ===== LOGIN BO'LGANLAR UCHUN =====

    @GetMapping("/{id}/ai-explain")
    @Operation(summary = "AI orqali dori haqida ovozli tushuntirish matni",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<String>> getAiExplanation(
            @PathVariable Long id,
            @RequestParam(defaultValue = "uz") String lang) {
        return ResponseEntity.ok(ApiResponse.ok(medicineService.getAiExplanation(id, lang)));
    }

    // ===== PHARMACIST VA ADMIN: AI BILAN DORI QO'SHISH =====

    @GetMapping("/ai-search")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "AI bilan dori ma'lumotini qidirish (forma uchun)",
               security = @SecurityRequirement(name = "bearerAuth"),
               description = "Dori nomini ber → AI to'liq ma'lumot qaytaradi → forma to'ladi")
    public ResponseEntity<ApiResponse<MedicineAiResponse>> searchByAi(
            @RequestParam String name) {
        return ResponseEntity.ok(
                ApiResponse.ok(medicineService.searchByAi(name)));
    }

    @PostMapping("/ai-save")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "AI topgan ma'lumotni bazaga saqlash",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<MedicineResponse>> saveFromAi(
            @RequestBody MedicineAiResponse aiResponse,
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(
                ApiResponse.ok("Dori saqlandi", medicineService.saveFromAi(aiResponse, categoryId)));
    }

    // ===== PHARMACIST VA ADMIN: CRUD =====

    @PostMapping
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Yangi dori qo'shish (qo'lda)",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<MedicineResponse>> create(
            @Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Dori qo'shildi", medicineService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dori ma'lumotini tahrirlash",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<MedicineResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Dori yangilandi", medicineService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Dorini o'chirish (faqat Admin)",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        medicineService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Dori o'chirildi", null));
    }
    @GetMapping("/by-category/{categoryId}")
    @Operation(summary = "Kategoriya bo'yicha dorilar")
    public ResponseEntity<ApiResponse<Page<MedicineResponse>>> getByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
            medicineService.getByCategory(categoryId, page, size)));
    }

}
