package uz.doridarmon.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.doridarmon.entity.SearchHistory;

@Repository
public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {

    Page<SearchHistory> findByUserIdOrderBySearchedAtDesc(Long userId, Pageable pageable);

    // Admin uchun — barcha tarix
    @Query("SELECT s FROM SearchHistory s ORDER BY s.searchedAt DESC")
    Page<SearchHistory> findAllOrderBySearchedAtDesc(Pageable pageable);

    void deleteByUserId(Long userId);

    long countByUserId(Long userId);
}
