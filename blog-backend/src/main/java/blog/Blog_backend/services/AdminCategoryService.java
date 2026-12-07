package blog.Blog_backend.services;

import blog.Blog_backend.dto.CategoryAdminDTO;
import blog.Blog_backend.dto.CategoryRequestDTO;
import blog.Blog_backend.entities.Category;
import blog.Blog_backend.entities.CategoryDocument;
import blog.Blog_backend.entities.Post;
import blog.Blog_backend.exceptions.ConflictException;
import blog.Blog_backend.exceptions.ResourceNotFoundException;
import blog.Blog_backend.repository.CategoryRepository;
import blog.Blog_backend.util.SlugUtil;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;
    private final MongoTemplate mongoTemplate;

    public AdminCategoryService(CategoryRepository categoryRepository, MongoTemplate mongoTemplate) {
        this.categoryRepository = categoryRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public List<CategoryAdminDTO> listar() {
        Map<String, Long> contagem = contarPostsPorCategoria();
        return categoryRepository.findAll(Sort.by("name")).stream()
                .map(c -> new CategoryAdminDTO(c.getId(), c.getName(), c.getSlug(), contagem.getOrDefault(c.getSlug(), 0L)))
                .toList();
    }

    public CategoryAdminDTO criar(CategoryRequestDTO dto) {
        String slug = slugDe(dto);
        if (categoryRepository.existsBySlug(slug)) {
            throw new ConflictException("Já existe uma categoria com o slug \"" + slug + "\"");
        }
        CategoryDocument c = categoryRepository.save(new CategoryDocument(dto.name().trim(), slug));
        return new CategoryAdminDTO(c.getId(), c.getName(), c.getSlug(), 0);
    }

    /** Renomeia e propaga o novo nome/slug para a cópia embutida nos posts. */
    public CategoryAdminDTO alterar(String id, CategoryRequestDTO dto) {
        CategoryDocument c = buscar(id);
        String novoSlug = slugDe(dto);
        if (!novoSlug.equals(c.getSlug()) && categoryRepository.existsBySlug(novoSlug)) {
            throw new ConflictException("Já existe uma categoria com o slug \"" + novoSlug + "\"");
        }
        String slugAntigo = c.getSlug();
        c.setName(dto.name().trim());
        c.setSlug(novoSlug);
        categoryRepository.save(c);

        mongoTemplate.updateMulti(
                new Query(Criteria.where("category.slug").is(slugAntigo)),
                new Update().set("category", new Category(c.getName(), c.getSlug())),
                Post.class);

        long posts = mongoTemplate.count(new Query(Criteria.where("category.slug").is(novoSlug)), Post.class);
        return new CategoryAdminDTO(c.getId(), c.getName(), c.getSlug(), posts);
    }

    public void remover(String id) {
        CategoryDocument c = buscar(id);
        long emUso = mongoTemplate.count(new Query(Criteria.where("category.slug").is(c.getSlug())), Post.class);
        if (emUso > 0) {
            throw new ConflictException("Não é possível excluir: " + emUso
                    + (emUso == 1 ? " post usa" : " posts usam") + " esta categoria.");
        }
        categoryRepository.delete(c);
    }

    /** Usado pelo PostService: pega a categoria pelo slug ou cria a partir do nome. */
    public CategoryDocument resolverOuCriar(String slugInformado, String nomeInformado) {
        if (slugInformado != null && !slugInformado.isBlank()) {
            var existente = categoryRepository.findBySlug(SlugUtil.toSlug(slugInformado));
            if (existente.isPresent()) return existente.get();
        }
        if (nomeInformado == null || nomeInformado.isBlank()) return null;
        String slug = SlugUtil.toSlug(slugInformado != null && !slugInformado.isBlank() ? slugInformado : nomeInformado);
        if (slug.isBlank()) throw new ConflictException("Não foi possível gerar um slug válido para a categoria");
        return categoryRepository.findBySlug(slug)
                .orElseGet(() -> categoryRepository.save(new CategoryDocument(nomeInformado.trim(), slug)));
    }

    private CategoryDocument buscar(String id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));
    }

    private String slugDe(CategoryRequestDTO dto) {
        String slug = SlugUtil.toSlug(dto.slug() != null && !dto.slug().isBlank() ? dto.slug() : dto.name());
        if (slug.isBlank()) throw new ConflictException("Não foi possível gerar um slug válido");
        return slug;
    }

    private Map<String, Long> contarPostsPorCategoria() {
        var agg = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("category.slug").ne(null)),
                Aggregation.group("category.slug").count().as("count"));
        Map<String, Long> out = new HashMap<>();
        for (Document d : mongoTemplate.aggregate(agg, "posts", Document.class).getMappedResults()) {
            out.put(String.valueOf(d.get("_id")), ((Number) d.get("count")).longValue());
        }
        return out;
    }
}
