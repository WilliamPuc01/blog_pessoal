package blog.Blog_backend.controller;

import blog.Blog_backend.dto.LoginRequestDTO;
import blog.Blog_backend.dto.LoginResponseDTO;
import blog.Blog_backend.security.ClientIpResolver;
import blog.Blog_backend.services.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final ClientIpResolver clientIp;

    public AuthController(AuthService authService, ClientIpResolver clientIp) {
        this.authService = authService;
        this.clientIp = clientIp;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO dto, HttpServletRequest request) {
        return ResponseEntity.ok(authService.login(dto, clientIp.resolve(request)));
    }
}