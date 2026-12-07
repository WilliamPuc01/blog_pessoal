package blog.Blog_backend.storage;

/**
 * Onde os arquivos enviados ficam guardados. A implementação é escolhida por
 * storage.type (variável STORAGE_TYPE): "local" (padrão, LocalStorageService) ou "s3" (S3StorageService).
 */
public interface StorageService {

    /**
     * Grava o arquivo e devolve a URL pública dele.
     * Local: caminho relativo ("/uploads/abc.webp"); S3: URL absoluta.
     */
    String store(byte[] data, String filename, String contentType);
}
