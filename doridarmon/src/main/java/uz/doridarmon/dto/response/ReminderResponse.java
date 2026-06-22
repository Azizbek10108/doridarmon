package uz.doridarmon.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReminderResponse {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String reminderTime;
    private String days;
    private String note;
    private Boolean isActive;
}
