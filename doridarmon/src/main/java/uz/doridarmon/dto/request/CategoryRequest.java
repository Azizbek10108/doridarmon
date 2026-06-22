package uz.doridarmon.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Kategoriya nomi (o'zbek) kiritilishi shart")
    private String nameUz;

    private String nameRu;
    private String icon;
}
