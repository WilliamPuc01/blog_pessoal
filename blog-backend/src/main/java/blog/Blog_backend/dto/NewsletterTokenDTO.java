package blog.Blog_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NewsletterTokenDTO(
        @NotBlank(message = "Link inválido") @Size(max = 100, message = "Link inválido") String token
) {
}
