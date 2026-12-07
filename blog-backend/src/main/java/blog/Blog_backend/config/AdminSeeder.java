package blog.Blog_backend.config;

import blog.Blog_backend.entities.User;
import blog.Blog_backend.entities.enums.Role;
import blog.Blog_backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Date;

/**
 * Cria o usuário admin na inicialização, se ainda não existir.
 * Configure admin.email / admin.password no application.properties.
 */
@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String name;
    private final String email;
    private final String password;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       @Value("${admin.name:Admin}") String name,
                       @Value("${admin.email:}") String email,
                       @Value("${admin.password:}") String password) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.name = name;
        this.email = email.trim().toLowerCase();
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (email.isBlank() || password.isBlank()) {
            log.warn("admin.email/admin.password não configurados: nenhum admin será criado.");
            return;
        }
        if (userRepository.existsByEmail(email)) {
            return;
        }
        User admin = new User(null, name, email, passwordEncoder.encode(password), Role.ADMIN, new Date());
        userRepository.save(admin);
        log.info("Usuário admin criado: {}", email);
    }
}