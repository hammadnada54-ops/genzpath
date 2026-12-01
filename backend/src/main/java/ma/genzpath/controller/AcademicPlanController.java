package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.AcademicPlan;
import ma.genzpath.model.User;
import ma.genzpath.repository.AcademicPlanRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/plans")
@RequiredArgsConstructor
public class AcademicPlanController {

    private final AcademicPlanRepository planRepo;

    @GetMapping
    public List<AcademicPlan> getMyPlans(@AuthenticationPrincipal User user) {
        return planRepo.findByUserIdOrderByPlanTypeAsc(user.getId());
    }

    @PutMapping("/{planType}")
    public ResponseEntity<AcademicPlan> upsertPlan(
            @AuthenticationPrincipal User user,
            @PathVariable String planType,
            @RequestBody AcademicPlan body) {
        String normalizedType = planType.toUpperCase();
        AcademicPlan plan = planRepo.findByUserIdAndPlanType(user.getId(), normalizedType)
                .orElseGet(() -> AcademicPlan.builder()
                        .userId(user.getId())
                        .planType(normalizedType)
                        .build());

        plan.setTargetInstitution(body.getTargetInstitution());
        plan.setTargetProgram(body.getTargetProgram());
        plan.setAcademicLevel(body.getAcademicLevel());
        plan.setAdmissionRequirements(body.getAdmissionRequirements());
        plan.setDeadlines(body.getDeadlines());
        plan.setRequiredDocuments(body.getRequiredDocuments());
        plan.setEstimatedCost(body.getEstimatedCost());
        plan.setPreparationTasks(body.getPreparationTasks());
        plan.setApplicationStatus(body.getApplicationStatus() != null ? body.getApplicationStatus() : "A_PREPARER");
        plan.setNotes(body.getNotes());

        return ResponseEntity.ok(planRepo.save(plan));
    }
}
