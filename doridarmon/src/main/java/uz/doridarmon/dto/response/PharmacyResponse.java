package uz.doridarmon.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PharmacyResponse {
    private Long id;
    private String name;
    private String address;
    private String phone;
    private String imageUrl;
    private Double latitude;
    private Double longitude;
    private String workingHours;
    private String description;
    private String ownerName;
    private Boolean isActive;
    private Long availableMedicinesCount;
}
