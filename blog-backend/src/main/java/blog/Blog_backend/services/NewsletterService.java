package blog.Blog_backend.services;

import blog.Blog_backend.email.EmailService;
import blog.Blog_backend.email.EmailService.Email;
import blog.Blog_backend.entities.Post;
import blog.Blog_backend.entities.Subscriber;
import blog.Blog_backend.exceptions.ResourceNotFoundException;
import blog.Blog_backend.exceptions.TooManyRequestsException;
import blog.Blog_backend.repository.SubscriberRepository;
import blog.Blog_backend.security.RateLimiter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Newsletter com confirmação por e-mail (double opt-in):
 * inscrição -> e-mail com link de confirmação -> só confirmados recebem os posts novos.
 * Todo e-mail tem link para cancelar a inscrição.
 */
@Service
public class NewsletterService {

    private static final Logger log = LoggerFactory.getLogger(NewsletterService.class);
    // Não reenvia o e-mail de confirmação para o mesmo endereço antes disso (evita usar o form para spam)
    private static final Duration RESEND_CONFIRMATION_AFTER = Duration.ofMinutes(10);
    private static final SecureRandom RANDOM = new SecureRandom();

    // Por IP do visitante (repassado pelo Next, ver ClientIpResolver)
    private final RateLimiter limiter = new RateLimiter(10, Duration.ofMinutes(10));
    private final SubscriberRepository subscriberRepository;
    private final EmailService emailService;
    private final String siteUrl;
    private final String siteName;

    public NewsletterService(SubscriberRepository subscriberRepository, EmailService emailService,
                             @Value("${site.url}") String siteUrl,
                             @Value("${site.name}") String siteName) {
        this.subscriberRepository = subscriberRepository;
        this.emailService = emailService;
        this.siteUrl = siteUrl.replaceAll("/+$", "");
        this.siteName = siteName;
    }

    /**
     * Idempotente: a resposta é sempre a mesma, para não revelar quem está na lista.
     * Novo ou ainda não confirmado: (re)envia o e-mail de confirmação.
     */
    public void inscrever(String email, String origem) {
        if (!limiter.tryAcquire(origem)) {
            throw new TooManyRequestsException("Muitas inscrições em pouco tempo. Tente novamente em alguns minutos.");
        }
        String normalizado = email.trim().toLowerCase(Locale.ROOT);
        Subscriber sub = subscriberRepository.findByEmail(normalizado).orElse(null);
        if (sub != null && sub.isConfirmed()) return;
        Date agora = new Date();
        if (sub == null) {
            sub = new Subscriber(normalizado, novoToken(), agora);
        } else if (sub.getConfirmationSentAt() != null
                && agora.toInstant().isBefore(sub.getConfirmationSentAt().toInstant().plus(RESEND_CONFIRMATION_AFTER))) {
            return;
        }
        try {
            sub = subscriberRepository.save(sub);
        } catch (DuplicateKeyException ignored) {
            return; // inscrição simultânea do mesmo e-mail
        }
        try {
            emailService.send(emailConfirmacao(sub));
        } catch (Exception e) {
            log.error("Falha ao enviar confirmação da newsletter: {}", e.getMessage());
            throw new IllegalStateException("Falha ao enviar o e-mail de confirmação", e);
        }
        // Só conta para o intervalo de reenvio se o e-mail saiu de fato
        sub.setConfirmationSentAt(agora);
        subscriberRepository.save(sub);
    }

    public void confirmar(String token) {
        Subscriber sub = buscarPorToken(token);
        if (sub.isConfirmed()) return;
        sub.setConfirmed(true);
        sub.setConfirmedAt(new Date());
        subscriberRepository.save(sub);
    }

    /** Remove o e-mail da lista (não guarda nada depois do cancelamento). */
    public void cancelar(String token) {
        subscriberRepository.delete(buscarPorToken(token));
    }

