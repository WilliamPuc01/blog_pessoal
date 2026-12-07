package blog.Blog_backend.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Envio de e-mails pela API HTTP do Resend (https://resend.com/docs/api-reference).
 * Sem API_RESEND configurada, só registra no log (útil em desenvolvimento).
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final int BATCH_LIMIT = 100; // máximo do endpoint /emails/batch

    public record Email(String to, String subject, String html, String text, Map<String, String> headers) {
    }

    private final RestClient client;
    private final String from;
    private final boolean enabled;

    public EmailService(@Value("${resend.api-key:}") String apiKey,
                        @Value("${newsletter.from}") String from) {
        this.enabled = !apiKey.isBlank();
        this.from = from;
        this.client = RestClient.builder()
                .baseUrl("https://api.resend.com")
                .defaultHeader("Authorization", "Bearer " + apiKey.trim())
                .build();
        if (enabled) log.info("E-mail via Resend ativo, remetente: {}", from);
        else log.warn("API_RESEND não configurada: e-mails não serão enviados (só aparecem no log).");
    }

    public void send(Email email) {
        if (!enabled) {
            log.info("[e-mail desativado] para={} assunto=\"{}\"", email.to(), email.subject());
            return;
        }
        client.post().uri("/emails")
                .contentType(MediaType.APPLICATION_JSON)
                .body(toPayload(email))
                .retrieve()
                .toBodilessEntity();
    }

    /** Envia em lotes de até 100. Um lote com erro não impede os seguintes. Retorna quantos foram aceitos. */
    public int sendAll(List<Email> emails) {
        if (!enabled) {
            emails.forEach(e -> log.info("[e-mail desativado] para={} assunto=\"{}\"", e.to(), e.subject()));
            return 0;
        }
        int enviados = 0;
        for (int i = 0; i < emails.size(); i += BATCH_LIMIT) {
            List<Email> lote = emails.subList(i, Math.min(i + BATCH_LIMIT, emails.size()));
            try {
                client.post().uri("/emails/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(lote.stream().map(this::toPayload).toList())
                        .retrieve()
                        .toBodilessEntity();
                enviados += lote.size();
            } catch (Exception e) {
                log.error("Falha ao enviar lote de {} e-mails: {}", lote.size(), e.getMessage());
            }
        }
        return enviados;
    }

    private Map<String, Object> toPayload(Email email) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("from", from);
        body.put("to", List.of(email.to()));
        body.put("subject", email.subject());
        body.put("html", email.html());
        body.put("text", email.text());
        if (email.headers() != null && !email.headers().isEmpty()) body.put("headers", email.headers());
        return body;
    }
}
