package blog.Blog_backend.dto;

import blog.Blog_backend.entities.enums.PostStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Date;
import java.util.List;

public class PostRequestDTO {

    @NotBlank(message = "O título é obrigatório")
    @Size(max = 200, message = "O título deve ter no máximo 200 caracteres")
    private String title;

    // Opcional: se vier vazio, é gerado a partir do título
    @Size(max = 200, message = "O slug deve ter no máximo 200 caracteres")
    private String slug;

    @Size(max = 500, message = "O resumo deve ter no máximo 500 caracteres")
    private String summary;

    @NotBlank(message = "O conteúdo é obrigatório")
    @Size(max = 200_000, message = "O conteúdo é grande demais")
    private String content;

    // Só aceita http(s) ou um arquivo enviado (/uploads/...), para evitar esquemas perigosos (javascript:, data:...)
    @Size(max = 2000, message = "URL muito longa")
    @Pattern(regexp = "^(https?://\\S+|/uploads/[A-Za-z0-9._-]+)$", message = "A capa deve ser uma URL http(s) ou uma imagem enviada")
    private String coverImage;

    // Opcional: data de publicação (padrão: agora, ao publicar)
    private Date publishedAt;

    // Se não vier, o post é criado como DRAFT
    private PostStatus status;

    // Se não vier, o post não fica em destaque
    private Boolean featured;

    @Size(max = 60, message = "A categoria deve ter no máximo 60 caracteres")
    private String categoryName;
    @Size(max = 60, message = "O slug da categoria deve ter no máximo 60 caracteres")
    private String categorySlug;
    @Size(max = 20, message = "No máximo 20 tags")
    private List<@Size(max = 40, message = "Cada tag deve ter no máximo 40 caracteres") String> tags;

    public PostRequestDTO() {
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getCoverImage() { return coverImage; }
    public void setCoverImage(String coverImage) { this.coverImage = coverImage; }

    public PostStatus getStatus() { return status; }
    public void setStatus(PostStatus status) { this.status = status; }

    public Boolean getFeatured() { return featured; }
    public void setFeatured(Boolean featured) { this.featured = featured; }

    public Date getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Date publishedAt) { this.publishedAt = publishedAt; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getCategorySlug() { return categorySlug; }
    public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }

    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
}