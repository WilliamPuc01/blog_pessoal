package blog.Blog_backend.dto;

import blog.Blog_backend.entities.Post;

/** Navegação "← Post anterior | Próximo post →". Campos nulos quando não há. */
public record AdjacentPostsDTO(Link previous, Link next) {

    public record Link(String slug, String title) {
        public Link(Post p) {
            this(p.getSlug(), p.getTitle());
        }
    }
}
