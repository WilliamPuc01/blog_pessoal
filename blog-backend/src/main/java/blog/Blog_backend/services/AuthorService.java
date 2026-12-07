package blog.Blog_backend.services;

import blog.Blog_backend.dto.AuthorSummaryDTO;
import blog.Blog_backend.entities.Post;
import blog.Blog_backend.entities.User;
import blog.Blog_backend.entities.enums.PostStatus;
import blog.Blog_backend.repository.UserRepository;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.TypedAggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** Autores com pelo menos um post publicado, ordenados por quantidade de posts. */
@Service
public class AuthorService {

    private final MongoTemplate mongoTemplate;
    private final UserRepository userRepository;

    public AuthorService(MongoTemplate mongoTemplate, UserRepository userRepository) {
        this.mongoTemplate = mongoTemplate;
        this.userRepository = userRepository;
    }

    public List<AuthorSummaryDTO> listarAutores() {
        // posts publicados agrupados pela referência do autor -> { _id: authorId, count: n }
        TypedAggregation<Post> agg = Aggregation.newAggregation(Post.class,
                Aggregation.match(Criteria.where("status").is(PostStatus.PUBLISHED).and("author").ne(null)),
                Aggregation.group("author").count().as("count"),
                Aggregation.sort(Sort.Direction.DESC, "count"));

        Map<String, Long> contagem = new LinkedHashMap<>();
        for (Document d : mongoTemplate.aggregate(agg, Document.class).getMappedResults()) {
            Object id = d.get("_id");
            if (id != null) contagem.put(id.toString(), ((Number) d.get("count")).longValue());
        }
        if (contagem.isEmpty()) return List.of();

        Map<String, User> usuarios = new LinkedHashMap<>();
        userRepository.findAllById(contagem.keySet()).forEach(u -> usuarios.put(u.getId(), u));

        return contagem.entrySet().stream()
                .map(e -> {
                    User u = usuarios.get(e.getKey());
                    return u == null ? null : new AuthorSummaryDTO(u.getId(), u.getName(), e.getValue());
                })
                .filter(Objects::nonNull)
                .sorted(Comparator.comparingLong(AuthorSummaryDTO::postCount).reversed()
                        .thenComparing(AuthorSummaryDTO::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }
}