    /** Avisa os inscritos confirmados sobre um post recém-publicado. Roda em segundo plano. */
    @Async
    public void notificarNovoPost(Post post) {
        List<Subscriber> inscritos = subscriberRepository.findByConfirmedTrue();
        if (inscritos.isEmpty()) return;
        List<Email> emails = inscritos.stream().map(s -> emailNovoPost(post, s)).toList();
        int enviados = emailService.sendAll(emails);
        log.info("Newsletter do post '{}': {} de {} e-mails aceitos pelo provedor", post.getSlug(), enviados, emails.size());
    }

    // ===================== E-MAILS =====================

    private Email emailConfirmacao(Subscriber sub) {
        String link = siteUrl + "/newsletter/confirmar?token=" + sub.getToken();
        String nome = esc(siteName);
        String html = layout("""
                <h1 style="font-size:20px;margin:0 0 12px">Confirme sua inscrição</h1>
                <p>Você pediu para receber os novos posts do <strong>%s</strong> por e-mail.</p>
                <p>%s</p>
                <p style="color:#6b7280;font-size:13px">Se não foi você, ignore este e-mail: sem a confirmação, nada será enviado.</p>
                """.formatted(nome, botao(link, "Confirmar inscrição")));
        String text = "Confirme sua inscrição na newsletter do " + siteName + ":\n" + link
                + "\n\nSe não foi você, ignore este e-mail.";
        return new Email(sub.getEmail(), "Confirme sua inscrição no " + siteName, html, text, Map.of());
    }

    private Email emailNovoPost(Post post, Subscriber sub) {
        String link = siteUrl + "/posts/" + post.getSlug();
        String cancelar = siteUrl + "/newsletter/cancelar?token=" + sub.getToken();
        String capa = post.getCoverImage();
        if (capa != null && capa.startsWith("/")) capa = siteUrl + capa;
        String resumo = post.getSummary() != null ? post.getSummary() : "";

        String html = layout("""
                %s
                <h1 style="font-size:22px;margin:0 0 8px">%s</h1>
                <p style="color:#374151">%s</p>
                <p>%s</p>
                """.formatted(
                capa != null && !capa.isBlank()
                        ? "<img src=\"" + esc(capa) + "\" alt=\"\" style=\"width:100%;border-radius:12px;margin-bottom:16px\">"
                        : "",
                esc(post.getTitle()), esc(resumo), botao(link, "Ler o post")), cancelar);
        String text = post.getTitle() + "\n\n" + resumo + "\n\nLeia: " + link
                + "\n\nPara não receber mais: " + cancelar;
        // List-Unsubscribe: o Gmail/Outlook mostram o botão "cancelar inscrição" ao lado do remetente
        return new Email(sub.getEmail(), "Novo post: " + post.getTitle(), html, text,
                Map.of("List-Unsubscribe", "<" + cancelar + ">"));
    }

    private String layout(String corpo) {
        return layout(corpo, null);
    }

    private String layout(String corpo, String linkCancelar) {
        String rodape = linkCancelar == null ? "" : """
                <p style="color:#9ca3af;font-size:12px;margin-top:32px">
                  Você recebeu este e-mail porque se inscreveu na newsletter do %s.
                  <a href="%s" style="color:#9ca3af">Cancelar inscrição</a>
                </p>""".formatted(esc(siteName), esc(linkCancelar));
        return """
                <div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;line-height:1.6">
                %s%s
                </div>""".formatted(corpo, rodape);
    }

    private static String botao(String href, String texto) {
        return "<a href=\"" + esc(href) + "\" style=\"display:inline-block;background:#111827;color:#ffffff;"
                + "padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600\">" + esc(texto) + "</a>";
    }

    private static String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s);
    }

    // ===================== AUXILIARES =====================

    private Subscriber buscarPorToken(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{20,100}")) {
            throw new ResourceNotFoundException("Link inválido ou expirado");
        }
        return subscriberRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Link inválido ou expirado"));
    }

    private static String novoToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
