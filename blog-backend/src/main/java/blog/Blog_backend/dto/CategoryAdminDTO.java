package blog.Blog_backend.dto;

/** Categoria na tela do admin, com quantos posts (inclusive rascunhos) a usam. */
public record CategoryAdminDTO(String id, String name, String slug, long postCount) {
}
