package uz.doridarmon.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class MedicineAiResponse {
    private String nameUz;
    private String nameRu;
    private String description;
    private String composition;
    private String usageInstructions;
    private String dosage;

    // Yoshga qarab
    private String ageRestrictions;

    // Kimlar ichishi mumkin / mumkin emas
    private String whoCanTake;
    private String contraindications;

    // Ovqat bilan munosabati
    private String foodInteractions;

    // Yon ta'sirlari
    private String sideEffects;

    // Boshqa dorilar bilan
    private String interactions;

    // Saqlash
    private String storageConditions;

    private String manufacturer;
}
