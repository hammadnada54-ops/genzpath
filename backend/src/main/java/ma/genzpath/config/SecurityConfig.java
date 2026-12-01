package ma.genzpath.config;

import lombok.RequiredArgsConstructor;
import ma.genzpath.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Auth & Existing Public Endpoints
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/filieres/**", "/etablissements/**", "/metiers/**", "/evenements/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/quiz/**").permitAll()
                // Public Read Endpoints for New Modules
                .requestMatchers(HttpMethod.GET, "/concours/**", "/opportunites/**", "/preparation/**", "/caravanes/**", "/communaute/**", "/files/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/caravanes/*/register").permitAll()
                // Admin Endpoints
                .requestMatchers("/admin/**").hasRole("ADMIN")
                // Authenticated Student/User Endpoints
                .requestMatchers("/student/**", "/plans/**", "/passport/**", "/notifications/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/communaute/**", "/preparation/*/progress").authenticated()
                .anyRequest().permitAll()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
