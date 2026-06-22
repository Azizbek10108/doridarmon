package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class TtsService {

    private final WebClient.Builder webClientBuilder;

    @Value("${app.google.tts.api-key}")
    private String apiKey;

    private static final String TTS_URL =
            "https://texttospeech.googleapis.com/v1/text:synthesize";

    /**
     * Matnni ovozga aylantiradi va base64 formatda qaytaradi
     * Frontend to'g'ridan-to'g'ri MP3 sifatida ijro etadi
     */
    public String convertToSpeech(String text, String languageCode) {
        try {
            WebClient client = webClientBuilder.build();

            // Til va ovoz sozlamalari
            String voiceName = getVoiceName(languageCode);

            Map<String, Object> input = new HashMap<>();
            input.put("text", text);

            Map<String, Object> voice = new HashMap<>();
            voice.put("languageCode", languageCode);
            voice.put("name", voiceName);
            voice.put("ssmlGender", "FEMALE");

            Map<String, Object> audioConfig = new HashMap<>();
            audioConfig.put("audioEncoding", "MP3");
            audioConfig.put("speakingRate", 0.9);   // Biroz sekinroq - tushunarli bo'lsin
            audioConfig.put("pitch", 0.0);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("input", input);
            requestBody.put("voice", voice);
            requestBody.put("audioConfig", audioConfig);

            Map<String, Object> response = client.post()
                    .uri(TTS_URL + "?key=" + apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && response.containsKey("audioContent")) {
                return (String) response.get("audioContent"); // base64 MP3
            }

            log.error("TTS response bo'sh keldi");
            return null;

        } catch (Exception e) {
            log.error("TTS xatolik: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Base64 stringni byte array ga aylantiradi (MP3 yuklab olish uchun)
     */
    public byte[] convertToSpeechBytes(String text, String languageCode) {
        String base64Audio = convertToSpeech(text, languageCode);
        if (base64Audio != null) {
            return Base64.getDecoder().decode(base64Audio);
        }
        return new byte[0];
    }

    private String getVoiceName(String languageCode) {
        return switch (languageCode) {
            case "ru-RU" -> "ru-RU-Standard-A";
            case "en-US" -> "en-US-Standard-C";
            default -> "ru-RU-Standard-A"; // O'zbek TTS hali yo'q, ruscha ishlatamiz
        };
    }
}
