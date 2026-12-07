package blog.Blog_backend.controller;

import blog.Blog_backend.dto.NewsletterRequestDTO;
import blog.Blog_backend.dto.NewsletterTokenDTO;
import blog.Blog_backend.security.ClientIpResolver;
import blog.Blog_backend.services.NewsletterService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/newsletter")
public class NewsletterController {

    private final NewsletterService newsletterService;
    private final ClientIpResolver clientIp;

    public NewsletterController(NewsletterService newsletterService, ClientIpResolver clientIp) {
        this.newsletterService = newsletterService;
        this.clientIp = clientIp;
    }

    // POST /api/newsletter/subscribe { "email": "..." } -> 202 (sempre, inclusive se já inscrito)
    @PostMapping("/subscribe")
    public ResponseEntity<Void> inscrever(@Valid @RequestBody NewsletterRequestDTO dto, HttpServletRequest request) {
        newsletterService.inscrever(dto.email(), clientIp.resolve(request));
        return ResponseEntity.accepted().build();
    }

    // POST /api/newsletter/confirm { "token": "..." } -> 204 (link do e-mail de confirmação)
    @PostMapping("/confirm")
    public ResponseEntity<Void> confirmar(@Valid @RequestBody NewsletterTokenDTO dto) {
        newsletterService.confirmar(dto.token());
        return ResponseEntity.noContent().build();
    }

    // POST /api/newsletter/unsubscribe { "token": "..." } -> 204 (link no rodapé de todo e-mail)
    @PostMapping("/unsubscribe")
    public ResponseEntity<Void> cancelar(@Valid @RequestBody NewsletterTokenDTO dto) {
        newsletterService.cancelar(dto.token());
        return ResponseEntity.noContent().build();
    }
}
