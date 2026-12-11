package blog.Blog_backend.dto;

import blog.Blog_backend.entities.Profile;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Leitura pública e edição (admin) da página Sobre. */
public record ProfileDTO(
        @NotBlank(message = "O nome é obrigatório") @Size(max = 80) String name,
        @Size(max = 3, message = "Use até 3 letras nas iniciais") String initials,
        @Size(max = 120) String title,
        @Size(max = 80) String location,
        @Size(max = 2000)
        @Pattern(regexp = "^(https?://\\S+|/uploads/[A-Za-z0-9._-]+)?$", message = "A foto deve ser uma URL http(s) ou uma imagem enviada")
        String photoUrl,
        @Size(max = 20_000, message = "A bio é grande demais") String bio,
        @NotNull @Size(max = 10, message = "No máximo 10 links") List<@Valid LinkDTO> links,
        @NotNull @Size(max = 12, message = "No máximo 12 categorias de stack") List<@Valid StackGroupDTO> stacks
) {
    public record LinkDTO(
            @NotBlank(message = "Informe o rótulo do link") @Size(max = 40) String label,
            @NotBlank(message = "Informe a URL do link") @Size(max = 300)
            @Pattern(regexp = "^(https?://\\S+|mailto:\\S+)$", message = "Link deve começar com http(s):// ou mailto:")
            String url,
            @Size(max = 40) String icon
    ) {
        private static final java.util.regex.Pattern EMAIL = java.util.regex.Pattern.compile("^[^\\s@:/]+@[^\\s@:/]+\\.[^\\s@:/]+$");

        /** Roda na desserialização, antes da validação: um e-mail puro vira "mailto:<e-mail>". */
        public LinkDTO {
            url = normalizeUrl(url);
        }

        static String normalizeUrl(String url) {
            if (url == null) return null;
            String trimmed = url.trim();
            return EMAIL.matcher(trimmed).matches() ? "mailto:" + trimmed : url;
        }
    }

    public record StackItemDTO(
            @NotBlank(message = "Informe o nome da tecnologia") @Size(max = 40) String name,
            @Size(max = 40) String icon
    ) {
    }

    public record StackGroupDTO(
            @NotBlank(message = "Informe a categoria da stack") @Size(max = 40) String category,
            @NotNull @Size(max = 30) List<@Valid StackItemDTO> items
    ) {
    }

    public static ProfileDTO of(Profile p) {
        return new ProfileDTO(p.getName(), p.getInitials(), p.getTitle(), p.getLocation(), p.getPhotoUrl(), p.getBio(),
                p.getLinks().stream().map(l -> new LinkDTO(l.label(), l.url(), l.icon())).toList(),
                p.getStacks().stream().map(g -> new StackGroupDTO(g.category(),
                        g.items().stream().map(i -> new StackItemDTO(i.name(), i.icon())).toList())).toList());
    }

    public void applyTo(Profile p) {
        p.setName(name.trim());
        p.setInitials(initials != null && !initials.isBlank() ? initials.trim().toUpperCase() : null);
        p.setTitle(title);
        p.setLocation(location);
        p.setPhotoUrl(photoUrl != null && !photoUrl.isBlank() ? photoUrl : null);
        p.setBio(bio);
        p.setLinks(links.stream().map(l -> new Profile.Link(l.label().trim(), l.url().trim(), l.icon())).toList());
        p.setStacks(stacks.stream().map(g -> new Profile.StackGroup(g.category().trim(),
                g.items().stream().map(i -> new Profile.StackItem(i.name().trim(), i.icon())).toList())).toList());
    }
}
