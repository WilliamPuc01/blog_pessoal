package blog.Blog_backend.security;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Proteção contra força bruta no login (em memória). Três limites, todos por janela de 15 minutos:
 *
 * 1. E-mail + IP: após 5 erros, aquele IP fica bloqueado para aquele e-mail por 15 minutos.
 *    Quem erra a senha bloqueia só a si mesmo: não dá para trancar o admin de fora.
 * 2. IP: no máximo 20 erros, somando todos os e-mails (impede testar muitas contas de um lugar).
 * 3. E-mail (todos os IPs): no máximo 100 erros. Só é atingido por um ataque distribuído
 *    (muitos IPs); aí o e-mail fica bloqueado para todos até a janela passar.
 */
@Service
public class LoginAttemptService {

    static final int MAX_PER_EMAIL_AND_IP = 5;
    static final int MAX_PER_IP = 20;
    static final int MAX_PER_EMAIL = 100;
    static final Duration WINDOW = Duration.ofMinutes(15);
    private static final int CLEANUP_THRESHOLD = 10_000;

    private record Counter(int failures, Instant start) {
        boolean expired(Instant now) {
            return now.isAfter(start.plus(WINDOW));
        }
    }

    private final Map<String, Counter> byEmailAndIp = new ConcurrentHashMap<>();
    private final Map<String, Counter> byIp = new ConcurrentHashMap<>();
    private final Map<String, Counter> byEmail = new ConcurrentHashMap<>();

    public boolean isBlocked(String email, String ip) {
        Instant now = Instant.now();
        return reached(byEmailAndIp, pair(email, ip), MAX_PER_EMAIL_AND_IP, now)
                || reached(byIp, ip, MAX_PER_IP, now)
                || reached(byEmail, email, MAX_PER_EMAIL, now);
    }

    public void loginFailed(String email, String ip) {
        Instant now = Instant.now();
        increment(byEmailAndIp, pair(email, ip), now);
        increment(byIp, ip, now);
        increment(byEmail, email, now);
    }

    /** Acertou: zera os erros deste e-mail neste IP (os outros contadores seguem valendo). */
    public void loginSucceeded(String email, String ip) {
        byEmailAndIp.remove(pair(email, ip));
    }

    private static String pair(String email, String ip) {
        return email.toLowerCase(Locale.ROOT) + "|" + ip;
    }

    private static boolean reached(Map<String, Counter> map, String key, int max, Instant now) {
        Counter c = map.get(key);
        return c != null && !c.expired(now) && c.failures() >= max;
    }

    private static void increment(Map<String, Counter> map, String key, Instant now) {
        if (map.size() > CLEANUP_THRESHOLD) {
            map.values().removeIf(c -> c.expired(now));
        }
        map.compute(key, (k, c) -> c == null || c.expired(now)
                ? new Counter(1, now)
                : new Counter(c.failures() + 1, c.start()));
    }
}
