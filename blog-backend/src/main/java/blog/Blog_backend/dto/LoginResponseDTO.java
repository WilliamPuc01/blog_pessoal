package blog.Blog_backend.dto;

import java.time.Instant;

public record LoginResponseDTO(String token, Instant expiresAt, AuthorDTO user) {
}