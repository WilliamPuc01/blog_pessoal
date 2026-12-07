package blog.Blog_backend.security;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

/** Limite simples em memória: no máximo maxRequests por chave dentro de uma janela fixa. */
public class RateLimiter {

    private record Window(Instant start, int count) {
    }

    private final int maxRequests;
    private final Duration window;
    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

    public RateLimiter(int maxRequests, Duration window) {
        this.maxRequests = maxRequests;
        this.window = window;
    }

    /** Registra a requisição e retorna false se a chave passou do limite. */
    public boolean tryAcquire(String key) {
        Instant now = Instant.now();
        if (windows.size() > 10_000) {
            windows.values().removeIf(w -> now.isAfter(w.start().plus(window)));
        }
        Window w = windows.compute(key, (k, cur) ->
                cur == null || now.isAfter(cur.start().plus(window)) ? new Window(now, 1)
                        : new Window(cur.start(), cur.count() + 1));
        return w.count() <= maxRequests;
    }
}
