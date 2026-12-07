package blog.Blog_backend.services;

import blog.Blog_backend.dto.PageResponseDTO;
import blog.Blog_backend.dto.PostRequestDTO;
import blog.Blog_backend.dto.PostResponseDTO;
import blog.Blog_backend.dto.PostSummaryDTO;
import blog.Blog_backend.dto.AdjacentPostsDTO;
import blog.Blog_backend.dto.SlugCheckDTO;
import blog.Blog_backend.entities.CategoryDocument;
import blog.Blog_backend.entities.Post;
import blog.Blog_backend.entities.User;
import blog.Blog_backend.entities.enums.PostStatus;
import blog.Blog_backend.exceptions.ConflictException;
import blog.Blog_backend.exceptions.ResourceNotFoundException;
import blog.Blog_backend.repository.PostRepository;
import blog.Blog_backend.repository.UserRepository;
import blog.Blog_backend.util.SlugUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class PostService {

    private static final int MAX_PAGE_SIZE = 50;

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final AdminCategoryService categoryService;
    private final MongoTemplate mongoTemplate;
    private final NewsletterService newsletterService;

    public PostService(PostRepository postRepository, UserRepository userRepository,
                       AdminCategoryService categoryService, MongoTemplate mongoTemplate,
                       NewsletterService newsletterService) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.categoryService = categoryService;
        this.mongoTemplate = mongoTemplate;
        this.newsletterService = newsletterService;
    }

    // ===================== ÁREA PÚBLICA =====================

    public PageResponseDTO<PostSummaryDTO> listarPublicados(int page, int size, String category, String tag,
                                                             boolean featured) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), MAX_PAGE_SIZE),
                Sort.by(Sort.Direction.DESC, "publishedAt"));

        Page<Post> posts;
        if (featured) {
            posts = postRepository.findByStatusAndFeaturedTrue(PostStatus.PUBLISHED, pageable);
        } else if (category != null && !category.isBlank()) {
            posts = postRepository.findByStatusAndCategorySlug(PostStatus.PUBLISHED, category, pageable);
        } else if (tag != null && !tag.isBlank()) {
            posts = postRepository.findByStatusAndTagsContaining(PostStatus.PUBLISHED, tag, pageable);
        } else {
            posts = postRepository.findByStatus(PostStatus.PUBLISHED, pageable);
        }
        return PageResponseDTO.of(posts.map(PostSummaryDTO::new));
    }

    /** Post anterior (mais antigo) e próximo (mais novo) ao do slug, só entre publicados. */
    public AdjacentPostsDTO buscarAdjacentes(String slug) {
        Post atual = postRepository.findBySlugAndStatus(slug, PostStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Post não encontrado"));
        if (atual.getPublishedAt() == null) return new AdjacentPostsDTO(null, null);
        var anterior = postRepository
                .findFirstByStatusAndPublishedAtLessThanOrderByPublishedAtDesc(PostStatus.PUBLISHED, atual.getPublishedAt())
                .map(AdjacentPostsDTO.Link::new).orElse(null);
        var proximo = postRepository
                .findFirstByStatusAndPublishedAtGreaterThanOrderByPublishedAtAsc(PostStatus.PUBLISHED, atual.getPublishedAt())
                .map(AdjacentPostsDTO.Link::new).orElse(null);
        return new AdjacentPostsDTO(anterior, proximo);
    }

    public PostResponseDTO buscarPublicadoPorSlug(String slug) {
        Post post = postRepository.findBySlugAndStatus(slug, PostStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Post não encontrado"));
        return new PostResponseDTO(post);
    }

    // ===================== ÁREA ADMIN =====================

    /** authorId = id do usuário logado (vem do JWT). */
    public PostResponseDTO salvar(PostRequestDTO dto, String authorId) {
        Post post = new Post();
        aplicarDados(post, dto);
        post.setSlug(gerarSlugUnico(dto.getSlug(), dto.getTitle(), null));

        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("Autor não encontrado"));
        post.setAuthor(author);

        Date agora = new Date();
        post.setCreatedAt(agora);
        post.setUpdatedAt(agora);

        return new PostResponseDTO(salvarENotificar(post, null));
    }

    public List<PostResponseDTO> listarTodos() {
        return postRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(PostResponseDTO::new).toList();
    }

    public PostResponseDTO buscarPorId(String id) {
        return new PostResponseDTO(buscarEntidade(id));
    }

    public PostResponseDTO alterar(String id, PostRequestDTO dto) {
        Post post = buscarEntidade(id);
        PostStatus statusAnterior = post.getStatus();
        aplicarDados(post, dto);

        // Só mexe no slug se o admin mandou um novo explicitamente
        if (dto.getSlug() != null && !dto.getSlug().isBlank()) {
            post.setSlug(gerarSlugUnico(dto.getSlug(), dto.getTitle(), post.getId()));
        }

        post.setUpdatedAt(new Date());
        return new PostResponseDTO(salvarENotificar(post, statusAnterior));
    }

    public void remover(String id) {
        postRepository.delete(buscarEntidade(id));
    }

    public PostResponseDTO alterarDestaque(String id, boolean featured) {
        Post post = buscarEntidade(id);
        post.setFeatured(featured);
        post.setUpdatedAt(new Date());
        return new PostResponseDTO(postRepository.save(post));
    }

    /** Para o formulário: o slug normalizado e se está livre (ignorando o próprio post). */
    public SlugCheckDTO verificarSlug(String slug, String idAtual) {
        String normalizado = SlugUtil.toSlug(slug);
        boolean livre = !normalizado.isBlank() && !slugEmUsoPorOutro(normalizado, idAtual);
        return new SlugCheckDTO(normalizado, livre);
    }

    /** Todas as tags (inclusive de rascunhos), para o autocomplete do admin. */
    public List<String> listarTodasTags() {
        return mongoTemplate.findDistinct(new Query(), "tags", Post.class, String.class)
                .stream().sorted().toList();
    }

    // ===================== AUXILIARES =====================

    /**
     * Salva e, se o post acabou de ser publicado pela primeira vez, avisa a newsletter.
     * Editar um post já publicado (ou republicar um já avisado) não reenvia.
     */
    private Post salvarENotificar(Post post, PostStatus statusAnterior) {
        boolean avisar = post.getStatus() == PostStatus.PUBLISHED
                && statusAnterior != PostStatus.PUBLISHED
                && post.getNewsletterSentAt() == null;
        if (avisar) post.setNewsletterSentAt(new Date());
        Post salvo = postRepository.save(post);
        if (avisar) newsletterService.notificarNovoPost(salvo);
        return salvo;
    }

    private Post buscarEntidade(String id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post não encontrado"));
    }

    /** Campos comuns entre criar e alterar. */
    private void aplicarDados(Post post, PostRequestDTO dto) {
        post.setTitle(dto.getTitle());
        post.setSummary(dto.getSummary());
        post.setContent(dto.getContent());
        post.setCoverImage(dto.getCoverImage());
        post.setFeatured(Boolean.TRUE.equals(dto.getFeatured()));
        post.setTags(dto.getTags() != null ? normalizarTags(dto.getTags()) : new ArrayList<>());

        // Categoria: existente pelo slug, ou criada a partir do nome (coleção "categories")
        CategoryDocument categoria = categoryService.resolverOuCriar(dto.getCategorySlug(), dto.getCategoryName());
        post.setCategory(categoria != null ? categoria.toEmbedded() : null);

        PostStatus novoStatus = dto.getStatus() != null ? dto.getStatus() : PostStatus.DRAFT;
        // Data de publicação: a informada pelo admin; senão, "agora" na primeira publicação
        if (dto.getPublishedAt() != null) {
            post.setPublishedAt(dto.getPublishedAt());
        } else if (novoStatus == PostStatus.PUBLISHED && post.getPublishedAt() == null) {
            post.setPublishedAt(new Date());
        }
        post.setStatus(novoStatus);
    }

    private List<String> normalizarTags(List<String> tags) {
        return tags.stream()
                .filter(t -> t != null && !t.isBlank())
                .map(SlugUtil::toSlug)
                .distinct()
                .toList();
    }

    /**
     * Usa o slug informado (ou o título) e, se já existir em outro post,
     * acrescenta -2, -3...
     */
    private String gerarSlugUnico(String slugInformado, String titulo, String idAtual) {
        String base = SlugUtil.toSlug(
                slugInformado != null && !slugInformado.isBlank() ? slugInformado : titulo);
        if (base.isBlank()) {
            throw new ConflictException("Não foi possível gerar um slug válido");
        }

        String candidato = base;
        int i = 2;
        while (slugEmUsoPorOutro(candidato, idAtual)) {
            candidato = base + "-" + i++;
        }
        return candidato;
    }

    private boolean slugEmUsoPorOutro(String slug, String idAtual) {
        return postRepository.findBySlug(slug)
                .map(p -> !p.getId().equals(idAtual))
                .orElse(false);
    }
}