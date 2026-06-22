package uz.doridarmon.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Base64;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImageRecognitionService {

    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    // ===== GROQ =====
    @Value("${app.groq.api-key}")
    private String groqApiKey;

    @Value("${app.groq.vision-model:meta-llama/llama-4-scout-17b-16e-instruct}")
    private String groqVisionModel;

    // ===== CLAUDE (kelajak uchun tayyor) =====
    @Value("${app.claude.api-key:}")
    private String claudeApiKey;

    @Value("${app.claude.vision-model:claude-haiku-4-5}")
    private String claudeVisionModel;

    // ===== PROVIDER: "groq" yoki "claude" =====
    @Value("${app.vision.provider:groq}")
    private String visionProvider;

    private static final String GROQ_URL =
        "https://api.groq.com/openai/v1/chat/completions";
    private static final String CLAUDE_URL =
        "https://api.anthropic.com/v1/messages";

    // ==================== QUTI / BLISTER SKAN ====================

    public ScanResult scanMedicineImage(MultipartFile file) {
        try {
            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String mime = file.getContentType() != null ? file.getContentType() : "image/jpeg";
            String dataUrl = "data:" + mime + ";base64," + base64;

            String prompt = """
                Bu rasmni diqqat bilan tahlil qil.
                Rasmda dori qutisi, blister, tabletka, kapsulalar yoki dori shishasi bo'lishi mumkin.

                ANIQLASH KERAK:
                1. Rasm TURI: "box" (quti/blister), "tablet" (tabletka/kapsulalar), "bottle" (shisha/ampula), "other"
                2. Dori NOMI: qutida yozilgan to'liq nom (doza bilan)
                3. Tabletka/kapsulalar uchun: RANG, SHAKL, ustidagi YOZUV yoki RAQAM
                4. Barcode raqami (agar ko'rinsa)
                5. Ishlab chiqaruvchi (agar ko'rinsa)
                6. Xavf SIGNALI: agar rasmda bir nechta har xil dori aralash ko'rinsa xabar ber

                FAQAT JSON formatda javob ber:
                {
                  "imageType": "box|tablet|bottle|other",
                  "medicineName": "Dori nomi va dozasi yoki null",
                  "tabletDescription": "Tabletka tavsifi yoki null",
                  "barcode": "Barcode raqami yoki null",
                  "manufacturer": "Ishlab chiqaruvchi yoki null",
                  "mixedMedicines": false,
                  "confidence": "high|medium|low",
                  "warning": "Xavf bo'lsa xabar, bo'lmasa null"
                }
                """;

            String aiJson = callVisionApi(dataUrl, prompt);
            if (aiJson == null) return ScanResult.failed("AI javobi kelmadi");
            return parseScanResult(aiJson);

        } catch (Exception e) {
            log.error("Skan xatoligi: {}", e.getMessage());
            return ScanResult.failed("Rasmni tahlil qilishda xatolik");
        }
    }

    // ==================== TABLETKA TEKSHIRISH ====================

    public ScanResult verifyTablet(MultipartFile file, String expectedMedicine) {
        try {
            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String mime = file.getContentType() != null ? file.getContentType() : "image/jpeg";
            String dataUrl = "data:" + mime + ";base64," + base64;

            String prompt = String.format("""
                Bu rasmda tabletka, kapsulalar yoki dori donalari bor.
                Kutilayotgan dori: "%s"

                TEKSHIRISH KERAK:
                1. Tablatkaning RANGI nima?
                2. Tablatkaning SHAKLI (dumaloq, oval, to'rtburchak, uchburchak)?
                3. Ustida YOZUV yoki RAQAM bormi?
                4. Rasmda NECHTA tabletka ko'rinayapti?
                5. Har xil tabletka bormi (aralashtirilganmi)?
                6. Kutilayotgan dori bilan mos keladimi?

                FAQAT JSON:
                {
                  "imageType": "tablet",
                  "tabletColor": "rang",
                  "tabletShape": "shakl",
                  "tabletMarkings": "yozuv yoki null",
                  "tabletCount": raqam_yoki_null,
                  "mixedMedicines": false,
                  "matchesExpected": true,
                  "medicineName": "aniqlangan nom yoki null",
                  "confidence": "high|medium|low",
                  "warning": "xavf bo'lsa xabar, bo'lmasa null"
                }
                """, expectedMedicine != null ? expectedMedicine : "Noma'lum");

            String aiJson = callVisionApi(dataUrl, prompt);
            if (aiJson == null) return ScanResult.failed("AI javobi kelmadi");
            return parseScanResult(aiJson);

        } catch (Exception e) {
            log.error("Tabletka tekshirishda xatolik: {}", e.getMessage());
            return ScanResult.failed("Tekshirishda xatolik");
        }
    }

    // ==================== VISION API CHAQIRUVI ====================

    private String callVisionApi(String imageDataUrl, String prompt) {
        // Provider ni tekshirib to'g'ri API ga yuboramiz
        if ("claude".equalsIgnoreCase(visionProvider)
                && claudeApiKey != null
                && !claudeApiKey.isBlank()
                && !claudeApiKey.equals("your-claude-api-key-here")) {
            log.info("Vision provider: Claude ({})", claudeVisionModel);
            return callClaudeVision(imageDataUrl, prompt);
        }
        log.info("Vision provider: Groq ({})", groqVisionModel);
        return callGroqVision(imageDataUrl, prompt);
    }

    // ===== GROQ Vision (hozir ishlatilmoqda - BEPUL) =====
    private String callGroqVision(String imageDataUrl, String prompt) {
        try {
            Map<String, Object> message = Map.of(
                "role", "user",
                "content", List.of(
                    Map.of("type", "text", "text", prompt),
                    Map.of("type", "image_url",
                           "image_url", Map.of("url", imageDataUrl))
                )
            );

            Map<String, Object> body = Map.of(
                "model", groqVisionModel,
                "messages", List.of(message),
                "temperature", 0.1,
                "max_tokens", 800,
                "response_format", Map.of("type", "json_object")
            );

            Map res = webClientBuilder.build().post()
                .uri(GROQ_URL)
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
                    return (String) ((Map<String, Object>)
                        choices.get(0).get("message")).get("content");
                }
            }
        } catch (Exception e) {
            log.error("Groq Vision xatolik: {}", e.getMessage());
        }
        return null;
    }

    // ===== CLAUDE Vision (startupga chiqqach) =====
    private String callClaudeVision(String imageDataUrl, String prompt) {
        try {
            // base64 data URL dan mime va data ajratamiz
            String[] parts = imageDataUrl.split(",", 2);
            String mimeType = parts[0].replace("data:", "").replace(";base64", "");
            String base64Data = parts[1];

            Map<String, Object> imageSource = Map.of(
                "type", "base64",
                "media_type", mimeType,
                "data", base64Data
            );

            Map<String, Object> body = Map.of(
                "model", claudeVisionModel,
                "max_tokens", 1024,
                "messages", List.of(Map.of(
                    "role", "user",
                    "content", List.of(
                        Map.of("type", "image", "source", imageSource),
                        Map.of("type", "text", "text", prompt)
                    )
                ))
            );

            Map res = webClientBuilder.build().post()
                .uri(CLAUDE_URL)
                .header("x-api-key", claudeApiKey)
                .header("anthropic-version", "2023-06-01")
                .header("Content-Type", "application/json")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

            if (res != null) {
                List<Map<String, Object>> content =
                    (List<Map<String, Object>>) res.get("content");
                if (content != null && !content.isEmpty()) {
                    return (String) content.get(0).get("text");
                }
            }
        } catch (Exception e) {
            log.error("Claude Vision xatolik: {}", e.getMessage());
        }
        return null;
    }

    // ==================== PARSE ====================

    private ScanResult parseScanResult(String json) {
        try {
            // JSON ni tozalaymiz (ba'zan ```json ... ``` ichida kelishi mumkin)
            json = json.trim();
            if (json.startsWith("```")) {
                json = json.replaceAll("```json|```", "").trim();
            }

            JsonNode node = objectMapper.readTree(json);
            ScanResult r = new ScanResult();
            r.setSuccess(true);
            r.setImageType(str(node, "imageType", "other"));
            r.setMedicineName(str(node, "medicineName", null));
            r.setTabletDescription(str(node, "tabletDescription", null));
            r.setTabletColor(str(node, "tabletColor", null));
            r.setTabletShape(str(node, "tabletShape", null));
            r.setTabletMarkings(str(node, "tabletMarkings", null));
            r.setBarcode(str(node, "barcode", null));
            r.setManufacturer(str(node, "manufacturer", null));
            r.setConfidence(str(node, "confidence", "low"));
            r.setWarning(str(node, "warning", null));
            r.setMixedMedicines(node.has("mixedMedicines")
                && node.get("mixedMedicines").asBoolean(false));
            r.setMatchesExpected(
                node.has("matchesExpected") && !node.get("matchesExpected").isNull()
                    ? node.get("matchesExpected").asBoolean() : null);
            r.setTabletCount(
                node.has("tabletCount") && !node.get("tabletCount").isNull()
                    ? node.get("tabletCount").asInt() : null);

            if (r.isMixedMedicines()) {
                r.setWarning("⚠️ XAVFLI: Rasmda har xil tabletka/kapsulalar aralashtirilgan! " +
                    "Aralash dori ichish juda xavfli. Har bir dorini alohida saqlang!");
            }
            return r;
        } catch (Exception e) {
            log.error("Parse xatolik: {}", e.getMessage());
            return ScanResult.failed("AI javobini o'qishda xatolik");
        }
    }

    private String str(JsonNode node, String field, String def) {
        if (!node.has(field) || node.get(field).isNull()) return def;
        return node.get(field).asText();
    }

    // ==================== DTO ====================

    @lombok.Data
    public static class ScanResult {
        private boolean success;
        private String errorMessage;
        private String imageType;
        private String medicineName;
        private String tabletDescription;
        private String tabletColor;
        private String tabletShape;
        private String tabletMarkings;
        private Integer tabletCount;
        private String barcode;
        private String manufacturer;
        private String confidence;
        private String warning;
        private boolean mixedMedicines;
        private Boolean matchesExpected;

        public static ScanResult failed(String error) {
            ScanResult r = new ScanResult();
            r.setSuccess(false);
            r.setErrorMessage(error);
            return r;
        }
    }
}
