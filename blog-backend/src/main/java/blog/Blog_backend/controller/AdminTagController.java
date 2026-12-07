package blog.Blog_backend.controller;

import blog.Blog_backend.services.PostService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Todas as tags (inclusive de rascunhos), para o autocomplete do formulário. */
@RestController
@RequestMapping("/api/admin/tags")
public class AdminTagController {

    private final PostService postService;

    public AdminTagController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public ResponseEntity<List<String>> listar() {
        return ResponseEntity.ok(postService.listarTodasTags());
    }
}
