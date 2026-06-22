package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import uz.doridarmon.dto.request.MedicineRequest;
import uz.doridarmon.dto.response.MedicineAiResponse;
import uz.doridarmon.dto.response.MedicineResponse;
import uz.doridarmon.entity.Medicine;
import uz.doridarmon.entity.SearchHistory;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.CategoryRepository;
import uz.doridarmon.repository.MedicineRepository;
import uz.doridarmon.repository.SearchHistoryRepository;
import uz.doridarmon.repository.UserRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final CategoryRepository categoryRepository;
    private final SearchHistoryRepository searchHistoryRepository;
    private final UserRepository userRepository;
    private final WebClient.Builder webClientBuilder;
    private final GroqService groqService;

    @Value("${app.groq.api-key}")
    private String groqApiKey;

    @Value("${app.groq.model}")
    private String groqModel;

    @Value("${app.disclaimer.uz}")
    private String disclaimerUz;

    // ===== QIDIRISH =====

    public Page<MedicineResponse> search(String query, int page, int size) {
        Page<Medicine> medicines = medicineRepository
            .searchByName(query, PageRequest.of(page, size));
        saveSearchHistory(medicines.getContent());
        return medicines.map(this::toResponse);
    }

    public MedicineResponse getById(Long id) {
        return toResponse(medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi: " + id)));
    }

    public MedicineResponse getByBarcode(String barcode) {
        return toResponse(medicineRepository.findByBarcodeAndIsActiveTrue(barcode)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Barcode bo'yicha dori topilmadi: " + barcode)));
    }

    // ===== AI QIDIRISH =====

    public MedicineAiResponse searchByAi(String medicineName) {
        MedicineAiResponse response = groqService.searchMedicineInfo(medicineName);
        if (response == null)
            throw new ResourceNotFoundException("AI ma'lumot topa olmadi: " + medicineName);
        return response;
    }

    public MedicineResponse saveFromAi(MedicineAiResponse ai, Long categoryId) {
        User user = getCurrentUser();
        Medicine m = Medicine.builder()
            .nameUz(ai.getNameUz())
            .nameRu(ai.getNameRu())
            .description(ai.getDescription())
            .composition(ai.getComposition())
            .usageInstructions(ai.getUsageInstructions())
            .dosage(ai.getDosage())
            .ageRestrictions(ai.getAgeRestrictions())
            .whoCanTake(ai.getWhoCanTake())
            .contraindications(ai.getContraindications())
            .foodInteractions(ai.getFoodInteractions())
            .sideEffects(ai.getSideEffects())
            .interactions(ai.getInteractions())
            .storageConditions(ai.getStorageConditions())
            .manufacturer(ai.getManufacturer())
            .createdBy(user)
            .build();
        if (categoryId != null)
            categoryRepository.findById(categoryId).ifPresent(m::setCategory);
        return toResponse(medicineRepository.save(m));
    }


    public Page<MedicineResponse> getByCategory(Long categoryId, int page, int size) {
        return medicineRepository
            .findByCategoryIdAndIsActiveTrue(categoryId, PageRequest.of(page, size))
            .map(this::toResponse);
    }

    // ===== OVOZLI TUSHUNTIRISH =====

    public String getAiExplanation(Long id, String lang) {
        Medicine m = medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi"));
        return callGroqForVoice(buildVoicePrompt(m, lang));
    }

    private String buildVoicePrompt(Medicine m, String lang) {
        String l = "uz".equals(lang) ? "o'zbek" : "rus";
        return String.format("""
            Sen tibbiy ma'lumot yordamchisisiz. Quyidagi dori haqida %s tilida \
            oddiy va tushunarli tarzda gapir. Ovozda o'qiladi.

            Dori: %s
            Tavsifi: %s
            Tarkibi: %s
            Qo'llanilishi: %s
            Dozasi: %s
            Yosh cheklovlari: %s
            Kimlar ichishi mumkin: %s
            Kimlar ichmsligi kerak: %s
            Ovqat bilan munosabati: %s
            Yon ta'sirlari: %s
            Boshqa dorilar bilan: %s
            Saqlash: %s

            TARTIB:
            1. Dori nomi va tavsifi
            2. Qanday ichiladi (qorin och/to'q, oldin/keyin)
            3. Yoshga qarab doza
            4. Necha yoshdan mumkin/mumkin emas
            5. Kimlar ichishi mumkin va kimlar mumkin emas
            6. Dori oldin/keyin nima yemaslik kerak
            7. Yon ta'sirlari
            8. OXIRIDA: "Bu ma'lumot dori qo'llanmasiga asoslangan. \
               Shifokoringiz bilan maslahatlashing!"

            300-400 so'z.
            """,
            l,
            safe(m.getNameUz()), safe(m.getDescription()),
            safe(m.getComposition()), safe(m.getUsageInstructions()),
            safe(m.getDosage()), safe(m.getAgeRestrictions()),
            safe(m.getWhoCanTake()), safe(m.getContraindications()),
            safe(m.getFoodInteractions()), safe(m.getSideEffects()),
            safe(m.getInteractions()), safe(m.getStorageConditions())
        );
    }

    private String callGroqForVoice(String prompt) {
        String disclaimer = "\n\n⚠️ MUHIM ESLATMA: Bu ma'lumot faqat dori " +
            "qo'llanmasiga asoslangan. Dori ichishdan oldin ALBATTA " +
            "shifokoringiz bilan maslahatlashing!";
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("model", groqModel);
            body.put("messages", List.of(Map.of("role", "user", "content", prompt)));
            body.put("max_tokens", 1500);

            Map res = webClientBuilder.build().post()
                .uri("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + groqApiKey)
                .header("Content-Type", "application/json")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

            if (res != null) {
                List<Map<String, Object>> choices =
                    (List<Map<String, Object>>) res.get("choices");
                if (choices != null && !choices.isEmpty()) {
                    String text = (String) ((Map<String, Object>)
                        choices.get(0).get("message")).get("content");
                    if (text != null && !text.isBlank())
                        return text.trim() + disclaimer;
                }
            }
        } catch (Exception e) {
            return "Ma'lumot olishda xatolik." + disclaimer;
        }
        return "Ma'lumot mavjud emas." + disclaimer;
    }

    // ===== CRUD =====

    public MedicineResponse create(MedicineRequest r) {
        User user = getCurrentUser();
        Medicine m = Medicine.builder()
            .nameUz(r.getNameUz())
            .nameRu(r.getNameRu())
            // bo'sh string bo'lsa NULL qilamiz — UNIQUE constraint xatosini oldini olamiz
            .barcode(nullIfBlank(r.getBarcode()))
            .description(r.getDescription())
            .composition(r.getComposition())
            .usageInstructions(r.getUsageInstructions())
            .dosage(r.getDosage())
            .ageRestrictions(r.getAgeRestrictions())
            .whoCanTake(r.getWhoCanTake())
            .contraindications(r.getContraindications())
            .foodInteractions(r.getFoodInteractions())
            .sideEffects(r.getSideEffects())
            .interactions(r.getInteractions())
            .storageConditions(r.getStorageConditions())
            .manufacturer(r.getManufacturer())
            .createdBy(user)
            .build();
        if (r.getCategoryId() != null)
            categoryRepository.findById(r.getCategoryId()).ifPresent(m::setCategory);
        return toResponse(medicineRepository.save(m));
    }

    public MedicineResponse update(Long id, MedicineRequest r) {
        Medicine m = medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi: " + id));
        m.setNameUz(r.getNameUz());
        m.setNameRu(r.getNameRu());
        m.setBarcode(nullIfBlank(r.getBarcode()));
        m.setDescription(r.getDescription());
        m.setComposition(r.getComposition());
        m.setUsageInstructions(r.getUsageInstructions());
        m.setDosage(r.getDosage());
        m.setAgeRestrictions(r.getAgeRestrictions());
        m.setWhoCanTake(r.getWhoCanTake());
        m.setContraindications(r.getContraindications());
        m.setFoodInteractions(r.getFoodInteractions());
        m.setSideEffects(r.getSideEffects());
        m.setInteractions(r.getInteractions());
        m.setStorageConditions(r.getStorageConditions());
        m.setManufacturer(r.getManufacturer());
        return toResponse(medicineRepository.save(m));
    }

    public void delete(Long id) {
        Medicine m = medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Dori topilmadi: " + id));
        m.setIsActive(false);
        medicineRepository.save(m);
    }

    // ===== YORDAMCHI =====

    private MedicineResponse toResponse(Medicine m) {
        return MedicineResponse.builder()
            .id(m.getId())
            .nameUz(m.getNameUz())
            .nameRu(m.getNameRu())
            .barcode(m.getBarcode())
            .description(m.getDescription())
            .composition(m.getComposition())
            .usageInstructions(m.getUsageInstructions())
            .dosage(m.getDosage())
            .ageRestrictions(m.getAgeRestrictions())
            .whoCanTake(m.getWhoCanTake())
            .contraindications(m.getContraindications())
            .foodInteractions(m.getFoodInteractions())
            .sideEffects(m.getSideEffects())
            .interactions(m.getInteractions())
            .storageConditions(m.getStorageConditions())
            .manufacturer(m.getManufacturer())
            .categoryName(m.getCategory() != null
                ? m.getCategory().getNameUz() : null)
            .imageUrl(m.getImageUrl())
            .disclaimer(disclaimerUz)
            .build();
    }

    private void saveSearchHistory(List<Medicine> medicines) {
        try {
            User user = getCurrentUser();
            medicines.forEach(med -> searchHistoryRepository.save(
                SearchHistory.builder().user(user).medicine(med).build()));
        } catch (Exception ignored) {}
    }

    private User getCurrentUser() {
        String phone = SecurityContextHolder.getContext()
            .getAuthentication().getName();
        return userRepository.findByPhone(phone)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Foydalanuvchi topilmadi"));
    }

    // bo'sh string "" → null (UNIQUE constraint uchun)
    private String nullIfBlank(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private String safe(String s) {
        return s != null ? s : "";
    }
}
