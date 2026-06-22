package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import uz.doridarmon.dto.request.ReminderRequest;
import uz.doridarmon.dto.response.ReminderResponse;
import uz.doridarmon.entity.Medicine;
import uz.doridarmon.entity.Reminder;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.MedicineRepository;
import uz.doridarmon.repository.ReminderRepository;
import uz.doridarmon.repository.UserRepository;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final MedicineRepository medicineRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    public List<ReminderResponse> getMyReminders() {
        User user = getCurrentUser();
        return reminderRepository.findByUserIdAndIsActiveTrue(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ReminderResponse create(ReminderRequest request) {
        User user = getCurrentUser();
        Medicine medicine = medicineRepository.findById(request.getMedicineId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dori topilmadi: " + request.getMedicineId()));

        if (!Boolean.TRUE.equals(user.getIsPremium())) {
            long count = reminderRepository.countByUserIdAndIsActiveTrue(user.getId());
            if (count >= 2) {
                throw new IllegalStateException(
                        "Bepul versiyada faqat 2 ta eslatma qo'shish mumkin. Premium obuna oling!");
            }
        }

        String daysStr = (request.getDays() != null && !request.getDays().isBlank())
                ? request.getDays()
                : "1,2,3,4,5,6,7";

        LocalTime time = parseTime(request.getReminderTime());

        Reminder reminder = Reminder.builder()
                .user(user)
                .medicine(medicine)
                .reminderTime(time)
                .days(daysStr)
                .note(request.getNote())
                .build();

        return toResponse(reminderRepository.save(reminder));
    }

    public void delete(Long reminderId) {
        User user = getCurrentUser();
        Reminder reminder = reminderRepository
                .findByIdAndUserId(reminderId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Eslatma topilmadi yoki sizga tegishli emas"));
        reminder.setIsActive(false);
        reminderRepository.save(reminder);
    }

    public ReminderResponse toggleActive(Long reminderId) {
        User user = getCurrentUser();
        Reminder reminder = reminderRepository
                .findByIdAndUserId(reminderId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Eslatma topilmadi"));
        reminder.setIsActive(!Boolean.TRUE.equals(reminder.getIsActive()));
        return toResponse(reminderRepository.save(reminder));
    }

    private LocalTime parseTime(String timeStr) {
        if (timeStr == null || timeStr.isBlank()) return LocalTime.of(9, 0);
        try {
            return LocalTime.parse(timeStr, TIME_FMT);
        } catch (Exception e) {
            try {
                return LocalTime.parse(timeStr); // ISO format fallback (HH:mm:ss)
            } catch (Exception e2) {
                return LocalTime.of(9, 0);
            }
        }
    }

    private ReminderResponse toResponse(Reminder reminder) {
        return ReminderResponse.builder()
                .id(reminder.getId())
                .medicineId(reminder.getMedicine().getId())
                .medicineName(reminder.getMedicine().getNameUz())
                .reminderTime(reminder.getReminderTime().format(TIME_FMT))
                .days(reminder.getDays())
                .note(reminder.getNote())
                .isActive(reminder.getIsActive())
                .build();
    }

    private User getCurrentUser() {
        String phone = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi"));
    }
}
