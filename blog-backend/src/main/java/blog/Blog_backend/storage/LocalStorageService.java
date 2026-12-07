package blog.Blog_backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

/** Desenvolvimento: grava em uma pasta local, servida em /uploads/** (ver WebConfig). */
@Service
@ConditionalOnProperty(name = "storage.type", havingValue = "local", matchIfMissing = true)
public class LocalStorageService implements StorageService {

    public static final String PUBLIC_PREFIX = "/uploads/";

    private final Path root;

    public LocalStorageService(@Value("${storage.local.dir:uploads}") String dir) throws IOException {
        this.root = Path.of(dir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    public Path getRoot() {
        return root;
    }

    @Override
    public String store(byte[] data, String filename, String contentType) {
        Path target = root.resolve(filename).normalize();
        if (!target.getParent().equals(root)) {
            throw new IllegalArgumentException("Nome de arquivo inválido");
        }
        try {
            Files.write(target, data, StandardOpenOption.CREATE_NEW);
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao gravar o arquivo", e);
        }
        return PUBLIC_PREFIX + filename;
    }
}
