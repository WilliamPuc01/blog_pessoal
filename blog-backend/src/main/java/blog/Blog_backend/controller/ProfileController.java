package blog.Blog_backend.controller;

import blog.Blog_backend.dto.ProfileDTO;
import blog.Blog_backend.services.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** GET /api/profile (público) e PUT /api/admin/profile (admin): dados da página Sobre. */
@RestController
@RequestMapping("/api")
public class ProfileController {

    private final ProfileService service;

    public ProfileController(ProfileService service) {
        this.service = service;
    }

    @GetMapping("/profile")
    public ResponseEntity<ProfileDTO> buscar() {
        return ResponseEntity.ok(service.buscar());
    }

    @PutMapping("/admin/profile")
    public ResponseEntity<ProfileDTO> salvar(@Valid @RequestBody ProfileDTO dto) {
        return ResponseEntity.ok(service.salvar(dto));
    }
}
