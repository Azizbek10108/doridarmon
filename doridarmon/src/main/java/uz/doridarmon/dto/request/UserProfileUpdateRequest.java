package uz.doridarmon.dto.request;

import lombok.Data;

@Data
public class UserProfileUpdateRequest {
    private String fullName;
    private String language;  // "uz" yoki "ru"
}
