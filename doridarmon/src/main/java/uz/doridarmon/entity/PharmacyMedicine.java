package uz.doridarmon.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pharmacy_medicines",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"pharmacy_id", "medicine_id"}))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class PharmacyMedicine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pharmacy_id", nullable = false)
    private Pharmacy pharmacy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "medicine_id", nullable = false)
    private Medicine medicine;

    // Narx (so'm)
    @Column(precision = 12, scale = 2)
    private BigDecimal price;

    // Mavjud miqdor
    @Builder.Default
    private Integer quantity = 0;

    // Mavjudmi?
    @Builder.Default
    private Boolean isAvailable = true;

    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        // Miqdor 0 bo'lsa — mavjud emas
        if (quantity != null && quantity <= 0) {
            isAvailable = false;
        }
    }
}
