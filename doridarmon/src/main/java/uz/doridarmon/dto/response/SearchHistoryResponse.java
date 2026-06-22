package uz.doridarmon.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SearchHistoryResponse {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String medicineImageUrl;
    private String searchedAt; // String — LocalDateTime serialize muammosini oldini olish uchun
}
