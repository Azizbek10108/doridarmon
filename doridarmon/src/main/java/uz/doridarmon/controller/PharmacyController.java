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
import uz.doridarmon.dto.request.PharmacyMedicineRequest;
import uz.doridarmon.dto.request.PharmacyRequest;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.PharmacyMedicineResponse;
import uz.doridarmon.dto.response.PharmacyResponse;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import uz.doridarmon.service.PharmacyService;
import uz.doridarmon.service.ImageService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pharmacies")
@RequiredArgsConstructor
@Tag(name = "Dorixonalar", description = "Dorixona va inventar boshqaruvi")
public class PharmacyController {

    private final PharmacyService pharmacyService;
    private final ImageService imageService;

    // ===== OMMAVIY (hammaga ochiq) =====

    @GetMapping
    @Operation(summary = "Barcha dorixonalar ro'yxati")
    public ResponseEntity<ApiResponse<Page<PharmacyResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
            pharmacyService.getAllPharmacies(page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Dorixona ma'lumotlari")
    public ResponseEntity<ApiResponse<PharmacyResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(pharmacyService.getPharmacyById(id)));
    }

    // Dori qaysi dorixonalarda bor — USER uchun eng muhim endpoint
    @GetMapping("/by-medicine/{medicineId}")
    @Operation(summary = "Bu dori qaysi dorixonalarda mavjud")
    public ResponseEntity<ApiResponse<List<PharmacyMedicineResponse>>> getByMedicine(
            @PathVariable Long medicineId) {
        return ResponseEntity.ok(ApiResponse.ok(
            pharmacyService.getPharmaciesByMedicine(medicineId)));
    }

    // ===== PHARMACIST (o'z dorixonasi) =====

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Mening dorixonalarim",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<List<PharmacyResponse>>> getMyPharmacies() {
        return ResponseEntity.ok(ApiResponse.ok(pharmacyService.getMyPharmacies()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Yangi dorixona yaratish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<PharmacyResponse>> create(
            @Valid @RequestBody PharmacyRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(pharmacyService.createPharmacy(req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dorixona ma'lumotlarini yangilash",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<PharmacyResponse>> update(
            @PathVariable Long id, @Valid @RequestBody PharmacyRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(pharmacyService.updatePharmacy(id, req)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dorixonani o'chirish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        pharmacyService.deletePharmacy(id);
        return ResponseEntity.ok(ApiResponse.ok("Dorixona o'chirildi", null));
    }

    // ===== INVENTAR =====

    @GetMapping("/{pharmacyId}/medicines")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dorixonadagi dorilar inventarini ko'rish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<List<PharmacyMedicineResponse>>> getInventory(
            @PathVariable Long pharmacyId) {
        return ResponseEntity.ok(ApiResponse.ok(
            pharmacyService.getPharmacyInventory(pharmacyId)));
    }

    @PostMapping("/{pharmacyId}/medicines")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Inventarga dori qo'shish yoki yangilash",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<PharmacyMedicineResponse>> addMedicine(
            @PathVariable Long pharmacyId,
            @Valid @RequestBody PharmacyMedicineRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
            pharmacyService.addOrUpdateMedicine(pharmacyId, req)));
    }

    @DeleteMapping("/{pharmacyId}/medicines/{medicineId}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Inventardan dori o'chirish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> removeMedicine(
            @PathVariable Long pharmacyId,
            @PathVariable Long medicineId) {
        pharmacyService.removeMedicine(pharmacyId, medicineId);
        return ResponseEntity.ok(ApiResponse.ok("Dori inventardan o'chirildi", null));
    }

    // ===== ADMIN =====

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: Barcha dorixonalar (admin uchun)",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Page<PharmacyResponse>>> adminGetAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
            pharmacyService.getAllForAdmin(page, size)));
    }

    @PatchMapping("/admin/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: Dorixonani faol/nofaol qilish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> adminToggle(@PathVariable Long id) {
        pharmacyService.adminToggleActive(id);
        return ResponseEntity.ok(ApiResponse.ok("Holat o'zgartirildi", null));
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dorixona rasmini yuklash",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<PharmacyResponse>> uploadImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) throws java.io.IOException {
        // Rasmni vaqtincha saqlash uchun ImageService ishlatamiz
        String imageUrl = imageService.uploadPharmacyImage(id, image);
        return ResponseEntity.ok(ApiResponse.ok(pharmacyService.updateImage(id, imageUrl)));
    }

}