package blog.Blog_backend.services;

import blog.Blog_backend.dto.ProfileDTO;
import blog.Blog_backend.entities.Profile;
import blog.Blog_backend.repository.ProfileRepository;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class ProfileService {

    private final ProfileRepository repository;

    public ProfileService(ProfileRepository repository) {
        this.repository = repository;
    }

    /** Se ainda não foi editado pelo admin, devolve um conteúdo inicial (não grava). */
    public ProfileDTO buscar() {
        return ProfileDTO.of(repository.findById(Profile.ID).orElseGet(ProfileService::padrao));
    }

    public ProfileDTO salvar(ProfileDTO dto) {
        Profile p = repository.findById(Profile.ID).orElseGet(Profile::new);
        dto.applyTo(p);
        p.setUpdatedAt(new Date());
        return ProfileDTO.of(repository.save(p));
    }

    private static Profile padrao() {
        Profile p = new Profile();
        p.setName("William");
        p.setInitials("WN");
        p.setTitle("Engenheiro de Software · Full-stack");
        p.setLocation("Campinas, SP");
        p.setBio("""
                Olá! Sou o William, estudante de Engenharia de Software e desenvolvedor full-stack. \
                TODO: conte em poucas linhas quem você é e o que te motiva a programar.

                Gosto de construir aplicações de ponta a ponta — do banco de dados à interface. \
                TODO: fale das áreas que mais te interessam e dos projetos de que mais se orgulha.

                Este blog é onde registro estudos, projetos e o que venho aprendendo. \
                TODO: diga o que o leitor vai encontrar por aqui.""");
        p.setLinks(List.of(
                new Profile.Link("GitHub", "https://github.com/TODO-seu-usuario", "github"),
                new Profile.Link("LinkedIn", "https://www.linkedin.com/in/TODO-seu-perfil", "linkedin"),
                new Profile.Link("E-mail", "mailto:TODO@seu-email.com", "email")));
        p.setStacks(List.of(
                grupo("Linguagens", "TypeScript:typescript", "JavaScript:javascript", "Python:python", "Java:java"),
                grupo("Frontend", "React:react", "Next.js:nextjs", "Tailwind CSS:tailwind"),
                grupo("Backend", "Node.js:nodejs", "NestJS:nestjs", "FastAPI:fastapi", "Spring Boot:spring"),
                grupo("Banco de dados", "PostgreSQL:postgresql", "MongoDB:mongodb"),
                grupo("Cloud/DevOps", "AWS (S3):aws", "Docker:docker", "Git:git")));
        return p;
    }

    private static Profile.StackGroup grupo(String categoria, String... itens) {
        return new Profile.StackGroup(categoria, java.util.Arrays.stream(itens)
                .map(s -> s.split(":", 2))
                .map(a -> new Profile.StackItem(a[0], a[1]))
                .toList());
    }
}
