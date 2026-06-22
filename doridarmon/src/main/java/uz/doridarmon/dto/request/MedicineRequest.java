package uz.doridarmon.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MedicineRequest {

    @NotBlank(message = "Dori nomi (o'zbek) kiritilishi shart")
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
    private Long categoryId;
}
