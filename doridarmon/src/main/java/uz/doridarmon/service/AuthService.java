package uz.doridarmon.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import uz.doridarmon.dto.request.LoginRequest;
import uz.doridarmon.dto.request.RegisterRequest;
import uz.doridarmon.dto.response.AuthResponse;
import uz.doridarmon.entity.Role;
import uz.doridarmon.entity.User;
import uz.doridarmon.exception.ResourceNotFoundException;
import uz.doridarmon.repository.UserRepository;
import uz.doridarmon.security.JwtService;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new IllegalArgumentException(
                "Bu telefon raqam allaqachon ro'yxatdan o'tgan");
        }

        User user = User.builder()
            .phone(request.getPhone())
            .password(passwordEncoder.encode(request.getPassword()))
            .fullName(request.getFullName())
            .role(Role.USER)
            .language(request.getLanguage() != null ? request.getLanguage() : "uz")
            .disclaimerAccepted(true)
            .disclaimerAcceptedAt(LocalDateTime.now())
            .isActive(true)
            .isPremium(false)
            .build();

        userRepository.save(user);
        String token = jwtService.generateToken(user);
        return buildAuthResponse(user, token);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getPhone(), request.getPassword()));

        User user = userRepository.findByPhone(request.getPhone())
            .orElseThrow(() -> new ResourceNotFoundException("Foydalanuvchi topilmadi"));

        String token = jwtService.generateToken(user);
        return buildAuthResponse(user, token);
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        return AuthResponse.builder()
            .accessToken(token)
            .tokenType("Bearer")
            .userId(user.getId())
            .fullName(user.getFullName())
            .phone(user.getPhone())
            .role(user.getRole())
            .language(user.getLanguage() != null ? user.getLanguage() : "uz")
            .isPremium(Boolean.TRUE.equals(user.getIsPremium()))
            .disclaimerAccepted(Boolean.TRUE.equals(user.getDisclaimerAccepted()))
            .build();
    }
}
