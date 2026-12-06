package ru.aptechka.backend.signal;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.SignalApi;
import ru.aptechka.backend.signal.SignalService.Signal;
import ru.aptechka.backend.signal.SignalService.Summary;

@RestController
public class SignalController implements SignalApi {

	private final SignalService signals;

	public SignalController(SignalService signals) {
		this.signals = signals;
	}

	@Override
	public List<Signal> listSignals(UUID patientId, CurrentUser me) {
		return signals.signals(patientId, me.id());
	}

	// One call for the watcher's home screen: today's doses, signals, latest readings.
	@Override
	public Summary getSummary(UUID patientId, CurrentUser me) {
		return signals.summary(patientId, me.id());
	}

}
