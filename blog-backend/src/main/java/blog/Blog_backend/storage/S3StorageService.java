package blog.Blog_backend.storage;

import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.checksums.RequestChecksumCalculation;
import software.amazon.awssdk.core.checksums.ResponseChecksumValidation;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.net.URI;

/**
 * Produção: grava no Amazon S3 ou em qualquer serviço compatível (Cloudflare R2, MinIO...).
 *
 * Endpoint e bucket: S3_ENDPOINT + S3_BUCKET, ou API_S3 com o bucket no caminho
 * ("https://<endpoint>/<bucket>"; no R2: https://<account-id>.r2.cloudflarestorage.com/<bucket>).
 * S3_PUBLIC_URL é a URL pública por onde as imagens são lidas (no R2: domínio r2.dev ou domínio próprio).
 */
@Service
@ConditionalOnProperty(name = "storage.type", havingValue = "s3")
public class S3StorageService implements StorageService {

    private static final Logger log = LoggerFactory.getLogger(S3StorageService.class);
    private static final String KEY_PREFIX = "uploads/";

    private final S3Client client;
    private final String bucket;
    private final String publicUrl;

    public S3StorageService(@Value("${storage.s3.url:}") String url,
                            @Value("${storage.s3.bucket:}") String bucketName,
                            @Value("${storage.s3.region:auto}") String region,
                            @Value("${storage.s3.access-key:}") String accessKey,
                            @Value("${storage.s3.secret-key:}") String secretKey,
                            @Value("${storage.s3.public-url:}") String publicUrl) {
        require(url, "S3_ENDPOINT (ou API_S3)");
        require(accessKey, "S3_ACCESS_KEY_ID");
        require(secretKey, "S3_SECRET_ACCESS_KEY");
        require(publicUrl, "S3_PUBLIC_URL");

        URI uri = URI.create(url.trim());
        String path = uri.getPath() == null ? "" : uri.getPath().replaceAll("^/+|/+$", "");
        if (uri.getScheme() == null || uri.getHost() == null || path.contains("/")) {
            throw new IllegalStateException("S3_ENDPOINT deve ser https://<endpoint> (ou API_S3 = https://<endpoint>/<bucket>)");
        }
        // S3_BUCKET tem prioridade; senão, o bucket vem do caminho da URL
        this.bucket = bucketName.isBlank() ? path : bucketName.trim();
        require(this.bucket, "S3_BUCKET");
        this.publicUrl = publicUrl.trim().replaceAll("/+$", "");

        this.client = S3Client.builder()
                .endpointOverride(URI.create(uri.getScheme() + "://" + uri.getAuthority()))
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(accessKey.trim(), secretKey.trim())))
                // Bucket no caminho da URL (o formato de API_S3); funciona no S3 e no R2
                .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
                // Só envia checksums quando a operação exige: compatível com R2 e outros clones do S3
                .requestChecksumCalculation(RequestChecksumCalculation.WHEN_REQUIRED)
                .responseChecksumValidation(ResponseChecksumValidation.WHEN_REQUIRED)
                .build();

        log.info("Storage S3 ativo: bucket '{}' em {}, leitura pública em {}", bucket, uri.getHost(), this.publicUrl);
    }

    @Override
    public String store(byte[] data, String filename, String contentType) {
        if (!filename.matches("[A-Za-z0-9._-]+")) {
            throw new IllegalArgumentException("Nome de arquivo inválido");
        }
        String key = KEY_PREFIX + filename;
        client.putObject(PutObjectRequest.builder()
                        .bucket(bucket)
                        .key(key)
                        .contentType(contentType)
                        // Nome é um UUID: o arquivo nunca muda, pode ficar em cache por 1 ano
                        .cacheControl("public, max-age=31536000, immutable")
                        .build(),
                RequestBody.fromBytes(data));
        return publicUrl + "/" + key;
    }

    @PreDestroy
    void close() {
        client.close();
    }

    private static void require(String value, String envName) {
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("STORAGE_TYPE=s3 exige a variável " + envName);
        }
    }
}
