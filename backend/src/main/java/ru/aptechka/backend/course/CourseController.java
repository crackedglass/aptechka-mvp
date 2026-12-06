package ru.aptechka.backend.course;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.CourseApi;
import ru.aptechka.backend.course.CourseService.CourseView;
import ru.aptechka.backend.course.CourseService.MedInput;
import ru.aptechka.backend.course.ScheduleService.DoseView;
import ru.aptechka.backend.course.ShoppingService.ShoppingItem;
import ru.aptechka.backend.stock.MedIdentity;

@RestController
public class CourseController implements CourseApi {

	private final CourseService courses;
	private final ScheduleService schedule;
	private final ShoppingService shopping;

	public CourseController(CourseService courses, ScheduleService schedule, ShoppingService shopping) {
		this.courses = courses;
		this.schedule = schedule;
		this.shopping = shopping;
	}

	public record MedRequest(
			@NotBlank @Size(max = 100) String name,
			@NotBlank @Size(max = 50) String strength,
			@NotBlank @Size(max = 30) String form,
			@NotBlank @Size(max = 20) String unit,
			@NotNull @DecimalMin(value = "0", inclusive = false) @DecimalMax("20") BigDecimal dose,
			@NotEmpty List<@NotBlank String> times,
			@Min(1) @Max(CourseService.MAX_DAYS) int days,
			@Size(max = 200) String note) {
	}

	public record CourseRequest(
			@NotBlank @Size(max = 200) String title,
			@NotNull LocalDate startDate,
			@Size(max = 200) String source,
			@NotEmpty @Size(max = 20) List<@Valid MedRequest> meds) {
	}

	public record MarkRequest(
			@NotNull UUID courseMedId,
			@NotNull LocalDate date,
			@NotNull @Pattern(regexp = "\\d{2}:\\d{2}") String time,
			@NotNull DoseStatus status,
			@Size(max = 200) String note) {
	}

	@Override
	public List<CourseView> listCourses(UUID patientId, CurrentUser me) {
		return courses.list(patientId, me.id());
	}

	@Override
	public CourseView createCourse(UUID patientId, CourseRequest r, CurrentUser me) {
		List<MedInput> meds = r.meds().stream()
				.map(m -> new MedInput(new MedIdentity(m.name(), m.strength(), m.form(), m.unit()), m.dose(), m.times(), m.days(), m.note()))
				.toList();
		return courses.create(patientId, me.id(), r.title(), r.startDate(), r.source(), meds);
	}

	@Override
	public CourseView endCourse(UUID patientId, UUID courseId, CurrentUser me) {
		return courses.end(patientId, me.id(), courseId);
	}

	@Override
	public List<DoseView> getSchedule(UUID patientId, LocalDate date, CurrentUser me) {
		return schedule.day(patientId, me.id(), date != null ? date : schedule.today());
	}

	@Override
	public DoseView markDose(UUID patientId, MarkRequest r, CurrentUser me) {
		return schedule.mark(patientId, me.id(), r.courseMedId(), r.date(), r.time(), r.status(), r.note());
	}

	@Override
	public void unmarkDose(UUID patientId, UUID logId, CurrentUser me) {
		schedule.unmark(patientId, me.id(), logId);
	}

	@Override
	public List<ShoppingItem> getShoppingList(UUID patientId, CurrentUser me) {
		return shopping.list(patientId, me.id());
	}

}
