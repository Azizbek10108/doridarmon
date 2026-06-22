package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.dto.response.SearchHistoryResponse;
import uz.doridarmon.service.SearchHistoryService;

@RestController
@RequestMapping("/api/v1/history")
@RequiredArgsConstructor
@Tag(name = "Qidiruv tarixi", description = "Qidiruv tarixi")
@SecurityRequirement(name = "bearerAuth")
public class SearchHistoryController {

    private final SearchHistoryService searchHistoryService;

    // Mening tarixim (USER uchun)
    @GetMapping("/my")
    @Operation(summary = "Mening qidiruv tarixim")
    public ResponseEntity<ApiResponse<Page<SearchHistoryResponse>>> getMyHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(searchHistoryService.getMyHistory(page, size)));
    }

    // Barcha tarix (ADMIN uchun)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Barcha foydalanuvchilar tarixi (Admin)")
    public ResponseEntity<ApiResponse<Page<SearchHistoryResponse>>> getAllHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(searchHistoryService.getAllHistory(page, size)));
    }

    // Mening tarixini tozalash
    @DeleteMapping("/my")
    @Operation(summary = "Mening tariximi tozalash")
    public ResponseEntity<ApiResponse<Void>> clearMyHistory() {
        searchHistoryService.clearMyHistory();
        return ResponseEntity.ok(ApiResponse.ok("Tarix tozalandi", null));
    }

    // Barcha tarixni tozalash (ADMIN)
    @DeleteMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Barcha tarixni tozalash (Admin)")
    public ResponseEntity<ApiResponse<Void>> clearAllHistory() {
        searchHistoryService.clearAllHistory();
        return ResponseEntity.ok(ApiResponse.ok("Barcha tarix tozalandi", null));
    }
}
