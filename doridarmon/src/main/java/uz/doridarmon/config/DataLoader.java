package uz.doridarmon.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import uz.doridarmon.entity.*;
import uz.doridarmon.repository.*;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final MedicineRepository medicineRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Ma'lumotlar allaqachon mavjud, DataLoader o'tkazib yuborildi");
            return;
        }

        log.info("Boshlang'ich ma'lumotlar yuklanmoqda...");

        // ====== ADMIN yaratish ======
        User admin = User.builder()
                .phone("+998900000001")
                .password(passwordEncoder.encode("admin123"))
                .fullName("Super Admin")
                .role(Role.ADMIN)
                .disclaimerAccepted(true)
                .disclaimerAcceptedAt(LocalDateTime.now())
                .isPremium(true)
                .build();
        userRepository.save(admin);
        log.info("Admin yaratildi: +998900000001 / admin123");

        // ====== PHARMACIST yaratish ======
        User pharmacist = User.builder()
                .phone("+998900000002")
                .password(passwordEncoder.encode("pharm123"))
                .fullName("Farmatsevt")
                .role(Role.PHARMACIST)
                .disclaimerAccepted(true)
                .disclaimerAcceptedAt(LocalDateTime.now())
                .isPremium(false)
                .build();
        userRepository.save(pharmacist);
        log.info("Farmatsevt yaratildi: +998900000002 / pharm123");

        // ====== KATEGORIYALAR ======
        Category oghriq = categoryRepository.save(Category.builder()
                .nameUz("Og'riq qoldiruvchi").nameRu("Обезболивающие").icon("💊").build());
        Category yurak = categoryRepository.save(Category.builder()
                .nameUz("Yurak-tomir").nameRu("Сердечно-сосудистые").icon("❤️").build());
        Category shamollash = categoryRepository.save(Category.builder()
                .nameUz("Shamollash va gripp").nameRu("Простуда и грипп").icon("🤧").build());
        Category oshqozon = categoryRepository.save(Category.builder()
                .nameUz("Oshqozon va ichak").nameRu("Желудочно-кишечные").icon("🫃").build());
        Category antibiotik = categoryRepository.save(Category.builder()
                .nameUz("Antibiotiklar").nameRu("Антибиотики").icon("🦠").build());
        Category vitamin = categoryRepository.save(Category.builder()
                .nameUz("Vitaminlar").nameRu("Витамины").icon("🌟").build());

        log.info("6 ta kategoriya yaratildi");

        // ====== DORILAR ======
        List<Medicine> medicines = List.of(

            // --- OG'RIQ QOLDIRUVCHILAR ---
            Medicine.builder()
                .nameUz("Paracetamol 500mg")
                .nameRu("Парацетамол 500мг")
                .barcode("4780001000001")
                .description("Og'riq qoldiruvchi va isitma tushiruvchi dori")
                .composition("Paracetamol 500mg, kraxmal, talk, jelatin")
                .usageInstructions("Ovqatdan keyin suv bilan ichiladi")
                .dosage("Kattalar: 1-2 tabletka kuniga 3-4 marta. Bolalar (6-12 yosh): 0.5-1 tabletka kuniga 3 marta")
                .contraindications("Jigar kasalliklari, buyrak yetishmovchiligi, paracetamolga allergiya, homiladorlikning 1-trimestri")
                .sideEffects("Ko'ngil aynishi, allergik reaktsiya (teri toshmasi), kamdan-kam hollarda qon kasalligi")
                .interactions("Alkogol bilan bir vaqtda ichish jigar zaharlanishiga olib keladi. Varfarin bilan ehtiyotkorlik")
                .storageConditions("25°C dan past, quruq va qorong'u joyda saqlang")
                .manufacturer("Uzpharma")
                .category(oghriq).createdBy(admin).build(),

            Medicine.builder()
                .nameUz("Ibuprofen 400mg")
                .nameRu("Ибупрофен 400мг")
                .barcode("4780001000002")
                .description("Yallig'lanishga qarshi, og'riq qoldiruvchi va isitma tushiruvchi")
                .composition("Ibuprofen 400mg")
                .usageInstructions("Ovqatdan keyin yoki ovqat bilan birga ichiladi, ko'p suv iching")
                .dosage("Kattalar: 1 tabletka kuniga 3 marta. Maksimal kunlik doza 1200mg")
                .contraindications("Oshqozon yarasi, bronxial astma, homiladorlikning 3-trimestri, buyrak kasalligi, 12 yoshgacha bolalar")
                .sideEffects("Oshqozon og'rig'i, ko'ngil aynishi, bosh og'rig'i, natriy ushlanishi")
                .interactions("Aspirin, antikoagulyantlar, diuretiklar bilan birga ishlatish tavsiya etilmaydi")
                .storageConditions("25°C dan past, quruq joyda saqlang")
                .manufacturer("Pharmstandard")
                .category(oghriq).createdBy(admin).build(),

            Medicine.builder()
                .nameUz("Analgin 500mg (Metamizol)")
                .nameRu("Анальгин 500мг")
                .barcode("4780001000003")
                .description("Kuchli og'riq qoldiruvchi, isitma tushiruvchi")
                .composition("Metamizol natriy 500mg")
                .usageInstructions("Ovqatdan keyin ichiladi")
                .dosage("Kattalar: 1 tabletka kuniga 2-3 marta. 14 yoshgacha bolalarga tavsiya etilmaydi")
                .contraindications("Qon kasalliklari, jigar va buyrak kasalliklari, homiladorlik, 14 yoshgacha bolalar, aspirin astmasi")
                .sideEffects("Allergik reaktsiyalar, qon bosimining pasayishi, kamdan-kam hollarda og'ir allergiya")
                .interactions("Boshqa og'riq qoldiruvchilar bilan birga ishlatmang")
                .storageConditions("25°C dan past, quruq joyda saqlang")
                .manufacturer("Uzpharma")
                .category(oghriq).createdBy(admin).build(),

            // --- SHAMOLLASH ---
            Medicine.builder()
                .nameUz("Coldrex")
                .nameRu("Колдрекс")
                .barcode("4780001000004")
                .description("Shamollash va gripp belgilariga qarshi kompleks dori")
                .composition("Paracetamol 750mg, fenilefrin 10mg, askorbin kislota 60mg")
                .usageInstructions("Issiq suvda eritib iching. Kechqurun ham ichish mumkin")
                .dosage("Kattalar: 1 paket (limon changi) kuniga 3-4 marta, 4-6 soat oralatib")
                .contraindications("Gipertenziya, yurak kasalliklari, qalqonsimon bez kasalligi, homiladorlik, 12 yoshgacha bolalar, jigar kasalligi")
                .sideEffects("Uyqusizlik, yurak urishining tezlashishi, qon bosimining oshishi")
                .interactions("Boshqa paracetamol tutgan dorilar bilan birga ichmang")
                .storageConditions("25°C dan past, quruq joyda saqlang")
                .manufacturer("Haleon")
                .category(shamollash).createdBy(admin).build(),

            Medicine.builder()
                .nameUz("Rinza")
                .nameRu("Ринза")
                .barcode("4780001000005")
                .description("Gripp va shamollash simptomlariga qarshi")
                .composition("Paracetamol 500mg, fenilefrin 10mg, kofein 30mg, feniramin 20mg")
                .usageInstructions("Suv bilan ichiladi, ovqatdan keyin afzal")
                .dosage("Kattalar va 15 yoshdan katta bolalar: 1 tabletka kuniga 3-4 marta")
                .contraindications("Yurak-tomir kasalliklari, gipertenziya, glaukoma, prostata kasalligi, homiladorlik, 15 yoshgacha")
                .sideEffects("Uyqusizlik, og'iz qurishi, ko'ngil aynishi")
                .interactions("MAO ingibitorlari, antidepressantlar, alkogol bilan birga ichmang")
                .storageConditions("25°C dan past saqlang")
                .manufacturer("J.B. Chemicals")
                .category(shamollash).createdBy(admin).build(),

            // --- OSHQOZON ---
            Medicine.builder()
                .nameUz("Omeprazol 20mg")
                .nameRu("Омепразол 20мг")
                .barcode("4780001000006")
                .description("Oshqozon kislotasini kamaytiruvchi, yaraga qarshi dori")
                .composition("Omeprazol 20mg")
                .usageInstructions("Ovqatdan 30 daqiqa oldin, suv bilan ichiladi. Kapsulani chaynamang")
                .dosage("Kattalar: 1 kapsula kuniga 1 marta (ertalab). Kurs: 2-4 hafta")
                .contraindications("Omeprazolga allergiya, homiladorlikning 1-trimestri, 1 yoshgacha bolalar")
                .sideEffects("Bosh og'rig'i, ich ketish yoki qabziyat, ko'ngil aynishi, qorin og'rig'i")
                .interactions("Klopidogrel, metotreksat, digoksin bilan birga ehtiyotkorlik")
                .storageConditions("25°C dan past, quruq va yorug'likdan himoyalangan joyda")
                .manufacturer("Stada")
                .category(oshqozon).createdBy(admin).build(),

            Medicine.builder()
                .nameUz("No-shpa (Drotaverin) 40mg")
                .nameRu("Но-шпа 40мг")
                .barcode("4780001000007")
                .description("Spazmolitik — ichki organlar mushaklarini bo'shashtiradi")
                .composition("Drotaverin gidroklorid 40mg")
                .usageInstructions("Suv bilan ichiladi")
                .dosage("Kattalar: 1-2 tabletka kuniga 2-3 marta. Bolalar (6 yoshdan): 1 tabletka kuniga 2 marta")
                .contraindications("Og'ir yurak, jigar, buyrak yetishmovchiligi, laktatsiya davri, 6 yoshgacha bolalar")
                .sideEffects("Bosh aylanishi, yurak urishining tezlashishi, qon bosimining pasayishi")
                .interactions("Levodopa ta'sirini kamaytiradi")
                .storageConditions("25°C dan past, quruq joyda saqlang")
                .manufacturer("Chinoin")
                .category(oshqozon).createdBy(admin).build(),

            // --- VITAMINLAR ---
            Medicine.builder()
                .nameUz("Vitamin C 500mg")
                .nameRu("Витамин С 500мг")
                .barcode("4780001000008")
                .description("Immunitetni kuchaytiradigan, antioksidant vitamin")
                .composition("Askorbin kislota 500mg")
                .usageInstructions("Ovqatdan keyin ichiladi. Erituvchi tabletka bo'lsa suvda eritib iching")
                .dosage("Kattalar: 1 tabletka kuniga 1-2 marta. Profilaktika uchun 1 marta")
                .contraindications("Buyrak tosh kasalligi, giperoksalyuriya, gemoxromatoz. Diabetda ehtiyotkorlik")
                .sideEffects("Katta dozada — ich ketish, buyrak tosh kasalligi xavfi, oshqozon achchig'i")
                .interactions("Temir preparatlari bilan birga ichish temirning so'rilishini yaxshilaydi")
                .storageConditions("25°C dan past, quruq va yorug'likdan himoyalangan joyda")
                .manufacturer("Uzpharma")
                .category(vitamin).createdBy(admin).build(),

            Medicine.builder()
                .nameUz("Vitamin D3 1000 IU")
                .nameRu("Витамин Д3 1000 МЕ")
                .barcode("4780001000009")
                .description("Suyak va tish mustahkamligini ta'minlovchi vitamin")
                .composition("Xolekalsiferol (D3) 1000 IU, zaytun moyi")
                .usageInstructions("Ovqat bilan birga, yog'li ovqatdan keyin yaxshiroq so'riladi")
                .dosage("Kattalar: 1 kapsula kuniga 1 marta. Shifokor ko'rsatmasiga qarab")
                .contraindications("Gipervitaminoz D, giperkalsiemiya, sarkoidoz, buyrak tosh kasalligi")
                .sideEffects("Katta dozada — ko'ngil aynishi, bosh og'rig'i, zaiflik, tashnalik")
                .interactions("Digoksin, tiazid diuretiklar bilan ehtiyotkorlik")
                .storageConditions("25°C dan past, quruq va yorug'likdan himoyalangan joyda, muzlatmang")
                .manufacturer("Solgar")
                .category(vitamin).createdBy(admin).build(),

            // --- ANTIBIOTIKLAR ---
            Medicine.builder()
                .nameUz("Amoksitsillin 500mg")
                .nameRu("Амоксициллин 500мг")
                .barcode("4780001000010")
                .description("Keng spektrli antibiotik, bakterial infeksiyalarga qarshi")
                .composition("Amoksitsillin trigidrат 500mg")
                .usageInstructions("Ovqatdan oldin yoki keyin ichiladi. Kursni to'liq tugating!")
                .dosage("Kattalar: 1 kapsula kuniga 3 marta. Kurs: 5-10 kun (shifokor belgilaydi)")
                .contraindications("Penitsillinga allergiya, og'ir jigar kasalligi, infeksion mononukleoz")
                .sideEffects("Ko'ngil aynishi, ich ketish, allergik reaktsiya, og'iz bo'shlig'i kandidozi")
                .interactions("Metatreksat, varfarin, oral kontraseptivlar bilan ehtiyotkorlik. Probiotik qo'shing")
                .storageConditions("25°C dan past, quruq joyda. Eritma 7 kun saqlana oladi")
                .manufacturer("Sintez")
                .category(antibiotik).createdBy(admin).build()
        );

        medicineRepository.saveAll(medicines);
        log.info("10 ta dori yuklandi");
        log.info("=== DataLoader muvaffaqiyatli yakunlandi ===");
        log.info("Swagger: http://localhost:8080/swagger-ui.html");
    }
}
