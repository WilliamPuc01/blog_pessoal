package blog.Blog_backend.dto;

import jakarta.validation.constraints.NotNull;

public record FeaturedDTO(@NotNull(message = "Informe featured") Boolean featured) {
}
