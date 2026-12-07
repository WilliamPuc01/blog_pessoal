package blog.Blog_backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Habilita @Async (ex.: envio da newsletter sem travar a publicação do post). */
@Configuration
@EnableAsync
public class AsyncConfig {
}
