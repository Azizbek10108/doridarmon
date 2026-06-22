package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import uz.doridarmon.dto.request.CategoryRequest;
import uz.doridarmon.dto.response.CategoryResponse;
import uz.doridarmon.entity.Category;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.CategoryRepository;
import uz.doridarmon.repository.MedicineRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final MedicineRepository medicineRepository;

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public CategoryResponse getById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Kategoriya topilmadi: " + id));
        return toResponse(category);
    }

    public CategoryResponse create(CategoryRequest request) {
        Category category = Category.builder()
                .nameUz(request.getNameUz())
                .nameRu(request.getNameRu())
                .icon(request.getIcon())
                .build();
        return toResponse(categoryRepository.save(category));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Kategoriya topilmadi: " + id));

        category.setNameUz(request.getNameUz());
        category.setNameRu(request.getNameRu());
        category.setIcon(request.getIcon());
        return toResponse(categoryRepository.save(category));
    }

    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Kategoriya topilmadi: " + id);
        }
        categoryRepository.deleteById(id);
    }

    private CategoryResponse toResponse(Category category) {
        long count = medicineRepository.findByCategoryIdAndIsActiveTrue(
                category.getId(),
                org.springframework.data.domain.PageRequest.of(0, 1)
        ).getTotalElements();

        return CategoryResponse.builder()
                .id(category.getId())
                .nameUz(category.getNameUz())
                .nameRu(category.getNameRu())
                .icon(category.getIcon())
                .medicineCount(count)
                .build();
    }
}
