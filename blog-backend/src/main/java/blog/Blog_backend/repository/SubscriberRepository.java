package blog.Blog_backend.repository;

import blog.Blog_backend.entities.Subscriber;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriberRepository extends MongoRepository<Subscriber, String> {

    boolean existsByEmail(String email);

    Optional<Subscriber> findByEmail(String email);

    Optional<Subscriber> findByToken(String token);

    // Destinatários dos avisos de post novo: só quem confirmou
    List<Subscriber> findByConfirmedTrue();
}
