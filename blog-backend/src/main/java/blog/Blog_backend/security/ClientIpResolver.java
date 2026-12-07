package blog.Blog_backend.security;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.regex.Pattern;

/**
 * Descobre o IP do visitante.
 * Login e newsletter passam pelo servidor do Next, então para o backend todos viriam do mesmo IP.
 * O Next envia o IP real em X-Client-IP junto com X-Internal-Secret (INTERNAL_API_SECRET):
 * só com o segredo certo o cabeçalho é aceito, senão vale o IP da conexão (ninguém falsifica de fora).
 */
@Component
public class ClientIpResolver {

    public static final String IP_HEADER = "X-Client-IP";
    public static final String SECRET_HEADER = "X-Internal-Secret";

    private static final Logger log = LoggerFactory.getLogger(ClientIpResolver.class);
    private static final Pattern IP = Pattern.compile("[0-9A-Fa-f:.]{2,45}");

    private final byte[] secret;

    public ClientIpResolver(@Value("${internal.api-secret:}") String secret) {
        this.secret = secret.trim().getBytes(StandardCharsets.UTF_8);
        if (this.secret.length == 0) {
            log.warn("INTERNAL_API_SECRET não configurado: o limite de login usa o IP da conexão (o do servidor do Next).");
        } else if (this.secret.length < 32) {
            throw new IllegalStateException("INTERNAL_API_SECRET precisa ter pelo menos 32 caracteres");
        }
    }

    public String resolve(HttpServletRequest request) {
        if (secret.length > 0) {
            String informado = request.getHeader(SECRET_HEADER);
            // Comparação em tempo constante: não dá para descobrir o segredo pelo tempo de resposta
            if (informado != null && MessageDigest.isEqual(secret, informado.getBytes(StandardCharsets.UTF_8))) {
                String ip = request.getHeader(IP_HEADER);
                if (ip != null && IP.matcher(ip).matches()) return ip;
            }
        }
        return request.getRemoteAddr();
    }
}
