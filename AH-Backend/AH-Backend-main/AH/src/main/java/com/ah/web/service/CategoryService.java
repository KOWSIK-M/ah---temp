package com.ah.web.service;

import com.ah.web.dto.response.CategoryResponse;
import com.ah.web.entity.Category;
import com.ah.web.exception.ResourceNotFoundException;
import com.ah.web.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private volatile List<CategoryResponse> cachedAll;
    private volatile long cachedAt;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> getAllCategories() {
        List<CategoryResponse> hit = cachedAll;
        if (hit != null && System.currentTimeMillis() - cachedAt < 60_000) return hit;
        List<CategoryResponse> all = categoryRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(CategoryResponse::fromEntity)
                .collect(Collectors.toList());
        cachedAll = all;
        cachedAt = System.currentTimeMillis();
        return all;
    }

    public CategoryResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));
        return CategoryResponse.fromEntity(category);
    }

    public CategoryResponse getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "slug", slug));
        return CategoryResponse.fromEntity(category);
    }
}
