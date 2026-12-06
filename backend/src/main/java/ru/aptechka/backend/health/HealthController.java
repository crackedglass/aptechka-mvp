package ru.aptechka.backend.health;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.HealthApi;
import ru.aptechka.backend.health.HealthService.HelpView;
import ru.aptechka.backend.health.HealthService.ReadingView;
import ru.aptechka.backend.health.HealthService.ThresholdView;

@RestController
public class HealthController implements HealthApi {

	private final HealthService health;

	public HealthController(HealthService health) {
		this.health = health;
	}

	public record ReadingRequest(@NotNull VitalType type, @NotNull BigDecimal value1, BigDecimal value2, Instant measuredAt,
			@Size(max = 200) String note) {
	}

	public record ThresholdRequest(BigDecimal min1, BigDecimal max1, BigDecimal min2, BigDecimal max2) {
	}

	public record HelpRequestBody(@Size(max = 300) String message) {
	}

	@Override
	public List<ReadingView> listVitals(UUID patientId, VitalType type, Integer days, CurrentUser me) {
		return health.list(patientId, me.id(), type, days);
	}

	@Override
	public ReadingView recordVital(UUID patientId, ReadingRequest r, CurrentUser me) {
		return health.record(patientId, me.id(), r.type(), r.value1(), r.value2(), r.measuredAt(), r.note());
	}

	@Override
	public List<ThresholdView> listVitalThresholds(UUID patientId, CurrentUser me) {
		return health.thresholds(patientId, me.id());
	}

	@Override
	public ThresholdView setVitalThreshold(UUID patientId, VitalType type, ThresholdRequest r, CurrentUser me) {
		return health.setThreshold(patientId, me.id(), type, new VitalType.Limits(r.min1(), r.max1(), r.min2(), r.max2()));
	}

	@Override
	public void resetVitalThreshold(UUID patientId, VitalType type, CurrentUser me) {
		health.resetThreshold(patientId, me.id(), type);
	}

	@Override
	public HelpView requestHelp(UUID patientId, HelpRequestBody r, CurrentUser me) {
		return health.requestHelp(patientId, me.id(), r.message());
	}

	@Override
	public HelpView resolveHelp(UUID patientId, UUID requestId, CurrentUser me) {
		return health.resolveHelp(patientId, me.id(), requestId);
	}

}
