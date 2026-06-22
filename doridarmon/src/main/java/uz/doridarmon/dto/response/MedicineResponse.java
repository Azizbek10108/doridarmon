package uz.doridarmon.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MedicineResponse {
    private Long id;
    private String nameUz;
    private String nameRu;
    private String barcode;
    private String description;
    private String composition;
    private String usageInstructions;
    private String dosage;
    private String ageRestrictions;
    private String whoCanTake;
    private String contraindications;
    private String foodInteractions;
    private String sideEffects;
    private String interactions;
    private String storageConditions;
    private String manufacturer;
    private String categoryName;
    private String imageUrl;
    private String disclaimer;
}
