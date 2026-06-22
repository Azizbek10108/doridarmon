package uz.doridarmon.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import uz.doridarmon.entity.Role;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String phone;
    private String fullName;
    private Role role;
    private Boolean isPremium;
    private Boolean disclaimerAccepted;
    private String language;
    private Boolean isActive;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm")
    private String createdAt; // String ga o'zgartirdik — LocalDateTime muammo yo'q
}
