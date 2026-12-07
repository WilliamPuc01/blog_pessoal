package blog.Blog_backend.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.Objects;

/**
 * Categoria gerenciada pelo admin (coleção "categories").
 * Os posts continuam guardando uma cópia {name, slug} (Category embutida);
 * ao renomear aqui, as cópias nos posts são atualizadas.
 */
@Document(collection = "categories")
public class CategoryDocument {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String slug;

    private Date createdAt;

    public CategoryDocument() {
    }

    public CategoryDocument(String name, String slug) {
        this.name = name;
        this.slug = slug;
        this.createdAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }

    public Category toEmbedded() {
        return new Category(name, slug);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return Objects.equals(id, ((CategoryDocument) o).id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
