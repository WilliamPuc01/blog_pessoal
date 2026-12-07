package blog.Blog_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequestDTO(
        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 60, message = "O nome deve ter no máximo 60 caracteres")
        String name,
        // Opcional: se vier vazio, é gerado a partir do nome
        @Size(max = 60, message = "O slug deve ter no máximo 60 caracteres")
        String slug
) {
}
