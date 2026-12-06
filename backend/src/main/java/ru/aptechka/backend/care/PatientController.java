package ru.aptechka.backend.care;

import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.PatientApi;
import ru.aptechka.backend.care.CareService.MemberView;
import ru.aptechka.backend.care.CareService.PatientView;

@RestController
public class PatientController implements PatientApi {

	private final CareService care;

	public PatientController(CareService care) {
		this.care = care;
	}

	public record CreatePatientRequest(
			@NotBlank @Size(max = 100) String name,
			@Min(1900) @Max(2100) Integer birthYear,
			@Size(max = 1000) String notes,
			@Min(5) @Max(240) Integer graceMinutes,
			@Size(max = 60) String relation) {
	}

	public record UpdatePatientRequest(
			@NotBlank @Size(max = 100) String name,
			@Min(1900) @Max(2100) Integer birthYear,
			@Size(max = 1000) String notes,
			@NotNull @Min(5) @Max(240) Integer graceMinutes) {
	}

	public record AddMemberRequest(@NotBlank @Email String email, @NotNull CareRole role, @Size(max = 60) String relation) {
	}

	public record UpdateMemberRequest(@NotNull CareRole role, @Size(max = 60) String relation) {
	}

	@Override
	public PatientView createPatient(CreatePatientRequest r, CurrentUser me) {
		return care.createPatient(me.id(), r.name(), r.birthYear(), r.notes(), r.graceMinutes(), r.relation());
	}

	@Override
	public PatientView getPatient(UUID patientId, CurrentUser me) {
		return care.patient(patientId, me.id());
	}

	@Override
	public PatientView updatePatient(UUID patientId, UpdatePatientRequest r, CurrentUser me) {
		return care.updatePatient(patientId, me.id(), r.name(), r.birthYear(), r.notes(), r.graceMinutes());
	}

	@Override
	public List<MemberView> listMembers(UUID patientId, CurrentUser me) {
		return care.members(patientId, me.id());
	}

	@Override
	public MemberView addMember(UUID patientId, AddMemberRequest r, CurrentUser me) {
		return care.addMember(patientId, me.id(), r.email(), r.role(), r.relation());
	}

	@Override
	public MemberView updateMember(UUID patientId, UUID memberId, UpdateMemberRequest r, CurrentUser me) {
		return care.updateMember(patientId, me.id(), memberId, r.role(), r.relation());
	}

	@Override
	public void removeMember(UUID patientId, UUID memberId, CurrentUser me) {
		care.removeMember(patientId, me.id(), memberId);
	}

}
