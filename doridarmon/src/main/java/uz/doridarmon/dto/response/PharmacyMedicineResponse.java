package uz.doridarmon.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PharmacyMedicineResponse {
    private Long id;

    // Dorixona ma'lumoti
    private Long pharmacyId;
    private String pharmacyName;
    private String pharmacyAddress;
    private String pharmacyPhone;
    private String pharmacyImageUrl;
    private Double latitude;
    private Double longitude;
    private String workingHours;

    // Dori ma'lumoti
    private Long medicineId;
    private String medicineName;
    private String medicineImageUrl;

    // Inventar
    private BigDecimal price;
    private Integer quantity;
    private Boolean isAvailable;
}
