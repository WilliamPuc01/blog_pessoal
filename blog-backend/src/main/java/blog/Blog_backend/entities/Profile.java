package blog.Blog_backend.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.List;

/** Dados da página Sobre (documento único, id "main"). A bio é Markdown. */
@Document(collection = "profile")
public class Profile {

    public static final String ID = "main";

    public record Link(String label, String url, String icon) {
    }

    public record StackItem(String name, String icon) {
    }

    public record StackGroup(String category, List<StackItem> items) {
    }

    @Id
    private String id = ID;

    private String name;
    private String initials;
    private String title;
    private String location;
    private String photoUrl;
    private String bio;
    private List<Link> links = List.of();
    private List<StackGroup> stacks = List.of();
    private Date updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getInitials() { return initials; }
    public void setInitials(String initials) { this.initials = initials; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public List<Link> getLinks() { return links; }
    public void setLinks(List<Link> links) { this.links = links; }

    public List<StackGroup> getStacks() { return stacks; }
    public void setStacks(List<StackGroup> stacks) { this.stacks = stacks; }

    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }
}
