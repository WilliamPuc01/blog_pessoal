package blog.Blog_backend.services;

import blog.Blog_backend.exceptions.InvalidUploadException;
import blog.Blog_backend.storage.StorageService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

/** Valida imagens pelo conteúdo real (assinatura dos bytes), não pela extensão ou pelo Content-Type enviado. */
@Service
public class UploadService {

    public static final long MAX_BYTES = 5L * 1024 * 1024;

    private record ImageType(String extension, String contentType) {
    }

    private final StorageService storage;

    public UploadService(StorageService storage) {
        this.storage = storage;
    }

    public String salvarImagem(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new InvalidUploadException("Envie um arquivo de imagem.");
        if (file.getSize() > MAX_BYTES) throw new InvalidUploadException("A imagem deve ter no máximo 5 MB.");

        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw new InvalidUploadException("Não foi possível ler o arquivo.");
        }

        ImageType type = detectar(data);
        if (type == null) throw new InvalidUploadException("Formato não suportado. Use JPG, PNG, WebP ou GIF.");

        String nome = UUID.randomUUID() + "." + type.extension();
        return storage.store(data, nome, type.contentType());
    }

    private static ImageType detectar(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return new ImageType("jpg", "image/jpeg");
        }
        if (startsWith(b, new int[]{0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A})) {
            return new ImageType("png", "image/png");
        }
        if (startsWith(b, "GIF87a") || startsWith(b, "GIF89a")) {
            return new ImageType("gif", "image/gif");
        }
        if (b.length >= 12 && startsWith(b, "RIFF") && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return new ImageType("webp", "image/webp");
        }
        return null;
    }

    private static boolean startsWith(byte[] b, String ascii) {
        if (b.length < ascii.length()) return false;
        for (int i = 0; i < ascii.length(); i++) if (b[i] != (byte) ascii.charAt(i)) return false;
        return true;
    }

    private static boolean startsWith(byte[] b, int[] sig) {
        if (b.length < sig.length) return false;
        for (int i = 0; i < sig.length; i++) if ((b[i] & 0xFF) != sig[i]) return false;
        return true;
    }
}
