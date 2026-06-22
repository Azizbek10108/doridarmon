package uz.doridarmon.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "categories")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name_uz", nullable = false)
    private String nameUz;

    @Column(name = "name_ru")
    private String nameRu;

    @Column(name = "icon")
    private String icon;

    @OneToMany(mappedBy = "category", fetch = FetchType.LAZY)
    private List<Medicine> medicines;
}
