package uz.doridarmon.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalTime;

@Entity
@Table(name = "reminders")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Reminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "medicine_id", nullable = false)
    private Medicine medicine;

    // Soat: 09:00, 14:00 kabi
    @Column(name = "reminder_time", nullable = false)
    private LocalTime reminderTime;

    // Kunlar: "1,2,3,4,5" (1=Dushanba, 7=Yakshanba)
    @Column(name = "days")
    private String days;

    @Column(name = "note")
    private String note;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
}
