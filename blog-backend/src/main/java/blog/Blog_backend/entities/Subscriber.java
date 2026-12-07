package blog.Blog_backend.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.io.Serializable;
import java.util.Date;
import java.util.Objects;

/**
 * Inscrito na newsletter. Só recebe posts depois de confirmar pelo link do e-mail (double opt-in).
 * O token serve para confirmar e para cancelar a inscrição.
 */
@Document(collection = "subscribers")
public class Subscriber implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    @Indexed(unique = true)
    private String token;

    private boolean confirmed;
    private Date createdAt;
    private Date confirmationSentAt;
    private Date confirmedAt;

    public Subscriber() {
    }

    public Subscriber(String email, String token, Date createdAt) {
        this.email = email;
        this.token = token;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public boolean isConfirmed() { return confirmed; }
    public void setConfirmed(boolean confirmed) { this.confirmed = confirmed; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }

    public Date getConfirmationSentAt() { return confirmationSentAt; }
    public void setConfirmationSentAt(Date confirmationSentAt) { this.confirmationSentAt = confirmationSentAt; }

    public Date getConfirmedAt() { return confirmedAt; }
    public void setConfirmedAt(Date confirmedAt) { this.confirmedAt = confirmedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return Objects.equals(id, ((Subscriber) o).id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
