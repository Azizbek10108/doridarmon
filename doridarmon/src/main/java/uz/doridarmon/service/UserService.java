package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import uz.doridarmon.dto.request.UserProfileUpdateRequest;
import uz.doridarmon.dto.response.UserResponse;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.UserRepository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private static final DateTimeFormatter FMT =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public UserResponse getMyProfile() {
        return toResponse(getCurrentUser());
    }

    public UserResponse updateProfile(UserProfileUpdateRequest request) {
        User user = getCurrentUser();
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getLanguage() != null) user.setLanguage(request.getLanguage());
        return toResponse(userRepository.save(user));
    }

    public UserResponse acceptDisclaimer() {
        User user = getCurrentUser();
        user.setDisclaimerAccepted(true);
        user.setDisclaimerAcceptedAt(LocalDateTime.now());
        return toResponse(userRepository.save(user));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
            .id(user.getId())
            .phone(user.getPhone())
            .fullName(user.getFullName())
            .role(user.getRole())
            .isPremium(Boolean.TRUE.equals(user.getIsPremium()))
            .disclaimerAccepted(Boolean.TRUE.equals(user.getDisclaimerAccepted()))
            .language(user.getLanguage() != null ? user.getLanguage() : "uz")
            .isActive(Boolean.TRUE.equals(user.getIsActive()))
            .createdAt(user.getCreatedAt() != null
                ? user.getCreatedAt().format(FMT) : null)
            .build();
    }

    private User getCurrentUser() {
        String phone = SecurityContextHolder.getContext()
            .getAuthentication().getName();
        return userRepository.findByPhone(phone)
            .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi"));
    }
}
