package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/genzpass")
@RequiredArgsConstructor
public class GenzPassController {

    private final GenzPassPlanRepository planRepo;
    private final GenzPassMembershipRepository membershipRepo;
    private final GenzPassPartnerRepository partnerRepo;
    private final GenzPassPartnerBenefitRepository benefitRepo;
    private final GenzPassPaymentRepository paymentRepo;

    @GetMapping("/plans")
    public List<GenzPassPlan> getPlans() {
        return planRepo.findByActiveTrueOrderByPriceMadAsc();
    }

    @GetMapping("/partners")
    public List<Map<String, Object>> getConfirmedPartners() {
        List<GenzPassPartner> confirmed = partnerRepo.findByConfirmedTrueOrderByNameAsc();
        List<Map<String, Object>> out = new ArrayList<>();
        for (GenzPassPartner p : confirmed) {
            out.add(Map.of(
                    "partner", p,
                    "benefits", benefitRepo.findByPartnerIdAndActiveTrue(p.getId())
            ));
        }
        return out;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyMembership(@AuthenticationPrincipal User user) {
        GenzPassMembership membership = membershipRepo.findByUserId(user.getId()).orElse(null);
        List<GenzPassPayment> payments = paymentRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(Map.of(
                "membership", membership != null ? membership : Map.of(),
                "payments", payments
        ));
    }

    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body) {
        String planCode = String.valueOf(body.getOrDefault("planCode", "ESSENTIEL")).toUpperCase(Locale.ROOT);
        boolean authAccepted = Boolean.TRUE.equals(body.get("authorizationAccepted"));

        GenzPassPlan plan = planRepo.findByCodeIgnoreCase(planCode)
                .filter(p -> Boolean.TRUE.equals(p.getActive()))
                .orElse(null);
        if (plan == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Formule GENZpass introuvable."));
        }

        GenzPassMembership membership = membershipRepo.findByUserId(user.getId())
                .orElseGet(() -> GenzPassMembership.builder()
                        .userId(user.getId())
                        .membershipNumber("GP-" + Calendar.getInstance().get(Calendar.YEAR) + "-" + String.format("%04d", user.getId()))
                        .build());

        membership.setPlanCode(plan.getCode());
        membership.setStatus("PENDING_PAYMENT");
        membership.setAuthorizationAccepted(authAccepted);
        membership = membershipRepo.save(membership);

        GenzPassPayment payment = GenzPassPayment.builder()
                .userId(user.getId())
                .membershipId(membership.getId())
                .planCode(plan.getCode())
                .amountMad(plan.getPriceMad())
                .paymentMethod(String.valueOf(body.getOrDefault("paymentMethod", "ONLINE_PENDING")))
                .paymentStatus("PENDING")
                .referenceCode("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT))
                .build();
        payment = paymentRepo.save(payment);

        return ResponseEntity.ok(Map.of(
                "membership", membership,
                "payment", payment,
                "message", "Demande d'adhésion enregistrée (en attente de confirmation de paiement)."
        ));
    }
}
