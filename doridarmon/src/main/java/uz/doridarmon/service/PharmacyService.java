package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.doridarmon.dto.request.PharmacyMedicineRequest;
import uz.doridarmon.dto.request.PharmacyRequest;
import uz.doridarmon.dto.response.PharmacyMedicineResponse;
import uz.doridarmon.dto.response.PharmacyResponse;
import uz.doridarmon.entity.Medicine;
import uz.doridarmon.entity.Pharmacy;
import uz.doridarmon.entity.PharmacyMedicine;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.*;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PharmacyService {

    private final PharmacyRepository pharmacyRepository;
    private final PharmacyMedicineRepository pharmacyMedicineRepository;
    private final MedicineRepository medicineRepository;
    private final UserRepository userRepository;

    // ===== DORIXONALAR (ommaviy) =====

    public Page<PharmacyResponse> getAllPharmacies(int page, int size) {
        return pharmacyRepository
            .findByIsActiveTrueOrderByNameAsc(PageRequest.of(page, size))
            .map(this::toResponse);
    }

    public PharmacyResponse getPharmacyById(Long id) {
        return toResponse(pharmacyRepository.findByIdAndIsActiveTrue(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dorixona topilmadi: " + id)));
    }

    // Dori qaysi dorixonalarda bor — USER uchun asosiy funksiya
    public List<PharmacyMedicineResponse> getPharmaciesByMedicine(Long medicineId) {
        return pharmacyMedicineRepository
            .findAvailableByMedicineId(medicineId)
            .stream()
            .map(this::toPharmacyMedicineResponse)
            .toList();
    }

    // ===== PHARMACIST OPERATSIYALARI =====

    // O'z dorixonalarini ko'rish
    public List<PharmacyResponse> getMyPharmacies() {
        User user = getCurrentUser();
        return pharmacyRepository
            .findByOwnerIdAndIsActiveTrue(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    // Dorixona yaratish
    @Transactional
    public PharmacyResponse createPharmacy(PharmacyRequest req) {
        User user = getCurrentUser();
        Pharmacy pharmacy = Pharmacy.builder()
            .name(req.getName())
            .address(req.getAddress())
            .phone(req.getPhone())
            .workingHours(req.getWorkingHours())
            .description(req.getDescription())
            .latitude(req.getLatitude())
            .longitude(req.getLongitude())
            .owner(user)
            .isActive(true)
            .build();
        return toResponse(pharmacyRepository.save(pharmacy));
    }

    // Dorixona tahrirlash
    @Transactional
    public PharmacyResponse updatePharmacy(Long id, PharmacyRequest req) {
        Pharmacy pharmacy = getMyPharmacy(id);
        pharmacy.setName(req.getName());
        pharmacy.setAddress(req.getAddress());
        pharmacy.setPhone(req.getPhone());
        pharmacy.setWorkingHours(req.getWorkingHours());
        pharmacy.setDescription(req.getDescription());
        pharmacy.setLatitude(req.getLatitude());
        pharmacy.setLongitude(req.getLongitude());
        return toResponse(pharmacyRepository.save(pharmacy));
    }

    // Dorixona rasmini yangilash
    @Transactional
    public PharmacyResponse updateImage(Long id, String imageUrl) {
        Pharmacy pharmacy = getMyPharmacy(id);
        pharmacy.setImageUrl(imageUrl);
        return toResponse(pharmacyRepository.save(pharmacy));
    }

    // Dorixonani o'chirish (soft delete)
    @Transactional
    public void deletePharmacy(Long id) {
        Pharmacy pharmacy = getMyPharmacy(id);
        pharmacy.setIsActive(false);
        pharmacyRepository.save(pharmacy);
    }

    // ===== INVENTAR (dori qo'shish/tahrirlash) =====

    // Dorixonadagi dorilar ro'yxati
    public List<PharmacyMedicineResponse> getPharmacyInventory(Long pharmacyId) {
        getMyPharmacy(pharmacyId); // ruxsat tekshiruvi
        return pharmacyMedicineRepository
            .findByPharmacyId(pharmacyId)
            .stream()
            .map(this::toPharmacyMedicineResponse)
            .toList();
    }

    // Dori qo'shish yoki yangilash
    @Transactional
    public PharmacyMedicineResponse addOrUpdateMedicine(
            Long pharmacyId, PharmacyMedicineRequest req) {

        Pharmacy pharmacy = getMyPharmacy(pharmacyId);
        Medicine medicine = medicineRepository.findById(req.getMedicineId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Dori topilmadi: " + req.getMedicineId()));

        // Allaqachon bor bo'lsa yangilaymiz
        PharmacyMedicine pm = pharmacyMedicineRepository
            .findByPharmacyIdAndMedicineId(pharmacyId, req.getMedicineId())
            .orElseGet(() -> PharmacyMedicine.builder()
                .pharmacy(pharmacy)
                .medicine(medicine)
                .build());

        if (req.getPrice() != null) pm.setPrice(req.getPrice());
        if (req.getQuantity() != null) pm.setQuantity(req.getQuantity());
        if (req.getIsAvailable() != null) pm.setIsAvailable(req.getIsAvailable());

        return toPharmacyMedicineResponse(pharmacyMedicineRepository.save(pm));
    }

    // Dorini inventardan o'chirish
    @Transactional
    public void removeMedicine(Long pharmacyId, Long medicineId) {
        getMyPharmacy(pharmacyId);
        pharmacyMedicineRepository.deleteByPharmacyIdAndMedicineId(pharmacyId, medicineId);
    }

    // ===== ADMIN OPERATSIYALARI =====

    public Page<PharmacyResponse> getAllForAdmin(int page, int size) {
        return pharmacyRepository.findAll(PageRequest.of(page, size))
            .map(this::toResponse);
    }

    @Transactional
    public void adminToggleActive(Long id) {
        Pharmacy pharmacy = pharmacyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dorixona topilmadi"));
        pharmacy.setIsActive(!Boolean.TRUE.equals(pharmacy.getIsActive()));
        pharmacyRepository.save(pharmacy);
    }

    // ===== YORDAMCHI =====

    private Pharmacy getMyPharmacy(Long id) {
        User user = getCurrentUser();
        Pharmacy pharmacy = pharmacyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dorixona topilmadi: " + id));

        // ADMIN — hamma dorixonani boshqara oladi
        if (user.getRole().name().equals("ADMIN")) return pharmacy;

        // PHARMACIST — faqat o'zining
        if (!pharmacy.getOwner().getId().equals(user.getId())) {
            throw new SecurityException("Bu dorixona sizga tegishli emas");
        }
        return pharmacy;
    }

    private User getCurrentUser() {
        String phone = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByPhone(phone)
            .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi"));
    }

    private PharmacyResponse toResponse(Pharmacy p) {
        long available = pharmacyMedicineRepository
            .countByPharmacyIdAndIsAvailableTrue(p.getId());
        return PharmacyResponse.builder()
            .id(p.getId())
            .name(p.getName())
            .address(p.getAddress())
            .phone(p.getPhone())
            .imageUrl(p.getImageUrl())
            .latitude(p.getLatitude())
            .longitude(p.getLongitude())
            .workingHours(p.getWorkingHours())
            .description(p.getDescription())
            .ownerName(p.getOwner() != null ? p.getOwner().getFullName() : null)
            .isActive(p.getIsActive())
            .availableMedicinesCount(available)
            .build();
    }

    private PharmacyMedicineResponse toPharmacyMedicineResponse(PharmacyMedicine pm) {
        Pharmacy p = pm.getPharmacy();
        Medicine m = pm.getMedicine();
        return PharmacyMedicineResponse.builder()
            .id(pm.getId())
            .pharmacyId(p.getId())
            .pharmacyName(p.getName())
            .pharmacyAddress(p.getAddress())
            .pharmacyPhone(p.getPhone())
            .pharmacyImageUrl(p.getImageUrl())
            .latitude(p.getLatitude())
            .longitude(p.getLongitude())
            .workingHours(p.getWorkingHours())
            .medicineId(m.getId())
            .medicineName(m.getNameUz())
            .medicineImageUrl(m.getImageUrl())
            .price(pm.getPrice())
            .quantity(pm.getQuantity())
            .isAvailable(pm.getIsAvailable())
            .build();
    }
}
