package uz.doridarmon.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class RegisterRequest {

    @NotBlank(message = "Telefon raqam kiritilishi shart")
    private String phone;

    @NotBlank(message = "Parol kiritilishi shart")
    @Size(min = 6, message = "Parol kamida 6 ta belgi bo'lishi kerak")
    private String password;

    @NotBlank(message = "Ism kiritilishi shart")
    private String fullName;

    private String language = "uz";

    private boolean disclaimerAccepted;
}
