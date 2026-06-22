package uz.doridarmon.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.doridarmon.dto.response.ApiResponse;
import uz.doridarmon.service.MedicineService;
import uz.doridarmon.service.TtsService;

@RestController
@RequestMapping("/api/v1/tts")
@RequiredArgsConstructor
@Tag(name = "Ovozli ma'lumot (TTS)", description = "Text-to-Speech xizmati")
@SecurityRequirement(name = "bearerAuth")
public class TtsController {

    private final TtsService ttsService;
    private final MedicineService medicineService;

    /**
     * Dori haqida AI tushuntirish matnini olish (matn shaklida)
     */
    @GetMapping("/medicine/{id}/text")
    @Operation(summary = "Dori haqida AI tushuntirish (matn)")
    public ResponseEntity<ApiResponse<String>> getMedicineText(
            @PathVariable Long id,
            @RequestParam(defaultValue = "uz") String lang) {
        String text = medicineService.getAiExplanation(id, lang);
        return ResponseEntity.ok(ApiResponse.ok(text));
    }

    /**
     * Dori haqida AI tushuntirish matnini ovozga aylantirib qaytaradi (MP3)
     * Frontend bu MP3 ni to'g'ridan-to'g'ri ijro etadi
     */
    @GetMapping("/medicine/{id}/audio")
    @Operation(summary = "Dori haqida ovozli ma'lumot (MP3)")
    public ResponseEntity<byte[]> getMedicineAudio(
            @PathVariable Long id,
            @RequestParam(defaultValue = "ru-RU") String lang) {

        // 1. AI dan matn olish
        String text = medicineService.getAiExplanation(id, lang);

        // 2. Matnni ovozga aylantirish
        byte[] audioBytes = ttsService.convertToSpeechBytes(text, lang);

        if (audioBytes.length == 0) {
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"medicine_" + id + ".mp3\"")
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(audioBytes);
    }

    /**
     * Istalgan matnni ovozga aylantirish
     */
    @PostMapping("/convert")
    @Operation(summary = "Matnni ovozga aylantirish")
    public ResponseEntity<byte[]> convertText(
            @RequestParam String text,
            @RequestParam(defaultValue = "ru-RU") String lang) {

        byte[] audioBytes = ttsService.convertToSpeechBytes(text, lang);

        if (audioBytes.length == 0) {
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(audioBytes);
    }
}
