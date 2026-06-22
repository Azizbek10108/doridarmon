package uz.doridarmon.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import uz.doridarmon.dto.response.MedicineAiResponse;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GroqService {

    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${app.groq.api-key}")
    private String groqApiKey;

    @Value("${app.groq.api-url}")
    private String groqApiUrl;

    @Value("${app.groq.model}")
    private String groqModel;

    public MedicineAiResponse searchMedicineInfo(String medicineName) {
        try {
            WebClient client = webClientBuilder.build();

            Map<String, Object> systemMessage = Map.of(
                "role", "system",
                "content", """
                    Sen tibbiy ma'lumot yordamchisisiz.
                    Foydalanuvchi dori nomini beradi.
                    Sen FAQAT JSON formatda javob berasan.
                    MUHIM: Barcha qiymatlar STRING bo'lishi shart, hech qachon object yoki array emas.
                    Barcha matnlar O'ZBEK tilida bo'lsin.
                    Qisqa va aniq yoz, har bir maydon 2-4 gapdan oshmasin.
                    """
            );

            Map<String, Object> userMessage = Map.of(
                "role", "user",
                "content", buildPrompt(medicineName)
            );

            Map<String, Object> requestBody = Map.of(
                "model", groqModel,
                "messages", List.of(systemMessage, userMessage),
                "temperature", 0.1,
                "max_tokens", 4000
            );

            Map response = client.post()
                .uri(groqApiUrl)
                .header("Authorization", "Bearer " + groqApiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

            if (response != null) {
                List<Map<String, Object>> choices =
                    (List<Map<String, Object>>) response.get("choices");
                if (choices != null && !choices.isEmpty()) {
                    String content = (String)
                        ((Map<String, Object>) choices.get(0).get("message")).get("content");
                    String clean = cleanJson(content);
                    return parseFlexible(clean);
                }
            }
        } catch (Exception e) {
            log.error("Groq AI xatolik: {}", e.getMessage());
        }
        return null;
    }

    /**
     * AI ba'zan object yoki array qaytaradi.
     * Bu metod har qanday qiymatni String ga aylantiradi.
     */
    private MedicineAiResponse parseFlexible(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            MedicineAiResponse resp = new MedicineAiResponse();

            resp.setNameUz(str(root, "nameUz"));
            resp.setNameRu(str(root, "nameRu"));
            resp.setDescription(str(root, "description"));
            resp.setComposition(str(root, "composition"));
            resp.setUsageInstructions(str(root, "usageInstructions"));
            resp.setDosage(str(root, "dosage"));
            resp.setAgeRestrictions(str(root, "ageRestrictions"));
            resp.setWhoCanTake(str(root, "whoCanTake"));
            resp.setContraindications(str(root, "contraindications"));
            resp.setFoodInteractions(str(root, "foodInteractions"));
            resp.setSideEffects(str(root, "sideEffects"));
            resp.setInteractions(str(root, "interactions"));
            resp.setStorageConditions(str(root, "storageConditions"));
            resp.setManufacturer(str(root, "manufacturer"));

            return resp;
        } catch (Exception e) {
            log.error("JSON parse xatolik: {}", e.getMessage());
            return null;
        }
    }

    /**
     * JsonNode dan String oladi — qiymat object/array bo'lsa ham to'g'ri ishlaydi
     */
    private String str(JsonNode root, String field) {
        JsonNode node = root.get(field);
        if (node == null || node.isNull()) return "";
        if (node.isTextual()) return node.asText();
        // Object yoki array bo'lsa — ichidagi matnlarni birlashtiradi
        if (node.isObject()) {
            StringBuilder sb = new StringBuilder();
            node.fields().forEachRemaining(e -> {
                sb.append(e.getKey()).append(": ").append(e.getValue().asText()).append(". ");
            });
            return sb.toString().trim();
        }
        if (node.isArray()) {
            StringBuilder sb = new StringBuilder();
            node.forEach(n -> sb.append(n.asText()).append(". "));
            return sb.toString().trim();
        }
        return node.asText();
    }

    private String buildPrompt(String medicineName) {
        return String.format("""
            "%s" dori haqida quyidagi JSON formatda ma'lumot ber.
            BARCHA qiymatlar STRING bo'lsin. Object yoki array ISHLATMA.

            {
              "nameUz": "Dori nomi va dozasi (masalan: Paracetamol 500mg)",
              "nameRu": "Dori nomi ruscha",
              "description": "Qaysi kasalliklarga ishlatiladi",
              "composition": "Asosiy tarkibiy moddalar va miqdori",
              "usageInstructions": "Qanday ichiladi: qorin och yoki to'qmi, ovqatdan necha daqiqa oldin yoki keyin, suv bilan yoki boshqa suyuqlik bilan, chaynash yoki yutish, qancha vaqt davomida",
              "dosage": "Yoshga qarab doza: 0-1 yosh — faloncha, 2-5 yosh — faloncha, 6-11 yosh — faloncha, 12-17 yosh — faloncha, 18-60 yosh — faloncha, 60+ yosh — faloncha. Kuniga necha marta. Kurs davomiyligi",
              "ageRestrictions": "Necha yoshgacha tavsiya etilmaydi. Necha yoshdan ichish mumkin. Qaysi yosh guruhi uchun ehtiyotkorlik kerak",
              "whoCanTake": "Kimlar ichishi mumkin va mumkin emas: homilador ayollar (1-2-3-trimestrlarda), emizikli onalar, diabetiklar, yurak kasallari, buyrak kasallari, jigar kasallari, qon bosimi bo'lganlar — har biri uchun aniq javob",
              "contraindications": "Mutlaq taqiqlar: qaysi kasalliklar, holatlar, allergiyalar bo'lganda ICHISH MUMKIN EMAS",
              "foodInteractions": "Dori ichishdan OLDIN nima yemaslik yoki ichmaslik kerak va qancha vaqt oldin. Dori ichgandan KEYIN nima yemaslik yoki ichmaslik kerak va qancha vaqt. Alkogol bilan munosabati. Qaysi mahsulotlar ta'sirini kuchaytiradi yoki zaiflashtiradi",
              "sideEffects": "Ko'p uchraydigan yon ta'sirlar. Kamdan-kam og'ir yon ta'sirlar",
              "interactions": "Qaysi dorilar bilan birga ichish xavfli yoki ta'siri o'zgaradi",
              "storageConditions": "Harorat, yorug'lik, namlik, bolalardan uzoqlik sharoiti",
              "manufacturer": "Asosiy ishlab chiqaruvchi kompaniyalar"
            }

            FAQAT JSON qaytargin. Har bir qiymat STRING bo'lsin.
            """, medicineName);
    }

    private String cleanJson(String content) {
        if (content == null) return "{}";
        content = content.trim();
        if (content.startsWith("```json")) content = content.substring(7);
        else if (content.startsWith("```")) content = content.substring(3);
        if (content.endsWith("```")) content = content.substring(0, content.length() - 3);
        return content.trim();
    }
}
