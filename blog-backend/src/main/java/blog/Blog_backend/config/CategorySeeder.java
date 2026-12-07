package blog.Blog_backend.config;

import blog.Blog_backend.entities.Category;
import blog.Blog_backend.entities.CategoryDocument;
import blog.Blog_backend.entities.Post;
import blog.Blog_backend.repository.CategoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Component;

/**
 * Migração: as categorias antes existiam só embutidas nos posts.
 * Na inicialização, cria na coleção "categories" as que ainda não estão lá.
 */
@Component
public class CategorySeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CategorySeeder.class);

    private final MongoTemplate mongoTemplate;
    private final CategoryRepository categoryRepository;

    public CategorySeeder(MongoTemplate mongoTemplate, CategoryRepository categoryRepository) {
        this.mongoTemplate = mongoTemplate;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        var existentes = mongoTemplate.findDistinct(
                new Query(Criteria.where("category").ne(null)), "category", Post.class, Category.class);
        int criadas = 0;
        for (Category c : existentes) {
            if (c.getSlug() == null || c.getSlug().isBlank() || categoryRepository.existsBySlug(c.getSlug())) continue;
            categoryRepository.save(new CategoryDocument(c.getName(), c.getSlug()));
            criadas++;
        }
        if (criadas > 0) log.info("Categorias migradas dos posts: {}", criadas);
    }
}
