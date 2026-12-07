package blog.Blog_backend.entities;

import org.springframework.data.annotation.Id;
import blog.Blog_backend.entities.enums.PostStatus;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Objects;

@Document(collection = "posts")
@CompoundIndex(name = "status_publishedAt", def = "{'status': 1, 'publishedAt': -1}")
public class Post implements Serializable {
    private static final long serialVersionUID = 1L;

    @Id
    private String id;

    private String title;

    @Indexed(unique = true)
    private String slug;

    private String summary;
    private String content;
    private String coverImage;
    private PostStatus status;

    // Post em destaque no hero da home
    private boolean featured;

    // Referência para a coleção 'users' conforme o diagrama
    @DocumentReference
    private User author;

    // Objeto embutido conforme o diagrama
    private Category category;

    private List<String> tags = new ArrayList<>();

    private Date publishedAt;
    private Date createdAt;
    private Date updatedAt;
    // Quando o aviso do post foi enviado à newsletter (null = nunca); evita reenviar ao editar
    private Date newsletterSentAt;

    public Post() {
    }

    public Post(String id, String title, String slug, String summary, String content,
                String coverImage, PostStatus status, User author, Category category,
                List<String> tags, Date publishedAt, Date createdAt, Date updatedAt) {
        this.id = id;
        this.title = title;
        this.slug = slug;
        this.summary = summary;
        this.content = content;
        this.coverImage = coverImage;
        this.status = status;
        this.author = author;
        this.category = category;
        this.tags = tags;
        this.publishedAt = publishedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    // Getters e Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getCoverImage() {
        return coverImage;
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }

    public PostStatus getStatus() {
        return status;
    }

    public void setStatus(PostStatus status) {
        this.status = status;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public User getAuthor() {
        return author;
    }

    public void setAuthor(User author) {
        this.author = author;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public Date getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(Date publishedAt) {
        this.publishedAt = publishedAt;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Date updatedAt) {
        this.updatedAt = updatedAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Post post = (Post) o;
        return Objects.equals(id, post.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    public Date getNewsletterSentAt() {
        return newsletterSentAt;
    }

    public void setNewsletterSentAt(Date newsletterSentAt) {
        this.newsletterSentAt = newsletterSentAt;
    }
}
