package blog.Blog_backend.dto;

/** Autor na área pública: só dados públicos (sem e-mail) + quantidade de posts publicados. */
public record AuthorSummaryDTO(String id, String name, long postCount) {
}
