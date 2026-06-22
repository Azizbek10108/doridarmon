package uz.doridarmon.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.doridarmon.entity.Pharmacy;

import java.util.List;
import java.util.Optional;

@Repository
public interface PharmacyRepository extends JpaRepository<Pharmacy, Long> {

    // Barcha faol dorixonalar
    Page<Pharmacy> findByIsActiveTrueOrderByNameAsc(Pageable pageable);

    // Owner bo'yicha (PHARMACIST o'z dorixonasini ko'radi)
    List<Pharmacy> findByOwnerIdAndIsActiveTrue(Long ownerId);

    Optional<Pharmacy> findByIdAndIsActiveTrue(Long id);

    // Nom bo'yicha qidirish
    @Query("SELECT p FROM Pharmacy p WHERE p.isActive = true AND " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.address) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Pharmacy> searchByNameOrAddress(String query, Pageable pageable);

    long countByIsActiveTrue();
}
