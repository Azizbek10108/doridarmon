package uz.doridarmon.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsResponse {
    private long totalUsers;
    private long premiumUsers;
    private long totalMedicines;
    private long totalCategories;
    private long totalSearches;
    private long totalReminders;
}
