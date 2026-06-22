package uz.doridarmon.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PharmacyRequest {
    @NotBlank(message = "Dorixona nomi kiritilishi shart")
    private String name;

    @NotBlank(message = "Manzil kiritilishi shart")
    private String address;

    private String phone;
    private String workingHours;
    private String description;
    private Double latitude;
    private Double longitude;
}
