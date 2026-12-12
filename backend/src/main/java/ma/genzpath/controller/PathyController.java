package ma.genzpath.controller;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import ma.genzpath.security.RateLimiterService;
import ma.genzpath.service.PathyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pathy")
@RequiredArgsConstructor
public class PathyController {

    private final PathyService pathyService;
    private final RateLimiterService rateLimiter;

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isBlank()) ip = request.getRemoteAddr();
        if (!rateLimiter.isAllowed("pathy:" + ip)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of(
                            "reply", "Trop de messages envoyés. Merci de patienter une minute avant de réessayer.",
                            "links", List.of()
                    ));
        }

        String message = body != null ? body.getOrDefault("message", "") : "";
        String lang = body != null ? body.getOrDefault("lang", "fr") : "fr";
        return ResponseEntity.ok(pathyService.chat(message, lang));
    }
}
