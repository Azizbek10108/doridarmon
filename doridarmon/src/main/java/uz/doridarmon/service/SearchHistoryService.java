package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.doridarmon.dto.response.SearchHistoryResponse;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.SearchHistoryRepository;
import uz.doridarmon.repository.UserRepository;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchHistoryService {

    private final SearchHistoryRepository searchHistoryRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter FMT =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public Page<SearchHistoryResponse> getMyHistory(int page, int size) {
        User user = getCurrentUser();
        return searchHistoryRepository
            .findByUserIdOrderBySearchedAtDesc(user.getId(), PageRequest.of(page, size))
            .map(h -> SearchHistoryResponse.builder()
                .id(h.getId())
                .medicineId(h.getMedicine() != null ? h.getMedicine().getId() : null)
                .medicineName(h.getMedicine() != null ? h.getMedicine().getNameUz() : "")
                .medicineImageUrl(h.getMedicine() != null ? h.getMedicine().getImageUrl() : null)
                .searchedAt(h.getSearchedAt() != null ? h.getSearchedAt().format(FMT) : null)
                .build());
    }

    public Page<SearchHistoryResponse> getAllHistory(int page, int size) {
        return searchHistoryRepository
            .findAllOrderBySearchedAtDesc(PageRequest.of(page, size))
            .map(h -> SearchHistoryResponse.builder()
                .id(h.getId())
                .medicineId(h.getMedicine() != null ? h.getMedicine().getId() : null)
                .medicineName(h.getMedicine() != null ? h.getMedicine().getNameUz() : "")
                .medicineImageUrl(h.getMedicine() != null ? h.getMedicine().getImageUrl() : null)
                .searchedAt(h.getSearchedAt() != null ? h.getSearchedAt().format(FMT) : null)
                .build());
    }

    @Transactional
    public void clearMyHistory() {
        User user = getCurrentUser();
        searchHistoryRepository.deleteByUserId(user.getId());
    }

    @Transactional
    public void clearAllHistory() {
        searchHistoryRepository.deleteAll();
    }

    private User getCurrentUser() {
        String phone = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByPhone(phone)
            .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi"));
    }
}
