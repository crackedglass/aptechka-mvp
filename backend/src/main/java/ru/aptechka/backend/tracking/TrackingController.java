package ru.aptechka.backend.tracking;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.TrackingApi;
import ru.aptechka.backend.tracking.TrackingAccess.*;
import ru.aptechka.backend.tracking.TrackingService.*;
import ru.aptechka.backend.tracking.TrackingState.*;

@RestController
public class TrackingController implements TrackingApi {
	public record Acceptance(String token) {}

	private final TrackingAccess access;
	private final TrackingService tracking;

	TrackingController(TrackingAccess access, TrackingService tracking) {
		this.access = access;
		this.tracking = tracking;
	}

	@Override
	public List<DayView> getTrackingReport(UUID patient, Integer days, CurrentUser user) {
		return tracking.report(user, patient, days);
	}

	@Override
	public List<StockLot> listTrackingStock(UUID patient, CurrentUser user) {
		return tracking.stock(user, patient);
	}

	@Override
	public Result addTrackingStock(UUID patient, StockInput input, CurrentUser user) {
		return tracking.addStock(user, patient, input);
	}

	@Override
	public List<CareMessage> listTrackingMessages(UUID patient, CurrentUser user) {
		return tracking.messages(user, patient);
	}

	@Override
	public Result sendTrackingMessage(UUID patient, MessageInput input, CurrentUser user) {
		return tracking.sendMessage(user, patient, input);
	}

	@Override
	public List<Profile> listTrackingPatients(CurrentUser user) {
		return access.profiles(user);
	}

	@Override
	public Profile createTrackingPatient(ProfileInput input, CurrentUser user) {
		return access.create(user, input);
	}

	@Override
	public Profile updateTrackingPatient(UUID patient, ProfileInput input, CurrentUser user) {
		return access.update(user, patient, input);
	}

	@Override
	public List<Invitation> listInvitations(UUID patient, CurrentUser user) {
		return access.invitations(user, patient);
	}

	@Override
	public InviteResult createInvitation(UUID patient, InviteInput input, CurrentUser user) {
		return access.invite(user, patient, input);
	}

	@Override
	public void revokeInvitation(UUID patient, UUID invitation, CurrentUser user) {
		access.revokeInvitation(user, patient, invitation);
	}

	@Override
	public Profile acceptInvitation(Acceptance input, CurrentUser user) {
		return access.accept(user, input.token());
	}

	@Override
	public void revokeCaregiver(UUID patient, CurrentUser user) {
		access.revokeCaregiver(user, patient);
	}

	@Override
	public DayView getTrackingDay(UUID patient, LocalDate date, CurrentUser user) {
		return tracking.day(user, patient, date);
	}

	@Override
	public List<Version> listTrackingPlans(UUID patient, CurrentUser user) {
		return tracking.plans(user, patient);
	}

	@Override
	public List<OccurrenceView> listTrackingClaims(UUID patient, CurrentUser user) {
		return tracking.claims(user, patient);
	}

	@Override
	public Preview previewPlanChange(UUID patient, UUID plan, Instant effective, CurrentUser user) {
		return tracking.preview(user, patient, plan, effective);
	}

	@Override
	public Result changePlan(UUID patient, PlanInput input, CurrentUser user) {
		return tracking.plan(user, patient, input);
	}

	@Override
	public Result changeOccurrence(UUID patient, OccurrenceInput input, CurrentUser user) {
		return tracking.occurrence(user, patient, input);
	}

	@Override
	public List<Notice> listInbox(UUID patient, CurrentUser user) {
		return tracking.inbox(user, patient);
	}

	@Override
	public Result updateInboxNotification(UUID patient, Long notification, ReadInput input, CurrentUser user) {
		return tracking.read(user, patient, notification, input);
	}
}
