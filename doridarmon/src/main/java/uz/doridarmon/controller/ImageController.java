package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.service.ImageService;

import java.io.IOException;

@RestController
@RequestMapping("/api/v1/medicines")
@RequiredArgsConstructor
@Tag(name = "Dori rasmlari", description = "Dori suratlarini yuklash va ko'rish")
public class ImageController {

    private final ImageService imageService;

    // Rasm yuklash — "file" YOKI "image" parametr bilan ishlaydi
    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    @Operation(summary = "Dori suratini yuklash (max 5MB, JPG/PNG/WEBP)",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<String>> uploadImage(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        // "file" yoki "image" parametrdan birini qabul qilamiz
        MultipartFile uploadFile = file != null ? file : image;
        if (uploadFile == null || uploadFile.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Fayl yuklanmadi"));
        }

        String imageUrl = imageService.uploadMedicineImage(id, uploadFile);
        return ResponseEntity.ok(ApiResponse.ok("Rasm yuklandi", imageUrl));
    }

    // Rasmni ko'rish (hammaga ochiq)
    @GetMapping("/images/{fileName}")
    @Operation(summary = "Dori suratini ko'rish")
    public ResponseEntity<byte[]> getImage(
            @PathVariable String fileName) throws IOException {
        byte[] bytes = imageService.getMedicineImage(fileName);

        String contentType = "image/jpeg";
        if (fileName.endsWith(".png")) contentType = "image/png";
        else if (fileName.endsWith(".webp")) contentType = "image/webp";

        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(contentType))
            .body(bytes);
    }

    // Rasmni o'chirish (ADMIN)
    @DeleteMapping("/{id}/image")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Dori suratini o'chirish",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> deleteImage(@PathVariable Long id) {
        imageService.deleteMedicineImage(id);
        return ResponseEntity.ok(ApiResponse.ok("Rasm o'chirildi", null));
    }
}
