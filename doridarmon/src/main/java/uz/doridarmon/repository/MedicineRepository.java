package uz.doridarmon.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.doridarmon.entity.Medicine;

import java.util.Optional;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    // Nom bo'yicha qidirish (uzbekcha va ruscha)
    @Query("SELECT m FROM Medicine m WHERE m.isActive = true AND " +
           "(LOWER(m.nameUz) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(m.nameRu) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Medicine> searchByName(@Param("query") String query, Pageable pageable);

    // Barcode bo'yicha qidirish
    Optional<Medicine> findByBarcodeAndIsActiveTrue(String barcode);

    // Kategoriya bo'yicha
    Page<Medicine> findByCategoryIdAndIsActiveTrue(Long categoryId, Pageable pageable);

    // Faol dorilar soni (admin uchun statistika)
    long countByIsActiveTrue();
}
