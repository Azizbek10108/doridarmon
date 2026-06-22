package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import uz.doridarmon.entity.Medicine;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.MedicineRepository;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImageService {

    private final MedicineRepository medicineRepository;

    @Value("${app.upload.path:uploads/medicines}")
    private String uploadPath;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    private static final List<String> ALLOWED =
        List.of("image/jpeg", "image/png", "image/webp", "image/jpg");
    private static final long MAX_SIZE = 10 * 1024 * 1024L;

    public String uploadMedicineImage(Long medicineId, MultipartFile file) {
        // Validatsiya
        if (file == null || file.isEmpty())
            throw new IllegalArgumentException("Fayl bo'sh");
        String ct = file.getContentType();
        if (ct == null || !ALLOWED.contains(ct.toLowerCase()))
            throw new IllegalArgumentException("Faqat JPG, PNG, WEBP qabul qilinadi");
        if (file.getSize() > MAX_SIZE)
            throw new IllegalArgumentException("Fayl hajmi 10MB dan oshmasligi kerak");

        Medicine medicine = medicineRepository.findById(medicineId)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi: " + medicineId));

        try {
            // Upload papkasini yaratamiz
            Path uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);
            log.info("Upload papkasi: {}", uploadDir);

            // Unikal fayl nomi
            String ext = getExt(file.getOriginalFilename(), ct);
            String fileName = "medicine_" + medicineId + "_" + UUID.randomUUID() + ext;
            Path dest = uploadDir.resolve(fileName);

            // Eski rasmni o'chirish
            deleteOldImage(medicine, uploadDir);

            // Saqlash
            Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);
            log.info("Rasm saqlandi: {}", dest);

            String url = baseUrl + "/api/v1/medicines/images/" + fileName;
            medicine.setImageUrl(url);
            medicineRepository.save(medicine);
            return url;

        } catch (IOException e) {
            log.error("Rasm yuklash xatoligi: {}", e.getMessage(), e);
            throw new RuntimeException("Rasm yuklashda xatolik: " + e.getMessage());
        }
    }

    public byte[] getMedicineImage(String fileName) throws IOException {
        // Path traversal himoyasi
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\"))
            throw new IllegalArgumentException("Noto'g'ri fayl nomi");
        Path p = Paths.get(uploadPath).toAbsolutePath().normalize().resolve(fileName);
        if (!Files.exists(p))
            throw new ResourceNotFoundException("Rasm topilmadi: " + fileName);
        return Files.readAllBytes(p);
    }

    public void deleteMedicineImage(Long medicineId) {
        Medicine medicine = medicineRepository.findById(medicineId)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi: " + medicineId));
        if (medicine.getImageUrl() != null) {
            Path dir = Paths.get(uploadPath).toAbsolutePath().normalize();
            deleteOldImage(medicine, dir);
            medicine.setImageUrl(null);
            medicineRepository.save(medicine);
        }
    }

    private void deleteOldImage(Medicine medicine, Path uploadDir) {
        if (medicine.getImageUrl() == null) return;
        try {
            String old = medicine.getImageUrl();
            String oldName = old.substring(old.lastIndexOf("/") + 1);
            Files.deleteIfExists(uploadDir.resolve(oldName));
        } catch (Exception e) {
            log.warn("Eski rasmni o'chirishda xatolik: {}", e.getMessage());
        }
    }


    public String uploadPharmacyImage(Long pharmacyId, MultipartFile file) {
        if (file == null || file.isEmpty())
            throw new IllegalArgumentException("Fayl bo'sh");
        String ct = file.getContentType();
        if (ct == null || !ALLOWED.contains(ct.toLowerCase()))
            throw new IllegalArgumentException("Faqat JPG, PNG, WEBP qabul qilinadi");
        if (file.getSize() > MAX_SIZE)
            throw new IllegalArgumentException("Fayl hajmi 10MB dan oshmasligi kerak");
        try {
            Path uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);
            String ext = getExt(file.getOriginalFilename(), ct);
            String fileName = "pharmacy_" + pharmacyId + "_" + UUID.randomUUID() + ext;
            Path dest = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);
            return baseUrl + "/api/v1/medicines/images/" + fileName;
        } catch (IOException e) {
            throw new RuntimeException("Rasm yuklashda xatolik: " + e.getMessage());
        }
    }

    private String getExt(String name, String ct) {
        if (name != null && name.contains("."))
            return name.substring(name.lastIndexOf(".")).toLowerCase();
        return switch (ct.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }
}
