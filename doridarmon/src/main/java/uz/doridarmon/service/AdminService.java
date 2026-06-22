package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.doridarmon.dto.response.AdminStatsResponse;
import uz.doridarmon.dto.response.UserResponse;
import uz.doridarmon.entity.Role;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import java.time.format.DateTimeFormatter;
import uz.doridarmon.repository.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final CategoryRepository categoryRepository;
    private final SearchHistoryRepository searchHistoryRepository;
    private final ReminderRepository reminderRepository;

    public AdminStatsResponse getStats() {
        return AdminStatsResponse.builder()
            .totalUsers(userRepository.count())
            .premiumUsers(userRepository.countByIsPremiumTrue())
            .totalMedicines(medicineRepository.countByIsActiveTrue())
            .totalCategories(categoryRepository.count())
            .totalSearches(searchHistoryRepository.count())
            .totalReminders(reminderRepository.count())
            .build();
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(int page, int size) {
        return userRepository.findAll(PageRequest.of(page, size))
            .map(this::toResponse);
    }

    @Transactional
    public UserResponse changeUserRole(Long id, Role role) {
        User user = getUser(id);
        user.setRole(role);
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse toggleUserActive(Long id) {
        User user = getUser(id);
        boolean current = Boolean.TRUE.equals(user.getIsActive());
        user.setIsActive(!current);
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse togglePremium(Long id) {
        User user = getUser(id);
        boolean current = Boolean.TRUE.equals(user.getIsPremium());
        user.setIsPremium(!current);
        return toResponse(userRepository.save(user));
    }

    private User getUser(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi: " + id));
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
            .id(u.getId())
            .phone(u.getPhone())
            .fullName(u.getFullName())
            .role(u.getRole())
            .isPremium(Boolean.TRUE.equals(u.getIsPremium()))
            .disclaimerAccepted(Boolean.TRUE.equals(u.getDisclaimerAccepted()))
            .language(u.getLanguage() != null ? u.getLanguage() : "uz")
            .isActive(Boolean.TRUE.equals(u.getIsActive()))
            .createdAt(u.getCreatedAt() != null ? u.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : null)
            .build();
    }
}
