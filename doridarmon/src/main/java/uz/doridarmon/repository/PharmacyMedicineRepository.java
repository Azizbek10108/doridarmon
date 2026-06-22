package uz.doridarmon.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.doridarmon.entity.PharmacyMedicine;

import java.util.List;
import java.util.Optional;

@Repository
public interface PharmacyMedicineRepository extends JpaRepository<PharmacyMedicine, Long> {

    // Dori qaysi dorixonalarda bor — USER uchun asosiy so'rov
    @Query("SELECT pm FROM PharmacyMedicine pm " +
           "JOIN FETCH pm.pharmacy p " +
           "WHERE pm.medicine.id = :medicineId " +
           "AND pm.isAvailable = true " +
           "AND p.isActive = true " +
           "ORDER BY pm.price ASC")
    List<PharmacyMedicine> findAvailableByMedicineId(Long medicineId);

    // Dorixonadagi barcha dorilar — PHARMACIST paneli uchun
    @Query("SELECT pm FROM PharmacyMedicine pm " +
           "JOIN FETCH pm.medicine m " +
           "WHERE pm.pharmacy.id = :pharmacyId " +
           "ORDER BY m.nameUz ASC")
    List<PharmacyMedicine> findByPharmacyId(Long pharmacyId);

    // Bitta yozuv topish
    Optional<PharmacyMedicine> findByPharmacyIdAndMedicineId(Long pharmacyId, Long medicineId);

    // O'chirish
    void deleteByPharmacyIdAndMedicineId(Long pharmacyId, Long medicineId);

    // Dorixonadagi mavjud dorilar soni
    long countByPharmacyIdAndIsAvailableTrue(Long pharmacyId);
}
