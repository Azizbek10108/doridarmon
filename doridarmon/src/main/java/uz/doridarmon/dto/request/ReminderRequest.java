package uz.doridarmon.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReminderRequest {

    @NotNull(message = "Dori ID kiritilishi shart")
    private Long medicineId;

    @NotBlank(message = "Vaqt kiritilishi shart")
    private String reminderTime; // "09:00" formatda string sifatida qabul qilamiz

    // "1,2,3,4,5" formatda — frontend bilan mos
    private String days;

    private String note;
}
