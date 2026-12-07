package blog.Blog_backend.repository;

import blog.Blog_backend.entities.CategoryDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CategoryRepository extends MongoRepository<CategoryDocument, String> {

    Optional<CategoryDocument> findBySlug(String slug);

    boolean existsBySlug(String slug);
}
