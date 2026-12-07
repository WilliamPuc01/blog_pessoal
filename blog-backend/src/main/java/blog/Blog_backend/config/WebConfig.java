package blog.Blog_backend.config;

import blog.Blog_backend.storage.LocalStorageService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Com storage local, serve os uploads como arquivos estáticos em /uploads/**. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final ObjectProvider<LocalStorageService> localStorage;

    public WebConfig(ObjectProvider<LocalStorageService> localStorage) {
        this.localStorage = localStorage;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        LocalStorageService local = localStorage.getIfAvailable();
        if (local != null) {
            registry.addResourceHandler(LocalStorageService.PUBLIC_PREFIX + "**")
                    .addResourceLocations(local.getRoot().toUri().toString())
                    .setCachePeriod(60 * 60 * 24 * 30);
        }
    }
}
