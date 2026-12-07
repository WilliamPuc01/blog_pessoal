package blog.Blog_backend.services;

import blog.Blog_backend.dto.AuthorDTO;
import blog.Blog_backend.dto.LoginRequestDTO;
import blog.Blog_backend.dto.LoginResponseDTO;
import blog.Blog_backend.entities.User;
import blog.Blog_backend.exceptions.TooManyRequestsException;
import blog.Blog_backend.exceptions.UnauthorizedException;
import blog.Blog_backend.repository.UserRepository;
import blog.Blog_backend.security.JwtService;
import blog.Blog_backend.security.LoginAttemptService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginAttemptService loginAttempts;
    // Hash usado quando o e-mail não existe, para o tempo de resposta ser parecido (não revela e-mails cadastrados)
    private final String dummyHash;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, LoginAttemptService loginAttempts) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.loginAttempts = loginAttempts;
        this.dummyHash = passwordEncoder.encode("dummy-password-para-timing");
    }

    public LoginResponseDTO login(LoginRequestDTO dto, String clientIp) {
        String email = dto.email().trim().toLowerCase();
        if (loginAttempts.isBlocked(email, clientIp)) {
            throw new TooManyRequestsException("Muitas tentativas de login. Tente novamente em alguns minutos.");
        }

        Optional<User> found = userRepository.findByEmail(email);
        Optional<String> realHash = found.map(User::getPasswordHash);
        boolean matches = passwordEncoder.matches(dto.password(), realHash.orElse(dummyHash));
        boolean ok = matches && realHash.isPresent();

        if (!ok) {
            loginAttempts.loginFailed(email, clientIp);
            // Mesma mensagem para e-mail inexistente e senha errada
            throw new UnauthorizedException("E-mail ou senha inválidos");
        }
        loginAttempts.loginSucceeded(email, clientIp);

        User user = found.get();
        JwtService.Token token = jwtService.generate(user);
        return new LoginResponseDTO(token.value(), token.expiresAt(), new AuthorDTO(user));
    }
}
