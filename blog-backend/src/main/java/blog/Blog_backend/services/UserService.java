package blog.Blog_backend.services;



import blog.Blog_backend.dto.UserRequestDTO;
import blog.Blog_backend.dto.UserResponseDTO;
import blog.Blog_backend.entities.User;
import blog.Blog_backend.entities.enums.Role;
import blog.Blog_backend.exceptions.ConflictException;
import blog.Blog_backend.exceptions.ResourceNotFoundException;
import blog.Blog_backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponseDTO salvar(UserRequestDTO dto) {
        String email = dto.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("E-mail já cadastrado");
        }

        User user = new User();
        user.setName(dto.getName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        user.setRole(dto.getRole() != null ? dto.getRole() : Role.ADMIN);
        user.setCreatedAt(new Date());

        User userSalvo = userRepository.save(user);
        return new UserResponseDTO(userSalvo);
    }

    public List<UserResponseDTO> listarTodos() {
        return userRepository.findAll()
                .stream()
                .map(UserResponseDTO::new)
                .collect(Collectors.toList());
    }

    public UserResponseDTO buscarPorId(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return new UserResponseDTO(user);
    }
}