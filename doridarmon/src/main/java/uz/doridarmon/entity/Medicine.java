package uz.doridarmon.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "medicines")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Medicine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name_uz", nullable = false)
    private String nameUz;

    @Column(name = "name_ru")
    private String nameRu;

    @Column(name = "barcode", unique = true)
    private String barcode;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "composition", columnDefinition = "TEXT")
    private String composition;

    @Column(name = "usage_instructions", columnDefinition = "TEXT")
    private String usageInstructions;

    @Column(name = "dosage", columnDefinition = "TEXT")
    private String dosage;

    // Yoshga qarab cheklovlar
    @Column(name = "age_restrictions", columnDefinition = "TEXT")
    private String ageRestrictions;

    // Kimlar ichishi mumkin
    @Column(name = "who_can_take", columnDefinition = "TEXT")
    private String whoCanTake;

    @Column(name = "contraindications", columnDefinition = "TEXT")
    private String contraindications;

    // Ovqat bilan munosabati
    @Column(name = "food_interactions", columnDefinition = "TEXT")
    private String foodInteractions;

    @Column(name = "side_effects", columnDefinition = "TEXT")
    private String sideEffects;

    @Column(name = "interactions", columnDefinition = "TEXT")
    private String interactions;

    @Column(name = "storage_conditions", columnDefinition = "TEXT")
    private String storageConditions;

    @Column(name = "manufacturer")
    private String manufacturer;

    @Column(name = "image_url")
    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
