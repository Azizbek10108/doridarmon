package uz.doridarmon.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class PharmacyMedicineRequest {
    @NotNull(message = "Dori ID kiritilishi shart")
    private Long medicineId;

    private BigDecimal price;

    private Integer quantity;

    private Boolean isAvailable;
}
