package uz.doridarmon.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.MedicineResponse;
import uz.doridarmon.service.ImageRecognitionService;
import uz.doridarmon.service.ImageRecognitionService.ScanResult;
import uz.doridarmon.service.MedicineService;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/medicines/scan")
@RequiredArgsConstructor
public class ImageRecognitionController {

    private final ImageRecognitionService imageRecognitionService;
    private final MedicineService medicineService;

    /**
     * Dori qutisi yoki tabletka rasmidan dori qidirish
     * POST /api/v1/medicines/scan/image
     */
    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> scanImage(
            @RequestParam("image") MultipartFile image) {

        if (image.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Rasm yuklanmadi"));
        }
        if (image.getSize() > 10 * 1024 * 1024) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Rasm hajmi 10MB dan oshmasligi kerak"));
        }

        // AI rasm tahlili
        ScanResult scan = imageRecognitionService.scanMedicineImage(image);

        if (!scan.isSuccess()) {
            return ResponseEntity.ok(ApiResponse.error(scan.getErrorMessage()));
        }

        Map<String, Object> result = buildScanInfo(scan);

        // Xavf bo'lsa — darhol qaytaramiz
        if (scan.isMixedMedicines()) {
            result.put("medicines", null);
            return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(false)
                .message(scan.getWarning())
                .data(result)
                .build());
        }

        // Barcode orqali qidirish
        if (scan.getBarcode() != null && !scan.getBarcode().isBlank()) {
            try {
                MedicineResponse byBarcode = medicineService.getByBarcode(scan.getBarcode());
                result.put("searchMethod", "barcode");
                result.put("medicines", java.util.List.of(byBarcode));
                result.put("totalFound", 1);
                return ResponseEntity.ok(
                    ApiResponse.ok("✅ Barcode orqali topildi!", result));
            } catch (Exception ignored) {}
        }

        // Nom orqali qidirish
        if (scan.getMedicineName() != null && !scan.getMedicineName().isBlank()) {
            Page<MedicineResponse> found = medicineService.search(scan.getMedicineName(), 0, 5);
            result.put("searchMethod", "name");

            if (!found.isEmpty()) {
                result.put("medicines", found.getContent());
                result.put("totalFound", found.getTotalElements());

                String msg = scan.getImageType().equals("tablet")
                    ? "🔍 Tabletka tahlilidan " + found.getTotalElements() + " ta dori topildi"
                    : "📦 Quti rasmidan " + found.getTotalElements() + " ta dori topildi";

                return ResponseEntity.ok(ApiResponse.ok(msg, result));
            }

            // Bazada topilmadi
            result.put("medicines", null);
            result.put("totalFound", 0);
            return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(true)
                .message("AI dori nomini aniqladi («" + scan.getMedicineName() +
                    "»), lekin bazada hali yo'q")
                .data(result)
                .build());
        }

        // Hech narsa topilmadi
        result.put("medicines", null);
        return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
            .success(false)
            .message("Rasmdan dori aniqlanmadi. Aniqroq rasm yuklang")
            .data(result)
            .build());
    }

    /**
     * Tabletka/kapsulani tekshirish — quti ichidagisi bilan mosligini aniqlaydi
     * POST /api/v1/medicines/scan/verify-tablet
     */
    @PostMapping(value = "/verify-tablet", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyTablet(
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "expectedMedicine", required = false) String expectedMedicine) {

        if (image.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Rasm yuklanmadi"));
        }

        ScanResult scan = imageRecognitionService.verifyTablet(image, expectedMedicine);

        if (!scan.isSuccess()) {
            return ResponseEntity.ok(ApiResponse.error(scan.getErrorMessage()));
        }

        Map<String, Object> result = buildScanInfo(scan);

        // Xavf signali
        if (scan.isMixedMedicines()) {
            return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(false)
                .message("⚠️ XAVFLI: Aralash tabletka/kapsulalar aniqlandi!")
                .data(result)
                .build());
        }

        // Kutilgan dori bilan solishtirish
        if (Boolean.FALSE.equals(scan.getMatchesExpected())) {
            result.put("verificationStatus", "MISMATCH");
            return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(false)
                .message("⚠️ DIQQAT: Tabletka kutilgan dori («" + expectedMedicine +
                    "») bilan mos kelmaydi! Ichmasdan oldin tekshiring!")
                .data(result)
                .build());
        }

        if (Boolean.TRUE.equals(scan.getMatchesExpected())) {
            result.put("verificationStatus", "MATCH");
            return ResponseEntity.ok(
                ApiResponse.ok("✅ Tabletka to'g'ri — «" + expectedMedicine + "» bilan mos keldi", result));
        }

        return ResponseEntity.ok(
            ApiResponse.ok("Tabletka tahlili tugadi", result));
    }

    private Map<String, Object> buildScanInfo(ScanResult scan) {
        Map<String, Object> result = new HashMap<>();
        result.put("imageType", scan.getImageType());
        result.put("recognizedName", scan.getMedicineName());
        result.put("barcode", scan.getBarcode());
        result.put("manufacturer", scan.getManufacturer());
        result.put("confidence", scan.getConfidence());
        result.put("warning", scan.getWarning());
        result.put("mixedMedicines", scan.isMixedMedicines());

        // Tabletka ma'lumotlari
        if (scan.getTabletColor() != null || scan.getTabletShape() != null) {
            Map<String, Object> tabletInfo = new HashMap<>();
            tabletInfo.put("color", scan.getTabletColor());
            tabletInfo.put("shape", scan.getTabletShape());
            tabletInfo.put("markings", scan.getTabletMarkings());
            tabletInfo.put("count", scan.getTabletCount());
            tabletInfo.put("description", scan.getTabletDescription());
            tabletInfo.put("matchesExpected", scan.getMatchesExpected());
            result.put("tabletInfo", tabletInfo);
        }

        return result;
    }
}
