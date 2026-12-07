package blog.Blog_backend.controller;

import blog.Blog_backend.dto.AuthorSummaryDTO;
import blog.Blog_backend.services.AuthorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/authors")
public class AuthorController {

    private final AuthorService authorService;

    public AuthorController(AuthorService authorService) {
        this.authorService = authorService;
    }

    @GetMapping
    public ResponseEntity<List<AuthorSummaryDTO>> listar() {
        return ResponseEntity.ok(authorService.listarAutores());
    }
}
