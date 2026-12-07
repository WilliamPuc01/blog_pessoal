package blog.Blog_backend.controller;

import blog.Blog_backend.dto.FeaturedDTO;
import blog.Blog_backend.dto.PostRequestDTO;
import blog.Blog_backend.dto.SlugCheckDTO;
import blog.Blog_backend.dto.PostResponseDTO;
import blog.Blog_backend.services.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** CRUD de posts do admin (inclui rascunhos). Protegido por JWT (ROLE_ADMIN) no SecurityConfig. */
@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {

    private final PostService postService;

    public AdminPostController(PostService postService) {
        this.postService = postService;
    }

    @PostMapping
    public ResponseEntity<PostResponseDTO> cadastrar(@Valid @RequestBody PostRequestDTO dto, Authentication auth) {
        // auth.getName() = id do usuário (subject do JWT)
        return ResponseEntity.status(HttpStatus.CREATED).body(postService.salvar(dto, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<PostResponseDTO>> listarTodos() {
        return ResponseEntity.ok(postService.listarTodos());
    }

    // GET /api/admin/posts/slug-available?slug=meu-post&id=<id do post sendo editado>
    @GetMapping("/slug-available")
    public ResponseEntity<SlugCheckDTO> slugDisponivel(@RequestParam String slug,
                                                       @RequestParam(required = false) String id) {
        return ResponseEntity.ok(postService.verificarSlug(slug, id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostResponseDTO> buscarPorId(@PathVariable String id) {
        return ResponseEntity.ok(postService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostResponseDTO> alterar(@PathVariable String id, @Valid @RequestBody PostRequestDTO dto) {
        return ResponseEntity.ok(postService.alterar(id, dto));
    }

    // PATCH /api/admin/posts/{id}/featured { "featured": true }
    @PatchMapping("/{id}/featured")
    public ResponseEntity<PostResponseDTO> destaque(@PathVariable String id, @Valid @RequestBody FeaturedDTO dto) {
        return ResponseEntity.ok(postService.alterarDestaque(id, dto.featured()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable String id) {
        postService.remover(id);
        return ResponseEntity.noContent().build();
    }
}